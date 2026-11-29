# JobTrust — Master Product Requirements Document & AI Coding Agent Prompt
Version 1.0 | Portfolio-ready full-stack MVP | India-first, globally adaptable

## 0. Instructions to Antigravity / Codex

Act as a senior product designer, full-stack engineer, security engineer, QA engineer and DevOps engineer. Build JobTrust in the current workspace as a complete, functioning, deployable application, not a static mockup, wireframe or collection of snippets. The developer is a beginner who will maintain the project with AI assistance. Prefer maintainable, documented solutions over unnecessary abstractions.

Inspect the repository first; preserve existing unrelated work. If empty, initialize the project. Create `PLAN.md` with milestones and `AGENTS.md` with project conventions. Implement in phases, but continue through all phases in the current session as permissions and tools allow. Do not stop at planning. Use real files, migrations, API routes, forms, authentication, persistence, tests and integration adapters. Use supported stable package versions, commit the lockfile, and avoid incompatible dependencies. Do not fabricate tool results or claim a test/deployment passed unless actually run. Do not silently replace real functionality with mock data. Clearly mark demo data and unavailable integrations. Ask for input only for genuine blockers such as missing credentials, permissions or destructive changes. Never request that secrets be pasted into source files. Do not deploy publicly or create external accounts without authorization. At completion list actual implemented features, commands run, results, unresolved issues and setup steps.

## 1. Product vision

**Name:** JobTrust. **Tagline:** Verify before you apply.

Help students, fresh graduates and other job seekers recognize suspicious job offers, fake internships, impersonated companies and recruiter scams. JobTrust is a safety companion to job boards, not a job board, employment agency, government verification service or legal authority. It offers explainable screening and evidence, not a guarantee that any offer or company is genuine or fraudulent.

Problem hypotheses to validate: applicants often encounter offers through messaging apps and email outside job-board moderation; risk signals can be scattered; unfamiliar users may not know what to verify; community reports may be unverified. Do not present these as proven shortcomings of named competitors without research. Add `docs/COMPETITOR_RESEARCH.md` with these hypotheses, a comparison template and links/evidence only if actually researched. Distinguish validated observations from assumptions.

Target audience: Indian college students, freshers, internship applicants, job seekers, career placement coordinators and moderators. English and Tamil for the main user journey. Responsive, low-bandwidth friendly.

Success criteria for the MVP: a new user can complete an anonymous text scan, understand why an offer was flagged, take suggested safety steps, sign up, save and revisit scans, submit a privacy-safe report, and an authorized moderator can review it. Missing external services never cause a false verification or a fabricated result.

## 2. Scope and priorities

P0 (required): landing page; text-based job offer scanner; optional company name, recruiter email, claimed company website and offer URL inputs; deterministic explainable risk engine; real domain checks where available; results with evidence, limitations and next steps; real email/password authentication; private scan history and deletion; company/recruiter evidence lookup; private community report submission and sanitized approved public report summaries; role-protected admin moderation and audit events; English/Tamil critical screens; responsive accessible UI; database migrations; automated tests; local setup and deploy documentation.

P1: optional AI explanations using the Groq API with an operator-configured Free-plan key; screenshot/PDF text extraction with preview and explicit consent (local processing preferred); report bookmarks; downloadable privacy-safe scan report (browser print/PDF is sufficient); optional sign-in with Google; aggregate admin charts; optional safe-browsing reputation provider configured by the operator. P1 must not block the P0 flow. Record any unfinished P1 items clearly.

Out of scope: scraping LinkedIn/Naukri/Indeed, applying for jobs, live chat, public recruiter phone/email lists, payments, automatic accusations or blacklisting, automatic government company registration verification without a legitimate data source, training an ML model on fabricated labels, and mobile native apps. Do not imply a commercial partnership with any platform.

## 3. Architecture and stack

