# JobTrust threat model

## Data and trust boundaries

The browser can supply offer text, company and recruiter details, report narratives, account credentials, filters and decisions. Route handlers treat these as untrusted input. Supabase Auth manages credentials and sessions. PostgreSQL stores account preferences, private scans and reports, public summaries, audit events, expiring token claims and pseudonymous rate-limit buckets.

| Risk | Control | Verification |
| --- | --- | --- |
| Arbitrary URL requests or internal lookups | Validate hosts, reject IP literals and internal or special-use names for provider checks, keep offer links local, query DNS by absolute name, fix the registry base URL and reject redirects. Bound provider time and response size. | Provider unit tests and verifier browser flow |
| Script and markup injection | React renders offer excerpts and narratives as text. Guest summaries exclude raw user content, URL paths and query values. | Browser privacy check and source inspection |
| Client-controlled scoring and save replay | Server-only rules. Authenticated encryption protects expiring scan tokens. A unique database claim records a token before writing the result, in the same transaction. Only the verified user's server can save. | Token regression tests and database policy cases |
| Cross-account access and staff elevation | Row-level security, explicit grants and authenticated user context for reads and deletes. Server checks the session and role. Privileged moderation SQL independently checks the actor's role and locks the report row. Operators assign staff roles. | Role and ownership tests |
| Unauthorized or misleading public reports | Submission starts pending. Staff write a new de-identified summary and confirm identifying details were removed. Server redaction removes common identifiers. Publication, unpublication, withdrawal and audit writes are transactional. | Embedded PostgreSQL permission and transition checks |
| Unbounded traffic | Bounded JSON, per-provider deadlines, and atomic per-minute PostgreSQL buckets for configured environments. Public production scan and verifier calls fail closed when the limiter is unavailable. | Limiter SQL assertions and connected browser test |
| Account takeover and request forgery | Same-origin browser writes, HTTP-only cookies, verified auth sessions, PKCE email links, a short-lived password recovery marker, and password confirmation for account deletion. | Browser disconnected auth coverage and connected verification checklist |
| Prompt injection and invented evidence | After opt-in, Groq receives only allowlisted observation codes. The schema limits categories to observed signals. The server rejects ungrounded warning IDs and suspicious response text. Groq has no tools and cannot change the score. | SDK transport tests with synthetic injection text and live browser checks |
| Confidentiality in operations | Keep credentials in server environment variables, avoid request body logging and keep raw offer text out of persistence. Use private, encrypted backups and restrict access. | Repository secret review and operator review |

## Data lifecycle

- Offer text is used for the request. Guest result state lives in the active page session. An explicit save handoff can store an encrypted redacted result in an HTTP-only cookie for up to 20 minutes.
- Private scans and reports remain until deletion or account removal. Withdrawal removes the corresponding public summary. A moderator can also unpublish an approved summary.
- Account deletion cascades to profiles, roles, scans, reports and linked public summaries. Audit reasons remain available to staff. Deleted actor and report IDs are cleared. Staff must keep identifying details out of reasons.
- Rate-limit buckets expire each minute. Expired rate buckets and token claims are removed in bounded batches during subsequent writes. Expired entries may remain until another relevant request arrives.
- Provider logs and backup retention are controlled by the operator and chosen services. Establish and verify those policies before public release.

Optional Groq explanations stay in the current scan session. The provider key stays server-side and SDK logging is disabled. The request quota uses the shared Postgres limiter in production and an in-process fallback in development. Groq’s data controls govern provider-side handling. [Groq data handling](https://console.groq.com/docs/your-data)

The implementation covers controls at the route and database levels. Embedded PostgreSQL tests simulate Supabase roles. The full Supabase Auth and PostgREST checks remain in [TASKS.md](../TASKS.md).
