# Composition

Contents: choosing · the nine compositions · code patterns · weak and strong

## Choosing

Name the nature of the subject first; the form follows.

| The subject is | Look at |
|---|---|
| a flow, a queue, traffic | lanes, sequence |
| a process with steps | sequence, cycle |
| a mechanism, cause and effect | sequence, annotations |
| a hierarchy, a decision | tree |
| a system around a core | radial |
| layers, an architecture | exploded view |
| a change, an improvement | before/after |
| the effect of one parameter | small multiples |
| the parts of one object | annotations |

Turn SVG down for photos, textures, thousands of elements, rotating 3D or long text, and suggest an
image, canvas or WebGL instead.

## The nine compositions

- **Lanes.** Parallel dashed lines along which things travel. For comparing routes: the eye reads the
  differences from top to bottom, so every lane starts and ends at the same x.
- **Sequence.** Equal boxes, equal gaps, arrows left to right. The step that matters is the solid one.
  Beyond five steps, group them or wrap to a second row.
- **Tree.** Root at the top, one row per level, S-shaped links leaving and arriving vertically. Leave
  an unbalanced tree unbalanced: that is information.
- **Radial.** A center and satellites at equal angles, computed with cos and sin, never by eye.
- **Exploded view.** Layers pulled apart, with dashed lines showing where they fit together.
- **Before/after.** Two states, same size, same framing. What doesn't change is identical to the unit,
  so that only the change stands out.
- **Small multiples.** The same small figure, one variable changing, one shared scale. A different
  scale makes the comparison lie.
- **Annotations.** One object, notes around it on a common edge, thin leaders that start at a precise
  point and never cross.
- **Cycle.** Steps on a circle joined by arrows. Mark the starting point, or nobody knows where to enter.

## Code patterns

**Positions first.** Put the plan in a comment at the top of the file, and derive everything from it:

```svg
<!-- browser 24-168, cache 296-392, server 520-616: equal gaps of 128 -->
```

With many repeated elements, write a short script with an array and a loop that prints the SVG, rather
than typing coordinates.

**Draw around the origin, place with a group.** `<g transform="translate(264 80)">` makes the part
reusable, and lets it rotate around its own center.

**Repeat with `symbol` and `use`.** Change one, change all.

**S-shaped link.** Both control points at the midpoint, one at the height of each end, so the link
leaves and arrives straight: `M x1 y1 C mid y1 mid y2 x2 y2`. Swap the axes in a tree.

**Arrows.** Use the template's marker, once per file. End the line 4 to 6 units before its target, so that
the tip breathes instead of touching the outline. Labels go beside the arrow, 8 units away, or on it
with a halo.

**Hide lines behind boxes.** Draw links first, then shapes of class `object`, which are filled with paper.

## Weak and strong

"How a cache works."

- Weak: client, cache, server and database as four boxes in a row, six identical arrows numbered 1 to 6, a
  legend. Everything has the same weight, so the reader decodes the figure like a text.
- Better: the same boxes on two lanes, "first time" and "next times", with the unused stretch dashed. The
  difference is now drawn, but the figure still speaks through its labels.
- Strong (`assets/example-cache.svg`): real objects, and one continuous line per trip. The first loops all the
  way to the server; the next one turns around at the cache. The short loop *is* the idea, and the cache is the
  only solid shape.
