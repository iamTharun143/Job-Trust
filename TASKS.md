# JobTrust development tracker

Update a checkbox after its outcome is verified. Record the command or workflow, date, result and any blocker in the verification log. The detailed milestones and dependencies are in [PLAN.md](PLAN.md).

## Planning

- [x] Read the complete master PRD and inspect the workspace.
- [x] Check tool availability and document local/hosted Supabase paths.
- [x] Record architecture, folder structure, schema, permissions and milestones.
- [x] Review the plan with the project owner before development.

## Phase 1 — Project foundation

- [x] Initialize the Next.js App Router repo in the current workspace and initialize local Git.
- [x] Add strict TypeScript, Tailwind CSS, shadcn/ui, Lucide, React Hook Form and Zod.
- [x] Pin compatible versions, commit the npm lockfile, and add scripts for lint, typecheck, test, E2E and build.
- [x] Add env validation, server/client separation, placeholders, gitignore and no-credentials capability handling.
- [x] Build shared layout, responsive navigation components, design tokens and state components.

- [x] Build the landing, account, scanner, verification, recruiter, dashboard, reports, settings and moderation screens. Add validation, error/loading/empty states, dark mode and labeled local previews.
- [x] Start the local server and verify the Phase 1 frontend in Chromium at 360, 768 and 1440 px. Inspect the landing and scanner screenshots, and check navigation and appearance by keyboard.

The initial scanner and development-only domain lookup are available. Real authentication requires Supabase credentials. Scan history, report persistence, moderation writes, audit events and account deletion remain in their database phases.

## Phase 2 — Deterministic guest scanner

- [ ] Implement shared schemas, body bounds, text normalization, tested English/Tamil contextual rules and server-side privacy redaction.
- [ ] Implement versioned findings and checks, exact weights, deduplication, category caps, overrides, bands and insufficient evidence handling.
- [ ] Wire the landing page, scanner, result, safe redacted copy, health route and deterministic fallback.
- [ ] Add labeled fictional examples with reserved domains and avoid logging or retaining raw guest offers.

## Phase 3 — Domain evidence

- [ ] Add validated domain parsing and registrable-domain comparison.
- [ ] Add real MX/A/AAAA checks and optional bounded RDAP; handle unavailable, no-record and unsupported cases.
- [ ] Ship the verify form and API with source, timestamp, scope and limitations.
- [ ] Enforce outbound boundaries, per-provider and overall time budgets, and add provider tests.

## Phase 4 — Supabase, auth and private user data

- [ ] Pin the CLI, configure the development stack, and apply migrations for all P0 tables, indexes, RLS, grants and hardened functions.
- [ ] Implement SSR sessions, verification, sign-in/out, safe auth callback, password recovery and expiry states.
- [ ] Implement shared atomic limits with pseudonymous keys, expiry/cleanup and retry responses.
- [ ] Issue expiring redacted save tokens and implement verified, idempotent save with guest-to-account handoff.
- [ ] Implement owner-only history, detail, delete, redacted text export and dashboard counts.
- [ ] Implement settings, privacy controls and account deletion with recent auth and tested cascade policy.
- [ ] Verify the permission matrix against a real Supabase test environment.

## Phase 5 — Reporting and moderation

- [ ] Implement private authenticated report submission, sanitization, status and withdrawal.
- [ ] Implement filtered and paginated approved public summaries with self-report disclaimer.
- [ ] Implement staff queue, moderation decisions, reasons, transactional publish/unpublish and append-only audit.
- [ ] Implement authorized counts and integration status without secrets.
- [ ] Verify role elevation is operator-only and test privacy/authorization at both HTTP and database layers.

## Phase 6 — Language, accessibility and help

- [ ] Complete English/Tamil critical screens, labels, evidence, forms, errors, safety guidance and language preferences.
- [ ] Verify contrast, keyboard navigation, focus, announcements, reduced motion and 360/768/1440 px layouts.
- [ ] Finish loading, retry, empty, session-expiry and error states, plus desktop sidebar and mobile drawer.
- [ ] Ship privacy, terms and help pages. Verify official India cyberfraud portal and helpline guidance.

## Phase 7 — P0 verification and handoff

- [ ] Run ESLint, typecheck, Vitest, database policy tests, Playwright and production build. Record actual results.
- [ ] Add GitHub Actions for lint, typecheck, tests and build, with real E2E configuration where available.
- [ ] Finish README, architecture/ERD, threat model, competitor research and portfolio docs.
- [ ] Document local/hosted Supabase, role bootstrap, safe seeds, env vars, Vercel, auth redirects, backup/restore and troubleshooting.
- [ ] Verify the repo contains no secrets, production contains no demo reports or fake metrics, and no core UI controls are dead.
- [ ] Document release prerequisites and any unverified flows. Obtain authorization for an actual deployment if requested.

## Phase 8 — P1 after P0 passes

- [ ] Add configured AI explanations with redaction, consent, validated structure and deterministic fallback.
- [ ] Add privacy-preserving screenshot/PDF extraction with type/size/page limits, edit preview and confirmation.
- [ ] Add report bookmarks and redacted browser print/PDF.
- [ ] Add configured Google OAuth, real aggregate charts and an optional reputation provider with consent.
- [ ] Verify P1 failure and disabled paths, and record unfinished items.

## PRD §10 acceptance cases

| Cases | Verification |
| --- | --- |
| a–d | [x] Normal detailed offer, payment solicitation, OTP solicitation and correctly ignored negation. |
| e–i | [ ] Domain mismatch, timeout with zero added risk, scant input, Tamil payment signal and repeated-signal deduplication. |
| j–k | [ ] Untrusted content cannot affect AI control or deterministic scoring; missing AI key preserves deterministic output. |
| l–m | [ ] Guest and cross-user private access denied; ordinary user cannot edit roles. |
| n–o | [ ] Pending report stays private; moderation sanitizes and unpublishes atomically. |
| p–q | [ ] Invalid/internal URLs never fetched; sign-up, sign-in, reset, mobile and keyboard journeys. |
| r–s | [ ] Expired/tampered save token rejected; concurrent rate limiting and retry response behave correctly. |
| t | [ ] Account deletion and the specified cascade and audit behavior. |

## Verification log

| Date | Check | Result |
| --- | --- | --- |
| 2026-11-26 | Workspace, required development tools and master PRD checked | Workspace initially contained only the PRD. Node, npm, npx and Git ran. The Supabase CLI and local container runtime were not found in the checks. Application tests await development. |
| 2026-11-27 | npm run lint, npm run typecheck, npm test and npm run build | Passed. Eight Vitest tests covered example scoring, negation, deduplication, tested Tamil wording, domain parsing and redaction. The optimized production build completed. |
| 2026-11-27 | npm run test:e2e and targeted dark-mode axe run | Eight Chromium tests passed. Layouts checked at 360, 768 and 1440 px. The landing and scanner had no axe findings in the selected A/AA checks in light or dark mode. |
| 2026-11-27 | Local health, DNS and configuration check | The dev server responded at http://localhost:3000. The system resolver returned an address for iana.org. Direct DNS was unavailable in this environment, so unresolved records were labeled unavailable. Supabase was unconfigured, so account screens were tested in their disconnected state. |
| 2026-11-27 | Development environment | The H: drive ran out of space during dependency installation. The incomplete install was cleaned up. Dependencies, the browser and build caches were installed on C:, with source and lockfile preserved in the H: workspace. Webpack dev mode resolved repeated reloads during browser testing. |
