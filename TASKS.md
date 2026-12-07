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

Phase 1 established the guest entry points, account screens, and fictional previews. Current verification is listed below.

## Phase 2 — Deterministic guest scanner

- [x] Implement shared schemas, body bounds, text normalization, tested English/Tamil contextual rules and server-side privacy redaction.
- [x] Implement versioned findings and checks, exact weights, deduplication, category caps, overrides, bands and insufficient evidence handling.
- [x] Wire the landing page, scanner, result, safe redacted copy, health route and deterministic fallback.
- [x] Add labeled fictional examples with reserved domains and avoid logging or retaining raw guest offers.

## Phase 3 — Domain evidence

- [x] Add validated domain parsing and registrable-domain comparison.
- [x] Add real MX/A/AAAA checks and optional bounded RDAP; handle unavailable, no-record and unsupported cases.
- [x] Ship the verify form and API with source, timestamp, scope and limitations.
- [x] Enforce outbound boundaries, per-provider and overall time budgets, and add provider tests.

The verifier and scanner return explicit DNS and registration statuses. Tests exercise RDAP response handling with controlled registry responses. A real RDAP request still needs an enabled provider and network verification.

## Phase 4 — Supabase, auth and private user data

- [x] Pin the CLI, configure the development setup, and apply the four P0 migrations to the hosted Supabase project.
- [ ] Implement SSR sessions, verification, sign-in/out, safe auth callback, password recovery and expiry states.
- [x] Implement shared atomic limits with pseudonymous keys, expiry/cleanup and retry responses.
- [x] Issue expiring redacted save tokens and implement verified, idempotent save with guest-to-account handoff.
- [ ] Verify the remaining history controls. Hosted checks passed for owner-only history, details and deletion. Redacted text export and dashboard counts still need targeted verification.
- [x] Implement settings, privacy controls and account deletion with recent auth and tested cascade policy.
- [ ] Verify the permission matrix against a real Supabase test environment.

Supabase CLI 3.4.0 is pinned in commands and CI. All four migrations ran in embedded PostgreSQL and were applied to the hosted project through the SQL Editor. Hosted Chromium checks passed for valid sign-in, sign-out, guest scan handoff, saved scans, account deletion and cross-user access restrictions. Hosted registration, email confirmation and password recovery still need an eligible test inbox. The complete pgTAP permission suite remains pending through the Supabase CLI.

## Phase 5 — Reporting and moderation

- [x] Implement private authenticated report submission, sanitization, status and withdrawal.
- [ ] Implement filtered and paginated approved public summaries with self-report disclaimer.
- [x] Implement staff queue, moderation decisions, reasons, transactional publish/unpublish and append-only audit.
- [ ] Implement authorized counts and integration status without secrets.
- [x] Verify role elevation is operator-only and test privacy/authorization at both HTTP and database layers.

The hosted suite verified submission, pending visibility, admin approval and rejection, sanitized publication, withdrawal and its audit entry. It also verified that a second account could neither read another account's reports through PostgREST nor access moderation or assign itself a privileged role. Public filtering, pagination and staff counts still need targeted browser checks.

## Phase 6 — Language, accessibility and help

- [x] Complete English/Tamil critical screens, labels, evidence, forms, errors, safety guidance and language preferences.
- [ ] Verify contrast, keyboard navigation, focus, announcements, reduced motion and 360/768/1440 px layouts.
- [x] Finish loading, retry, empty, session-expiry and error states, plus desktop sidebar and mobile drawer.
- [x] Ship privacy, terms and help pages. Verify official India cyberfraud portal and helpline guidance.

