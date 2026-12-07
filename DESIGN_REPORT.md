# JobTrust frontend redesign

The historical screenshot captures referenced here are retained in the local project archive. Current authentication screenshots are included in the [authentication report](AUTHENTICATION_REPORT.md).

## Editorial redesign

The landing page now pairs an asymmetric headline with an original, pointer-responsive credential rendered in React Three Fiber. The previous midnight landing centered its headline over a purple grid and preview. The new page puts the scan action and confirmed-email requirement first, then shows a labeled fictional example and explains how to check an offer independently.

Warm stone, deep ink and emerald tie the public site to the account pages, workspace and findings. Instrument Serif, DM Sans and JetBrains Mono are served locally. The results emphasize evidence, uncertainty and next steps. The scanner and protected pages use the existing account, data and submission flows. [Design system](DESIGN.md)

| View | Local captures |
| --- | --- |
| Landing before and after | [Previous desktop](output/jobtrust-midnight/after/landing-1440.png), [editorial desktop](output/editorial-redesign/about-1440.png), [full editorial page](output/editorial-redesign/about-full.png) |
| Smaller screens | [1024 px](output/editorial-redesign/about-1024.png), [768 px](output/editorial-redesign/about-768.png), [390 px](output/editorial-redesign/about-390.png), [375 px](output/editorial-redesign/about-375.png) |
| Account and workspace | [Sign-in](output/editorial-redesign/login-1440.png), [registration](output/editorial-redesign/register-390.png), [dashboard](output/editorial-redesign/dashboard-1440.png), [mobile dashboard in dark mode](output/editorial-redesign/dashboard-dark-390.png), [scan result](output/editorial-redesign/result-1440.png) |

The desktop scene loads once it enters the viewport on eligible devices. Mobile, reduced-motion, unsupported WebGL and lower-power devices get the static credential. The Edge audit confirmed the desktop canvas with software WebGL and the static fallback on tablet and phone. The canvas stopped offscreen and rendered again when scrolled back into view. It also caught overflow in Tamil display type at 390 px, which passed after adjusting the type and wrapping. Physical device frame rates and screen-reader use remain unmeasured.

### Verification

| Check | Result |
| --- | --- |
| Production build, lint and TypeScript | Passed. The optimized build generated 31 pages. |
| Unit and public browser regression | 34 Vitest tests and 10 Playwright tests passed. The Playwright suite includes auth protections, recovery link handling, language and theme persistence, and four-width responsive checks. |
| Browser visual audit | Edge rendered the landing, registration and workspace with no overflow in the checked views. The selected axe A/AA checks passed on the landing, sign-in and dashboard. The audit exercised keyboard dismissal of mobile navigation, preview tabs, the FAQ, theme switching and the private scan-and-save workflow. |
| Hosted Supabase | Two tests passed for ownership, private sessions, moderation and concurrent shared limits. The email test requires local Mailpit and skipped for the hosted target. Disposable test accounts were removed. |
| Live Groq | Direct model and structured-completion probes returned HTTP 200. The hosted-app Playwright test exercised the AI explanation for an English sample, then received the rule-based fallback on another sample. Reliable completion of the full English and Tamil live suite remains open. |

Hosted email delivery and recovery, the formal local Supabase policy suite, and live Groq regression remain release checks. See [TASKS.md](TASKS.md).

## Midnight redesign (previous iteration)

The visual checkpoint for that iteration is `f0a7f07935ce3b55432433b31bc782c2b9a41907` at `checkpoint/jobtrust-before-midnight`. It was made before editing the current design.

The first three supplied screenshots guided the midnight landing, light analytics workspace, and risk assessment. The additional screenshots informed whitespace, risk breakdowns, and concise result sections. JobTrust uses its own logo, copy, local components and data. The preview’s examples are labeled like the existing fictional offer.

