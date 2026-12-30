# Dependency and access review

## Dependency evidence

The original npm audit reported 12 affected package entries, one critical, eight high, two moderate and one low. The manifest previously classified build tooling as production dependencies. Vite, Rollup and the CSS pipeline run during development or building. Do not expose Vite. The served application includes client routing, math rendering and chart utility code. Actual exposure depends on the advisory and used paths. Hash routing does not require a Node production server.

Scoped installs updated Vite 6.2.1 → 6.4.6, react-router-dom 7.3.0 → 7.18.8 and KaTeX 0.16.22 → 0.19.5. The audit-driven transitive refresh covered the router and turbo-stream tree, @babel/runtime, lodash, nanoid, postcss, rollup, source-map-js and yaml. Install scripts were disabled. A second npm audit returned **zero** affected entries. No forced fix was used.

The local interpreter passed pip check. pip-audit was unavailable. OSV querybatch on all 23 pinned Python packages identified only djangorestframework 3.16.1, with GHSA-2m8g-3cmr-wg3w, GHSA-33wh-fxxf-88vv, GHSA-3547-9m27-7rxg, GHSA-g47c-3xmw-q6m2, GHSA-xw6w-gcfp-cf8m, PYSEC-2026-3827 and PYSEC-2026-3828. IDs may overlap. The same check substituting 3.18.3 returned no findings. Updated all three manifests. The isolated wheel in .packages/drf-test was verified by importing its version. The original virtual environment and any deployed copy still require the patch. Refresh offline wheel inventories before installing offline. OSV and npm results cover reported issues at query time only.

## Boundary

Django uses a single-owner record store. Local requests require loopback and restricted hosts with no forwarded identity. Remote access requires proxy identity and a constant-time token match over loopback. This architecture relies on the proxy stripping spoofable headers, terminating TLS, enforcing its authenticated session, and keeping the app port private. It is unsuitable for a second owner sharing the database. There is no separate Django login session. The API uses DRF JSON views with a custom origin gate, so relying on form CSRF middleware alone would be unsafe. Both local and authenticated browser writes now reject foreign origins and cross-site fetch metadata. Headerless clients still rely on loopback and the owner checks. A common body-size check precedes endpoint-specific validation. API responses are private and not cached. Keep production logs private. Errors from native work are logged server-side.

No live proxy, TLS, OS, credentials or session settings were tested. Retest against a staging proxy, inventory installed packages and re-run both advisory scans before release.

## Clean build and regression evidence

A clean npm ci with scripts disabled installed 68 packages from the revised lock. npm audit and npm audit --omit=dev both returned zero. The production build succeeded. Removed the single-use MUI and Emotion dependencies. Checked the existing virtual environment separately from the 3.18.3 overlay. All 47 Django tests passed using the latter, followed by an expanded seven-test continuity run. The local Waitress preview used transient synthetic owner headers. It rejected unsigned, wrong-owner and foreign-origin requests and preserved an earlier progress row. The new endpoints share that boundary. Weather accepts a fixed size numerical operation with bounded inputs and no submitted source. Competing updates to the same saved revision return a conflict. Practice accepts chapter, part, attempt, integer answer and rationale with stale attempts rejected.

The old interpreter remains installed with the affected DRF package. No public or authenticated request was made to production. Zero known matches on the proposed dependency lists is a point-in-time result, with no coverage of operating system packages, browser extensions, proxy policy or future advisories.