Tamil guest scanning and language persistence passed in Chromium. Keyboard navigation, selected axe rules, and 360, 768 and 1440 px layout checks passed. Full manual accessibility review and signed-in checks remain pending. Official India reporting guidance was checked on the [National Cyber Crime Reporting Portal](https://cybercrime.gov.in/Webform/Crime_NodalGrivanceList.aspx).

## Phase 7 — P0 verification and handoff

- [ ] Run ESLint, typecheck, Vitest, database policy tests, Playwright and production build. Record actual results.
- [x] Add GitHub Actions for lint, typecheck, tests and build, with real E2E configuration where available.
- [x] Finish README, architecture/ERD, threat model, competitor research and portfolio docs.
- [x] Document local/hosted Supabase, role bootstrap, safe seeds, env vars, Vercel, auth redirects, backup/restore and troubleshooting.
- [ ] Verify the repo contains no secrets, production contains no demo reports or fake metrics, and no core UI controls are dead.
- [ ] Document release prerequisites and any unverified flows. Obtain authorization for an actual deployment if requested.

CI configuration is present. The hosted browser suite verified the core account workflows except email delivery and the confirmation and reset links. The Supabase CLI policy suite and staging release checklist remain open.

## Phase 8 — P1 after P0 passes

- [x] Add configured Groq explanations with redaction, consent, validated structure and deterministic fallback.
- [ ] Add privacy-preserving screenshot/PDF extraction with type/size/page limits, edit preview and confirmation.
- [ ] Add report bookmarks and redacted browser print/PDF.
- [ ] Add configured Google OAuth, real aggregate charts and an optional reputation provider with consent.
- [ ] Verify P1 failure and disabled paths, and record unfinished items.

## Groq AI verification

- [x] Validate a Groq connection and confirm the configured Free-plan model is available.
- [x] Verify live browser explanations for a genuine-looking job description, a suspicious recruiter message, and a fictional Tamil internship offer.
- [x] Verify explicit consent, evidence minimization, category and warning grounding, response validation, bilingual UI, privacy-safe logging, bounded requests and deterministic fallback.
- [x] Verify the production browser bundles with a fictional Groq key and keep the real key in Git-ignored local configuration.
- [x] Exercise the shared Groq quota end to end against the migrated hosted Supabase stack.

## PRD §10 acceptance cases

| Cases | Verification |
| --- | --- |
| a–d | [x] Normal detailed offer, payment solicitation, OTP solicitation and correctly ignored negation. |
| e–i | [x] Domain mismatch, timeout with zero added risk, scant input, Tamil payment signal and repeated-signal deduplication. |
| j–k | [x] Instructions embedded in offers leave deterministic scoring intact and missing AI credentials show unavailable. |
| l–m | [x] Embedded SQL and hosted HTTP/PostgREST checks passed guest, cross-user and role restrictions. |
| n–o | [x] Embedded SQL passed publication, rollback and unpublish. Hosted browser/API checks passed pending, approved, rejected and withdrawn visibility and summary redaction. |
| p–q | [ ] Invalid/internal outbound tests, mobile, keyboard, hosted sign-in and sign-out passed. Hosted sign-up, confirmation and reset remain pending. |
| r–s | [x] Expiry, tamper and retry metadata tests passed. Hosted concurrent HTTP checks returned HTTP 429 with Retry-After, and authenticated scan saving passed. |
| t | [x] Embedded PostgreSQL passed account cascades and audit reference clearing. A disposable hosted account was deleted through JobTrust and its session lost private access. |

## Verification log

| Date | Check | Result |
| --- | --- | --- |
| 2026-11-28 | Reference-led Midnight frontend redesign | Checkpoint `f0a7f07`. ESLint, TypeScript, 33 Vitest tests and production build passed. Chromium passed 75 layout combinations and 24 Tamil checks with no overflow, plus 16 scoped axe runs. The live fictional scan returned 50 with Groq and rules alone. Hosted account and local pgTAP verification remain open for this revision. See [DESIGN_REPORT.md](DESIGN_REPORT.md). |
| 2026-11-28 | JobTrust frontend redesign | Created local checkpoint `c49e71b`. ESLint, TypeScript, 33 Vitest tests and the production build passed. Chromium verified 104 route/theme/width combinations, with zero overflow and zero selected axe violations in 16 audits. The real scanner returned 50 for the same fictional offer before and after. See [DESIGN_REPORT.md](DESIGN_REPORT.md) for visual comparisons, browser regressions and release gates. |
| 2026-11-26 | Workspace, required development tools and master PRD checked | Workspace initially contained only the PRD. Node, npm, npx and Git ran. The Supabase CLI and local container runtime were not found in the checks. Application tests await development. |
| 2026-11-27 | npm run lint, npm run typecheck, npm test and npm run build | Passed. Eight Vitest tests covered example scoring, negation, deduplication, tested Tamil wording, domain parsing and redaction. The optimized production build completed. |
| 2026-11-27 | npm run test:e2e and targeted dark-mode axe run | Eight Chromium tests passed. Layouts checked at 360, 768 and 1440 px. The landing and scanner had no axe findings in the selected A/AA checks in light or dark mode. |
| 2026-11-27 | Local health, DNS and configuration check | The dev server responded at http://localhost:3000. The system resolver returned an address for iana.org. Direct DNS was unavailable in this environment, so unresolved records were labeled unavailable. Supabase was unconfigured, so account screens were tested in their disconnected state. |
| 2026-11-27 | Development environment | The H: drive ran out of space during dependency installation. The incomplete install was cleaned up. Dependencies, the browser and build caches were installed on C:, with source and lockfile preserved in the H: workspace. Webpack dev mode resolved repeated reloads during browser testing. |
| 2026-11-27 | npm ci --offline, ESLint, app typecheck, Vitest, Chromium and production build | Lockfile install succeeded. H: Application Control blocked the Rolldown native module. Source was synchronized to the existing C: test copy. Lint, typecheck and optimized build passed. Vitest passed 18 tests in three files. |
| 2026-11-27 | npm run test:e2e | 10 Chromium tests passed, covering guest analysis, privacy, domain evidence, disconnected auth, opted-in previews, Tamil preferences, desktop and mobile keyboard navigation, selected axe rules and 360/768/1440 px layouts. |
| 2026-11-27 | PostgreSQL migration and permission checks | All three migrations applied in disposable embedded PostgreSQL. All 33 assertions passed with simulated Supabase roles, including save retry, cross-user isolation, atomic publication, and deletion cascades. |
| 2026-11-27 | Full Supabase environment and CI | `npx supabase@3.4.0 --version` failed to spawn the CLI binary on this machine. Docker, a WSL distribution and a configured Supabase project were unavailable. The two connected Playwright tests were discovered. Real Supabase Auth, PostgREST, concurrent HTTP limits, `supabase test db` and GitHub Actions remain unverified. |
| 2026-11-27 | Source review | Git diff checks passed. The master PRD and npm lockfile match the committed versions. A targeted search found no matching private key or provider key patterns in source files. |
| 2026-11-27 | Supabase integration hardening | ESLint, typecheck, production build, 22 unit tests and 10 Chromium tests passed. The browser suite verified missing-configuration states and denial of private HTTP requests. Tests ran from the existing C: copy because Windows blocked native dependencies on H:. |
| 2026-11-27 | Publication integrity and row access | All four migrations applied in embedded PostgreSQL. All 34 role and database assertions passed, including the constraint that rejects a public summary for a pending report. |
| 2026-11-27 | Browser bundle credential check | A production build with three fictional server secrets produced 29 browser JavaScript files. None contained the test secrets. |
| 2026-11-27 | Hosted Supabase verification | The three connected browser tests skipped because no eligible Supabase test stack was configured. Hosted API keys and authenticated project migration access are still missing. |
| 2026-11-27 | Groq SDK connection and live Chromium suite | Groq authentication succeeded and the default Qwen model was listed. Three actual fictional analyses passed for English job and recruiter text and Tamil internship text. Rule-derived scores stayed at 0, 50, and 50. |
| 2026-11-27 | Groq response validation and local quota | The live test exposed an unsupported Tamil category. Constraining the provider schema to observed categories resolved it. SDK transport tests verified consent, private-data omission, prompt-injection isolation, invalid responses, timeout, network errors, quota, and bounded retries. |
| 2026-11-27 | npm run lint, npm run typecheck, npm test, npm run test:e2e and npm run build | Lint, typecheck and production build passed. Vitest passed 33 tests and the credential-free Chromium suite passed 11 tests. Runs used the C: test copy for Windows native dependencies. |
| 2026-11-27 | Groq browser bundle and credentials | A production build with a fictional Groq key emitted 30 browser JS files. None contained the sentinel or Groq API endpoint. Git ignores `.env.local`. |
| 2026-11-27 | Hosted Supabase schema and local launch | The rate-limit and public-summary probes returned HTTP 404 / PGRST205. Development used the bounded fallback Groq quota. Production still needs the Supabase migrations. The local scanner returned HTTP 200 with Groq configured. |
| 2026-11-27 | Hosted Supabase post-migration probes | The project owner confirmed all four migrations ran in the SQL Editor. Public-summary and service-role scan reads returned HTTP 200. Anonymous reads of private reports and the underlying report ID returned HTTP 401 / 42501. The service API schema exposed the save, moderation, and rate-limit functions. Signed-in journeys and quota enforcement still need end-to-end tests. |
| 2026-11-27 | Hosted Supabase and Groq Playwright suites | The hosted account and concurrent limiter tests passed with disposable accounts and a test-only rate-limit namespace. The account test covered sign-in, sign-out, guest and authenticated Groq scans, scan handoff, private history and deletion, report submission, approval, rejection, withdrawal, account deletion and access isolation. The limiter returned HTTP 429 with Retry-After. The local Mailpit test skipped on the hosted target. |
| 2026-11-27 | Hosted public registration probe | Supabase returned HTTP 400 with `email_address_invalid` for a reserved test address, before requesting delivery. Registration, confirmation and password reset remain pending. The README gives the steps for an eligible test inbox and callback URLs. |
| 2026-11-27 | Local launch and hosted browser entry points | `http://localhost:3000/api/health` returned OK with AI enabled and `/scan` returned HTTP 200. Playwright exercised the configured hosted account workflows on a separate local port. Fixed a pre-hydration sign-in submission issue and set forms carrying private input to POST. |
| 2026-11-27 | Test cleanup and secret check | Hosted Auth returned zero recent disposable fixtures after cleanup. The database retains append-only fictional moderation audit entries with deleted account and report references cleared. A comparison of four configured server secrets with 145 tracked or unignored source files found zero matches. Git ignores `.env.local`. |
| 2026-11-27 | Frontend Chromium, ESLint, TypeScript, Vitest and production build | 12 credential-free Chromium tests passed in a fresh Windows test workspace. ESLint, TypeScript, 33 Vitest tests and the optimized production build passed. Earlier runs sharing a Windows test workspace hit conflicts in generated browser chunks and Next.js types. |
| 2026-11-27 | Hosted Groq quota on the production server | Reserved three slots in an isolated hosted database bucket. The next opted-in scan returned HTTP 200, `ai.status = rate_limited` and the unchanged rule-based score of 50. |
| 2026-11-27 | Final live Groq response contract | A live response omitted recommended actions and missing verification items. Added shared Zod list bounds and restricted the provider schema to the requested language and observed warning IDs. The bilingual Playwright test then passed for the fictional English job description, English recruiter message and Tamil internship. The deterministic scores stayed at 0, 50 and 50. |
| 2026-11-27 | Production browser smoke check | Chromium opened the production build, expanded the landing FAQ, followed the fictional sample link and displayed the scan result. The hosted scan returned HTTP 200 with score 50. |
| 2026-11-27 | Frontend rerun after Groq schema changes | The credential-free Windows Webpack run passed 9 of 12 checks. Landing sample navigation, mobile drawer keyboard checks and responsive route coverage hit development router or manifest errors. The prior isolated run passed all 12 and the production landing-to-scan smoke check passed on the final sources. |
| 2026-11-27 | Targeted reruns of the three frontend checks | Landing navigation and the mobile drawer passed when rerun separately. The responsive layout test still encountered Windows development manifest errors, then passed unchanged against the optimized build at 360, 768 and 1440 px. All 12 checks passed across the final runs. |

## Authentication-first release verification

- [x] Create the local Git checkpoint before editing authentication.
- [x] Add the split-screen authentication UI, verification and recovery states, protected pages and APIs, and signed-in profile menu.
- [x] Write and exercise the verified-account migration in embedded PostgreSQL. All 37 policy assertions passed.
- [ ] Apply migration `20261128000100_verified_accounts.sql` alongside the auth-first deployment, then verify hosted direct anonymous summary denial.
- [ ] Verify hosted registration, confirmation, resend, and password recovery through a dedicated inbox.
- [ ] Run the Supabase CLI pgTAP suite and Mailpit tests in a running Docker-backed local stack.

See [AUTHENTICATION_REPORT.md](AUTHENTICATION_REPORT.md) for the current run. Earlier results above refer to their dated implementation state.

| Date | Check | Result |
| --- | --- | --- |
| 2026-11-29 | Authentication-first lint, typecheck, Vitest, production build and browser regression | ESLint and TypeScript passed. Vitest passed 34 tests. The optimized build passed and no fictional credentials matched among 51 static assets. Nine public browser checks passed on the optimized build, and the callback/no-referrer check passed separately in development. |
| 2026-11-29 | Authentication-first database policies | All five migrations applied and 37 assertions passed in embedded PostgreSQL. The Supabase CLI could not connect to local port 54322. The fifth migration is pending on the hosted project. |

| 2026-11-29 | Hosted account and authenticated Groq checks | Two Supabase browser tests and one Groq browser test passed. The Mailpit test skipped on the hosted target. Hosted email verification and recovery remain open. |
| 2026-11-29 | Session expiry and compact sign-in | A hosted session refreshed successfully after the stored deadline was expired. A revoked refresh led to sign-in and private API denial. Mobile sign-in stayed above the fold at 375 × 667 px. Keyboard and reduced-motion checks passed. |

## Dashboard polish verification

| Date | Check | Result |
| --- | --- | --- |
| 2026-11-29 | Lint, TypeScript, Vitest and production build | ESLint and TypeScript passed. All 34 Vitest tests passed and the optimized Next.js build completed. |
| 2026-11-29 | Signed-in dashboard browser audit | Edge rendered the empty and populated dashboard at 1440, 768 and 390 px with fictional scans saved through the hosted app. Verified no horizontal overflow, filter reset, filtered pagination recovery, scan details, delete and cancel, keyboard menus, dark mode and Tamil. The selected axe A/AA checks found zero violations. The browser recorded no console or page errors on the final run. The disposable account was deleted. |
| 2026-11-29 | Database policy verification | Existing database-policy and hosted email release checks retain their previous status. |

## Editorial redesign verification

| Date | Check | Result |
| --- | --- | --- |
| 2026-12-08 | Lint, TypeScript, Vitest and production build | Passed. All 34 Vitest tests passed and the optimized build generated 31 pages. |
| 2026-12-08 | Browser regression and visual QA | 10 Playwright tests passed. The targeted Edge audit verified the desktop WebGL credential, the static mobile fallback, selected axe A/AA checks and a hosted private scan and save. Tamil mobile heading overflow was fixed and rechecked. |
| 2026-12-08 | Hosted Supabase | Two tests passed for private access, moderation and shared rate limits. The local Mailpit test skipped on the hosted target. |
| 2026-12-08 | Live Groq | Direct provider and structured-response probes passed. The application suite received a rule-based fallback during live testing. Full English and Tamil live verification is open. |
