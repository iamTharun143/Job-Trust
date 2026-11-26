# JobTrust

JobTrust screens job and internship offers for warning signs. You can paste an offer, review the evidence and follow up with company DNS evidence or a recruiter email-domain comparison. Read [the implementation plan](PLAN.md) and [the development tracker](TASKS.md) for the status of each phase.

## Start locally

Use Node.js 24 LTS. In Windows PowerShell, run these commands from the workspace.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [JobTrust](http://localhost:3000). Guest screening works with credentials left blank. From the landing page, choose **Try a sample** to review a fictional internship offer. In development, the reports, dashboard and moderation pages offer separate, explicitly labeled fictional previews.

On this machine, the H: drive has limited free space. The running Phase 1 server uses a copy under `%LOCALAPPDATA%\Temp\JobTrust-Project2-dev-20261126`, where npm and Next.js can write larger files. Source and the lockfile are in the original workspace. To run from the original workspace after freeing space, use the commands above there. If you continue running from a copy, refresh it with your source edits before restarting the server.

## Connect account authentication

Copy `.env.example` to `.env.local` in the directory where the app runs. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `APP_BASE_URL` from your development setup. Add the callback URL derived from that origin to the allowed redirect URLs in Supabase Auth. Also allow the recovery callback at `/auth/callback?flow=recovery`. Enable email confirmation for a realistic registration check. Restart Next.js after changes. The [Supabase SSR guide](https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs&package-manager=npm) covers the cookie-based integration.

Phase 1 includes a Supabase Auth integration and disconnected account UI. Saved scans, live community reports, moderation writes, audit events and account deletion require the later database phases. Live DNS runs in local development. Production DNS will be enabled with the shared rate limiter.

## Run checks

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npx.cmd playwright install chromium
npm.cmd run test:e2e
npm.cmd run build
```

Run the Chromium suite with the demo development configuration and blank Supabase credentials. It reuses the local dev server when one is available. The unit tests exercise rules and domain parsing. The browser suite covers validation, error recovery, demo data, responsive layouts, keyboard navigation and a focused automated accessibility check.