| Area | Current design |
| --- | --- |
| Landing | A centered midnight hero, subdued purple grid, keyboard-operable four-tab browser preview, and existing working links to scanner, verification, recruiter checks and reporting. |
| Authenticated workspace | Compact segmented navigation, four private scan totals, scan activity from the latest 100 stored records, risk distribution from exact counts, and a frequency list derived from real saved findings. Staff links rely on the existing role access model. |
| History | Date-based lookup in UTC, severity filters, stable sorting and pagination, row-level detail links and the existing authenticated delete endpoint. |
| Scanner and results | The two-column scanner retains one text input for offers or messages, all existing validation and explicit optional AI consent. Results add a semicircular heuristic gauge, supported finding counts, method labels and a report link. |
| Other routes | Shared Inter typography with Tamil fallback, semantic surfaces, purple focus and action tokens, and the existing page-specific forms, protections and moderation controls. |

The saved-scan schema does not persist job title, employer, or analysis method. The history omits those columns and searches by recorded date. The single-scan gauge follows the existing cutoffs at 20, 50 and 75. A dashboard-wide gauge would suggest a combined risk rating, so the workspace uses a distribution of actual scans. The finding cards count only the three severities the engine supports.

### Screenshots

- Landing — before desktop (`output/jobtrust-midnight/before/landing-1440.png`) and after desktop (`output/jobtrust-midnight/after/landing-1440.png`).
- Scanner — before mobile (`output/jobtrust-midnight/before/scanner-375.png`) and after mobile (`output/jobtrust-midnight/after/scanner-375.png`).
- Workspace — before desktop (`output/jobtrust-midnight/before/dashboard-1440.png`) and after desktop (`output/jobtrust-midnight/after/dashboard-1440.png`). These captures show disconnected states.
- Risk result — previous result (`output/jobtrust-design/after/result-light-1440.png`), current desktop with Groq (`output/jobtrust-midnight/after/result-light-1440.png`) and current mobile with rules (`output/jobtrust-midnight/after/result-dark-375.png`). The same fictional sample returned HTTP 200 and 50/100 in both current paths.
- Tamil landing at 375 px (`output/jobtrust-midnight/after/landing-ta-light-375.png`) and English landing at 1920 px (`output/jobtrust-midnight/after/landing-1920.png`).

### Current verification

| Check | Result |
| --- | --- |
| Production checks | ESLint, TypeScript, all 33 Vitest tests and the optimized build passed. |
| Responsive browser audit | Chromium passed 75 page and width combinations across 15 routes at 375, 768, 1024, 1440 and 1920 px, including the disconnected workspace states. An additional 24 Tamil route and width checks passed, including the repaired 1280 px navigation. |
| Accessibility and interaction | 16 scoped axe A/AA checks found zero violations. Pointer and keyboard tab selection passed in both languages and themes at 375 px. |
| Frontend Playwright | All 13 checks passed across runs. The initial Windows development run had nine clean passes, one pass on retry, and three timeouts or manifest-related failures. The same layout and navigation tests passed on the optimized build. The raw-offer privacy check passed on the running app, as did a fresh Tamil-flow rerun. |
| Existing local app | The fictional scanner worked with Groq and with rules alone. Company verification and public reports responded successfully. Private scan and moderation APIs returned 401 for guests. Browser visits to dashboard and moderation redirected to sign-in. The running app was exercised through its browser and HTTP interfaces. |
| Backend preservation | Git object hashes matched for all 44 checked API, auth, risk, AI, integration, security and Supabase files. |
| Hosted test suites | The credential-free Groq suite skipped one case and Supabase skipped three. The standalone guest Groq smoke passed. Authenticated history filtering, dashboard charts and inline deletion still need a signed-in fixture run on this revision. |
| Database policy suite | The CLI attempted its local test. No PostgreSQL instance listened on port 54322, so pgTAP ran zero assertions. |

### Visual quality score

**91/100 for the observed public and guest-facing Chromium sample.** The full authenticated dashboard is outside this score.

