---
name: professional-dashboards
description: "Design and implement a dashboard, admin panel or data-heavy workspace around real decisions and role-aware actions."
---

# professional dashboards

## Purpose and activation

Design and implement a dashboard, admin panel or data-heavy workspace around real decisions and role-aware actions. Use when the main decision, user role, metric definitions and data source are specified.

## Workflow

1. Choose the default decision and order sections by urgency.
2. Design captured filters, time scope and primary work queue.
3. Build loading, first-use, no-match, stale, permission and error states.
4. Verify keyboard operations and narrow-screen data access.

## Design principles

Tie every metric to a unit, time range and comparison baseline. Let the queue or trend dominate when it drives work.

## Implementation standards

Use server-side authorization and typed queries. Preserve filters and explain pagination; give charts data or a text equivalent.

## Component patterns

Collapsible navigation, filter toolbar, sortable table, bounded status badges.

## Common mistakes

Invented KPIs, chart soup, unlabeled trend axes, icon-only controls and blank states with no recovery.

## Acceptance and QA

- [ ] Users can find and act on a record.
- [ ] Filters and pagination preserve intent.
- [ ] Every key value stays discoverable on mobile.

Read [the applied example and upstream references](references/queue.md) while designing or reviewing this pattern.
