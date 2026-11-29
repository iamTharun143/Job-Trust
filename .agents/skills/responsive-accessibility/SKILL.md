---
name: responsive-accessibility
description: "Build or review responsive React interfaces for keyboard, touch, zoom, reading order and assistive technology."
---

# responsive accessibility

## Purpose and activation

Build or review responsive React interfaces for keyboard, touch, zoom, reading order and assistive technology. Use when the target journeys, locales and devices are identified.

## Workflow

1. Start with semantic headings and native controls.
2. Map reflow and reading order using real long copy.
3. Check keyboard, focus, contrast, zoom and reduced motion.
4. Run automated accessibility checks and manually test critical interaction semantics.

## Design principles

Use predictable order and names, visible focus, and text equivalents for state. Let content determine breakpoints.

## Implementation standards

Prefer trusted dialog and combobox primitives, enforce visible labels, and scope overflow to genuinely two-dimensional regions.

## Component patterns

Mobile drawer with focus return, form error summary, table overflow region.

## Common mistakes

Hover-only actions, low-contrast placeholders, focus hidden by sticky UI and viewport-wide overflow.

## Acceptance and QA

- [ ] No clipped critical control at required widths.
- [ ] Keyboard path is complete and focus is restored.
- [ ] Manual and automated findings are recorded separately.

Read [the applied example and upstream references](references/keyboard.md) while designing or reviewing this pattern.