| Criterion | Score | Observed evidence |
| --- | ---: | --- |
| Hierarchy | 14/15 | The primary CTA and result score are clear. At smaller widths the lower preview and evidence require scrolling. |
| Typography | 9/10 | Inter and the Tamil fallback render clear levels. Tamil hero copy occupies more lines on mobile. |
| Layout and spacing | 14/15 | The preview and analytical cards align at wide widths. Supporting sections become tall when stacked. |
| Brand identity | 9/10 | Midnight, lavender and risk colors establish an original treatment. Inner pages intentionally use quieter neutral surfaces. |
| Component consistency | 9/10 | Tokens, rounded surfaces and buttons are shared. The product preview has its own light styling so the example stays legible in either theme. |
| Responsiveness | 15/15 | The measured views reflowed without document overflow after the Tamil breakpoint fix. |
| Accessibility | 8/10 | Automated checks and keyboard tab access passed. Screen-reader and assistive-device coverage remain open. |
| Interaction | 5/5 | The four preview tabs respond to keyboard and pointer input, and live scan results were reachable. |
| Performance | 4/5 | One optimized desktop landing sample loaded in 349 ms with observed layout shift of 0.079. Network and low-end device coverage remain open. |
| Functional completeness | 4/5 | Public tools and guest flows worked. New signed-in analytics and history interactions are awaiting fixture verification. |

**Deployment readiness:** The build and measured guest journeys are ready for staging review. Release sign-off still requires the signed-in regression pass, the hosted confirmation and recovery flow with a dedicated inbox, and the CLI database policy suite.

## Previous redesign

28 November 2026

## Design and scope

JobTrust uses an original evidence-review visual direction. Neutral application surfaces frame a navy assessment preview, with cobalt reserved for actions and semantic colors paired with text for risk. Manrope provides the page hierarchy, Inter supports reading and form labels, and IBM Plex Mono distinguishes scores and record dates.

| Area | Before | Redesign |
| --- | --- | --- |
| Landing | Gradient console, circular score and stacked promotional cards | Flat navy evidence sheet, numeric risk index and linear meter, editorial dividers, and a compact list of working tools |
| Login and registration | Brand aside precedes the controls | Forms lead the reading and tab order. The supporting panel preserves the separate guest path. |
| Scanner, company and recruiter tools | Shared forms with loosely separated guidance | Consistent page introductions, legible fields and a clearly differentiated limitations rail |
| Risk results | Generic panel treatment and blue progress track | Severity-colored score panel and track, with the existing textual risk and evidence details |
| Dashboard and scan history | Standard cards and date text | Tabular metrics and scan metadata, stronger workspace separation and recognizable navigation states |
| Community reports and moderation | Repeated cards and a dense integration status line | A single report list with dividers, a separate filter row, and individually labeled real integration states |
| Settings and mobile navigation | Single-column settings and compact drawer links | Paired preference panels at desktop widths, wider drawer targets and a shorter mobile footer |

## Checkpoint and evidence

Local Git checkpoint `c49e71b19da27e360cd12926ff01177e9c6ed90b` is retained at `checkpoint/jobtrust-pre-design-20261128-221001`. The checkpoint includes the pending source present at the start of the design task. The working branch and staging index were preserved.

- Landing at desktop width — before (`output/jobtrust-design/before/landing-light-1440.png`) and after (`output/jobtrust-design/after/landing-light-1440.png`).
- Mobile sign-in — before (`output/jobtrust-design/before/login-light-375.png`) and after (`output/jobtrust-design/after/login-light-375.png`).
- Mobile scanner in dark mode — before (`output/jobtrust-design/before/scanner-dark-375.png`) and after (`output/jobtrust-design/after/scanner-dark-375.png`).
- Desktop scanner result — before (`output/jobtrust-design/before/result-light-1440.png`) and after (`output/jobtrust-design/after/result-light-1440.png`). Both used the real scan endpoint with the same labeled fictional fixture and returned HTTP 200 with score 50.

Screenshot comparisons for account-only routes use disconnected states. Hosted regression tests separately exercise signed-in data and moderation using disposable records.