Use Next.js App Router, TypeScript strict mode, React, Tailwind CSS, shadcn/ui, Lucide icons, optional Framer Motion with reduced-motion support, Recharts, React Hook Form and Zod. Use Next.js Route Handlers for HTTP APIs and server-only modules for business logic. Use Supabase PostgreSQL and Supabase Auth with the current supported SSR cookie integration. Use SQL migrations and RLS. Avoid a separate Express server; Next.js provides the backend in this architecture. Deploy to Vercel using Node runtime for routes requiring DNS or server-only APIs. Use npm and a lockfile; document supported Node LTS version. Use Vitest for unit/integration tests and Playwright for E2E. Use ESLint and TypeScript checks. No paid API is mandatory for core screening.

Suggested structure:

```
app/                 # public, auth, dashboard, admin routes; api route handlers
components/          # accessible reusable UI and feature components
lib/auth/            # server/client Supabase helpers and authorization
lib/risk/            # normalization, rules, scoring and evidence types
lib/integrations/    # DNS, RDAP, optional AI/reputation provider adapters
lib/privacy/         # redaction and data minimization
lib/validation/      # shared Zod schemas
lib/i18n/            # en and ta dictionaries
supabase/migrations/ # schema, RLS, functions, roles, indexes
supabase/seed.sql    # explicitly fictional demo data
public/             # local assets
 tests/              # unit, integration, and E2E
 docs/               # architecture, threat model, research, setup
```

Data flow: browser → validated Next.js API → risk engine → optional bounded integration checks → structured result → browser. Authenticated users can explicitly save a redacted result to Supabase. After explicit consent, the Groq adapter receives only allowlisted warning codes and general context flags extracted locally from the offer. The deterministic engine owns the score.

## 4. UX and design system

Create a premium, restrained cybersecurity/fintech aesthetic. Use a light default theme with white and slate surfaces, deep navy headings, indigo primary accent, teal for positive evidence, amber for caution, and red for elevated risk. Optional dark mode. Use a consistent 8px spacing scale, 12–16px card radii, clean typography (Inter or system font), subtle borders and limited shadows. Do not use excessive gradients, glass effects or decorative animations. Build real original interface elements, not copied competitor screens. Use charts only with truthful data; show empty states instead of fake metrics. Never rely on color alone for risk status. Meet WCAG AA contrast; keyboard navigation, focus rings, labels, live result announcements and reduced motion. Verify 360px, 768px and 1440px layouts. Provide skeletons, accessible error messages, retry, toasts and empty states. Use local assets where possible.

### Pages and routes

| Route | Requirements |
|---|---|
| `/` | Navbar, hero with primary CTA “Check a job offer”, sample input/output marked demo, how it works, features, safety limitations, FAQ, footer. No fake testimonials or fabricated usage counts. |
| `/scan` | Paste job offer/email/WhatsApp text; optional company, recruiter email, claimed website and URL; consent controls; scan action, demo example and input guidance. Guest scans supported. |
| `/scan/result` | Risk index, label, evidence coverage, reason cards, company/domain evidence, missing evidence, action checklist, optional AI explanation; copy/share only redacted text; sign-in/save action. Do not expose private results in a public URL. |
| `/verify` | Company and recruiter evidence lookup using claimed website and email/domain; DNS and RDAP statuses and limitations; no blanket “verified company” badge. |
| `/reports` | Paginated approved, sanitized community summaries with category filters; clear self-report disclaimer and no contact identifiers. |
| `/reports/new` | Auth-required submission, scam category, redacted narrative, optional claimed company private to moderation, consent, submit and status feedback. |
| `/login`, `/register`, `/forgot-password`, `/auth/callback` | Real Supabase auth, verification/password reset flow, validation, helpful errors and secure callback handling. |
| `/dashboard` | User overview, own scans, risk breakdown, quick scan button, own report status. |
| `/dashboard/scans/[id]` | Private scan detail, delete and redacted export. |
| `/dashboard/reports`, `/settings` | Own reports, language, privacy controls and account deletion flow. |
| `/admin` | Role-protected real aggregate counts, report queue, review/approve/reject, reason, audit log and integration status without secrets. |
| `/privacy`, `/terms`, `/help` | Plain-language limitations, data handling, safety steps and official help links. |

