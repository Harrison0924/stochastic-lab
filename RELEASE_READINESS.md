# Stochastic Lab release readiness

## 5.4 · staging candidate, production hold

Local checks passed on Windows during this development pass. Keep the label **5.4-preview** pending an Ubuntu rehearsal and owner acceptance. No migration, dependency change, credential change or production action in this pass. Use the [operator guide](DEPLOYMENT_GUIDE.md) for publication and rollback. New UI checks use a disposable server. The project venv used the local .packages/drf-test overlay and cached Playwright browsers.

| Check | Evidence |
| --- | --- |
| Backend | 70 Django lab tests passed. These include assistance, auth, isolation and persistence. |
| Mathematics | Frontend Node fixtures passed. elementary-test.mjs mapped 81 routes and executed all 27 authored examples. Native readiness executed NumPy, JAX JIT with gradient and Torx circuit draws locally. |
| Build | TypeScript and Vite production build passed. Router directive warnings and a 560 kB minified reference chunk remain. |
| WebKit learning | chapter_screens_test.py opened all 12 chapters across stages and inspected live calculation help. tutor_check.py opened 69 full references with live help, symbol inspection and answers. render_local.py also passed. |
| Help | walkthrough_test.py traversed all 27 sequences on tablet and dark phone. elementary_browser_test.py checked tap interaction, selection colors, 20 → 25, live posterior, return state and guided assessment help. Viewports included 768×1024, 820×1180, 1024×768, 1180×820, 1366×768, 1920×1080 and 390×844 at different steps. |
| Integration | screens_browser_test.py, adaptive_browser_test.py, studio_browser_test.py and challenge_catalog_test.py passed, including 129 first variants and repeat availability. hosted_preview_test.py passed owner, progress, origin, weather and JIT assertions but logged a Windows socket error (10038) during shutdown. Investigate before relying on that harness for clean teardown. |
| Deployment | Local publish dry run, Git Bash syntax, native helper and three offline release tests passed. Fixtures cover WAL backup integrity, preservation of later writes, interpreter mismatch, missing content and stale served JS/version. |

### Remaining acceptance checks

1. Rehearse on a private Ubuntu clone with matching systemd, service user and proxy. Local WSL only lists Docker Desktop. No complete deployment, Git revision pin, lock contention, failed switch recovery, real service environment or rollback was exercised. Try a stale bundle and wrong interpreter, confirm preflight refusal, then check a known good release. Record a test note after switching and verify rollback preserves it. Inspect the authenticated external bundle and version independently.
2. On a physical iPad, change b[1] to 25 and follow the seven steps. Rotate on step six, verify only the middle column changes, close, then move to Calculate. Test VoiceOver, zoom and Pencil. Compare the small bell example with the live warning. Explain why 50% and 66.67% can both be right.
3. In disposable practice omit a repeated state. Try help and a fresh related set. Check that only unaided performance is independent across devices. Check saved notebook models, CPU diagnostics, login and logout. No physical device or human learning evaluation has been performed.

## 5.3 · local evaluation only

Use the frontend bundle and backend together. Backend changes cover validation of a study cursor with a named stage in `backend/api.py` and a presentation hint for the cubic counterexample in `backend/transfer_bank.py`. Existing cursor forms remain valid. No schema migration, dependency upgrade, new service, credential or environment change is required. Deployment is on hold. No production access was used.

Build with `npm run build` in `frontend`. The TypeScript and production Vite build passed with existing router directive and bundle size warnings. Use the project Python environment for the browser scripts and put its interpreter first on PATH for the Node fixtures. This checkout used the isolated DRF test path and cached WebKit. The disposable WSGI test harness queues more concurrent asset requests while still processing one request at a time.

**Visual refinement.** See the [integration inventory and screenshots](VISUAL_CONTEXT_REVIEW.md). WebKit ran both palettes at 1440 × 900, 1180 × 820, 820 × 1180 and 390 × 844 with local synthetic data. The review covers a 29-route dark sweep plus the initial light lesson, targeted touch, theme and arithmetic checks, and a calculation catalog run. No live service, environment, database or package pins were modified. Retain the staging hold and follow the [operator guide](DEPLOYMENT_GUIDE.md).

**Checks during development**

