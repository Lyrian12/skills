# Motion

Contents: before animating · rest state first · the loop · values · drawing a line · moving along a path · craft · traps

## Before animating

Write the scene as a storyboard, with seconds: what appears, what happens, how long the result stays,
how it starts again. Then the timeline, then the code. One important action at a time, because in a
still page whatever moves is seen first.

The sentence to be able to finish: "the dot moves in order to show that ___". If you can't, stay still.

## Rest state first

Write the complete, still figure as the normal CSS. Put hidden or shifted states **only inside
`@keyframes`**. Turning animations off then reveals the full figure, with nothing to restore:

```css
.trace { stroke-dasharray: 1 2; animation: draw 12s infinite both; }   /* no dashoffset here */
@keyframes draw {
  0%, 4%    { stroke-dashoffset: 1; opacity: 1; animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1); }
  17%, 83%  { stroke-dashoffset: 0; opacity: 1; animation-timing-function: ease-in; }
  91%       { stroke-dashoffset: -1; opacity: 1; }
  92%, 100% { stroke-dashoffset: -1; opacity: 0; }
}
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
```

The rest state is the most informative moment, not the first frame, which is often empty.

## The loop

One shared cycle for every element, so nothing drifts: `animation: NAME 12s infinite both`, and all
timings as percentages of it (on 12 s, 1 s = 8.33%). Four phases:

1. build, about 3 s
2. hold, the longest: this is when people actually read
3. leave, about 1 s
4. empty, about 1 s, so the restart is legible

A continuous flow (a queue, traffic) has no phases. Loop it seamlessly instead, and offset the elements
with negative delays so that the first frame is already populated. 6 to 15 s suits most figures.

## Values

| Movement | Duration | Curve |
|---|---|---|
| travel between two visible points | by distance, same speed for all | `cubic-bezier(0.45, 0, 0.55, 1)` |
| entering | 300–600 ms | `ease-out` |
| leaving | 200–400 ms | `ease-in` |
| a line being drawn | 0.8–2 s | `cubic-bezier(0.45, 0, 0.55, 1)` |
| arriving with weight | 400–600 ms | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| continuous rotation or flow | | `linear` |

Offset elements that appear together by 40–120 ms. A timing function written inside a keyframe applies
to the stretch that starts there.

## Drawing a line

`pathLength="1"` on the path, then the keyframes above. Lengths become fractions, so nothing has to be
measured. Write `stroke-dasharray: 1 2`, not `1`: with round caps, a gap of 1 leaves a dot at the end of
the line while it should be invisible. To erase, continue to `-1`: the ink leaves the way it came.

A dashed line can't be drawn this way, since its dashes are already in use. Fade it in, or reveal it with
a mask.

## Moving along a path

Straight line: `transform: translate()` in CSS keyframes. Prefer it, because CSS obeys reduced motion.

Curve: `<animateMotion>`, with the element drawn around (0, 0):

```svg
<g class="live">
  <circle r="5" class="solid">
    <animateMotion dur="12s" repeatCount="indefinite" calcMode="spline"
      path="M144 80C252 80 252 40 360 40"
      keyPoints="0;0;1;1" keyTimes="0;0.2;0.37;1"
      keySplines="0 0 1 1;0.45 0 0.55 1;0 0 1 1" />
  </circle>
</g>
<circle class="solid still" cx="360" cy="40" r="5" />
```

SMIL ignores reduced motion, so it always comes with a still copy:

```css
.still { display: none; }
@media (prefers-reduced-motion: reduce) { .live { display: none; } .still { display: inline; } }
```

`keyTimes` are instants, `keyPoints` positions along the path (0 to 1), `keySplines` one curve per
interval, so there is one fewer of them.

## Craft

- The static drawing stays put, and only what happens moves. In `assets/example-cache.svg` one dot travels, and
  the copy appears at the instant the dot comes back through the cache: the cause is visible.
- Same speed for the same kind of thing: duration = length / speed. A longer trip then *takes* longer, and that
  is often the whole explanation.
- Leave half a second of rest between two events, or the second one isn't noticed.
- Never animate the labels people are reading.

## Traps

- **Turning or scaling in place** needs `transform-box: fill-box; transform-origin: center`. Otherwise
  the element orbits the corner of the viewBox.
- **A CSS `transform` replaces the `transform` attribute.** Place with an outer `<g transform>`, animate
  an inner element.
- **Animate `transform`, `opacity` and `stroke-dashoffset`.** Animated filters and blurs stutter on phones.
- **Check several instants**, chosen from the storyboard: during the build, the hold and the exit
  (`--at 1.5,6,11`).