Visual review led to two final layout refinements. The mobile footer uses two columns to reduce scrolling. The settings preference cards share a row only at wide widths, and the account and privacy sections span the full content column so guest and signed-in layouts retain the same rhythm.

The redesign introduced no new dependencies. Against the checkpoint, Git object comparisons matched all 68 files examined under API routes, auth routes, backend libraries, database configuration and migrations, and automated tests.

## Verification

The final lint, TypeScript, Vitest and optimized build commands exited successfully. All 33 Vitest tests passed. A local Chromium desktop landing sample recorded 562 ms before and 428 ms after, with observed layout shift below 0.001 in both runs. This is a single local comparison.

Chromium 159 checked 13 page states at 375, 768, 1024 and 1440 px in both themes. All 104 checks returned a rendered page with a main heading, the expected theme and no horizontal document overflow. Settings passed all eight combinations again after its final layout refinement. The audit saved 58 redesigned images, including both mobile drawers. The drawer opened from the keyboard, closed with Escape and restored focus at 375 px in both themes. At 375 and 1440 px, 16 selected axe A/AA runs covered landing, scanner, sign-in and dashboard in both themes and reported zero violations.

| Regression | Actual result |
| --- | --- |
| Frontend Playwright | The Windows development run passed 10 of 13. Three checks encountered manifest, hydration or navigation failures. The unchanged scanner validation and recovery, keyboard navigation with persistent dark mode, and responsive layout checks all passed against the optimized build. The optimized run also passed the raw-offer privacy and Tamil persistence checks. |
| Live Groq | 1 Playwright test passed, covering fictional English job and recruiter inputs and a Tamil internship. |
| Hosted Supabase | 2 passed and 1 skipped. The passing checks covered real sessions, scan handoff and ownership, saving and deletion, community moderation, and shared rate limiting. The email test was skipped because it requires the local Mailpit stack. |
| Supabase CLI policies | CLI 3.4.0 attempted the rollback-only suite. Local PostgreSQL refused the connection on port 54322 before any assertion ran. |

## Visual quality rubric

The score applies to the rendered Chromium sample. It includes the optimized browser interaction checks and the observed fictional scan flow.

| Category | Score | Evidence |
| --- | ---: | --- |
| Visual hierarchy | 14/15 | The offer check and risk summary are immediately identifiable. The desktop evidence preview has less visual weight than the headline. |
| Typography | 9/10 | Three consistent type roles make controls, copy and data easy to distinguish. Compact sidebar labels retain a smaller type scale. |
| Layout and spacing | 14/15 | The four widths reflow cleanly. The tablet landing intentionally uses a stacked composition, making the supporting example lower on the page. |
| Brand identity | 9/10 | A navy evidence sheet, restrained accents and hairline dividers tie the pages to offer screening. Some supporting panels retain a familiar utility layout. |
| Component consistency | 9/10 | Buttons, focus rings, fields and panels share tokens. Some existing page-specific surfaces still use separate treatment. |
| Responsiveness | 15/15 | No overflow across the measured widths or themes, plus a passing responsive production regression. |
| Accessibility | 8/10 | Axe and drawer focus checks passed. Screen-reader and physical-touch coverage are still open. |
| Interaction quality | 5/5 | Keyboard menus, persisted theme and scanner error recovery worked on the optimized build. Reduced motion remained available. |
| Performance | 4/5 | Production built successfully, with low observed shift in the local smoke run. Network and device performance remain unmeasured. |
| Functional completeness | 5/5 | The measured public interface, guest scan, result, locale and navigation paths worked. Release gates are listed below. |
| **Total** | **92/100** | [Workspace rubric](docs/design-learning/QUALITY_RUBRIC.md) |

## Remaining release verification

- Complete hosted registration, confirmation and password recovery with a dedicated inbox. See the [hosted email verification guide](README.md#verify-email-confirmation-and-recovery-on-hosted-supabase).
- Run the formal Supabase CLI policy suite against the disposable local stack.
- For accessibility sign-off, add physical touch, screen-reader and cross-browser coverage beyond the Chromium checks in this report.