* 65 Django tests passed, including owner isolation and accepted and rejected study cursors. Dependency integrity passed. Node suites for arrays, curriculum, equipment, forecasting, pathways, station, studio and trials passed. The array and forecast checks used the existing JAX environment.
* Static reference rendering covered 69 lessons. The catalog browser run exercised the first variant of all 129 questions across 41 sets. Adaptive help, mixed review, saved boards, milestones and cross-context records passed targeted browser checks. The 129 question identities, answer conditions and graders are unchanged. The transfer test also covered keyboard selection, tensor rotation and a valid alternative solution.
* WebKit checks covered the [new guided screens](DEVELOPMENT_PROGRESS.md), full reference foundations and feedback, chapter journey, standalone labs, equipment, weather, saved networks and circuits, and exploration. The isolated hosted preview exercised owner boundaries, JAX CPU compilation reuse and weather persistence. The computing journey exercised native PNOT for both starting bits. All 17 fixed studio code examples agreed with the model. The station journey exercised a protected alternate plan.
* The full historical Edge browser suite passed, including KaTeX, plotted gate frequencies and restoring saved data after server restart. The isolated Edge touch suite passed. The separate responsive sweep passed all 79 curriculum links at 390, 820, 1180 and 1440 pixels wide. Its other five widths were outside this run. These results do not establish human learning outcomes.

**Open checks and limits**

1. On physical iPad Safari, rotate during a tensor edit, use Pencil to select a cell and drag a curve, open the numeric keyboard, increase text size and navigate with VoiceOver. Check the order of the inspector, Continue and the return from Practice. Automated WebKit touch does not cover these hardware checks.
2. Dense networks, multilayer tensors, long formulas and secondary explanations can require local scrolling. Short screens and enlarged text allow additional vertical space. Full reference, project, notebook and standalone studio workflows keep their existing layouts. The more specialized native lessons use existing chart explanations and exercises, with varying depth.
3. A tab draft can be lost when storage is unavailable, full or cleared, or the tab is closed. Temporary edits, step positions and pins do not sync across devices. Use the existing save actions for durable records. The studio and project data formats are unchanged.
4. Before release, compare two signed-in devices using a staging copy, including an older bookmark and a new stage cursor. Ask the learner to explain why changing one offset changes two readings, then repeat with an unfamiliar table. Confirm that the separate native example is clearly understood.


## 5.1 development preview · local evaluation

The visual assessments use a lazy frontend route and the existing owner-gated API. Include backend/challenges.py and backend/challenge_bank.py with the matched frontend build. The new visual51/ records share the existing table. No database migration, new package or production environment change is needed. Check read and write isolation, stale revision handling, and an old chapter milestone alongside one new attempt on staging. The existing release hold remains in effect. See [the milestone inventory](MASTERY_CHALLENGES.md) and [validation log](DEVELOPMENT_PROGRESS.md).

## 5.0 development preview · hold for staged verification

Local evidence as of 2026-12-30 supports an owner evaluation build. No service, deployment, remote branch, production credentials or real user database was touched. [Deployment and rollback](DEPLOYMENT_GUIDE.md) supersede historical commands below.

* Recovered a clean 4.1 baseline from da7a89a. Rebuilt TypeScript and production assets. All 47 Django tests passed with the proposed DRF wheel. The extended seven-test continuity group passed separately. Six numerical suites, 69 reference renders, native JAX and Torx checks and the local owner-gated Waitress rehearsal passed.
* Edge and WebKit workflows covered station and equipment, chapter progress, incorrect reasoning, new devices, forecast persistence, touch gestures, reference feedback, outage behavior and representative responsive layouts. The nine-width sweep preceded the final teaching changes. Repeated workshop, glossary, two-device academy, release and native comparison journeys after the workshop refinement. Repeated the chapter, mastery and 69-render checks after the counting exercise. Repeated the 65-visit sweep, Waitress, 47 Django tests and weather checks after sensor propagation. The final paired-day shortcut passed the production build, release checks and desktop and phone weather journeys. Tests were run by component. The combined verify.py --preview entry point was not run end to end.
* No schema migration. Existing Record rows persist. New records use weather/v1 and practice5/<chapter>/<part>. No new infrastructure. The REST framework dependency must be checked on the target interpreter. Read [security findings](SECURITY_REMEDIATION_REPORT.md) and [resource measurements](PERFORMANCE_REPORT.md) before staging.
* Release gates include actual Linux memory headroom, dependency rescan, authenticated proxy and private cache verification, a rehearsed backup and rollback, physical iPad Safari and accessibility checks, and explicit owner approval. Human evaluation of independent transfer remains open. See [the audit](PRODUCTION_QUALITY_AUDIT.md) and [roadmap](NEXT_DEVELOPMENT_ROADMAP.md).

