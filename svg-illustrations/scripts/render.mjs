// Photographs a standalone SVG figure in every situation it will be seen in, and measures its layout.
// Usage: bun scripts/render.mjs figure.svg [--out renders] [--at 0.5,3,6] [--width 640]
//        (or node >= 22; needs Chrome or Chromium, set CHROME=/path/to/it if it isn't found)
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, writeFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, delimiter, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const PHONE = 320;       // the narrowest screen still in common use, in CSS px
const MIN_TEXT = 11;     // below this, in real px, labels stop being readable
const DEADLINE = 45_000; // a figure never needs longer; past this Chrome is stuck
// layout, in viewBox units
const PADDING = 10;      // between a label and the edge of its box
const LOPSIDED = 16;     // difference between two opposite margins before the page looks badly framed
const MIN_MARGIN = 16;   // closer than this, the drawing touches the frame
const NEAR = 3;          // edges this close but not equal look like a mistake, not a choice
const HEAVY = 0.22;      // share of ink above which a line figure stops feeling light

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? fallback : args.splice(i, 2)[1];
};
const out = option("out", "renders");
const at = option("at", "");
const width = Number(option("width", "640"));
const [file] = args;
const fail = (message) => { console.error(message); process.exit(2); };
if (!file) fail("usage: render.mjs figure.svg [--out renders] [--at 0.5,3,6] [--width 640]");
if (!existsSync(file)) fail(`no such file: ${file}`);
if (!(width > 0)) fail("--width must be a number of pixels");
if (typeof WebSocket === "undefined") fail("this script needs Bun, or Node 22 or later");

const svg = await readFile(file, "utf8");
const box = svg.match(/<svg\b[^>]*\bviewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number);
if (!box || box.length !== 4 || box.some(Number.isNaN)) fail("the root <svg> needs a viewBox with four numbers");
const animated = /<animate|<set\b|@keyframes/.test(svg);
const times = at ? at.split(",").map(Number) : animated ? [0.5, 3, 6] : [0];
if (times.some(Number.isNaN)) fail("--at takes seconds separated by commas, e.g. 0.5,3,6");

const candidates = [
  process.env.CHROME,
  ...["google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "chrome.exe"]
    .flatMap((bin) => (process.env.PATH ?? "").split(delimiter).map((dir) => join(dir, bin))),
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
];
const binary = candidates.find((path) => path && existsSync(path));
if (!binary) fail("Chrome not found. Install Chrome or Chromium, or set CHROME=/path/to/it");

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = await mkdtemp(join(tmpdir(), "svg-render-"));
const chrome = spawn(binary, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
  "--hide-scrollbars", "--no-first-run", ...(process.env.CHROME_FLAGS?.split(" ") ?? []), "about:blank"], { stdio: "ignore" });
const close = async () => {
  chrome.kill();
  await wait(200);
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }).catch(() => {});
};
const deadline = setTimeout(async () => { await close(); fail("Chrome did not answer in time"); }, DEADLINE);

