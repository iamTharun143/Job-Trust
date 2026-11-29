# JobTrust implementation plan

**Status** — Approved. Phase 1 includes the initial frontend for the core routes as well as the project foundation.

[JobTrust_Master_PRD.md](JobTrust_Master_PRD.md) defines the product. [TASKS.md](TASKS.md) tracks progress, and [AGENTS.md](AGENTS.md) records repository conventions.

## Product outcome

JobTrust helps Indian students, freshers and other job seekers screen job and internship offers. The main journey is to scan an offer as a guest, understand the evidence and limitations, follow practical safety steps, then optionally create an account and save the result. A signed-in user can privately submit a report and track it. Authorized staff can review it and publish a de-identified summary. The English and Tamil journeys must work on mobile and with a keyboard.

The product presents screening signals and community self-reports. It makes no safety guarantees, legal determinations, or claims of recruiter employment. Job-board scraping, applications, chat, payments, public contact lists, automatic accusations or blacklisting, unsubstantiated registration checks, synthetic ML training, and native apps are out of scope.

## Workspace and tool readiness

| Item | Observed in this workspace | Implementation impact |
| --- | --- | --- |
| Workspace | Only the master PRD was present. Git reports no repository. | Initialize the app and local Git repository after review. |
| Node.js | `v24.14.1` | Use the Node 24 LTS line locally, in CI and for deployment where supported. The installed version clears Next.js’s documented Node minimum. |
| npm and npx | `11.11.0` for both | Use npm and commit the lockfile. In PowerShell, `npm.cmd` and `npx.cmd` are verified entry points. |
| Git and editor | Git `2.53.0.windows.2`, VS Code command available | Available for implementation. |
| Supabase and local DB | Supabase CLI, Docker, Podman and `psql` did not resolve. Common Docker Desktop, Rancher Desktop and PostgreSQL locations were absent. | Pin the Supabase CLI as a dev dependency. Use Docker or a compatible runtime for a local stack, or use an authorized hosted development project. Standalone `psql` is optional. |
| App and test packages | No package manifest or dependencies. Edge is installed. The default Playwright browser cache was absent. | Install the app and test dependencies during development. Install a Playwright-managed browser for reproducible E2E runs. |

