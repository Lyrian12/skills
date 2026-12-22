# Craft

What turns a correct diagram into an illustration.

Contents: let the drawing carry the idea · draw the thing · showing the inside · three levels · spacing ·
optical corrections · words · amateur signs and their fixes

## Let the drawing carry the idea

Before choosing objects, find the visual property that *is* the idea. The labels then only confirm it.

| The idea | The property | Example |
|---|---|---|
| faster, shorter, cheaper | length of the path | `example-cache`: the first trip is a long loop, the next ones turn around early |
| fits, matches, agrees | alignment | `example-lock`: with the right key, every cut falls on one line |
| on top of, depends on | stacking | `example-layers`: one thin solid slab on three shared ones |
| waits, piles up | accumulation in a container | squares lined up in a tray |
| missing, avoided, not needed | a gap, a dashed stretch | the part of the route nobody travels |
| many against one | repetition and count | six keycaps, one call |
| bigger, more expensive | area or height, in true proportion | |
| the same thing, seen from elsewhere | one motif repeated, one thing changing | `example-moon`: the same half is always lit, only the viewpoint turns |
| repeats, feeds back | a closed loop | |
| turns into | same framing, one difference | |

If no property comes to mind, the sentence of step 1 is still too vague. "How DNS works" can't be drawn;
"your question climbs from server to server until one knows the answer" can.

## Draw the thing

Use the object itself, or the most concrete object that stands for it: a page with a folded corner rather
than a box named "file". A plain box remains right when the thing really is a container.

Build each object in three passes:

1. **Silhouette**: one closed outline, class `object`, recognizable when filled in black.
2. **Construction**: the one to three `detail` lines that say what it is. A browser is its title bar and
   three dots; a database, its bands; a package, its tape.
3. **Contents**: a few `hair` lines or one `tint` block. Vary their length: 32, 24, 30, 16 looks like text,
   four equal lines look like a grid.

Then stop. Spend the detail where the explanation happens. In the lock, springs and cuts are drawn because
they are the mechanism, and the rest of the case is left empty.

All the objects share one viewpoint: all from the front, or all in isometry. Mixing them breaks the space (in
`parts.svg`, `package` is the only isometric one, so don't put it next to a server seen from the front).
Objects of the same level share a height or a baseline.

## Showing the inside

- **Cutaway.** Remove the front. Solid matter gets `tint`, cavities stay `paper`, moving parts are drawn in full.
- **Exploded view.** Separate the layers along one axis by equal steps. `guide` lines on the outer edges show
  where they fit. Put the details in the part that stays visible, not hidden under the layer above.
- **Isometry.** `X = cx + (x − y) · 0.866`, `Y = z + (x + y) · 0.5`. Compute every point, including the drawings
  on the faces; don't use a skewed `transform`, which distorts the line weight. Top face `paper`, right side
  `tint`, left side `paper`.
- **Overlap.** A thing in front hides what is behind: draw back to front, with filled shapes. A line passing
  behind an object says "goes through" without an arrow.

## Three levels

1. **Seen first**: the solid shape, or the only thing that breaks a regular pattern. It must be the idea.
2. **Structure**: outlines and names. It answers "where am I?".
3. **Whisper**: hairlines, guides, notes. Discovered on a second reading, never needed to understand.

Neighboring levels must differ clearly: 2.5 against 1.75 alone goes unnoticed, solid against outline doesn't. If two things
compete for the first level, one of them is wrong. A whole figure is usually 4 to 12% ink; beyond 20% it feels heavy.

## Spacing

One scale: 4, 8, 16, 24, 40, 64, 96, 128.

- Inside a group, small steps; between groups, at least twice as much. Distance is what says "these belong
  together", better than any frame.
- Equal gaps between equal things. If a gap is larger, it must mean something.
- Three or four vertical axes are enough for a whole figure. Align a label with its object, by its center or
  by its left edge, and use the same choice everywhere.
- Leave empty space whole. One large quiet zone looks intentional, crumbs of space look like leftovers.

## Optical corrections

The eye is not a ruler. After the grid, adjust:

- A circle or a diamond looks smaller than a square of the same height: draw it 6 to 10% larger.
- Text centered on a shape: baseline at the center plus a third of the font size (15 → +5, 13 → +4).
- A shape with a heavier side looks off-center: shift it slightly towards the lighter side.
- An arrow or a line stops 4 to 6 before its target. Touching looks like an accident.
- Rounded corners of nested shapes: inner radius = outer radius − the distance between them.
- One continuous line that turns around reads better than two opposite arrows.

## Words

- The name says what it is, the note says what it does here: "Cache" / "keeps a copy".
- Parallel notes have parallel grammar: three verbs, or three nouns, not a mix.
- Words on the drawing replace the legend. A legend sends the eye back and forth.
- If a note repeats what the drawing shows, delete it.

## Amateur signs and their fixes

| Sign | Fix |
|---|---|
| boxes with names in them | draw the objects, names underneath |
| every shape the same weight | one solid, the rest outlined, the contents pale |
| numbered arrows, 1 to 6 | one path, or fewer steps |
| arrows everywhere | position and order already say it; keep the arrows that surprise |
| labels scattered around | one baseline or one column for all of them |
| a frame around each group | remove the frames, increase the gap |
| icons of mixed styles | redraw them with the template's classes |
| space filled because it was empty | shrink the viewBox, or leave it |
| decoration: shadows, gradients, sparkles | remove |
| a title inside the figure | leave it to the page's caption |