try {
  // Chrome writes the port it picked into its profile
  let port;
  for (let i = 0; i < 100 && !port; i++) {
    port = (await readFile(join(profile, "DevToolsActivePort"), "utf8").catch(() => "")).split("\n")[0];
    if (!port) await wait(100);
  }
  if (!port) throw new Error("Chrome did not start (in a container, try CHROME_FLAGS=--no-sandbox)");
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let n = 0;
  const pending = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    pending.get(m.id)?.(m);
    pending.delete(m.id);
  });
  const cdp = (method, params = {}) => new Promise((ok, ko) => {
    pending.set(++n, (m) => (m.error ? ko(new Error(`${method}: ${m.error.message}`)) : ok(m.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const run = async (expression) => {
    const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const open = async (url) => {
    await cdp("Page.navigate", { url });
    for (let i = 0; i < 50; i++) {
      if (await run(`document.readyState === "complete" && location.href !== "about:blank"`).catch(() => false)) break;
      await wait(40);
    }
    await wait(80);
  };
  const shoot = async (w, h) =>
    (await cdp("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: w, height: h, scale: 1 } })).data;

  await mkdir(out, { recursive: true });
  const name = basename(file, ".svg");
  const url = pathToFileURL(resolve(file)).href;
  const still = { reduced: true, times: [0] };
  const cases = [
    { name: "light", scheme: "light", width, times },
    { name: "dark", scheme: "dark", width, times: animated ? [times.at(-1)] : times },
    { name: "still", scheme: "light", width, ...still },
    { name: "phone", scheme: "light", width: PHONE, ...still },
  ];
  const shots = [];
  let report, stillShot;

  for (const c of cases) {
    const height = Math.round((c.width * box[3]) / box[2]);
    await cdp("Emulation.setEmulatedMedia", { features: [
      { name: "prefers-color-scheme", value: c.scheme },
      { name: "prefers-reduced-motion", value: c.reduced ? "reduce" : "no-preference" },
    ] });
    await cdp("Emulation.setDeviceMetricsOverride", { width: c.width, height, deviceScaleFactor: 2, mobile: false });
    await open(url); // the file itself, so XML mistakes that inline HTML would forgive show up here
    const broken = await run(`document.querySelector("parsererror")?.textContent ?? ""`);
    if (broken) throw new Error(`${file} is not well-formed XML, so it won't open as an image:\n${broken.trim()}`);

    for (const t of c.times) {
      // stop every clock and put the animation at time t, CSS and SMIL alike
      await run(`(() => {
        for (const a of document.getAnimations()) { a.pause(); a.currentTime = ${t * 1000}; }
        const s = document.documentElement; s.pauseAnimations?.(); s.setCurrentTime?.(${t});
        return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true))));
      })()`);
      const data = await shoot(c.width, height);
      const label = c.name + (animated && !c.reduced ? `-${t}s` : "");
      const target = join(out, `${name}-${label}.png`);
      if (animated || c.name !== "still") await writeFile(target, Buffer.from(data, "base64"));
      if (animated || c.name !== "still") shots.push({ label, target, data, width: c.width });
      if (c.name === "still") stillShot = data;
    }

    // measured on the version people see with reduced motion: nothing moves, everything should be there
    if (c.name === "still") report = await run(`(() => {
      const W = innerWidth, H = innerHeight, notes = [];
      const shown = (el) => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
        const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden") return false; } return true; };
      const say = (el) => JSON.stringify(el.textContent.trim().replace(/\\s+/g, " ").slice(0, 32));
      const texts = [...document.querySelectorAll("text")].filter((t) => t.textContent.trim() && shown(t)).map((el) => {
        const r = el.getBoundingClientRect(), m = el.getScreenCTM();
        const px = Math.min(...[el, ...el.querySelectorAll("tspan")].map((e) => parseFloat(getComputedStyle(e).fontSize))) * Math.hypot(m.a, m.b);
        const trim = r.height * 0.2; // the box includes line spacing above and below the letters
        return { el, px, x0: r.left, x1: r.right, y0: r.top + trim, y1: r.bottom - trim };
      });
      for (const t of texts) {
        if (t.x0 < 0 || t.y0 < 0 || t.x1 > W || t.y1 > H) notes.push("error: " + say(t.el) + " runs outside the figure");
        if (t.px < ${MIN_TEXT}) notes.push("error: " + say(t.el) + " is " + t.px.toFixed(1) + " px tall at ${width} px wide (minimum ${MIN_TEXT})");
      }
      texts.forEach((a, i) => texts.slice(i + 1).forEach((b) => {
        if (Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 1)
          notes.push("error: " + say(a.el) + " overlaps " + say(b.el));
      }));
      for (const el of document.querySelectorAll("path,rect,circle,ellipse,line,polyline,polygon,text,use,g")) {
        if (el.closest("defs,marker,symbol,clipPath,mask,pattern") || !shown(el)) continue;
        const s = getComputedStyle(el), id = "<" + el.tagName + (el.getAttribute("class") ? ' class="' + el.getAttribute("class") + '"' : "") + ">";
        if (Number(s.opacity) === 0) notes.push("error: " + id + " is invisible (opacity 0) in the still version");
        else if (el.hasAttribute("pathLength") && Math.abs(parseFloat(s.strokeDashoffset)) >= Number(el.getAttribute("pathLength")))
          notes.push("error: " + id + " is never drawn (stroke-dashoffset) in the still version");
      }

      // ── layout ──
      const u = ${box[2]} / W, round = (v) => Math.round(v * 10) / 10;
      const graphics = [...document.querySelectorAll("path,rect,circle,ellipse,line,polyline,polygon,use,text")]
        .filter((el) => !el.closest("defs,marker,symbol,clipPath,mask,pattern") && shown(el))
        .map((el) => ({ el, r: el.getBoundingClientRect(), s: getComputedStyle(el) }))
        .filter((g) => !(g.r.width >= W * 0.98 && g.r.height >= H * 0.98)); // not the paper
      const textBoxes = new Map(texts.map((t) => [t.el, t]));
      const edges = graphics.reduce((a, g) => { const t = textBoxes.get(g.el);
        return { l: Math.min(a.l, g.r.left), r: Math.max(a.r, g.r.right), t: Math.min(a.t, t ? t.y0 : g.r.top), b: Math.max(a.b, t ? t.y1 : g.r.bottom) }; },
        { l: W, r: 0, t: H, b: 0 });
      const margins = { left: round(edges.l * u), right: round((W - edges.r) * u), top: round(edges.t * u), bottom: round((H - edges.b) * u) };
      if (Math.abs(margins.left - margins.right) > ${LOPSIDED}) notes.push("advice: left and right margins differ (" + margins.left + " and " + margins.right + "); center the composition or fit the viewBox");
      if (Math.abs(margins.top - margins.bottom) > ${LOPSIDED}) notes.push("advice: top and bottom margins differ (" + margins.top + " and " + margins.bottom + "); fit the viewBox height");
      if (Math.min(...Object.values(margins)) < ${MIN_MARGIN}) notes.push("error: the drawing is only " + Math.min(...Object.values(margins)) + " from the edge of the frame");

      const rects = graphics.filter((g) => g.el.tagName === "rect" && g.r.width * u >= 24 && g.r.height * u >= 16);
      for (const t of texts) { // the smallest box around the label
        const cx = (t.x0 + t.x1) / 2, cy = (t.y0 + t.y1) / 2;
        const home = rects.filter((g) => cx > g.r.left && cx < g.r.right && cy > g.r.top && cy < g.r.bottom).sort((a, b) => a.r.width * a.r.height - b.r.width * b.r.height)[0];
        if (!home) continue;
        const pad = Math.min(t.x0 - home.r.left, home.r.right - t.x1) * u;
        if (pad < ${PADDING} && t.el.textContent.trim().length > 2) notes.push("error: " + say(t.el) + " is squeezed in its box (" + round(pad) + " of padding, minimum ${PADDING})");
      }

      // does a visible line run through a word? ask the page what is painted there
      for (const t of texts) t.el.style.pointerEvents = "none";
      for (const g of graphics) {
        if (!g.el.getTotalLength || g.s.stroke === "none" || g.el.tagName === "text") continue;
        const length = g.el.getTotalLength(), m = g.el.getScreenCTM(), hit = new Set();
        for (let d = 0; d <= length; d += 2) {
          const p = g.el.getPointAtLength(d).matrixTransform(m);
          for (const t of texts) if (!hit.has(t) && p.x > t.x0 + 1 && p.x < t.x1 - 1 && p.y > t.y0 + 1 && p.y < t.y1 - 1
            && !/stroke/.test(getComputedStyle(t.el).paintOrder) && document.elementFromPoint(p.x, p.y) === g.el) {
            hit.add(t);
            notes.push("error: a line (<" + g.el.tagName + ' class="' + (g.el.getAttribute("class") ?? "") + '">) runs through ' + say(t.el) + "; move the label or give it a halo");
          }
        }
      }

      // almost aligned is worse than not aligned
      const sides = { "left edges": (g) => g.r.left, "right edges": (g) => g.r.right, "tops": (g) => g.r.top, "bottoms": (g) => g.r.bottom };
      for (const [side, of] of Object.entries(sides)) {
        const v = [...new Set(rects.map((g) => round(of(g) * u)))].sort((a, b) => a - b);
        for (let i = 1; i < v.length; i++) if (v[i] - v[i - 1] >= 0.5 && v[i] - v[i - 1] <= ${NEAR}) notes.push("advice: " + side + " at " + v[i - 1] + " and " + v[i] + " are almost aligned; make them equal or clearly different");
      }
      const sizes = [...new Set(texts.map((t) => round(t.px * u)))];
      if (sizes.length > 3) notes.push("advice: " + sizes.length + " text sizes (" + sizes.sort((a, b) => a - b).join(", ") + "); two are enough: names and notes");

      return { notes, margins, smallest: texts.length ? Math.min(...texts.map((t) => t.px)) : null };
    })()`);
  }

  // one contact sheet with every shot, so that a single look covers them all
  const sheet = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:16px;width:${width * 2 + 48}px;box-sizing:border-box;background:#9a9a9a;
    display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start;font:13px system-ui}figure{margin:0}img{display:block;max-width:100%}figcaption{padding:0 0 4px}</style>` +
    [...shots, { label: "squint (what still stands out is what people see first)", data: stillShot, width, squint: true }].map((s) => `<figure><figcaption>${s.label}</figcaption><img${s.squint ? ' id="squint" style="filter:grayscale(1) blur(7px);clip-path:inset(0)"' : ""} width="${s.width}" src="data:image/png;base64,${s.data}"></figure>`).join("");
  const sheetFile = join(profile, "sheet.html");
  await writeFile(sheetFile, sheet);
  await cdp("Emulation.setDeviceMetricsOverride", { width: width * 2 + 48, height: 600, deviceScaleFactor: 1, mobile: false });
  await open(pathToFileURL(sheetFile).href);
  const sheetHeight = await run("Math.ceil(document.documentElement.getBoundingClientRect().height)");
  // how much ink, and where its weight sits
  const ink = await run(`(() => {
    const img = document.getElementById("squint"), c = document.createElement("canvas");
    c.width = 320; c.height = Math.round(320 * img.naturalHeight / img.naturalWidth);
    const g = c.getContext("2d"); g.drawImage(img, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height).data; let sum = 0, mx = 0, my = 0;
    for (let i = 0; i < d.length; i += 4) { const k = 1 - (d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722) / 255, p = i / 4;
      sum += k; mx += k * (p % c.width); my += k * Math.floor(p / c.width); }
    return { share: sum / (d.length / 4), x: sum ? mx / sum / c.width : 0.5, y: sum ? my / sum / c.height : 0.5 };
  })()`);
  if (ink.share > HEAVY) report.notes.push(`advice: ${Math.round(ink.share * 100)}% of the figure is ink; keep one solid shape, or make it smaller`);
  await cdp("Emulation.setDeviceMetricsOverride", { width: width * 2 + 48, height: sheetHeight, deviceScaleFactor: 1, mobile: false });
  const sheetTarget = join(out, `${name}-sheet.png`);
  await writeFile(sheetTarget, Buffer.from(await shoot(width * 2 + 48, sheetHeight), "base64"));
  ws.close();

  console.log(`look at: ${sheetTarget}`);
  for (const s of shots) console.log(`  ${s.target}`);
  if (report.smallest) console.log(`smallest text: ${report.smallest.toFixed(1)} px at ${width} px wide, ${((report.smallest * PHONE) / width).toFixed(1)} px on a ${PHONE} px phone`);
  const side = (v, before, after) => (Math.abs(v - 0.5) < 0.04 ? "" : `${Math.round(Math.abs(v - 0.5) * 100)}% ${v < 0.5 ? before : after}`);
  const m = report.margins;
  console.log(`margins: left ${m.left}, right ${m.right}, top ${m.top}, bottom ${m.bottom}; ink: ${(ink.share * 100).toFixed(1)}%, weight ${[side(ink.x, "left", "right"), side(ink.y, "above", "below")].filter(Boolean).join(" and ") || "centered"}`);
  for (const note of new Set(report.notes)) console.log(note);
  process.exitCode = report.notes.some((note) => note.startsWith("error")) ? 1 : 0;
} catch (e) {
  console.error(e.message);
  process.exitCode = 2;
} finally {
  clearTimeout(deadline);
  await close();
}