Compatibility references — [Node.js releases](https://nodejs.org/en/about/previous-releases), [Next.js installation](https://nextjs.org/docs/app/getting-started/installation), [Supabase CLI and containers](https://supabase.com/docs/guides/local-development), [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs&package-manager=npm), [Tailwind with Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs), [shadcn/ui with Next.js](https://ui.shadcn.com/docs/installation/next), [Playwright installation](https://playwright.dev/docs/intro).

## Architecture

Use one Next.js App Router application with React, strict TypeScript, Tailwind CSS, shadcn/ui, Lucide, React Hook Form and shared Zod schemas. Use Recharts for real aggregate data where a chart helps. Route Handlers are the HTTP backend. Server-only modules own authentication, authorization, scoring, redaction, integrations and persistence. Supabase handles managed Postgres and Auth, using the supported SSR cookie flow with session refresh and server-side identity checks. Vercel is the deployment target, with the Node runtime on routes that need DNS or server-only integrations.

```mermaid
flowchart LR
    B["Browser · English or Tamil"] --> N["Next.js pages and Route Handlers"]
    N --> V["Validation and request controls"]
    V --> R["Deterministic rules and redaction"]
    R --> I["Bounded DNS and RDAP adapters"]
    R -. "Optional and consented" .-> P["AI or reputation provider"]
    N --> A["Supabase Auth"]
    N --> D["Postgres · RLS and transactional functions"]
    R --> N
```

- **Request flow.** Validate and bound input, apply abuse controls, normalize text and parse domains locally. Run eligible independent checks in parallel under per-provider deadlines and an overall deadline. Return a deterministic score, separate evidence coverage, redacted evidence and the status of each check. Use consistent JSON with `data` and `error`, stable machine-readable errors, HTTP 400/401/403/404/429/503 as appropriate and `Retry-After` for rate limits.
- **Save flow.** Keep raw offer text transient and exclude it from logs, analytics, tokens and database writes. Issue a short-lived, signed and encrypted save token containing only a bounded redacted result. Bind it to the signed-in user or originating browser session, allow a same-browser sign-in handoff, and make retries idempotent per owner through a unique token identifier. Keep the token out of URLs. Use short-lived tab state if needed for auth, clear it when finished, and offer a rescan when expired. Verify tokens, schema and authorization server-side before any save.
- **Provider boundaries.** Resolve validated public domains for MX/A/AAAA using server-side DNS. Normalize IDNs, compare registrable domains with a maintained Public Suffix List library and distinguish missing records from failures. Use trusted fixed or allowlisted RDAP endpoints and expose only relevant registration evidence. Parse user URLs locally. Enforce safe schemes, reject internal/private/loopback destinations, disallow user-controlled fetches and redirects, and bound response sizes. Unavailable checks are explicit and contribute zero points.
- **Authentication and abuse controls.** Confirm email, sign in and out, reset passwords, refresh sessions and constrain callback redirects to known same-origin destinations. Use secure production cookies, origin/CSRF protection for cookie-authenticated writes, security headers, no-store responses for sensitive data, and text-only rendering of evidence. Use a shared atomic Postgres limiter with pseudonymous keys for guest and authenticated scans and bounded retention. Local no-credentials mode can run deterministic screening with explicit capability notices. Public deployment requires the shared limiter.
- **Privacy and optional AI.** Redact sensitive contacts, identity, financial and credential information on the server. Groq is opt-in and receives only fixed warning and context codes derived from the offer. Validate its structured output and referenced rule IDs. Give it no tools or browsing and preserve the deterministic score. Show the deterministic explanation if AI is unavailable. Reputation checks require provider configuration, disclosure and consent where applicable, plus safe URL minimization.
- **Locale and design.** Use English/Tamil dictionaries with English fallback, set document language and persist language preferences. Describe the tested scope of Tamil detection. Use a light navy/slate/indigo design with teal, amber and red statuses supported by text and icons. Include mobile and keyboard navigation, visible focus, live result announcements, reduced motion and accessible loading, error, retry, toast and empty states. Check WCAG AA contrast and 360, 768 and 1440 px layouts.

## Folder structure

```text
app/
  (public)/                Landing, scan and result, verify, reports, policy and help pages
  (auth)/                  Login, register, forgot password and reset password
  (account)/               Dashboard, saved scans, own reports, report submission and settings
  admin/                   Staff dashboard, moderation and audit screens
  auth/callback/           Verified Auth callback and safe redirects
  api/                     JSON route handlers
components/
  ui/                      shadcn/ui primitives and design tokens
  layout/                  Site navigation, account sidebar and mobile drawer
  scan/ verify/ reports/   Feature components
  dashboard/ admin/        Private and staff components
lib/
  auth/ db/                Supabase clients, roles and typed data access
  risk/ privacy/           Normalization, rules, scoring, evidence and redaction
  integrations/            DNS, RDAP and optional providers
  validation/ i18n/        Zod contracts and en/ta dictionaries
  security/                Save tokens, abuse controls and request safeguards
supabase/
  migrations/              Ordered schema, RLS, indexes and transactional functions
  seed.sql                 Explicitly fictional, opt-in local fixtures
public/                    Local assets
tests/                     Vitest unit and integration, database policy tests, Playwright E2E
docs/                      Architecture, setup, threat model, research and portfolio
.github/workflows/         CI
```

Environment contract at the root uses an `.env.example` with placeholders for the Supabase URL and publishable key, a server-only Supabase privileged key where needed, `SCAN_RESULT_SIGNING_SECRET`, `APP_BASE_URL`, provider keys, and rate-limit settings. Pin stable compatible dependencies and use a committed npm lockfile. Seed data is labeled and excluded from production.

## Database schema and permissions

Use UUID data IDs, `timestamptz`, explicit foreign keys, checked columns and default-deny RLS. Keep app-facing tables behind grants and policies. Use ordinary authenticated user context for everyday reads and deletes. Restrict definer functions to intended callers, pin their search path, schema-qualify references, and check role or ownership inside the transaction. Keep privileged keys server-side.

| Table | Columns and constraints | Access and lifecycle |
| --- | --- | --- |
| `profiles` | `user_id` PK and FK to `auth.users`, optional `display_name`, `locale` checked to `en\|ta`, `created_at` | Owner reads and edits approved fields. Account deletion cascades. |
| `user_roles` | `user_id` PK and FK to `auth.users`, checked role `user\|moderator\|admin`, `created_at` | Operator assigns elevated roles. Ordinary users receive baseline access. Client metadata and profile fields confer no privileges. Account deletion cascades. |
| `scans` | `id`, `user_id` FK, optional `redacted_input`, `claimed_company`, `company_domain`, nullable `score` checked to 0–100 and paired with `risk_level`, `coverage`, `findings`, `checks`, `actions` JSONB, `engine_version`, internal `result_token_id`, `created_at` | Owner reads/deletes. A trusted server path inserts validated engine output. Unique `(user_id, result_token_id)` prevents duplicate saves. Index owner and creation date. Account deletion cascades. |
| `reports` | `id`, `reporter_id` FK, checked `category`, bounded `redacted_narrative`, optional `claimed_company_private`, checked `status` (pending, approved, rejected, withdrawn), `created_at`, `updated_at` | Owner reads own reports and submits through a validated pending-only path. Staff review through authorized functions. Owner withdrawal removes any public summary atomically. Index owner and date, and status and date. Account deletion cascades. |
| `public_report_summaries` | `id`, unique `report_id` FK, bounded `sanitized_summary`, checked `category`, `published_at` | Public API projects only summary ID, category, text and publish date. Keep source report IDs and the relationship private. Index category and publish date. Withdrawal, unpublish and account deletion remove the associated public summary. |
| `moderation_actions` | `id`, nullable `moderator_id` and `report_id` FKs, checked `action`, bounded privacy-screened `reason`, `created_at` | Staff-only access. Append through trusted review/withdrawal operations. Clear deleted actor and report references via FKs. Keep audit reasons free of identifiers. |
| `rate_limits` | Pseudonymous `bucket_key` and `window_start` composite PK, checked `count`, `expires_at` | Backend-only atomic increment. Index expiry and implement bounded cleanup. |

Report approval locks the report, checks the transition and staff role, writes the sanitized public record, updates the report and appends an audit entry within one transaction. Reject, unpublish and withdraw use documented transitions with equivalent transactional behavior. Publishing requires a human to review the de-identified text. Test direct database access as guest, two different users, moderator and admin, as well as through HTTP. Account removal requires explicit confirmation and recent authentication, uses the Supabase Admin API and relies on tested FK behavior. Document retention and backup/restore behavior before release. In P1, store bookmarks in an owner-only join table keyed by user and public summary, with deletion cascades for account removal and unpublish.

## Pages and API delivery

| Phase | Pages and user flows | HTTP API |
| --- | --- | --- |
| 2 | `/`, `/scan`, `/scan/result`. Demo example, anonymous text analysis with optional company name, recruiter email, claimed website and offer URL, consent controls, evidence and next steps. | `POST /api/scan`, `GET /api/health` |
| 3 | `/verify`. Company/recruiter domain evidence, limits and unavailable states. | `POST /api/verify` |
| 4 | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback`, `/dashboard`, `/dashboard/scans/[id]`, `/settings`. Confirmation, sign-out, session expiry, private summary, save/delete, redacted text export and account removal. | `GET/POST /api/scans`, `GET/DELETE /api/scans/[id]`, `DELETE /api/me` |
| 5 | `/reports`, `/reports/new`, `/dashboard/reports`, `/admin`. Filtered public summaries, private submission and status, review queue, reasons, audit and real counts. | `GET/POST /api/reports`, `GET /api/me/reports`, `POST /api/reports/[id]/withdraw`, `GET /api/admin/reports`, `PATCH /api/admin/reports/[id]`, `GET /api/admin/stats` |
| 6 | `/privacy`, `/terms`, `/help`. English/Tamil coverage for critical screens, forms, navigation and safety guidance. | Verify translated errors, safe data projections and privacy behavior across endpoints. |

## Implementation phases and exit checks

| Phase | Milestone | Exit check |
| --- | --- | --- |
| 1 | Scaffold TypeScript/Next.js, npm lockfile, design tokens, layout, shadcn/ui, scripts and configuration. Initialize Git. | Dev server and baseline lint, typecheck and build run. A missing optional credential yields an explicit capability state. |
| 2 | Deliver deterministic scanner. Normalize English/Tamil text, evaluate contextual rules and negations, deduplicate, apply category caps and minimum-high overrides, and render bilingual-ready findings and actions. | Guest flow screens genuine-style and scam-style fictional offers. Tests cover weights, boundaries, sparse input, safe evidence and no-credentials mode. |
| 3 | Add DNS, optional RDAP, domain comparison, rate-control interface and verify page. | Test timeout, unsupported domain, safe outbound destinations and missing data. Confirm checked facts carry source and timestamp. |
| 4 | Apply Supabase migrations and RLS. Finish shared production limiter, auth, save/history/delete, settings and account deletion. | Exercise confirmation and reset, guest-to-account save, expired/tampered token rejection, retry, account removal and ownership isolation against a real Supabase environment. |
| 5 | Implement reports, filtered public summaries, moderation, audit and role-protected dashboards. | A user submits and tracks a report. Staff publish a de-identified summary. Withdrawal removes it, and unauthorized users cannot change status, see private rows or escalate privileges. |
| 6 | Complete Tamil critical flows, mobile/keyboard UX, disclosure, privacy, terms and official help. | Review both locales and the three target widths. Test keyboard journeys, error states and screen-reader status announcements. Verify official India reporting channels before release. |
| 7 | Verify P0 and prepare handoff. Add CI, docs and deployment walkthrough. Run ESLint, type checking, Vitest, SQL policy tests, Playwright and a production build. | Document actual results and dependencies. Reproduce setup and migration from scratch. Check tracked files for secrets. Public release requires permission and human review of privacy, retention, provider terms, accessibility and relevant Indian requirements. |
| 8 | Deliver P1 after P0 passes. Add the optional Groq explanation adapter, local screenshot/PDF extraction with editable preview and consent, bookmarks, browser print/PDF, configured Google OAuth, aggregate charts and optional reputation. | Test consent, redaction, provider failures and disabled modes. Enable features only where usable. Record any remaining P1 items and their blockers. |

### Screening and QA checkpoints

| Scoring group | Signals and starting weights from the PRD | Cap |
| --- | --- | --- |
| Payment and credentials | Recruitment fee 35, OTP/UPI PIN/password request 45 | 60 |
| Identity and impersonation | Premature banking/ID request 25, official domain mismatch 15, personal email claiming to represent the company 5 | 30 |
| Hiring manipulation | Guaranteed hire with implausible compensation 20, pressure or secrecy 10 | 30 |
| Links and domains | Registration under 90 days with credible date 10, misleading or shortened link 5, opt-in malicious URL reputation match 35 | 40 |

Sum capped totals up to 100. A clear payment or credential solicitation raises the floor to 50. Bands are 0–19 few observed warning signs, 20–49 use caution, 50–74 high risk and 75–100 very high risk. Keep insufficient evidence distinct. Use contextual matching and suppress overlap, including the two indicators for the same recruiter email. Treat the weights and caps as heuristics and expose their limitations in the results.

- Encode every weight, category cap, score band and override in the PRD as versioned data and tests. Score is limited to 0–100 or null for insufficient evidence. Evidence coverage is independent of score and is never a fraud probability. Use stable finding IDs, redacted excerpts, recommended actions, and checks with source, timestamp and status. Evidence gaps and weak signals are explicit. Use the PRD’s India-specific guidance, including the official cybercrime portal and helpline details after verification.
- Cover all PRD §10 cases in the tracker. Run the signed-in, staff and cross-account journeys against a real configured Supabase instance. Use integration fixtures for deterministic failure scenarios and keep fixture data out of production. A real deployment or provider result requires an actual run.
- Deliver README setup, commands, environment instructions, architecture diagram/ERD, operator-only role bootstrap, CI, safe seed, demo scenarios, backup/restore, troubleshooting, Vercel and auth redirects, license decision and interview talking points. Include `docs/THREAT_MODEL.md`, `docs/COMPETITOR_RESEARCH.md` (hypotheses, comparison template and sourced observations only when researched) and `docs/PORTFOLIO.md` (tradeoffs, actual test results and future work).
