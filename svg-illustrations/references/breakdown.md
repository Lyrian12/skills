# Breakdown: showing how the figure is made

For when the user wants to learn, teach or publish the process. A breakdown starts from an empty canvas and
adds one idea at a time, until the reader knows why each line is there.

## Plan

Five to seven steps, each adding exactly one thing. The usual order: canvas and fixed objects → routes and
guides → one instance of what happens → all of them → emphasis → motion → still version and finish. A step
whose title needs an "and" is two steps.

## Files

One figure per step, cumulative: `NAME-step-1.svg`, `NAME-step-2.svg`… and `NAME.svg` for the last one. Same
viewBox in all of them, so that nothing jumps from one step to the next. In the first step, show the grid
(lines every 24 units, 0.5 wide, very pale). Render each one: a step must read on its own.

## Text

Markdown, in the user's language, with this structure:

```markdown
# NAME, step by step

**The idea to show:** one sentence.
**Inspired by** AUTHOR's [work](url), and what this figure keeps from it. (only if true)

## Step 1: Canvas and boxes

What is added, then the lines of code that matter, then why these values.

![Step 1](NAME-step-1.svg)

## What you learned

Three or four techniques that can be reused elsewhere.
```

- Explain decisions, not syntax: "the servers are 40 apart, so the figure is balanced before anything moves".
- Show only the lines that changed, never the whole file again.
- Give the arithmetic when a number comes from one: `(144 + 360) / 2 = 252`.
- Mention what was tried and dropped, when it teaches something.
- Credit any work the figure is based on, and redraw rather than copy.
