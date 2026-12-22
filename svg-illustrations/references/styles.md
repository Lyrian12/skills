# Styles

Read this only when ink line isn't the right answer: the user asked for something else, or the document
already has a style. An existing family always wins over a preference.

| Context | Fits | Avoid |
|---|---|---|
| technical documentation | ink line, duotone, blueprint | realism, paper cut |
| teaching | ink line, duotone, outline and fill | glass, geometry |
| product home page | flat, duotone, realism for one central object | sketch, blueprint |
| an idea in progress | sketch, ink line | realism |
| developer culture | glyph, pixel, ink line | paper cut |
| editorial article | paper cut, flat, sketch | blueprint |

How to build each one:

- **Ink line** (default): no fill, two or three weights, round caps; `butt` and `miter` for an engineer's line.
- **Duotone**: ink, one accent, and their tints. The easiest way to keep a series consistent.
- **Flat**: no outlines. Volume comes from three shades of one hue: light on top, medium left, dark right.
- **Outline and fill**: pale fills, the same thick outline everywhere. One different outline ruins it.
- **Blueprint**: thin white lines on blue, hidden edges dashed, dimensions. The dimensions must be true.
- **Sketch**: `feTurbulence` (baseFrequency 0.04) into `feDisplacementMap` (scale 2–4), hatching. Apply it to
  shapes, not to text.
- **Glyph**: monospace characters on a computed grid, density giving the value.
- **Geometry**: primary shapes, primary colors, thick black outlines.
- **Glass**: translucent faces, back edges visible. For one object only, since overlaps blur the shapes.
- **Realism**: one light source, a gradient per face, a soft cast shadow and a darker contact shadow. One
  inconsistent shadow breaks it.
- **Pixel**: `rect`s on a regular grid with `shape-rendering="crispEdges"`.
- **Paper cut**: a small `feDropShadow` per layer, slightly desaturated colors.

**Isometry** is a projection, not a style, and combines with all of them. Axes at 30° from the horizontal,
lengths unchanged: `X = (x − y) · 0.866`, `Y = (x + y) · 0.5 − z`. Compute the points with a script and draw
from back to front.

Whatever the style, the figure stays clean, ordered and hierarchical: one idea, one thing seen first, the grid,
real text sizes, both themes, and looking at the render.