Dashboard uses a collapsible sidebar on desktop and accessible drawer on mobile. Critical scanner, risk results, forms, navigation and safety guidance must be translated into Tamil using dictionaries, with English fallback. Do not pretend Tamil scam detection has parity unless tests support it. User-entered text is never translated or sent externally without consent.

## 5. Fraud screening engine

Design a deterministic, versioned rule engine in `lib/risk`. Return `score` (0–100 or null for inadequate input), `riskLevel`, `coverage`, `findings[]`, `checks[]`, `recommendedActions[]`, `engineVersion`. Each finding includes stable rule ID, category, severity, points, concise explanation, redacted evidence snippet and suggested action. Checks have statuses `observed`, `not_observed`, `unavailable` or `not_applicable`, with source and timestamp. Evidence coverage is separate from risk and is not a probability of fraud.

Normalize Unicode, email/domain casing, spacing and common obfuscations. Preserve language context and recognize tested English and Tamil risk phrases. Avoid simple keyword-only accusations: match relevant surrounding context, ignore obvious negations such as “we never ask for fees”, and avoid treating legitimate discussion of salary or verification as suspicious. For unsupported languages or too little data, show limitations.

Initial rule weights (heuristic, not empirically validated):

| Rule | Points |
|---|---:|
| Candidate asked to pay registration, training, equipment or security deposit fee | 35 |
| Request to share OTP, UPI PIN or password | 45 |
| Request for sensitive banking/identity details prematurely in hiring | 25 |
| Guaranteed hiring with no meaningful interview plus unrealistic compensation claim | 20 |
| Explicit pressure to act immediately or secrecy demand | 10 |
| Claimed official recruiter email domain mismatch with supplied company domain | 15 |
| Newly registered domain (under 90 days), only if credible date is available | 10 |
| Free personal email used while claiming to be an official corporate recruiter | 5 |
| Obfuscated/misleading link or link shortener | 5 |
| Strong positive malicious URL reputation result from configured provider | 35 |

Group related findings and cap categories: payment/credential requests 60, identity/impersonation 30, hiring manipulation 30, link/domain signals 40. Deduplicate repeated text and overlapping findings (do not count a free email and the same mismatch twice; retain stronger relevant evidence). Score = min(100, sum of capped group totals). A clear request for recruitment payment or OTP/password/PIN triggers at least High risk (minimum 50) if the contextual rule matches; explain override. Treat shorteners, free email and young domains as weak indicators, not proof. Missing DNS, RDAP, reputation or AI data contributes zero points, not positive trust. Do not subtract points for domain existence or no complaints. Suggested labels: 0–19 “Few observed warning signs”, 20–49 “Use caution”, 50–74 “High risk”, 75–100 “Very high risk”; insufficient evidence is a distinct state. Never call the lowest label “safe”.

Results must show exact matched evidence (redacted), what was actually checked, what was not checked, score methodology and useful next steps: never pay to secure a job, never share OTP/PIN/password, independently contact the company via its official website, verify the vacancy with its careers page and seek help if money was lost. For Indian financial cyberfraud, provide official reporting guidance to https://cybercrime.gov.in/ and helpline 1930, with a note to confirm current guidance. Do not make legal determinations.

## 6. Integrations

