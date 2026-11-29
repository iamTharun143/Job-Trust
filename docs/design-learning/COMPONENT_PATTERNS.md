# Component patterns

| Component | Contract and implementation | Verify |
| --- | --- | --- |
| Navigation and sidebar | Use real links, `aria-current`, stable labels, desktop collapse and a named mobile drawer. Preserve active route, scroll and filters. | Keyboard reaches active and collapsed items. The drawer returns focus and does not hide the main action. |
| Dialog | Use a native or established primitive with title, focus management, Escape and focus return. Use alert dialog for destructive decisions. | Tab stays in a modal; dismissal and cancellation preserve work. |
| Form | Use persistent labels, shared TypeScript/Zod shapes, server validation, inline errors wired through `aria-describedby`, and a summary for multiple failures. | Invalid input keeps values and presents actionable errors. Pending blocks duplicate submission. |
| Search and filters | Use labeled search, URL state when shareable, and explicit clear/reset. Ignore out-of-order results. | Keyboard selection, reload, back/forward, and no-match behavior work. |
| Table and chart | Keep native table semantics where possible, name sortable columns, expose sort state and pagination, allow scoped overflow. Expose meaningful chart summaries or a data table. | Units and filtering remain clear at small widths. Screen readers can find values without hover. |
| Loading and empty | Reserve dimensions for skeletons, mark the owning region busy, distinguish initial empty, no matches, unavailable and permission denied. | Completion, retry and next actions are apparent. Announcements are sparing. |
| Errors and toasts | Keep durable field/action messages at their origin. Announce non-urgent outcomes politely. Reserve assertive announcements for urgent failures. | Dismissal, timeout and undo are usable by keyboard and touch. |
| Onboarding | Make progress visible, introduce one goal at a time, support back, resumption, and skip where appropriate. | A returning user can resume without losing data or repeating a completed step. |

## Composition and performance

Keep data access and authorization in server boundaries. Make interactive islands small and typed. Avoid shipping server-only configuration to client bundles. Map named variants to semantic CSS variables, and prefer CSS for layout and simple transitions. Use responsive image sizes and stable intrinsic dimensions. Test at least Chromium and a second browser engine when available; record anything untested.

```tsx
type SaveStatus = "idle" | "saving" | "saved" | "failed"

export function SaveFeedback({ status }: { status: SaveStatus }) {
  const text = { idle: "", saving: "Saving changes", saved: "Changes saved", failed: "Save failed. Try again." }
  return <p role="status">{text[status]}</p>
}
```

Keep the retry button next to the editable content. Screen readers receive the status even when optional motion is disabled.
