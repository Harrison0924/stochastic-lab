# Independent preview audit

## Method and constraints

Run preview_review.py baseline on the initial Vite production build. Local Django WSGI, a temporary database and WebKit at 1920×1080, 1366×768, 1180×820, 820×1180 and 390×844. No production authorization was supplied. No live connection was attempted. The local stack omits the remote proxy and service. Test the proxy separately before releasing.

The 45 baseline visits covered foundations, inference, computation, the equipment laboratory, station, notebook, dashboard, broadcasting and vectors. No uncaught exceptions, failed requests, HTTP errors or document overflow surfaced. This says little about understanding. The reference lesson renderer and 19 interactive reference runs supplement these visits.

|Severity and reproduction|Learner or operational impact|Corrective action|
|---|---|---|
|High · audit the previous locks|Advisories include a critical dev server issue and high findings in shared libraries.|Patch only affected families and test both math rendering and authentication. See SECURITY_REMEDIATION_REPORT.md.|
|High · run render-test.mjs with another service on port 8000|Stale lesson schema produces misleading failures and could pollute test evidence.|Use render_local.py against the checkout.|
|High · inspect local POST handling|Local trust shortcut skipped the origin check used for proxy writes.|Move the check ahead of that branch. Add foreign-origin and oversized request tests.|
|Medium · inspect cold Learn resources|1,335,090 decoded JS bytes for the first lesson, including unrelated charting code.|Split ReferenceLesson from the main bundle.|
|Medium · [open Learn at laptop height](docs/preview/before1366learn.png)|The first price exercise begins at the fold below several optional paths. The highlighted equipment link competes with the objective.|Move optional applications below the first exercise and combine related navigation.|
|Medium · [read broadcasting on a phone](docs/preview/before390broadcast.png)|The first screen ends at the offsets and the complete reference is 4,646 px tall even on the laptop. Returning to the same operation takes effort.|Provide a direct exploration mode and retain the full reference.|
|Medium · guess at the transfer choice|A single binary answer leaves a durable transfer record with no independent replication.|Preserve that milestone and require separate, varied demonstrations for mastery.|
|Medium · edit a graph operation and read the supplied JAX example|Forward slopes are visible but the reverse calculation is implicit.|Show individual contributions flowing from the result to shared inputs.|
|Low · inspect chapter and reference resume|They use separate keys. The reference URL allowlist does not accept arbitrary query strings. Navigation skips chapter writes to this field.|Keep this boundary and use the chapter cursor and a separate project record.|

Physical rotation, Pencil input, screen readers and classroom transfer require human review.