1. **Supabase Auth and database:** email/password, confirmation, sign-in/out, reset, session refresh; optional Google OAuth only with actual provider configuration. Enable RLS on all relevant tables. Admin roles assigned securely by operator, never through registration or client metadata.
2. **DNS:** server-side MX/A/AAAA lookup for validated public domain strings. Compare registrable domains using a maintained Public Suffix List library. Domain/MX presence does not verify identity, recruiter employment or company legitimacy. Distinguish no record, timeout, unsupported and valid record. Do not test SMTP mailboxes or send unsolicited email.
3. **RDAP:** optional server-side domain registration date from a trusted registry endpoint or an allowlisted provider; respect rate limits, privacy and missing dates. Do not expose registrant personal details. Return unavailable if not supported/configured. Never fetch arbitrary user URLs, follow user-controlled redirects, or crawl job links. Parse URLs locally. Outbound providers must be fixed or explicitly allowlisted; block private/internal/loopback IP literals and unsafe schemes; enforce timeout and response-size limits. DNS checks do not authorize subsequent HTTP fetches.
4. **AI:** optional server-only Groq SDK on a Free-plan project. Default to the multilingual `qwen/qwen3.8-27b` model and configure the model with `GROQ_MODEL`. Disclose Groq processing and require explicit consent. Send only fixed warning codes and general context flags. Keep original prose, matched excerpts, contact details, company names and URLs within JobTrust. Validate strict structured JSON with Zod. Include an English or Tamil summary, warning IDs with local evidence, potential category, prioritized safety actions, missing verification information, limitations and response language. Categories and warning IDs must match observed findings. Give the model no tools or browsing. The deterministic engine owns the score and saved scan. Use bounded quota, timeout and retry handling. Keep rule-based results available if the provider is unavailable, rate-limited or returns invalid output.
5. **Optional URL reputation:** only use a configured, legitimate provider under applicable terms, with explicit disclosure/consent where URL transmission is required. Strip sensitive query parameters where safe or skip checks when secrets may be present. No hit means no observed provider match, not safe. Never open the URL in a browser or server crawler.
6. **Optional extraction:** parse PDF or image locally in browser where practical; limit type, page count and size, show editable extraction preview, require user confirmation, do not store source files. Reject executable/unsupported files. If a reliable implementation is not possible, hide the feature and document it rather than fake OCR.

Set per-provider timeout (e.g. 3 seconds) and overall scan budget (e.g. 10 seconds), parallelize independent checks, use bounded responses, and degrade gracefully. Rate-limit guest and authenticated scans with a shared production-compatible store or atomic database function, not only process memory. Avoid raw offer text in logs and analytics.

## 7. Database and permissions

Create UUID-based SQL schema, timestamps, foreign keys, check constraints, indexes, and migrations. Suggested tables:

- `profiles`: user_id (auth.users FK), display_name, locale, created_at. Users read/update own nonprivileged fields.
- `user_roles`: user_id, role (user/moderator/admin). Only trusted operator/service can assign. No client writes. Use hardened role helper with fixed search_path and explicit permissions if needed.
- `scans`: id, user_id, redacted_input optional, claimed_company optional, company_domain optional, score nullable, risk_level, coverage JSONB, findings JSONB, checks JSONB, actions JSONB, engine_version, created_at. Owner-only select/delete. Server validates/computes inserts; do not trust client-supplied scores. Avoid raw personal contact data. No guest persistence by default.
- `reports`: id, reporter_id, category, redacted_narrative, claimed_company_private optional, status (pending/approved/rejected/withdrawn), created_at, updated_at. Owner can read own; submission only with pending status; moderation through authorized server path. No raw attachments.
- `public_report_summaries`: id, report_id, sanitized_summary, category, published_at. Only approved sanitized entries exposed; omit names, contact data and identifying details; never expose underlying reports through joins. Moderator can unpublish atomically.
- `moderation_actions`: id, moderator_id, report_id, action, reason, timestamp. Authorized roles only; append-only through trusted server.
- `rate_limits`: pseudonymous bucket key, window, count, expires_at; backend only, bounded retention and atomic increments.

Enable RLS; deny by default; test guest, user A, user B, moderator and admin permissions. Use authenticated user context for ordinary queries. Where server-only service credentials are essential, explicitly check auth and authorization before writes, restrict fields, and keep key out of browser bundles. Prevent role escalation, IDOR and status tampering. Publish reports only via a transaction that changes status, writes sanitized public summary and records audit event. Public aggregate endpoints use safe counts only. Add indexes on user_id/created_at, report status/created_at, category and rate-limit expiry. Implement owner deletion of saved scans and account deletion with appropriate cascade/anonymization policy. Define retention for private and public data in docs; don't promise automatic deletion unless implemented.

