<div align="center">

# 🛡 JobTrust

**Screen job offers and recruiter messages for scam warning signs before you apply, share personal information, or pay a fee.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js 24](https://img.shields.io/badge/Node.js-24-339933?logo=node.js)](https://nodejs.org/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com/)

[Live preview](https://jobtrust-aurex-preview.vercel.app/about) · [Features](#key-features) · [Architecture](#architecture) · [Getting started](#getting-started) · [Verification](#verification)

</div>

![JobTrust landing page with the interactive credential illustration](docs/screenshots/about-1440.png)

## About JobTrust

JobTrust is a job-offer screening tool for students, internship applicants, and other job seekers. Paste a listing or recruiter message to see which parts call for a closer look. You can add the recruiter email, company website, and offer link when available to give the scanner more context. Each result shows the warning signs it found, the evidence behind them, which checks ran, and what you can verify next.

The Vercel preview may require Vercel sign-in. A separate JobTrust account with a confirmed email is required to use the scanner, company and recruiter checks, and community tools.

## Interface preview

| Private dashboard | Scan result |
| --- | --- |
| [![Desktop dashboard with screening totals, scan history, and activity](docs/screenshots/dashboard-1440.png)](docs/screenshots/dashboard-1440.png) | [![Scan result showing the risk index, observed warning signs and next steps](docs/screenshots/result-1440.png)](docs/screenshots/result-1440.png) |

[Desktop sign-in](docs/screenshots/login-1440.png) · [Mobile registration](docs/screenshots/register-390.png) · [Mobile landing page](docs/screenshots/about-390.png) · [Mobile dashboard in dark mode](docs/screenshots/dashboard-dark-390.png)

The screenshots show the running app with a fictional offer and a disposable test account. The interface uses an editorial layout, locally hosted fonts, light and dark themes, and English and Tamil UI copy. The landing page’s 3D credential has a static fallback for mobile, reduced-motion preferences, and devices without a suitable WebGL setup.

## Key features

| Feature | What it does |
| --- | --- |
| Job and internship screening | Flags patterns such as upfront fees, requests for passwords or one-time codes, pressure tactics, and suspicious link formats. Matched excerpts show why a rule fired. |
| Company and recruiter checks | Compare recruiter and company domains and show available DNS evidence. Optional registration-date lookups cover supported domains. Confirm the recruiter and vacancy through independently obtained company contact details. |
| Optional Groq explanation | With explicit consent, Groq expands on rule findings in English or Tamil. Only fixed observation codes and general context flags go to the provider. The rule engine calculates the score and returns an assessment if Groq is unavailable. |
| Private workspace | Save redacted results, filter history by date or severity, inspect previous findings, and delete saved scans. The dashboard summarizes your own saved records. |
| Community reports | Submit a private report, check its review status, and browse published de-identified summaries. Staff can review reports and record a moderation decision. |

## How to read a result

1. Review the risk index alongside the evidence coverage. The index ranges from 0 to 100 when there is enough input to score, and the result can show **Insufficient evidence** when inputs are too limited.
2. Inspect the matched excerpts and check statuses. A clear request for payment or credentials can raise the minimum score to 50. Tamil scoring covers selected tested phrases.
3. Follow the recommended checks using a company career page or contact details you find independently. A low score provides limited evidence, and a high score signals caution without establishing fraud.
4. Save a redacted result to your private history or submit a report if you want the moderation team to review it.

## Architecture

```mermaid
flowchart LR
    Browser["Browser forms"] --> Next["Next.js route handlers and Server Components"]
    Next --> Engine["Versioned risk rules and privacy filters"]
    Next --> Domain["DNS and optional registry RDAP"]
    Next --> Auth["Supabase Auth"]
    Engine --> Groq["Groq API with consent and fixed observation codes"]
    Next --> API["Supabase PostgREST"]
    API --> DB["PostgreSQL RLS and scoped SQL functions"]
```

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : has
    AUTH_USERS ||--|| USER_ROLES : has
    AUTH_USERS ||--o{ SCANS : owns
    AUTH_USERS ||--o{ REPORTS : submits
    REPORTS ||--o| PUBLIC_REPORT_SUMMARIES : may_publish
    REPORTS o|--o{ MODERATION_ACTIONS : reviewed_by_event
    AUTH_USERS o|--o{ MODERATION_ACTIONS : acts
    SCAN_TOKEN_CLAIMS ||..o| SCANS : permits_once
    RATE_LIMITS {
        text bucket_key PK
        timestamptz window_start PK
        int count
    }
```

Submitted offer text goes to the scanner request and is dropped after analysis. Saving requires a confirmed email and a valid server-generated token. RLS handles ordinary owner reads and deletes. Privileged SQL functions limit writes to confirmed app flows and keep report decisions, publication and audit updates in one transaction. DNS routing is evidence of configuration. Confirm the recruiter, company and vacancy independently. Tamil scoring covers selected tested phrases. Evidence coverage and risk scores answer different questions. [Verisign RDAP documentation](https://www.verisign.com/news-insights/registration-data-access-protocol/help/)

## 💻 Tech Stack

| Layer | Technology |
| --- | --- |
| Application | Next.js App Router, React, TypeScript |
| Interface | Tailwind CSS, shadcn/ui patterns, Radix UI, Lucide, Motion, React Three Fiber |
| Authentication and data | Supabase Auth, PostgreSQL, row-level security |
| Optional explanations | Groq SDK with Zod validation |
| Verification | Vitest, Playwright, pgTAP, GitHub Actions |

## 🛡 Roles and Permissions

| Role | Access |
| --- | --- |
| Visitor | Sign-in, registration, recovery, About and legal pages |
| Verified user | Scanner, domain checks, own scan history and reports, published community summaries |
| Moderator or administrator | Review reports and manage summaries through the moderation queue |

## Getting started

Install Node.js 24, npm and Git. Docker is needed to run a local Supabase stack.

```bash
git clone https://github.com/iamTharun143/Job-Trust.git
cd Job-Trust
npm ci
```

Copy [`.env.example`](.env.example) to `.env.local` in the repository root. Set up Supabase below, then run `npm run dev` and open [http://localhost:3000](http://localhost:3000). On Windows, use `npm.cmd` if PowerShell blocks the npm shim.

### Connect Supabase

#### Where to put credentials

At the repository root, copy [`.env.example`](.env.example) to `.env.local` if the local file is missing. Keep all values in that Git-ignored file. `npm run dev` loads it when started from the repository root.

1. In the Supabase project's **Connect** dialog, copy the Project URL into `NEXT_PUBLIC_SUPABASE_URL`.
2. Open **Project Settings → API Keys**. Copy the **Publishable key** (`sb_publishable_…`) into `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. On the same dashboard page, copy the **Secret key** (`sb_secret_…`) into `SUPABASE_SERVICE_ROLE_KEY`. Keep this variable server-side. The application rejects elevated keys in the publishable-key field.
4. Keep `APP_BASE_URL=http://localhost:3000` for local verification. Generate separate app secrets for `SCAN_RESULT_SIGNING_SECRET` and `RATE_LIMIT_KEY_SECRET` if those fields are blank, then restart Next.js. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)

#### Local stack

Start Docker Desktop and run these commands from the repository. The Supabase CLI version is pinned to 3.4.0 here and in CI.

```powershell
npx.cmd --yes supabase@3.4.0 start
npx.cmd --yes supabase@3.4.0 status
npx.cmd --yes supabase@3.4.0 test db
```

Use the URL and keys from the local stack to run against it. The local auth inbox URL appears in `supabase status`. Use that inbox to confirm a registration or open a password reset link in the browser that requested it. [Supabase CLI setup](https://supabase.com/docs/guides/local-development/cli/getting-started)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project API URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser-safe publishable key. The legacy anon key works as a fallback. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only secret or legacy service role key for validated privileged writes, account deletion and rate limiting |
| `SCAN_RESULT_SIGNING_SECRET` | Server-only random secret of at least 32 characters for authenticated encryption of save tokens and signing the recovery marker |
| `RATE_LIMIT_KEY_SECRET` | Separate server-only random secret of at least 32 characters for hashing rate-limit keys |
| `APP_BASE_URL` | Exact application origin, such as `http://localhost:3000` in development or your HTTPS deployment origin |
| `JOBTRUST_RDAP_ENABLED` | Set to `true` to allow per-request, opt-in Verisign registration-date lookups for supported .com and .net domains |
| `GROQ_API_KEY` | Optional server-only key from a GroqCloud Free-plan project |
| `GROQ_MODEL` | Optional model override. Defaults to `qwen/qwen3.8-27b`. `openai/gpt-oss-20b` is also supported. |

Generate each app secret separately with `node -p "require('node:crypto').randomBytes(32).toString('hex')"` and enter it in the local environment file. Keep the privileged Supabase key and app secrets on the server.

#### Hosted project

Sign in to the Supabase CLI as a project operator. Link the repository, review the dry run, and apply the ordered migrations. Enter migration credentials through the CLI prompts or your secure environment. If you applied the first four migrations in the SQL Editor, review your CLI migration history before using db push. For this release you can run only the new [verified-account migration](supabase/migrations/20261128000100_verified_accounts.sql) in the SQL Editor after the first four. It revokes anonymous reads of published community summaries. Deploy it alongside the auth-first app.

```powershell
npx.cmd --yes supabase@3.4.0 login
npx.cmd --yes supabase@3.4.0 link --project-ref YOUR_PROJECT_REF
npx.cmd --yes supabase@3.4.0 db push --remote --dry-run
npx.cmd --yes supabase@3.4.0 db push --remote
```

In **Authentication → URL Configuration** set the Site URL to `http://localhost:3000` for a local development app. Add `http://localhost:3000/auth/callback` and `http://localhost:3000/auth/callback?flow=recovery` to Redirect URLs. Enable email confirmation. Open email links in the browser that requested them. Hosted default email delivery has limited recipients and volume. Configure SMTP for testing with other addresses. [Migration workflow](https://supabase.com/docs/guides/deployment/database-migrations), [Auth redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls), [Test Auth flows](https://supabase.com/docs/guides/auth/testing-auth-flows)

#### Set up a moderator

After the intended staff user creates and confirms an account, an operator who has database access can run:

```sql
update public.user_roles
set role = 'moderator'
where user_id = 'REPLACE_WITH_CONFIRMED_AUTH_USER_UUID'::uuid;
```

Use `admin` for an administrator. Review the user UUID and query result. Fictional scan examples are labeled in the signed-in scanner. SQL fixtures roll back and connected browser tests create their own account fixtures on a test target. The local configuration disables automatic seeding.

### Enable Groq explanations

1. In the JobTrust repository root, open `.env.local`. If the file is missing, copy [`.env.example`](.env.example) to `.env.local`.
2. Paste your actual Groq key immediately after `GROQ_API_KEY=`. Keep the key in that Git-ignored file. Leave `GROQ_MODEL=` blank for the default or enter one of the supported model IDs above.
3. Restart the development server. Open [the scanner](http://localhost:3000/scan), select **Add an optional Groq AI explanation**, then choose English or Tamil and submit an offer. Keep your GroqCloud project on the Free plan. [Groq API keys](https://console.groq.com/keys), [Free-plan limits](https://console.groq.com/docs/rate-limits), [Qwen model card](https://console.groq.com/docs/model/qwen/qwen3.8-27b)

The opt-in shares fixed warning codes and general job context flags with Groq. JobTrust keeps the original offer, contact fields and matched excerpts within the app. Groq explains only supported signals. The app validates the JSON, ties warning cards to local evidence, and keeps the score and saved history under the deterministic engine. Groq processing follows the account’s data controls. [Groq data handling](https://console.groq.com/docs/your-data)

Groq is limited to three request attempts per minute across the app. One transient server-error retry may use an additional slot. Local development uses an in-process Groq quota if the shared limiter is unavailable. Production requires the Supabase limiter migration. If the key, provider, timeout or structured output fails, the scan returns its rule-based assessment.

Run the optional live browser suite with your Free-plan credentials and only the built-in fictional offers.

```powershell
$env:JOBTRUST_LIVE_GROQ = '1'
npx.cmd playwright test --config=playwright.groq.config.ts
```

Use `JOBTRUST_APP_ENV_FILE` to load configuration from a specific file. Stop any existing dev server on port 3000 before running the live suite.

## Verification

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npx.cmd playwright install chromium
npm.cmd run test:e2e
npm.cmd run build
```

The default browser suite expects blank Supabase credentials. The connected suite reads `.env.local` and any supplied process environment.

```powershell
npx.cmd playwright test --config=playwright.supabase.config.ts
```

The connected suite creates and deletes fictional accounts, briefly publishes a fictional summary and checks account isolation. It runs against the local stack by default. Set `JOBTRUST_TEST_PROJECT_REF` to the exact reference of a disposable hosted test project to run the hosted-compatible tests. Confirmation and recovery in the automated suite use local Mailpit. The SQL suite uses rollback-only fixtures and verifies database roles with `supabase test db`. [Supabase database testing](https://supabase.com/docs/guides/database/testing)

### Verify email confirmation and recovery on hosted Supabase

1. Use a dedicated test inbox you control. The built-in Supabase mailer delivers only to organization members. For other addresses, set up a test SMTP provider in **Authentication → SMTP Settings**. [Supabase hosted Auth testing](https://supabase.com/docs/guides/auth/testing-auth-flows)
2. Under **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` and `http://localhost:3000/auth/callback?flow=recovery` to the Redirect URLs. Keep email confirmation enabled. Use the exact origin shown by the running app.
3. In JobTrust, select **Create an account**, register with the test inbox, and open the confirmation link in the same browser that requested it. Confirm that JobTrust opens the dashboard.
4. Sign out. Select **Forgot your password?**, request a link for the test inbox, and open it in the same browser. Set a different password, sign out, and confirm that the new password signs in while the old one is rejected. Keep confirmation and recovery links private.

### Release verification status

The editorial redesign passed the production build, ESLint, TypeScript, 34 Vitest tests, 10 Playwright regression tests and two hosted Supabase tests for private access, moderation and shared rate limiting. Browser checks also covered the responsive layout, selected axe accessibility rules, and the WebGL fallback. Complete hosted email confirmation and recovery, the formal local policy suite, and the full live Groq regression before release sign-off. [Design report](DESIGN_REPORT.md)

## 🚦 Deployment

1. Apply and verify migrations on staging with the intended Supabase configuration. Run the SQL and signed-in suites, and manually check registration confirmation and password reset.
2. Configure a Next.js project on Vercel with Node.js 24, the production environment variables and the exact HTTPS origin. Align Supabase Auth redirects. Verify health, consent, rate limits and provider failure states on that origin. Production scan and verification requests require the shared limiter. Scan and domain-check limits use a keyed digest of the authenticated account ID. Verification and recovery email requests have additional keyed email and network limits. [Vercel Next.js guide](https://vercel.com/docs/frameworks/full-stack/nextjs), [Vercel request headers](https://vercel.com/docs/headers/request-headers)
3. Confirm the operator's backup policy, encrypt exports at rest, and test recovery on a separate project. Treat backups as private data. Review which deleted records can remain in backups until expiration. [Supabase backup guide](https://supabase.com/docs/guides/platform/backups)
4. Review privacy and retention, registry terms, accessibility and applicable requirements before authorizing a public release. P1 features are tracked in [TASKS.md](TASKS.md).

If scans return `LIMITER_UNAVAILABLE` in production, check the service key, app secret, network connectivity and rate-limit migration. If account actions fail, check Auth URLs, confirmation and browser session cookies. If a DNS or registry check reports unavailable, use an independently obtained company contact. For discussion or interviews, see [PORTFOLIO.md](docs/PORTFOLIO.md).

## 📂 Project Structure

```text
Job-Trust/
├── app/          # Pages, API handlers and authentication callback
├── components/   # Forms, workspace UI and result views
├── lib/          # Auth, privacy, scoring, Groq and domain evidence
├── supabase/     # Ordered migrations and database policy tests
├── tests/        # Unit, browser and connected integration tests
├── docs/         # Threat model, portfolio notes and design research
├── LICENSE
└── README.md
```

## 📚 Project Documentation

- [Product requirements](JobTrust_Master_PRD.md) and [implementation plan](PLAN.md)
- [Task tracker](TASKS.md), [authentication report](AUTHENTICATION_REPORT.md), and [release report](RELEASE_REPORT.md)
- [Design report](DESIGN_REPORT.md) and [threat model](docs/THREAT_MODEL.md)

## 👤 Author

[Tharun (@iamTharun143)](https://github.com/iamTharun143)

## 📄 License

JobTrust is licensed under the [MIT License](LICENSE). See [license attribution](docs/design-learning/LICENSE_ATTRIBUTION.md) for third-party components, icons and fonts.
