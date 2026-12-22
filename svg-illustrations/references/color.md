# Color

Contents: the ink palette · adding a signal · categories and scales · another palette

## The ink palette (default)

Colors are roles, written as CSS variables on the root, and the dark version redefines them.

| Role | Light | Dark | Contrast on paper | Use |
|---|---|---|---|---|
| `--paper` | `#ffffff` | `#080808` | | background, inside of shapes, halos |
| `--ink` | `#080808` | `#ffffff` | 20:1 | outlines, emphasis, main text |
| `--label` | `#4f4f4f` | `#bcbcbc` | 8.2 / 10.5 | secondary text |
| `--guide` | `#7e7e7e` | `#7d7d7d` | 4.1 / 4.9 | dashed guides; not small text |
| `--hair` | `#b4b4b4` | `#565656` | 2.1 / 2.7 | contents, texture; must never carry meaning alone |
| `--tint` | `#f0f0f0` | `#1e1e1e` | 1.1 / 1.2 | shaded sides, solid matter in a cutaway; same limit |

For an intermediate grey that follows both themes: `color-mix(in oklab, var(--ink) 35%, var(--paper))`.

## Adding a signal

Only when color says something that weight, dashes or position can't. Then use one, on one or two
elements. These values were measured to reach 4.5:1 on paper in both themes, so they also work for text:

| Meaning | Light | Dark |
|---|---|---|
| `--signal`, attention | `#0b72d0` | `#41a4ff` |
| `--good`, passes | `#1f8354` | `#30a46c` |
| `--bad`, fails | `#d13438` | `#ff6369` |

About one man in twelve confuses red and green, so a check mark, a cross, a dash or a word always
doubles the color. Test: the figure still reads in greyscale.

## Categories and scales

- Unordered categories: Okabe-Ito (`#E69F00 #56B4E9 #009E73 #F0E442 #0072B2 #D55E00 #CC79A7 #000000`),
  built for color-blind readers. Beyond four, label the elements directly.
- Continuous values: tints of ink, or Viridis (`#440154 #3b528b #21918c #5ec962 #fde725`).

## Another palette

If the project has its own colors, map them onto the same roles and keep the variable names. Compute the
contrast of each pair: 4.5:1 for text, 3:1 for shapes that carry meaning. Dark mode is not an inversion:
paper becomes a very dark grey, ink an off-white, and the accent gets lighter.

A warm alternative that is already checked, paper and terracotta (the accent is for shapes and large text only):
light `#fbfaf6 / #1d1c1a / #f3efe6 / #c25b38`, dark `#161513 / #ece8df / #2a2825 / #e07a55`
(paper / ink / tint / accent).