## 8. API contract

Use JSON request/response, Zod validation, consistent `{ data, error }` shape, stable machine-readable errors, correct HTTP status (400/401/403/404/429/503), no stack traces or secrets. Validate text length (e.g. up to 12,000 chars), domain/email/URL lengths, report narratives (e.g. 2,000 chars), pagination limits, and consent booleans. Use same-origin requests and appropriate CSRF/origin protection for cookie-authenticated writes.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/scan` | Guest/auth scan, no persistence by default; optional AI consent; returns structured findings and opaque expiring result token for save. |
| POST | `/api/verify` | Company/domain evidence; returns checks and limitations. |
| GET/POST | `/api/scans` | Auth list own scans; save validated server-generated result using signed expiring token or server recomputation, never client-provided score. |
| GET/DELETE | `/api/scans/[id]` | Owner-only detail and delete. |
| GET/POST | `/api/reports` | Public sanitized paginated summaries; authenticated pending submission. |
| GET | `/api/me/reports` | Own report statuses. |
| POST | `/api/reports/[id]/withdraw` | Owner request to withdraw, including unpublishing if already approved. |
| GET | `/api/admin/reports` | Authorized moderation queue. |
| PATCH | `/api/admin/reports/[id]` | Authorized review with sanitized summary/reason and audit transaction. |
| GET | `/api/admin/stats` | Authorized aggregate statistics. |
| DELETE | `/api/me` | Auth account deletion with explicit confirmation and recent auth or equivalent protection. |
| GET | `/api/health` | Minimal app health, no environment secrets. |

Use a short-lived HMAC-signed result containing only redacted data or an authenticated server-side temporary store with TTL; do not place token/raw content in query string. Do not save guest scans to server logs or persistent storage by default. On refresh allow re-scan or restore non-sensitive state from the current browser session only with appropriate privacy handling. Provide logout/session expiry paths. Do not store passwords yourself.

## 9. Security, safety and privacy

Treat all external data and user text as untrusted. Render as text, no unsanitized HTML, no unsafe URL auto-links. Use secure cookies, production security headers, bounded requests, CSRF protections, input validation and rate limits. Use least privilege, no exposed service role/API keys, no secrets in repository. Do not log raw offers, full emails, phone numbers, identity or financial details. Redact server-side even if client redaction is enabled. Guest scan retention: none by default; saved scans opt-in and deletable. Public reports are moderated and de-identified; do not publicly label named companies or recruiters scammers. Clearly distinguish observed evidence, user allegations and unavailable checks. No sale of personal data, no model training on user data promised without provider agreement. Show clear AI consent and privacy notices. Add `docs/THREAT_MODEL.md` covering SSRF, XSS, prompt injection, abuse, role escalation, IDOR, rate limits, data leaks and defamation. Include safe error states and security tests. Before public launch, require human review of privacy terms, retention, provider terms, accessibility and relevant Indian laws; do not claim compliance certification.

## 10. Demo data and test scenarios

Use fictional example companies and reserved `.example` domains in demo fixtures. Never show seeded data as actual community reports or real statistics. Demo fixtures must be explicitly labeled; production mode must not load them. Use mocked integrations only in automated tests or clearly labeled fixture demo; production must return observed or unavailable statuses.

Test: (a) normal detailed offer with no fees → few observed warning signs and independent verification reminder; (b) “pay ₹2,500 refundable registration fee” → high risk or above; (c) “send your OTP now” → high risk or above; (d) “we never ask for fees or OTPs” → no matching payment/credential solicitation from those phrases; (e) fake claimed domain vs recruiter domain → mismatch indicator; (f) domain timeout → unavailable, no added risk; (g) short text → insufficient evidence; (h) Tamil payment solicitation → appropriate warning; (i) repeated identical signal → no inflated score; (j) prompt injection attempt → no AI control of scoring; (k) no AI key → deterministic explanation; (l) guest cannot view private scans; (m) user A cannot read/delete user B's scan or edit role; (n) unapproved report never visible publicly; (o) moderation sanitization and unpublish; (p) invalid/internal URLs never fetched; (q) sign-up/sign-in/reset and mobile/keyboard flows; (r) expired or tampered result token cannot save; (s) rate-limit response and retry; (t) account deletion.

## 11. Configuration, deployment and documentation

Create `.env.example` with placeholders only for `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or compatible anon key), `SUPABASE_SERVICE_ROLE_KEY` if required, `SCAN_RESULT_SIGNING_SECRET`, `APP_BASE_URL`, `GROQ_API_KEY`, `GROQ_MODEL`, optional provider/reputation settings and appropriate rate-limit settings. Never prefix private keys with `NEXT_PUBLIC_`. Explain each key, required vs optional, and how to obtain it. Use actual package-supported env names consistently. Ensure a no-credentials local scanner can still run deterministic text checks, explicitly showing auth/persistence/domain/AI capabilities unavailable as applicable; full persistent flow requires configured Supabase (local Supabase CLI/Docker or hosted project). No fake auth in production. Provide a documented local DB route and a hosted Supabase route, real migrations and safe seed command. Add GitHub Actions CI for lint, typecheck, unit tests and build with safe test configuration; E2E CI where dependencies can be configured. Do not require real paid credentials for unit tests. Configure Vercel deployment instructions, auth redirect URLs and environment variables; actual deployment requires user access and permission. Document backup/restore and troubleshooting.

