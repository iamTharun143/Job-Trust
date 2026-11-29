# JobTrust authentication-first verification

Status recorded on 29 November 2026. The pre-change checkpoint is `checkpoint/jobtrust-before-auth-first` at `2acbfca53c3f34700d1aeda72be15ba6c7975a4a`.

## Application changes

- The root opens sign-in for signed-out users and the dashboard for verified accounts. The marketing page is at `/about`.
- The login, registration, email verification and password recovery screens share a responsive navy design, original shield illustration, English and Tamil copy, theme controls and reduced-motion behavior.
- Next.js Proxy checks the Supabase user before protected navigation or feature API requests. Server-side checks verify identity, ownership and staff access at data boundaries. Signed-out API requests return 401. Verified accounts without staff permissions receive 403 from moderation APIs.
- The dashboard reads the signed-in profile, displays its own history and risk distribution, and offers account, appearance, language and sign-out actions.
- The [fifth migration](supabase/migrations/20261128000100_verified_accounts.sql) requires verified accounts for the affected Supabase tables and the withdrawal function, revokes anonymous access to published summaries and initializes the display name for new profiles. The migration preserves existing rows.

## Release verification

| Check | Result |
| --- | --- |
| Hosted Auth configuration | The Auth settings endpoint confirmed that email sign-up and email confirmation are enabled. |
| Hosted direct Supabase reads | An anonymous check still received HTTP 200 for the summary endpoint. Apply the fifth migration alongside the auth-first app and rerun this check before release. |
| Database policy assertions | Five migrations applied and all 37 assertions passed in disposable embedded PostgreSQL with a Supabase role and Auth schema fixture and a pgTAP-compatible assertion shim. |
| Supabase CLI pgTAP suite | The cached CLI reached the database connection step. Local port 54322 refused the connection. Run the suite after starting a Docker-backed Supabase stack. |
| Hosted Supabase Playwright | Two tests passed. Verified rejection of an unconfirmed login, valid and invalid credentials, session persistence, private scan save and delete, owner isolation, staff denial for a normal account, report submission, moderation, withdrawal, account deletion and database-backed 429 responses. The Mailpit test skipped on the hosted target. |
| Live Groq Playwright | Passed with three fictional English and Tamil inputs from a verified session. Scores stayed at 0, 50 and 50. A signed-out request received 401. |
| Hosted email delivery | Pending a dedicated inbox. A disposable account created already verified by the Admin API does not verify registration or mailbox delivery. |

## Finish hosted verification

