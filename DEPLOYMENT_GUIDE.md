# Stochastic Lab 5.4 development preview · operator guide

**Hold for staging and owner approval.** No commands in this guide were run on Lightsail. Use a private staging copy first. Keep NOVA, Nginx, the service unit and existing environment unchanged.

## Publish and deploy from Git

On Windows review all changes, including untracked files. The script stages **all** nonignored changes, even partially staged files. It checks main, the GitHub origin, conflicts, history and staged files. The secret checks are heuristics. Inspect binary files and commit messages yourself. Use the project venv and install the locked frontend dependencies first. The normal path runs Django tests and builds. Fast skips those two checks for an already tested release. A clean checkout needs no message.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\publish.ps1 -DryRun
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\publish.ps1 -Message "Stochastic Lab 5.4"
# For already tested commits only
.\scripts\publish.ps1 -Fast
```

Use the process-only execution policy option only for a reviewed local script. Dry run uses the local origin/main reference. Check failures leave staged edits or local commits available for review. Never force a divergent push.

On Ubuntu use the non-root checkout owner with sudo, private GitHub read access, Bash, Git, GNU utilities, util-linux, npm and Node 22.14+ compatible with the lockfile. Reserve build memory and disk for dependencies and backups. Inspect the installation as below first. This automation requires a clean Git checkout with the live commit already an ancestor of origin/main. For a file-copy installation reconcile a private copy with Git first. Never initialize over live data. Confirm the service runs as a dedicated user using the phase2 environment, its main process has the actual proxy settings, and the account can write the persistent database. Confirm Nginx proxies HTML and assets to Django on 127.0.0.1:8000. A separate Nginx static root or Unix socket needs manual integration first. The scripts leave Gunicorn or Waitress, authentication and proxy configuration untouched. Django serves Vite assets directly. No collectstatic or Nginx reload is needed.

One-time bootstrap from the reviewed published revision. Verify the printed SHA against Windows. Keep the bootstrap copy for recovery even if the older commit lacks scripts.

```bash
cd /srv/stochastic-lab/app
sudo install -d -m 700 -o "$(id -un)" /srv/stochastic-lab/releases
git fetch origin main
export LAB_RELEASE_SHA=$(git rev-parse FETCH_HEAD)
echo "$LAB_RELEASE_SHA"
# Stop if this differs from the full published SHA.
BOOT=$(mktemp -d /srv/stochastic-lab/releases/bootstrap.XXXXXXXX)
git archive "$LAB_RELEASE_SHA" scripts | tar -x -C "$BOOT"
bash "$BOOT/scripts/deploy.sh" --dry-run
# after reviewing the plan
bash "$BOOT/scripts/deploy.sh"
unset LAB_RELEASE_SHA
```

The pin must be on fetched main and at or ahead of the server revision. Use the latest bootstrap scripts for pins. Without the pin, the next deployment would install the latest published main, including the elementary preview. Later, run these from the app directory. Deployment uses a detached checkout of the fetched main tip. Never pull or edit the server checkout. For later releases pin LAB_RELEASE_SHA to the reviewed full commit before both deploy commands. Rollback uses local history without fetching.

## Additional 5.4 checks

The script reads the live systemd MainPID before and after the switch. Its command must start with an absolute Python interpreter in /srv/stochastic-lab/venv-phase2/bin. If a wrapper or process-title rewrite obscures the path, stop and inspect the unit privately. A standalone import does not establish which Python serves requests. The staging dry run exercises NumPy, JAX JIT with a derivative, and a 512-draw Torx circuit under the deployment account. A real switch repeats those checks as the service account with the captured environment before migrations. Schedule preflight when memory is available. Do not run other native workloads concurrently.

The staged HTML, entry JavaScript and version record are fingerprinted together. Check the version field (5.4-preview) and full commit in the signed-in browser too. A protected Django loopback comparison cannot detect every external proxy problem. Keep the bootstrap path available for rollback. Use bash "$BOOT/scripts/rollback.sh" --dry-run followed by the same command without --dry-run and type ROLLBACK only after checking the predecessor. If the existing service fails preflight or a migration boundary has been crossed, inspect the private log and use the reviewed manual recovery instructions below. Never replace learner data as part of a code rollback.

```bash
bash scripts/deploy.sh --dry-run
bash scripts/deploy.sh
# only when reverting
bash scripts/rollback.sh --dry-run
bash scripts/rollback.sh
```

Dry run fetches, locks, checks the live authenticated loopback response, builds privately and writes a private log. The switch takes a short outage and runs migrate --noinput even for an empty plan. The live HTML and bundle must match the staged files through Django. The TLS check verifies anonymous requests are denied or redirected. After signing in, check /assets/version.json against the published SHA to independently verify the external route. A stale proxy cache or a second asset root needs operator investigation.

Keep /srv/stochastic-lab/releases private. Timestamped backups contain the unit, process environment including secrets, SQLite snapshot, packages, code and dist. Preserve external credential files and Nginx configuration separately. Retain the backup named by previous and provision encrypted off-host copies. Rollback requires typing ROLLBACK, uses the preceding verified checkout and assets, and refuses migration differences. **There is no automatic database restore.** Require separate explicit approval for any manual data replacement under the recovery procedure below. A failed switch attempts code recovery only before a possible schema change. Check the private log and journal before retrying. If the lock is busy let the other run finish. Dependency drift stops the operation. Stage reviewed wheels as described below and reconcile pins before switching. Neither command alters the shared Python environment.

## Instructional update

This revision adds no migration, package change, secret or service setting. Ship the matching frontend build and backend in one release. Include the revised catalog, practice and challenge modules and all text files. In particular, `backend/guidance.txt` is required when the server starts. The two transfer files now carry hints used by the frontend. Roll back the backend and frontend together.

After the normal service restart, open a fresh authenticated session and reload an existing installed app. Confirm that existing records are visible. In a disposable staging profile open `#/mc?stage=apply`, enter 0.2 and request the rule. It should distinguish the share of late trips from its standard error. Confirm that 0.04 is accepted. In Full reference, check that each follow-up gives its own hint. Open Chapter 4 and confirm that the original single warning gives 66.67% with default inputs. Use the [audit](docs/INSTRUCTIONAL_AUDIT.md) to compare. Keep these write tests on staging.

