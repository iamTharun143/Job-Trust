# JobTrust

JobTrust helps job and internship applicants assess suspicious offers. The scanner shows matched warning signs, an explainable risk index, and steps to verify the offer. The company and recruiter tools show DNS, domain comparisons, and optional registration dates. Verified users can save and delete scans, submit private reports, and withdraw them. Authorized staff review reports and publish de-identified summaries. Core journeys support English and Tamil.

[Product requirements](JobTrust_Master_PRD.md) · [Implementation plan](PLAN.md) · [Verified progress](TASKS.md) · [Threat model](docs/THREAT_MODEL.md) · [Portfolio notes](docs/PORTFOLIO.md)

## Run JobTrust

Use Node.js 24 LTS and npm. On Windows, use `npm.cmd` if PowerShell blocks npm's script shim.

```powershell
npm.cmd ci
npm.cmd run dev
```

Configure Supabase using the steps below, then open [http://localhost:3000](http://localhost:3000) and sign in with a confirmed email. You can open [About JobTrust](http://localhost:3000/about) without an account. In the signed-in scanner, you can load a labeled fictional offer or paste the tested Tamil example `பதிவு கட்டணம் உடனடியாக செலுத்த வேண்டும்.`. Your dashboard and the community and moderation pages show database records when Supabase is connected. If Supabase is unavailable, sign-in stays closed and protected pages cannot be opened.

On the original Windows workspace, Application Control blocked native Node modules loaded from H:. Verification ran from the existing source copy under `%LOCALAPPDATA%\Temp\JobTrust-Project2-dev-20261126` with its own installed dependencies. The project source remains in the H: workspace. If you use a C: copy, synchronize source files before running its checks.

## Connect Supabase

### Where to put credentials

At the repository root, copy [`.env.example`](.env.example) to `.env.local` if the local file is missing. Keep all values in that Git-ignored file. `npm run dev` loads it when started from the repository root.

1. In the Supabase project's **Connect** dialog, copy the Project URL into `NEXT_PUBLIC_SUPABASE_URL`.
2. Open **Project Settings → API Keys**. Copy the **Publishable key** (`sb_publishable_…`) into `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. On the same dashboard page, copy the **Secret key** (`sb_secret_…`) into `SUPABASE_SERVICE_ROLE_KEY`. Keep this variable server-side. The application rejects elevated keys in the publishable-key field.
4. Keep `APP_BASE_URL=http://localhost:3000` for local verification. Generate separate app secrets for `SCAN_RESULT_SIGNING_SECRET` and `RATE_LIMIT_KEY_SECRET` if those fields are blank, then restart Next.js. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)

### Local stack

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

### Hosted project

Sign in to the Supabase CLI as a project operator. Link the repository, review the dry run, and apply the ordered migrations. Enter migration credentials through the CLI prompts or your secure environment. If you applied the first four migrations in the SQL Editor, review your CLI migration history before using db push. For this release you can run only the new [verified-account migration](supabase/migrations/20261128000100_verified_accounts.sql) in the SQL Editor after the first four. It revokes anonymous reads of published community summaries. Deploy it alongside the auth-first app.

```powershell
npx.cmd --yes supabase@3.4.0 login
npx.cmd --yes supabase@3.4.0 link --project-ref YOUR_PROJECT_REF
npx.cmd --yes supabase@3.4.0 db push --remote --dry-run
npx.cmd --yes supabase@3.4.0 db push --remote
```

In **Authentication → URL Configuration** set the Site URL to `http://localhost:3000` for a local development app. Add `http://localhost:3000/auth/callback` and `http://localhost:3000/auth/callback?flow=recovery` to Redirect URLs. Enable email confirmation. Open email links in the browser that requested them. Hosted default email delivery has limited recipients and volume. Configure SMTP for testing with other addresses. [Migration workflow](https://supabase.com/docs/guides/deployment/database-migrations), [Auth redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls), [Test Auth flows](https://supabase.com/docs/guides/auth/testing-auth-flows)

### Set up a moderator

After the intended staff user creates and confirms an account, an operator who has database access can run:

```sql
update public.user_roles
set role = 'moderator'
where user_id = 'REPLACE_WITH_CONFIRMED_AUTH_USER_UUID'::uuid;
```

Use `admin` for an administrator. Review the user UUID and query result. Fictional scan examples are labeled in the signed-in scanner. SQL fixtures roll back and connected browser tests create their own account fixtures on a test target. The local configuration disables automatic seeding.

## Enable Groq explanations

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

Use `JOBTRUST_APP_ENV_FILE` to point the C: test copy to your workspace’s `.env.local` without copying the key. Stop any existing dev server on port 3000 before running the live suite.

## Run verification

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

The connected suite creates and deletes fictional accounts, briefly publishes a fictional summary and checks account isolation. It runs against the local stack by default. Set `JOBTRUST_TEST_PROJECT_REF` to the exact reference of a disposable hosted test project to run the hosted-compatible tests. Confirmation and recovery in the automated suite use local Mailpit. The SQL suite uses rollback-only fixtures and verifies database roles with `supabase test db`. On the C: test copy, point `JOBTRUST_APP_ENV_FILE` to the workspace’s `.env.local` to load the app configuration without duplicating secrets. [Supabase database testing](https://supabase.com/docs/guides/database/testing)

### Verify email confirmation and recovery on hosted Supabase

1. Use a dedicated test inbox you control. The built-in Supabase mailer delivers only to organization members. For other addresses, set up a test SMTP provider in **Authentication → SMTP Settings**. [Supabase hosted Auth testing](https://supabase.com/docs/guides/auth/testing-auth-flows)
2. Under **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` and `http://localhost:3000/auth/callback?flow=recovery` to the Redirect URLs. Keep email confirmation enabled. Use the exact origin shown by the running app.
3. In JobTrust, select **Create an account**, register with the test inbox, and open the confirmation link in the same browser that requested it. Confirm that JobTrust opens the dashboard.
4. Sign out. Select **Forgot your password?**, request a link for the test inbox, and open it in the same browser. Set a different password, sign out, and confirm that the new password signs in while the old one is rejected. Keep confirmation and recovery links private.

## Architecture

```mermaid
flowchart LR
    Browser["Browser forms"] --> Next["Next.js route handlers and Server Components"]
    Next --> Engine["Versioned risk rules and privacy filters"]
    Next --> Domain["DNS and optional registry RDAP"]
    Next --> Auth["Supabase Auth"]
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

## Production preparation

1. Apply and verify migrations on staging with the intended Supabase configuration. Run the SQL and signed-in suites, and manually check registration confirmation and password reset.
2. Configure a Next.js project on Vercel with Node.js 24, the production environment variables and the exact HTTPS origin. Align Supabase Auth redirects. Verify health, consent, rate limits and provider failure states on that origin. Production scan and verification requests require the shared limiter. Scan and domain-check limits use a keyed digest of the authenticated account ID. Verification and recovery email requests have additional keyed email and network limits. [Vercel Next.js guide](https://vercel.com/docs/frameworks/full-stack/nextjs), [Vercel request headers](https://vercel.com/docs/headers/request-headers)
3. Confirm the operator's backup policy, encrypt exports at rest, and test recovery on a separate project. Treat backups as private data. Review which deleted records can remain in backups until expiration. [Supabase backup guide](https://supabase.com/docs/guides/platform/backups)
4. Review privacy and retention, registry terms, accessibility and applicable requirements before authorizing a public release. P1 features are tracked in [TASKS.md](TASKS.md).

If scans return `LIMITER_UNAVAILABLE` in production, check the service key, app secret, network connectivity and rate-limit migration. If account actions fail, check Auth URLs, confirmation and browser session cookies. If a DNS or registry check reports unavailable, use an independently obtained company contact. For discussion or interviews, see [PORTFOLIO.md](docs/PORTFOLIO.md). A project license is pending the owner's decision. MIT is proposed.

## License

Copyright © 2026 iamTharun143. JobTrust’s original source and documentation are available under the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for upstream components, icons and fonts.
