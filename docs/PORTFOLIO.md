# JobTrust portfolio notes

JobTrust helps applicants decide what to verify when a job or internship offer arrives. It brings the offer wording, optional company evidence and next actions into one review.

## Decisions to discuss

- The scanner uses versioned contextual rules and separates risk from evidence coverage. Category caps prevent repeated or overlapping indicators from dominating the result. Escalation for a clear fee or credential request is explicit.
- The user can scan as a guest. The result only includes predefined evidence cues and a limited domain comparison. A signed-in person can save a further-minimized result through an expiring token. The database claims the token and writes the result together.
- DNS lookup and optional registry evidence have their own statuses. Network errors produce unavailable checks. The verifier avoids contacting the offer URL or recruiter.
- PostgreSQL enforces ownership and rejects browser writes to roles and scores. Report publication, withdrawal and audit are transactional. Staff review anonymous summaries before publication.
- English and Tamil use shared interface strings. Tamil detection is limited to tested phrases. The score is heuristic and has no measured fraud-detection accuracy.

## Test evidence and remaining work

[The tracker](../TASKS.md) records the commands and actual results. The connected account journeys require a Supabase project. Opt-in Groq explanations use only allowlisted evidence codes, with strict JSON and Zod validation. Remaining P1 work covers local document extraction, bookmarks, browser print or PDF, optional Google sign-in, aggregate charts and reputation checks.
