---
name: design-system-architecture
description: "Create or evolve tokens, reusable component contracts and theme boundaries in a React or Tailwind design system."
---

# design system architecture

## Purpose and activation

Create or evolve tokens, reusable component contracts and theme boundaries in a React or Tailwind design system. Use when repeated patterns or inconsistent theme/interaction behavior justify a shared contract.

## Workflow

1. Inventory variants and state overlap.
2. Map primitive, semantic and component tokens.
3. Define typed variants and composition slots.
4. Test theme pairs, focus, disabled and destructive states.

## Design principles

Use semantic roles for text, surfaces, focus and status; assign primitive values only in theme definitions.

## Implementation standards

Keep static markup on the server when practical; put interactivity at the smallest client boundary. Use named variants and native semantics.

## Component patterns

Button intent/size matrix, form field slots, provider-scoped theme.

## Common mistakes

Raw hex colors in component instances, mega-components, duplicated focus logic and hidden state differences.

## Acceptance and QA

- [ ] Minimum two real call sites justify abstraction.
- [ ] Theme contrast and focus pass.
- [ ] Type contracts prevent invalid combinations.

Read [the applied example and upstream references](references/tokens.md) while designing or reviewing this pattern.
