---
name: svg-illustrations
description: Designs, draws and animates expert-level explanatory SVG illustrations - clean, well arranged, with a clear hierarchy - delivered as standalone .svg files in black ink on white with a dark version. Covers how something works, mechanisms and cutaways, flows, layers, steps, before/after comparisons and animated figures. Use this skill whenever the user wants a figure, diagram, schema, illustration or animated explanation, asks to "draw", "illustrate" or "show how X works", needs a visual for an article, documentation or a README, or wants an existing SVG improved, animated or harmonized with others, even if they never say "SVG". Not for photos, charts of real data, app icons, logos, or plain file conversion.
---

# SVG illustrations

A figure explains one idea, and explains it by its drawing. Cover the labels: the idea should still be
half understood. Boxes with names in them joined by arrows are a list, not an illustration.

Three qualities hold for every figure, whatever the subject, the style or the hurry:

- **Clean.** Fine lines, few elements, a lot of paper. Everything that doesn't serve the idea comes out.
- **Ordered.** Few alignments, equal gaps, even margins. Nothing is placed "about there".
- **Hierarchical.** One thing is seen first, then the structure, then the details.

## Workflow

Copy this list into the reply and tick it as you go. Most failures come from the composition, so the
first steps deserve more care than the drawing itself.

- [ ] 1. Understand: the idea in one sentence, the reader, where it will be seen
- [ ] 2. Find the image: what the drawing itself will make visible
- [ ] 3. Compose: two or three compositions in words, the best two as roughs, keep one
- [ ] 4. Structure: columns, rows, gaps, written down as numbers
- [ ] 5. Draw: from `assets/template.svg`, back to front
- [ ] 6. Animate, only if motion explains something
- [ ] 7. Look, criticize, fix: at least two rounds
- [ ] 8. Finish and deliver

**1. Understand.** If the sentence needs an "and", it is probably two figures. Get the facts right first:
read the code when the subject is the user's own system. When the request is vague, choose the most likely
reader and place, say so in one line, and carry on.

**2. Find the image.** Read `references/craft.md` before the first figure of a session: it is what separates
an expert drawing from a diagram. Ask which property of the drawing can *be* the idea: a longer path for a
slower trip, an alignment for things that fit, a gap for what is missing. Then choose real objects.

**3. Compose.** The nine compositions and their traps are in `references/composition.md`. Draw the two best
candidates as roughs: bare shapes, no text, no detail, one throwaway file each. Render both and keep the one
whose squint view already points at the idea. Say why in one line, and continue without waiting for
approval. Stop to ask only if the subject itself is ambiguous.

**4. Structure.** Write the numbers in a comment at the top of the file. Everything derives from them, so
moving an object stays a one-number change. When shapes repeat or are computed (gears, isometry, rows), write
a short script that prints the SVG.

## House style

**Frame.** `viewBox="0 0 640 H"`, no `width` or `height`, margins of at least 24 and even on opposite sides.
Fit H to the content. Positions on a grid of 8, half-steps of 4; Bézier handles are free. If the figure will
mostly be read on a phone, use a viewBox 360 wide and stack vertically, because a wide figure shrinks with its text.

**Ink only.** Black on white, no color. The template's classes carry the whole hierarchy:

| Level | Class | For |
|---|---|---|
| seen first | `solid` | one shape, two at most; details on it in `onink` |
| structure | `object`, `line` 1.75 | outlines of the things, main links |
| structure | `detail` 1.25 | their inner parts |
| whisper | `hair` pale grey, `tint` pale fill | contents, texture, the side in shadow |
| whisper | `guide` dashed | limits, hidden or skipped parts, where things fit |

A mark keeps its meaning throughout the figure. Same importance, same size.

**Objects.** `assets/parts.svg` holds eighteen of them (browser, server, database, document, package, key…),
each a `<g class="part-NAME">` around its own center. Copy the group and place it; redraw at another size
rather than scaling, because scaling changes the line weights. Draw what is missing in the same way.

**Text.** Two sizes: `name` (15) for what things are, 13 for notes, never under 11 real px. A name and a
note of two to six words say more than a sentence. Real `<text>`, in the user's language, on shared
baselines, at least 12 from the edge of its box, against the thing it describes. Class `halo` over a line.

**Color.** Only when it carries a meaning ink can't, such as success against failure, doubled by a shape or
a word: `references/color.md`.

**Motion.** Only to show an order, a cause, a speed or a transformation, and be able to say which in one
sentence. The still version must explain everything on its own. First read `references/motion.md`.

**Standalone file.** It must work inside `<img>` and in a README: no script, no external font or image, valid XML.

**Existing figures win.** If the document already has a style, match it. For another style (flat, blueprint,
sketch…): `references/styles.md`. The three qualities above still apply.

## Look, criticize, fix

The scripts sit in this skill's folder, run with `bun` or `node`, and need Chrome.

```bash
bun scripts/render.mjs path/to/NAME.svg --out /tmp/renders      # animated: --at 1,3,6
bun scripts/check.mjs path/to/NAME.svg
```

`render.mjs` reports labels that overlap or are squeezed, lines running through words, uneven margins and
near-misses. Fix every error, and every piece of advice you can't justify. Then open the `-sheet.png`. The
scripts only see what is measurable, so a clean report is where the real criticism starts:

1. **Squint view.** What stands out first? If it isn't the idea, change the weights, not the labels.
2. **Without the words.** Would the drawing still say something? If not, go back to step 2.
3. **As a demanding art director.** Name the three weakest points of the figure, in writing. Fix them.
4. **Remove.** Take out one more element. If nothing is lost, leave it out.

Render again and repeat until the list of weak points holds only matters of taste. If a figure resists after
two rounds, the composition is wrong: return to step 3 rather than polishing. To calibrate your eye, render
the four finished figures in `assets/` (`example-cache`, `example-lock`, `example-layers`, `example-moon`) and compare: yours
should hold its place next to them.

Keep roughs and renders out of the user's project. If Chrome is missing, say that the figure was not seen.

## Finish and deliver

Answer the ten questions of `references/finish.md`. That file also covers cleaning an exported SVG and
harmonizing a set of figures.

Deliver one `.svg`, named after its subject (`cache.svg`, so ids start with `fig-cache-`), where the project
keeps its images. Then two sentences: the idea, and the choice that matters most. Add the `<img src alt>`
line if it helps.

If the user asks how the figure is made, or wants to teach or publish the process, read
`references/breakdown.md` and write the step-by-step version.