## Confirm the installation privately

The owner supplied the following locations. backend/manage.py confirms that the serve command uses Waitress on loopback port 8000. backend/api.py serves frontend/dist. The unit, environment file, credential store and vhost are outside this checkout. Run as an operator with the appropriate service account privileges.

```bash
APP=/srv/stochastic-lab/app
PY=/srv/stochastic-lab/venv-phase2/bin/python
DB=/var/lib/stochastic-lab/lab.sqlite3
UNIT=stochastic-lab.service
systemctl show "$UNIT" -p WorkingDirectory -p User -p FragmentPath -p ActiveState
test -x "$PY" && test -s "$DB" && test -d "$APP/backend"
"$PY" -m pip check
"$PY" -c 'import sys,importlib.metadata as m; print(sys.executable,[(p,m.version(p)) for p in ("Django","djangorestframework","jax","jaxlib","extro-torx")])'
df -h /srv /var/lib
free -h
```

Confirm the actual ExecStart uses the phase2 interpreter, the socket is private and the correct authenticated proxy overwrites both identity headers. Do not print the environment or tokens. Under the service's actual environment check the following **before** running a database command. A separate login shell may lack the binding.

```bash
cd "$APP/backend"
"$PY" -c 'import settings,os,sys; assert os.path.samefile(settings.DATABASES["default"]["NAME"],sys.argv[1])' "$DB"
```

settings.py uses LAB_TEST_DATABASE if supplied and otherwise backend/lab.sqlite3. Confirm the current binding or symlink privately. If it is absent or the check fails, stop and reconcile the actual deployment. Creating a blank database would hide the saved notebook. No new environment variables or migrations are required. Preserve DJANGO_ALLOWED_HOSTS, DJANGO_SECRET_KEY, LAB_PROXY_TOKEN and LAB_OWNER. Never start a remote instance in local mode.

## Build away from the shared instance

From the approved, clean revision on the build machine use the locked frontend and a disposable Python environment compatible with the native Linux wheels. Confirm wheel integrity and provenance. Do not copy a Windows virtual environment. Browser testing requires Playwright browsers and some regression scripts also require Windows and Edge.

```bash
(cd frontend && npm ci --ignore-scripts && npm audit && npm run build)
python -m pip install -r requirements-full.lock
python -m pip check
python backend/manage.py test lab
python backend/smoke.py
python render_local.py
python visual_context_test.py --catalog
python chapter_screens_test.py
python challenge_catalog_test.py
python hosted_preview_test.py
```

Use python verify.py --preview on a prepared Windows QA runner for the broader suite. Review skips. Scan the installed Linux environment separately. Stage the reviewed backend including all lesson text files, frontend/dist including the matching hashed assets, and updated requirements together. Exclude SQLite, secrets, node_modules, browser profiles, caches and test data. Verify artifact checksums and ownership. Preserve any local symlinks and environment files. Keep the previous code, assets and package set in restricted storage.

### Matched visual refinement bundle

Deploy the reviewed frontend and backend from the same revision. The calculus challenge uses a display hint in `backend/transfer_bank.py`. The stage cursor validator in `backend/api.py` accepts older bookmarks. Neither change needs a data conversion. Use the existing locked environment. Run the visual tests with local WebKit installed on the QA machine, outside the serving process. Some QA scripts write screenshots, so build the release from a clean source copy.

