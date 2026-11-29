---
name: motion-and-interactions
description: "Specify or implement purposeful motion, feedback and reduced-motion behavior for working interfaces."
---

# motion and interactions

## Purpose and activation

Specify or implement purposeful motion, feedback and reduced-motion behavior for working interfaces. Use when a state change benefits from feedback, continuity or orientation.

## Workflow

1. List trigger, state, duration and end state.
2. Choose the cheapest animation that preserves meaning.
3. Provide a reduced-motion path and cancellation behavior.
4. Exercise rapid, interrupted and keyboard-triggered interactions.

## Design principles

Use motion to explain state, progress or origin. Keep small feedback quick and page transitions optional.

## Implementation standards

Use transform/opacity where suitable. Preserve focus, use semantic busy status, and make animated decorative layers pointer-inert.

## Component patterns

Press feedback, disclosure transition, async progress, dismissible toast.

## Common mistakes

Scroll hijacking, animation-only information, infinite decorative loops and replay after every rerender.

## Acceptance and QA

- [ ] Reduced motion retains function.
- [ ] Animation can be interrupted.
- [ ] Actions work immediately and result is announced as needed.

Read [the applied example and upstream references](references/feedback.md) while designing or reviewing this pattern.
