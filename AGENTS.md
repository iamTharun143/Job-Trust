# JobTrust repository conventions

- Treat [JobTrust_Master_PRD.md](JobTrust_Master_PRD.md) as the product requirements. Preserve that file. Use [PLAN.md](PLAN.md) for architecture and milestones and [TASKS.md](TASKS.md) for verified progress.
- Keep the app in a single Next.js App Router project with strict TypeScript, Tailwind CSS, shadcn/ui and npm. Commit the lockfile. Share Zod contracts across form and API boundaries.
- Keep roles, score computation, redaction, integrations and credentials server-side. Keep ordinary database operations in the authenticated user's context. Validate authorization and ownership at each privileged boundary. Add schema changes through ordered Supabase migrations.
- Keep raw offers and personal data out of persistent guest state, logs, analytics and public reports. Render untrusted content as text. Ensure missing providers have accurate unavailable states. Use fictional, labeled fixtures in test or explicitly opted-in demo contexts.
- Maintain English and Tamil critical journeys with accessible components. Test user-visible changes at their normal entry points. Record actual lint, typecheck, unit, policy, E2E and build results and distinguish unfinished work in the tracker.