In staging, open a saved lesson, switch Visualize → Calculate → Compare, refresh and check the chosen inputs and existing notebook. Toggle the theme with the binomial chart on screen. Confirm both its bars and legend change colors, then open the vectors lab and check the dot product inspector. Test a second owner session and verify access restrictions before considering the production switch. See [expected screens](VISUAL_CONTEXT_REVIEW.md).

## Rehearse backup and switch

Coordinate a short maintenance window. Prepare a new private directory outside the web root for each backup. Set STAGE to the absolute path of the verified unpacked artifact. Confirm that the existing backend contains no stale Python modules incompatible with the new release. Review the dry run for local changes and preserve those separately.

```bash
set -eu
umask 077
: "${STAGE:?Supply reviewed staging directory}"
test -s "$STAGE/frontend/dist/index.html"
test -s "$STAGE/backend/weather.py"
for file in academy guidance stories reading practice transfer transfer_more; do
    test -s "$STAGE/backend/$file.txt"
done
BACKUP=$(mktemp -d /var/lib/stochastic-lab/pre-release.XXXXXXXX)
cd "$APP"
rsync -ani --exclude='*.sqlite3*' --exclude='.env*' --exclude='__pycache__' "$STAGE/backend/" backend/
rsync -ani "$STAGE/frontend/dist/" frontend/dist/
"$PY" -m pip freeze > "$BACKUP/packages.txt"
```

Verify the required REST framework upgrade and secure the exact current wheel for rollback before stopping the service. Version 3.18.3 was tested in isolation with the proposed lock. Do not downgrade a newer installation or reinstall JAX, JAXlib or Torx. The following assumes a reviewed wheel directory and a host with the other pins already compatible. Resolve unexpected drift on staging first. Run file operations with the deployment account and grant only required backup access.

```bash
: "${WHEELS:?Supply verified offline wheels}"
sudo systemctl stop "$UNIT"
"$PY" - "$DB" "$BACKUP/lab.sqlite3" <<'PY'
import pathlib, sqlite3, sys
source = sqlite3.connect(pathlib.Path(sys.argv[1]).as_uri() + "?mode=ro", uri=True)
dest = sqlite3.connect(sys.argv[2])
source.backup(dest)
assert dest.execute("PRAGMA integrity_check").fetchone() == ("ok",)
dest.close()
source.close()
PY
tar -czf "$BACKUP/application.tgz" backend frontend/dist requirements.txt requirements-lock.txt requirements-full.lock
# Only when the installed REST framework requires the reviewed patch
"$PY" -m pip install --no-index --find-links "$WHEELS" --no-deps djangorestframework==3.18.3
"$PY" -m pip check
rsync -a --exclude='*.sqlite3*' --exclude='.env*' --exclude='__pycache__' "$STAGE/backend/" backend/
rsync -a "$STAGE/frontend/dist/" frontend/dist/
cp "$STAGE/requirements.txt" "$STAGE/requirements-lock.txt" "$STAGE/requirements-full.lock" .
"$PY" backend/manage.py check
"$PY" backend/manage.py migrate --check
sudo systemctl start "$UNIT"
systemctl is-active "$UNIT"
```

Abort on unexpected schema drift. The preview uses new keys in the existing Record table. No reset, data import, service edit, extra worker, proxy reload or dependency manager on the live host is needed. The archive can contain private local files. Keep it restricted. Recheck the database identity after the switch.

## Verify and roll back

1. From a signed-out browser check that HTML, static files and API data remain restricted. Confirm owner sign-in, logout, private cache headers and rejection of an untrusted origin on staging. Do not copy headers to tickets.
2. Verify a known earlier bookmark, comparison, notebook and learning milestone. Test writes only on staging or with explicit owner authorization. Open Learn, Explore, Weather and one legacy chart after refresh. Check for missing assets and blocked calls.
3. Run readiness and one small native operation at a time on staging. Inspect resident memory, swap and service latency before inviting traffic. Review errors privately. Stop on identity mismatch, missing historical data, asset errors, repeated native failures or resource pressure.
4. For rollback stop the unit, unpack the saved archive into a **separate** private recovery directory, then restore the previous matched application and manifests through the same reviewed copy procedure. Preserve the database binding and exclude SQLite, local secrets and caches. Restore only the changed wheel from the archived version if compatibility demands it. Recheck pip, database identity and service health before reopening. Keep access restricted if reverting to a vulnerable dependency.
5. Code rollback normally preserves the current database, including new records ignored by older code. For actual corruption, preserve the current database and sidecars first. Validate a separate restore of the checked backup and obtain approval for the loss of subsequent writes before any replacement. Repeat sign-in, data and memory checks.
