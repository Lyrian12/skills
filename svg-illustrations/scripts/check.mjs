// Checks the source of one or more standalone SVG figures against the rules of the family.
// Usage: bun scripts/check.mjs figures/*.svg   (or node; exits with 1 if an error is left)
import { readFile } from "node:fs/promises";
import { basename } from "node:path";

const WIDTHS = [1, 1.25, 1.75, 2.5]; // guides, details, outlines, emphasis
const MAX_WIDTHS = 3;                // more than three weights stop reading as a hierarchy

const files = process.argv.slice(2);
if (!files.length) { console.error("usage: check.mjs figure.svg [more.svg]"); process.exit(2); }
const seen = new Map(); // id -> file, to catch clashes between figures of one page
let errors = 0;

for (const file of files) {
  const svg = (await readFile(file, "utf8")).replace(/<!--[\s\S]*?-->/g, "");
  const name = basename(file, ".svg");
  const root = svg.match(/<svg\b[^>]*>/)?.[0] ?? "";
  const notes = [];
  const error = (m) => { notes.push("  error: " + m); errors++; };
  const advice = (m) => notes.push("  advice: " + m);

  // the format
  if (!/\bxmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(root)) error("the root has no xmlns, so the file won't open as an image");
  if (!/\bviewBox=/.test(root)) error("the root has no viewBox");
  if (/<script\b|\son[a-z]+=/.test(svg)) error("scripts don't run in an SVG used as an image");
  if (/<foreignObject\b/.test(svg)) error("<foreignObject> is not reliable in an SVG used as an image; use <text>");
  if (/@import|url\(["']?(?:https?:)?\/\/|(?:href|src)="(?!#|data:)/.test(svg)) error("external resource: an SVG used as an image can't load it");

  // accessibility
  const decorative = /aria-hidden="true"/.test(root);
  if (!decorative) {
    if (!/role="img"/.test(root) || !/aria-label(ledby)?=/.test(root)) error('needs role="img" with aria-labelledby, or aria-hidden="true" if decorative');
    if (!/<title[\s>]/.test(svg)) error("no <title>");
    if (!/<desc[\s>]/.test(svg)) error("no <desc>");
  }

  // identifiers
  const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of ids) {
    if (!id.startsWith(`fig-${name}-`)) error(`id "${id}" doesn't start with fig-${name}-`);
    if (seen.has(id)) error(`id "${id}" is already used in ${seen.get(id)}`);
    seen.set(id, file);
  }
  const refs = [...svg.matchAll(/url\(["']?#([^)"']+)|href="#([^"]+)"/g)].map((m) => m[1] ?? m[2]);
  refs.push(...[...root.matchAll(/aria-(?:labelledby|describedby)="([^"]+)"/g)].flatMap((m) => m[1].trim().split(/\s+/)));
  for (const ref of new Set(refs)) if (!ids.includes(ref)) error(`reference to "#${ref}", which doesn't exist`);

  // motion
  const smil = /<animate|<set\b/.test(svg);
  if ((smil || /@keyframes/.test(svg)) && !/prefers-reduced-motion/.test(svg)) error("animated, but nothing for prefers-reduced-motion");
  else if (smil && !/display:\s*none/.test(svg)) error("SMIL ignores prefers-reduced-motion: hide the live copy and show a still one");
  if (/stroke-dasharray[:=]\s*"?1\s*[;"}]/.test(svg)) advice("stroke-dasharray 1 leaves a dot at the end of round-capped lines; write 1 2");

  // drawing: a halo is a stroke too, but it belongs to the text, not to the line family
  const blocks = [...svg.matchAll(/\{([^{}]*)\}|<[a-zA-Z][^>]*>/g)].map((m) => m[0]).filter((b) => !/paint-order/.test(b));
  const widths = new Set(blocks.flatMap((b) => [...b.matchAll(/stroke-width[=:]\s*"?([\d.]+)/g)].map((m) => Number(m[1]))));
  for (const w of widths) if (!WIDTHS.includes(w)) advice(`stroke width ${w} is outside the family ${WIDTHS.join(" / ")}`);
  if (widths.size > MAX_WIDTHS) advice(`${widths.size} stroke widths; ${MAX_WIDTHS} are enough for a hierarchy`);
  const hard = [...svg.matchAll(/\s(?:fill|stroke|stop-color)="(?:#[0-9a-fA-F]{3,8}|rgb[^"]*|black|white|red|blue|green)"/g)];
  if (hard.length) advice(`${hard.length} hard-coded color(s) that won't follow the dark theme; use the variables`);
  if (/var\(--/.test(svg) && !/prefers-color-scheme/.test(svg)) advice("no dark version of the color variables");
  const long = [...svg.matchAll(/\s(?:d|points|transform|x|y|x[12]|y[12]|cx|cy|r|rx|ry|width|height)="([^"]*)"/g)].flatMap((m) => m[1].match(/\d\.\d{3,}/g) ?? []);
  if (long.length) advice(`${long.length} number(s) with more than two decimals`);

  console.log(notes.length ? `${file}\n${notes.join("\n")}` : `${file}: ok`);
}
process.exit(errors ? 1 : 0);
