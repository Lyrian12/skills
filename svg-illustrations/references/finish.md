# Finish

Contents: the ten questions · title and description · cleaning an exported SVG · harmonizing a set · where it will live

## The ten questions

In this order. One "no" is enough to go back and fix.

1. Is the idea understood in five seconds, without a caption?
2. Does the eye land first where it should?
3. Is there nothing left to remove without losing something, and nothing left almost aligned?
4. Is what the figure says true: order, direction, proportions, names?
5. Is the text readable at real size, in both themes?
6. Is contrast at least 4.5:1 for text and 3:1 for shapes that carry meaning?
7. Does the still version explain everything without the motion?
8. Does it have a title and a description, or `aria-hidden="true"` if purely decorative?
9. Are ids prefixed and unique?
10. Did you look at the final file, after the last change?

## Title and description

`<title>` names the figure. `<desc>` says what it explains, not what it looks like: "Once an answer is in
the cache, the server is no longer asked", not "three boxes and two arrows". With `<img>`, the `alt` text
carries the same sentence.

## Cleaning an exported SVG

Redraw simple shapes with primitives on the grid: it is usually faster than repairing them, and always
better. Keep the original file until the user has seen the new one. In order: drop metadata, empty groups
and nested transforms; turn hard-coded colors into roles; turn outlined text back into `<text>`; prefix ids;
round to two decimals.

SVGO, if the project uses it: disable `cleanupIds`, `mergePaths` and `convertTransform` for an animated
file, and render again afterwards.

## Harmonizing a set

From what is seen from far to what is seen from close: size and framing, then stroke widths, then caps and
corners, then colors, then text, then motion. All figures of a document share the same viewBox width,
otherwise their lines and text display at different sizes. Then run `check.mjs` on all of them at once; it
also reports ids used twice.

## Where it will live

- **`<img>`, Markdown, README**: the default. The theme follows the reader's system. If the site has its own
  theme switch, the file can't see it: export a light and a dark file, or inline the SVG.
- **Inline in a page**: classes, `@keyframes` and variables become global. Prefix them all with `fig-NAME-`,
  or two figures will overwrite each other.
- **Email**: a PNG at twice the display size.
- **Print, PDF**: the still version, light, lines of at least 0.25 pt.
