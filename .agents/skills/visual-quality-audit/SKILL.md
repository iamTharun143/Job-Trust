---
name: visual-quality-audit
description: "Audit real rendered pages with screenshots, deterministic evidence and a scored frontend rubric."
---

# visual quality audit

## Purpose and activation

Audit real rendered pages with screenshots, deterministic evidence and a scored frontend rubric. Use when the route list, data fixture policy, expected journeys and audit scope are established.

## Workflow

1. Record revision, browser, theme and test states.
2. Capture each requested viewport and run functional and accessibility checks.
3. Score by category using evidence and list severity-ranked issues.
4. Fix authorized defects and repeat equivalent checks.

## Design principles

Use screenshots to support visual claims and interaction logs for behavior. Keep unusable critical workflows visible even in a high-scoring design.

## Implementation standards

Record exact overflow, clipping, focus, contrast and performance evidence. With missing evidence, keep the score provisional.

## Component patterns

Viewport screenshot matrix, negative-flow walkthrough, before/after issue log.

## Common mistakes

Scoring unrendered views, treating axe as conformance, and averaging away blockers.

## Acceptance and QA

- [ ] All scored categories have evidence.
- [ ] Findings are reproducible.
- [ ] Target is at least 90 and critical blockers are resolved.

Read [the applied example and upstream references](references/evidence.md) while designing or reviewing this pattern.
