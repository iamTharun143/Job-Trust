# JobTrust release verification

Date — 27 November 2026\
Decision — **Release sign-off pending**

The optimized build passes. Hosted email confirmation and password recovery still require a dedicated inbox. The Supabase CLI policy suite requires a running disposable PostgreSQL instance.

## Verification results

| Check | Result |
| --- | --- |
| ESLint and TypeScript | Passed on the current source. |
| Vitest | 33 tests passed across 6 files. |
| Production build | Passed. Next.js generated all 27 pages in its static-generation step. |
| Dependency advisory audit | `npm audit` reported zero advisories for the checked lockfile. |
| Source credential check | No configured server values or key-pattern matches in 145 tracked or unignored files. Git ignores `.env.local` and does not track it. |
| Supabase CLI pgTAP | The cached 3.4.0 binary ran. `supabase test db --local` exited before assertions because PostgreSQL at `127.0.0.1:54322` refused the connection. |
| Hosted email | Awaiting a dedicated inbox. The hosted Playwright suite uses preconfirmed fixtures for sign-in. The automated email test requires local Mailpit. |

The existing SQL suite contains 34 assertions. An earlier embedded PostgreSQL run passed all 34 assertions. The formal Supabase CLI run remains open. Hosted Playwright also covers access restrictions through the application and PostgREST. [Supabase CLI database testing](https://supabase.com/docs/guides/local-development/cli/testing-and-linting)

## Sign-off steps

1. Follow the [hosted email verification procedure](README.md#verify-email-confirmation-and-recovery-on-hosted-supabase). Use a dedicated inbox, follow both links in the browser that requested them, and confirm that the old password fails after reset. Keep passwords and links private.
2. Once Docker Desktop and its WSL 2 prerequisites are approved and running, start the local Supabase stack and run the policy suite from the repository. The checked-in configuration uses PostgreSQL 17 with seeding disabled.

   ```powershell
   npx.cmd --yes supabase@3.4.0 start
   npx.cmd --yes supabase@3.4.0 test db
   ```

3. For deployment, use the production HTTPS origin for `APP_BASE_URL` and configure the corresponding Supabase redirect URLs and server-side credentials. Confirm the [verification log](TASKS.md#verification-log) reflects the results before release.

## Authentication-first release update

The redesigned application requires verified sign-in for tools and community access. The current [authentication report](AUTHENTICATION_REPORT.md) records the passing browser, hosted Supabase, Groq and embedded database checks. Deployment still requires the fifth migration, hosted email confirmation and password recovery with a dedicated inbox, and the Supabase CLI test suite on a running local stack.