README must include project description, honest feature list, screenshots only if actually generated, architecture Mermaid diagram, database schema/ERD, install commands, environment setup, migrations, admin bootstrap instructions (operator-only), test commands, deployment walkthrough, demo scenarios, limitations, license decision (propose MIT if owner agrees), and interview talking points. Add `docs/PORTFOLIO.md` explaining problem, approach, architecture, key decisions, risk scoring limitations, tradeoffs, actual test results and future work. No fabricated accuracy, users, performance or impact metrics.

## 12. Implementation sequence

1. Inspect workspace; create plan, scaffold, package scripts, design tokens, shared layout and env validation.
2. Build risk engine, redaction, input validation and unit tests; wire scanner and deterministic result UI.
3. Add real DNS and optional RDAP adapters; test timeouts, SSRF constraints and evidence semantics.
4. Add Supabase migrations, RLS, auth flows, server authorization, private history and secure save.
5. Add reporting, moderation, public sanitized summaries, audit and dashboards.
6. Add Tamil dictionaries, accessibility, mobile states, optional AI and remaining P1 features only when P0 stable.
7. Run lint, typecheck, unit/integration tests, E2E and production build. Fix observed errors; inspect responsive UI if browser tools are available. Verify no secrets are tracked.
8. Finish README, architecture, threat model, CI and deployment documentation. Provide final handoff and a prioritized list of any gaps; clearly state services not connected or tests not run.

## 13. Definition of done

- Real end-to-end guest scan and authenticated save/history/delete with configured Supabase.
- Explainable scores and rule tests, privacy-safe evidence, graceful integration failures, no fake verification claims.
- Report submission and moderation work through real database and enforce role/ownership boundaries.
- Polished responsive screens, meaningful loading/error/empty states, English/Tamil critical journey.
- No dead buttons, fake dashboards, hidden hardcoded credentials, exposed raw offer data or placeholder core flows.
- Automated checks run successfully in the available environment, or specific failures/blockers documented accurately.
- Reproducible local setup and deployment instructions; actual live URL only if genuinely deployed.

Start implementing now. Continue until all P0 requirements are met as far as the available environment and permissions allow. Finish with a clear beginner-friendly handoff, including how to start the app, configure Supabase and optional AI, test the full workflow, and what remains before a real public release.