The local preview is available at [http://localhost:3018](http://localhost:3018). Use this origin when configuring redirects for that preview.

1. In **Supabase → Authentication → URL Configuration**, add the exact app origin with `/auth/callback` and `/auth/callback?flow=recovery`. For a deployment, use its HTTPS origin and update the Site URL. Keep **Confirm email** enabled. [Supabase redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
2. Use a dedicated inbox you control. Supabase's built-in sender only delivers to project team addresses. Configure custom SMTP for other addresses and disable link tracking for authentication emails if your SMTP provider rewrites links. [Supabase email configuration](https://supabase.com/docs/guides/auth/auth-smtp)
3. Open JobTrust in a private browser window. Create the test account and wait for **Verify your email**. Before opening the email, try signing in and confirm JobTrust asks for email confirmation. Open the link in the same browser. The dashboard should show the test profile name. Refresh and confirm you stay signed in.
4. Sign out. Select **Forgot your password?**, submit the test email and open the recovery link in the same browser. Set a new password, confirm **Password updated** is shown, then verify the old password fails and the new password works. Reopen the used recovery link to verify that JobTrust lets you request a fresh one. Avoid sharing passwords or links.
5. Deploy the auth-first app alongside the fifth migration. If you previously ran migrations in the SQL Editor, run only the new file there after the first four. Verify that anonymous calls to the summary endpoint fail and verified users can still browse approved summaries.
6. Start Docker Desktop and then run `npx.cmd --yes supabase@3.4.0 start` and `npx.cmd --yes supabase@3.4.0 test db --local`. The local Mailpit test can verify app-side confirmation and recovery separately from hosted email delivery.

The master PRD and npm dependencies match the authentication checkpoint. Git excludes `.env.local`.

## Browser and build evidence

| Check | Result |
| --- | --- |
| ESLint, TypeScript and Vitest | Passed in the C-drive verification copy. Vitest ran 34 tests, including denial of guest Groq quota use. |
| Optimized build | `npm run build` passed on the final source. The build contained 51 public assets. A scan found zero matches for three fictional server credentials configured at build time. |
| Public browser regression | Nine checks passed against the optimized build in Edge. The callback test passed separately in the HTTP development app and verified that the callback response disables caching and referrers, and that an invalid recovery attempt can request a fresh link. |
| Layout and axe | Seven auth screens rendered without horizontal overflow at 375, 768, 1024 and 1440 px. The selected WCAG A/AA axe checks passed on five auth screens. Manual screen-reader checks and full WCAG conformance review remain open. |
| Visual evidence | [Desktop sign-in](output/jobtrust-authentication/login-1440.png), [tablet sign-in](output/jobtrust-authentication/login-768.png), [mobile sign-in](output/jobtrust-authentication/login-375.png), [desktop registration](output/jobtrust-authentication/register-1440.png). These screenshots show the disconnected-provider state in the credential-free production check. |

The Windows development server produced intermittent manifest read and streaming errors during a first browser run. The optimized build passed the affected public routes and viewport checks. The visual review confirmed that the signed-out screen keeps sign-in as the primary action, the form stays full-width on mobile and the left illustration is removed from the compact layout. The full rubric remains open for measured performance and manual assistive-technology coverage.

## Visual audit

Edge rendered the optimized build in light mode and the connected preview in light and dark modes. At 375 × 667 px, the mobile brand banner now occupies 92 px and the sign-in button ends at 546 px. Keyboard focus reached the skip link, Enter changed the theme and reduced-motion mode disabled the shield animation.

| Category | Points | Evidence |
| --- | ---: | --- |
| Visual hierarchy | 15/15 | Sign-in remains the primary action in desktop and mobile rendering. |
| Typography | 9/10 | Desktop and mobile use distinct heading and field-label roles. Tamil rendered on mobile. Zoom typography review remains open. |
| Layout and spacing | 15/15 | Form and branding stayed aligned without horizontal overflow at 375, 768, 1024 and 1440 px. |
| Brand identity | 10/10 | Original shield illustration, midnight grid and shared JobTrust typography. |
| Component consistency | 9/10 | Authentication routes reuse form, notice and button styles. Full theme coverage across protected pages remains open. |
| Responsiveness | 13/15 | All seven public auth layouts passed. Signed-in layouts were verified in the hosted desktop journey. |
| Accessibility | 8/10 | Five pages passed selected axe checks. Keyboard and reduced-motion checks passed. Manual screen-reader and zoom testing remain open. |
| Interactions | 4/5 | Password visibility, validation, recovery error navigation and theme switching passed. Email-link interactions remain open. |
| Performance | Unscored | No comparable browser performance trace was collected. |
| Functional completeness | 3/5 | Hosted login, denial, refresh and logout passed. Inbox confirmation and password recovery remain open. |
| **Provisional subtotal** | **86/95** | The full 100-point release score is open. |

The connected browser run also tested a disposable session with an expired stored deadline. Supabase refreshed the session and the dashboard loaded. After the refresh token was revoked, the browser returned to login with the expiry notice, and the private scans API returned 401.

[Connected desktop sign-in](output/jobtrust-authentication/login-configured-1440.png) · [Connected mobile sign-in in dark mode](output/jobtrust-authentication/login-configured-dark-375.png)

After the mobile layout adjustment, ESLint, TypeScript, all 34 unit tests, the optimized build and all nine production browser checks passed again.