## Archived 4.0 and 3.0 release notes

The following versions, advisory lists and commands describe previous reviews. Use the current reports above for this preview.

**4.0 decision — hold for review and explicit owner approval.** Production remains on the owner-reported 3.0 deployment. No production probe or configuration change was performed. Keep the existing phase2 Python environment. Verify the new learning and readiness endpoints through the existing owner boundary, the checked backup and a matched code rollback before release.

The following advisory inventory is carried forward from the 3.0 audit of the unchanged dependency locks. No fresh audit was performed during this pass. The remaining physical-device and educational checks are listed in [development progress](DEVELOPMENT_PROGRESS.md). Historical rollout notes below describe earlier phases.

## Advanced applied learning review · 2026-12-29

Hold deployment for dependency triage and the outstanding device checks in APPLIED_LEARNING_ROADMAP.md. No production configuration or dependency versions changed.

The online npm audit of the locked frontend reported 12 affected package entries. These totals include transitive findings and are not counts of confirmed production exploits.

- Critical · [Vite development server](https://github.com/advisories/GHSA-p4f5-76q4-ffq7). The project sets the development server host to loopback. Keep it private. Test npm’s proposed 6.4.6 update in isolation before release.
- High · react-router, react-router-dom, turbo-stream, lodash, nanoid, postcss, rollup and source-map-js. Review the router group together at npm’s proposed 7.18.8, including hash routes and bookmarks. Evaluate the remaining transitive fixes with a lockfile diff and clean build.
- Moderate · @babel/runtime and yaml. Low · KaTeX. Check typesetting and accessible MathML before considering npm’s proposed KaTeX 0.19.4.

OSV querybatch against requirements-full.lock flagged djangorestframework 3.16.1. Review [oversized body handling](https://github.com/advisories/GHSA-2m8g-3cmr-wg3w), GHSA-33wh-fxxf-88vv, GHSA-3547-9m27-7rxg, GHSA-g47c-3xmw-q6m2, GHSA-xw6w-gcfp-cf8m, PYSEC-2026-3827 and PYSEC-2026-3828. Advisory identifiers may overlap. Check the patched release against JSON parsing, owner rejection and notebook revision tests before updating the locks. Repeat both audits after remediation.

## Learning and continuity

The former home route opened the first lesson and ran a simulation. It now opens a dashboard with the resume link, overall completion, seven chapters, ten labs, bookmarks, named comparisons and the first incomplete numbered lesson. Comparison links open the relevant experiment where Open replays its settings. The optional exercise is excluded from the denominator. Existing hash links, lesson IDs, flag bits and scenario formats remain in use. No new table is needed.

The everyday explanation previously repeated the worked example. All 69 pages now have a distinct analogy. Contextual prerequisite links cover topics such as conditional probability before Bayes, slopes before automatic differentiation and Gibbs before spin energy. Selected practice questions explain common mistakes alongside existing hints. The additional questions move from a worked setup to an extension. The browser labs explain what graph features to compare. The automated grading walkthrough checks answer acceptance, not the independent correctness of every explanation or a guarantee of increasing difficulty for every learner.

## Measured local results

- Production TypeScript/Vite build passed. The previous entry script was 1,252,783 bytes. The new entry is 1,174.08 kB (361.44 kB gzip), about 6.3% smaller before compression. All JS chunks together are 1,269,252 bytes. Lab components load on demand. The shared chart, math and UI code still triggers Vite's large-chunk warning. WebKit recorded zero simulation requests on opening the dashboard.
- The hidden arithmetic view no longer recalculates its trace on every render. Existing 500 ms control delays and stale-result guards remain. Initial native runs show compilation guidance. The JAX timing lesson separates lowering, compilation, first call and synchronized repeats. Native JAX/Torx and benchmark requests share one slot **per process** with a three-second queue timeout and HTTP 429 when busy. Ordinary browser activities stay local. Array and trial bounds remain enforced for runs and synced lab configurations. Native errors no longer disclose exception text.
- No Lightsail throughput, peak RAM or NOVA impact has been measured. No extra workers, SQLite journal changes or engine substitutions were introduced. Large legacy arrays, repeated JAX compilation for different shapes, SQLite writer contention and the cost of fetching the entire comparison shelf remain monitoring points.
- Django passed 32 tests. The focused continuity checks include legacy vector and gate settings, independent bookmark/completion edits, invalid workloads, proxy credentials, wrong owner, non-loopback requests and hosted access without credentials. The numerical model checks, 69-page server render and 69-page tutor walkthrough passed. Two isolated browser profiles for the same verified owner tested achievement migration, comparison replay, all 22 new activities and a simulated native outage.
- Chromium Edge touch emulation passed dragging, symbol interaction, resume and rotation checks. Playwright WebKit passed dashboard sizing at 390×844, 768×1024, 820×1180, 1024×768, 1180×820, 1366×1024 and 1440×900, lab navigation, a refreshed vector deep link, symbol tap and numeric input. These focused checks do not repeat the entire earlier cross-product of routes and sizes.
- The production dist served by Django returned the expected entry HTML, JS, CSS, standalone manifest, 192/512 icons and 180 Apple icon with matching bytes and MIME types. Hashed assets are private and immutable. HTML, manifest and icons revalidate. API and rejected responses use private no-store. The final build passed the dummy-token scan. The repository ignores environment files, SQLite files and sidecars, virtual environments, backups, node_modules, dist and logs. Tracked-file and local Git history pattern checks found no matching real credentials, database files or private keys. This limited scan cannot certify external history or secrets in arbitrary formats.

## Security boundary

The old shared token admitted any identity through the proxy. In the hosted configuration, Django now requires a loopback peer, an allowed Host, a proxy secret and an exact verified owner on every route, including legacy progress and scenarios. A second identity is denied, even with a correct proxy token. This preserves the one-owner database. It does not provision separate accounts. Use a dedicated browser profile because local achievements and comparisons remain in browser storage. Never change the configured owner to give another person access to the existing database.

Without either proxy setting, only direct localhost development with local allowed hosts and no forwarding headers can use the old unprotected loopback workflow. New sync stays disabled. A public allowed host, a partial proxy configuration or missing trusted headers in hosted mode fails closed. DRF uses JSON requests and exempts its views from Django form CSRF. Hosted writes reject foreign browser origins. Keep same-origin access and do not enable permissive CORS.

## Ubuntu Lightsail deployment procedure

Perform only during an approved release. Keep NOVA running. The repo provides backend/manage.py serve (Waitress on 127.0.0.1 port 8000) and a local managed launcher. No deployed unit, reverse-proxy file, upstream port assignment or Ubuntu project directory is checked in.

1. **Identify the existing installation.** Inspect the lab.leventhal.cloud virtual host and its upstream privately, without copying secrets into logs. Use `sudo ss -ltnp`, `systemctl list-units --type=service --state=running` and `systemctl show "$UNIT" -p WorkingDirectory -p FragmentPath -p User` after identifying the actual lab unit. Confirm the command, interpreter, environment file and working directory against the running service. If another supervisor is in use, follow its existing procedure. Do not start a second server or assume port 8000 is free. Set UNIT, ROOT, PY, DB and BACKUP to verified values. PY is the absolute interpreter path. DB defaults to backend/lab.sqlite3 unless overridden by LAB_TEST_DATABASE. BACKUP must be a private, unique path outside the checkout and web root.
2. **Record and back up.** In the project root, record `git rev-parse HEAD`, `git status --short`, the active branch and upstream, locked dependencies, service environment, nginx configuration and previous dist. Stop if the checkout has unexpected edits. Keep the old environment and built files available for rollback. Quiesce lab writes for the final snapshot. Use the service account and a restricted backup directory.

```bash
cd "$ROOT"
umask 077
"$PY" - "$DB" "$BACKUP" <<'PY'
import pathlib, sqlite3, sys
src, dst = map(pathlib.Path, sys.argv[1:])
assert src.is_file() and not dst.exists()
with sqlite3.connect(src.resolve().as_uri() + '?mode=ro', uri=True) as source, sqlite3.connect(dst) as backup:
    source.backup(backup)
    assert backup.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
PY
```

3. **Update only the verified lab checkout.** Prefer staging in a separate release directory so a build cannot replace live assets mid-request. On the confirmed tracking branch use `git fetch origin`, review `git log --oneline HEAD..@{u}`, then `git pull --ff-only`. Confirm HEAD equals the approved commit. Stop on divergence. Do not copy a developer database or Windows venv. No new schema migration is expected. Review `"$PY" backend/manage.py migrate --plan` against the verified database before proceeding.
4. **Verify dependencies on Linux.** Check `uname -m`, `"$PY" --version`, `node --version`, disk and free memory. The local workflow uses Python 3.13 and Node 22. In an isolated candidate venv use `"$PY" -m pip install -r torx.txt` (includes requirements.txt), then `"$PY" -m pip check`. Check a compatible CPU wheel exists for the actual Lightsail architecture. Run `JAX_PLATFORMS=cpu "$PY" -c 'import jax,torx; print(jax.devices()); print(jax.jit(lambda x:x+1)(1).block_until_ready())'`. Verify the pinned extro-torx version with pip show. Run native tests on a matching staging machine before release, without production secrets. Avoid running the full test load alongside NOVA. From frontend run `npm ci --legacy-peer-deps` then `npm run build` in a clean build environment without service secrets. Preserve the package lock. If memory is tight build the identical commit off-instance.
5. **Set service-only variables.** Preserve DJANGO_SECRET_KEY as a long stable random secret and set DJANGO_ALLOWED_HOSTS to lab.leventhal.cloud. Keep the verified database path. Set LAB_OWNER to the existing authenticated owner's exact stable login and LAB_PROXY_TOKEN to a strong independent random secret of at least 32 characters. Store it in protected service and proxy configuration only. Never use a VITE_ variable. Do not enable sync without verified authentication. Run `"$PY" backend/manage.py check --deploy` with the intended environment. Local checks still flag W004 and W008 because HSTS and HTTP redirection are delegated to the edge. Verify HTTPS redirection and review HSTS scope before enabling it.
6. **Verify nginx before cutover.** Preserve the existing login mechanism. Apply it to the entire lab virtual host including assets, manifest, API and health checks. Overwrite X-Lab-User using the verified login result, such as $remote_user only when authenticated by that mechanism. Overwrite X-Lab-Token with the protected server-side secret. Strip untrusted identity headers and never derive either value from a client header. Forward the original validated Host and correct scheme. Proxy to the verified loopback listener, block the upstream port externally and bypass API caching. If nginx serves static files directly, enforce authentication, correct MIME and equivalent cache policy there too. Keep nginx secrets out of diagnostics. Validate with `sudo nginx -t` before any separately approved reload. Coordinate shared proxy changes with NOVA.
7. **Restart and smoke test.** After the release, database path and proxy configuration agree, restart only the identified lab unit with `sudo systemctl restart "$UNIT"`. Inspect `systemctl is-active "$UNIT"` and its recent journal privately. Check unauthenticated requests to /, /api/v1/progress, /api/v1/scenarios and /api/v1/achievements cannot return protected data. Confirm a non-owner is denied and the upstream is unreachable from outside. Sign in as the owner at https://lab.leventhal.cloud and check the dashboard, /assets/academy.webmanifest, icons, hashed assets and API responses. Refresh /#/vectors, open a pre-existing scenario, run a small JAX and native Torx example and verify owner sync on a second device. Inspect CPU, RSS, disk, latency and NOVA health before increasing load.
8. **Rollback if necessary.** Quiesce only the lab, switch back to the recorded release, environment and matching dist using the existing deployment mechanism, and keep the proxy login enforced. Keep the current database for a code-only rollback. If restoration is necessary, stop all lab writers, preserve the current database and sidecars separately, restore the verified snapshot to a clean path with original ownership, verify integrity and point the service at it. Account for writes since the backup before restoring. Restart only the lab and repeat authentication, data and NOVA checks.

## Remaining manual checks

Confirm the actual Linux service and trusted identity source, auth expiry, direct-port blocking, proxy cache headers, backup restoration and shared-host capacity. On a physical iPad, install from Safari, relaunch standalone after authentication, test Split View, safe areas, rotation, decimal and negative entry, touch dragging and persistent equation selection. No offline engine or private-data cache was added. The PWA still needs a network connection.

Configuration references include the [Django deployment checklist](https://docs.djangoproject.com/en/5.2/howto/deployment/checklist/) and [nginx proxy header documentation](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_set_header).
