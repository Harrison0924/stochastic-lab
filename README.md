# Stochastic Lab 5.4 · development preview

Choose **Explain it like I'm 7** for a small example. Select **Walk me through** for seven short steps. Try changing a highlighted group, read the rule, then compare it with your current work. The final question checks the small example and carries no grade. Use the level buttons to see how the same idea becomes a calculation, a rule and a short program. Return to work keeps your inputs. In a challenge, opening help counts as guided practice. See [examples and limits](DEVELOPMENT_PROGRESS.md) and the [5.4 staging and deployment procedure](DEPLOYMENT_GUIDE.md).

Start with [the instructional walkthrough](docs/INSTRUCTIONAL_AUDIT.md) or try `#/mc?stage=apply`. Enter 0.2 for the share of late trips, then ask for the rule to see how the share and its uncertainty differ. For lesson and question edits, follow the [instructional style guide](docs/INSTRUCTIONAL_STYLE_GUIDE.md).

Learn and individual lessons now open one stage at a time. Try `#/broadcast?stage=visualize`. Select **b[1]**, change 20 to 25 and open **Calculate**. The selected output should be 27. Use **Compare** to pin a run and explore another offset. **Practice** opens an independent assessment. **Full reference** keeps the reading, native experiments and saved runs available.

Try [the visual walkthrough](VISUAL_CONTEXT_REVIEW.md). At `#/functions?stage=calculate`, set the multiplier to −1 and compare the line and the substitution. In **Bayesian inference → Calculate**, tap the alarm among calm days. Its contribution helps explain why the posterior differs from the hit rate.

The curriculum menu contains the other learning destinations. Use the chapter selector in Learn to switch chapters. See the [screen review and tablet captures](DEVELOPMENT_PROGRESS.md) and [release checks](RELEASE_READINESS.md).

Open **Learn → Practice** or `#/challenge` for 129 questions across 41 sets. Pick a topic or an optional 5, 10 or 15 minute route. **Your evidence by skill** explains how separate problems, first attempts, assisted work and transfer guide recommendations. After two missed checks or two hints, **Try a smaller problem** opens a guided exercise and preserves your board. A replay cannot create a second distinct demonstration.

In the Visual Mathematical Laboratory, choose **Build a network, factor graph or circuit** or go to `#/models`. Start with One sensor. Observe Alarm = Yes, select Fault, then inspect the numerator. Convert to factors and check whether any probability changed. Try Three pumps to follow messages and single-site Gibbs updates. In Bit circuit, compare native samples with exact transitions and open the equivalent network. Save a named snapshot before switching examples.

See the [5.2 development record](DEVELOPMENT_52.md), [sensor update](docs/studio/sensor.png), [tree messages](docs/studio/tree.png), [native circuit](docs/studio/native.png) and [practice review](docs/studio/reviews.png). The preview uses the existing dependency pins and schema. No production changes were made.

See the [challenge inventory and scoring rules](MASTERY_CHALLENGES.md), [matrix challenge](docs/challenges/matrix.png), [Bayesian fraction](docs/challenges/inference-built.png), [native JAX comparison](docs/challenges/native-slope.png) and [development record](DEVELOPMENT_PROGRESS.md). This local preview has no new dependency or database migration.

## Continuing the 5.0 learning journey

This local candidate extends 4.1. Deployment is on hold. Start in **Learn**, open the concept map and choose a chapter. Each independent case asks for a calculation and a reason. The original lessons, bookmarks, equipment history and station project remain accessible.

* **Explore** at `#/explore` brings seven mathematical workspaces together. Compare [reshaping and transposing](docs/preview/transpose.png), [map a point](docs/preview/linear.png), follow [reverse derivatives](docs/preview/reverse.png) or [inspect a weighted simulation](docs/preview/weighted.png).
* **Weather Intelligence Laboratory** at `#/weather` follows 24 synthetic observations from an individual reading to an outdoor market decision. Try humidity 78% with pressure 999 hPa, then change only pressure to 1011. Count the matching days, run a seeded forecast and compare the grouped estimate with a fitted model. Save the configuration and your interpretation before switching devices. This is an educational exercise with no live weather feed.
* **Check the build** in a prepared development environment with `python verify.py --preview`. Install from the reviewed locks in a disposable environment first. The release guide includes smaller individual checks. See [the journal](OVERNIGHT_DEVELOPMENT_PROGRESS.md), [review](EDUCATIONAL_QUALITY_REVIEW.md), [release decision](RELEASE_READINESS.md), [deployment guide](DEPLOYMENT_GUIDE.md) and [remaining priorities](NEXT_DEVELOPMENT_ROADMAP.md).

## Continuing the 4.1 sequence

For a quick demonstration of the new connections, open Weather, select **Test a noisy sensor**, then **Test the threshold**. Move to **Simulate possible days**, choose **Sample possible readings** and **Find a future that switches**. The same draw can cross a different threshold when an imprecise reading moves to another group. Compare [the paired day](docs/preview/sensor-mixture.png) with [a different counting mistake in chapter 7](docs/preview/repeats.png).

For the new visual sequence, open **Learn → Computational mathematics and JAX** or go directly to `#/arrays` and `#/broadcast`. Pick **Objects** to compare a scalar, list, table and stack. In **Broadcast**, select the middle correction and change 20 to 25. Check the two highlighted additions, undo the edit, then use **Reduce** to collect a total per sensor. **Try it** changes which positions share a correction.

See the [foundational review and lesson inventory](FOUNDATIONS_REVIEW.md), [interactive calibration](docs/foundations/broadcast.png), [tensor slices](docs/foundations/tensor.png) and [guided test plan](DEVELOPMENT_PROGRESS.md#41--foundations). The browser workbench uses temporary teaching data. The native JAX example lower on the page retains its historical store table, configuration and comparison records.

Open **Investigate → Visual Mathematical Laboratory** or `#/laboratory` for the synthetic two-pump reliability study. Start with **Population**, predict how an alarm changes the other pump’s risk, then carry the result through repairs and simulated histories. Use **Pin for comparison** before removing the shared shock. **Save version** keeps a branch in the reliability notebook at `#/laboratory?history=1`. Unsaved drafts are temporary. See the [independent educational review](INDEPENDENT_EDUCATIONAL_REVIEW.md) and [visual walkthrough](DEVELOPMENT_PROGRESS.md#reliability-walkthrough).

**Learn** starts a twelve-chapter journey. Use the concept map to inspect dependencies or go directly to a transfer problem. **Investigate** opens the synthetic station project and its independent reef-clinic challenge. **Notebook** shows checked discoveries, progress and project decisions. **Reference** retains the full 3.0 catalog, legacy exercises and bookmarks. The independent sandbox remains at #/sandbox.

The redesign has not been released. Read [development progress](DEVELOPMENT_PROGRESS.md), [the audit](REDESIGN_AUDIT.md), [curriculum architecture](CURRICULUM_ARCHITECTURE.md), [learning objectives](LEARNING_OBJECTIVES.md), [mathematical validation](MATHEMATICAL_VALIDATION.md) and [native readiness](NATIVE_ENGINE_READINESS.md).

For a quick review, open #/learn?chapter=conditioning. Keep only the warning groups and select the storm overlap. Compare changing evidence in the next chapter, advance the weather forecast and classify a possible delivery. Inspect the saved result in Notebook. See [the warning investigation](docs/learning/conditioning.png), [forecast](docs/learning/forecast.png) and [circuit](docs/learning/circuit.png).

The station timeline retains the 3.0 decision records. Save an alternate replay explicitly to keep it. See [the project model](APPLIED_LEARNING_ROADMAP.md) for assumptions and [the reference inventory](CURRICULUM_MAP.md) for the original lessons.

See the [teaching review](TUTOR_REVIEW.md), [lesson checklist](TUTOR_CHECKLIST.md) and [curriculum map](CURRICULUM_MAP.md) for the current lesson structure, exercises and validation results.

On this Windows installation double-click **start.bat** to open http://127.0.0.1:8000. Use **stop.bat** to stop the managed server. Use **test.bat** for verification. The installed .venv includes verified CPU Torx 0.0.3. Use **install.bat --frontend** to finish npm installation without reinstalling Python. **install.bat** attempts the full online installation including Torx and Playwright. Stop the managed server before installing. See [installation report](INSTALLATION_REPORT.md) for tested versions, results and unresolved dependencies.

The lab uses one SQLite database at backend/lab.sqlite3. Keep the single-user server on loopback. Anyone with local access can read and change its data.

## Interactive academy

Use **Understand**, **Visualize**, **Calculate**, **Compare** and **Apply** to move through a lesson. The main lesson shows one stage at a time. In **Full reference**, **Focus** hides the curriculum. Open **Explain another way** for an example, visual instructions, arithmetic or the mathematical rule. The second example doubles as a practice problem, followed by a further challenge. Lab progress is earned by solving a challenge and saving the verified result.

Pin the current run as A. Edit a control for B, keep a shared seed for replay or resample to change the stream. **Run both** refreshes both sets of results. Named comparisons reopen from the original lesson or activity. They store settings and recompute outputs, so elapsed times may differ. The six comparison topics are available in the Gaussian, moments/conditional, Bayes, Monte Carlo, landscape and gate lessons. The browser circuit builder supports exact probability endpoints for demonstrations.

## Release instructions for the owner

This workspace is a local candidate. Before any deployment obtain explicit owner approval, resolve or formally triage the dependency advisories in RELEASE_READINESS.md and finish the physical-device checklist. Retain the currently working /srv/stochastic-lab/venv-phase2/bin/python environment. Do not reinstall JAX or Torx as part of a frontend release. Keep the current SQLite path, Waitress limits, systemd unit, Nginx owner boundary, TLS settings and NOVA services intact.

After approval only, take a consistent SQLite backup, verify restoration separately, retain the current application files for rollback, build the reviewed source and release matched frontend assets and backend code. No new database schema is needed. Confirm unauthenticated and wrong-owner rejection for learning and readiness as well as all prior endpoints. Verify legacy progress and one disposable chapter record. Test the native checks sequentially while observing host memory and service latency. Stop on resource pressure or authentication regression. Roll back the matched code and assets without discarding newer owner data. The 3.0 code ignores the extra chapter records.

## Lightsail and installation after approval

1. Back up the deployment database with a consistent SQLite backup. Preserve its existing path and environment, including the Django secret and allowed hosts. Build with `npm --prefix frontend run build`. Ship the new frontend and backend together, including both transfer text files. Restart the Python service. No schema migration or replacement database is required for this change.
2. Keep Django on loopback and require the deployment's single-user login at the reverse proxy. Verify it covers all API paths. The repository has no built-in Django user authentication. The existing unguarded local mode is only for a trusted machine. Never expose it directly.
3. Follow [the release guide](RELEASE_READINESS.md) before updating the hosted app. On a public hostname the whole application requires loopback proxy access, a private LAB_PROXY_TOKEN and a verified identity matching LAB_OWNER. The proxy must replace X-Lab-Token and X-Lab-User for every request. A token alone no longer grants access. Local development on loopback with neither variable set keeps legacy achievements local. Station and chapter records still use the local Django database.
4. Serve the Vite assets under `/assets/`, including `academy.webmanifest` as `application/manifest+json` and the three PNG icons. Avoid long immutable caching for those unversioned files. Bypass caches for `/api/`. Use the HTTPS site in Safari and choose Share → Add to Home Screen. Native computations require a live server. There is no service worker or offline API cache.
5. Open each existing browser with the same origin and profile after enabling sync. Achievement flags and named comparisons merge on load and focus. The original local records remain. Verify **Study record** shows Synced before switching devices. Browser storage belongs to the origin, so an old localhost profile cannot automatically transfer to a different hostname.

The [curriculum map](CURRICULUM_MAP.md) lists all ten labs. Run `node trials-test.mjs` inside frontend for deterministic model checks. Run `python academy_test.py` from the root for temporary-database sync and activity checks. Use `LAB_TEST_URL` for responsive and touch checks and `LAB_URL` for tutor checks against a disposable server. The Chromium touch script uses CDP. Set `LAB_ENGINE=webkit` for the responsive WebKit run and leave LAB_BROWSER unset.

## Fresh install

Use 64-bit Python 3.13 and Node 22 with npm. Network access is needed once for package installation. On Windows PowerShell run

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
npm.cmd --prefix frontend install --legacy-peer-deps
python start.py --build
```

On macOS or Linux use

```sh
python3.13 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm --prefix frontend install --legacy-peer-deps
python start.py --build
```

For native exercises install **python -m pip install -r torx.txt** in that environment. Run **python -m pip check** and **python backend/manage.py test lab -v 2** before selecting Torx. Restart after installation. A missing distribution disables Torx. An incompatible API returns an error. No automatic engine substitution occurs. If no compatible JAX CPU wheel is available on Windows, try x86-64 Linux in WSL2. For failed downloads retry on a network that permits PyPI and npm. Remove the optional engine by using a fresh core environment.

The [upstream project metadata](https://github.com/extropic-ai/torx/blob/main/pyproject.toml) inspected specified Python ≥3.11 and JAX ≥0.4.31. The [PyPI release](https://pypi.org/project/extro-torx/0.0.3/) and main branch differed. The tested Windows Python 3.13 environment is recorded in requirements-full.lock. The frontend lock is generated by the installer when npm is available.

## Working locally

* **python start.py** applies migrations, builds if absent and launches Django without reload. **python start.py --build** forces refresh. **python start.py --serve** uses Waitress for a production-style local process. Keep the same URL. Check for a process already using port 8000 if startup fails.
* For hot reload run **python backend/manage.py migrate**, **python backend/manage.py runserver 127.0.0.1:8000** and in another terminal **npm --prefix frontend run dev**. Open the Vite URL. API requests proxy to Django. Stop both terminals with Ctrl+C.
* Run **npm --prefix frontend run build** for TypeScript and Vite. For browser checks install **python -m pip install playwright**, run **python -m playwright install chromium**, then **python browser_test.py** using its own test server and temporary SQLite database. The browser check exercises real Torx when installed.
* Start with Functions and variables. Try a prediction before changing the defaults. The initial chart is a worked example. Run applies edits. Resample changes the seed. Pin a result, change one input and compare. Save run stores settings by name, replacing the same name. Reopen it from the same lesson. JSON preserves results and code. CSV contains chart points. Repeatability applies within the same versions and engine, excluding timing. The top glossary searches definitions. Stars and completion marks persist separately.
* All examples are synthetic. Neither operational forecasting nor radiation decisions are supported. Time steps are days in weather walks. Sensor alert 0 means silence. The optional TEC extension prior uses the sampled terminal threshold fraction. A zero-count estimate can therefore give a zero posterior. Increase samples or change the threshold before interpreting rare events.

## Implementation and extensions

GET /api/v1/lessons or /api/v1/experiments returns lesson text, numeric controls [default,min,max,step] and defaults. POST /api/v1/runs with JSON {"lesson":"rain","config":{"p":0.3,"days":7,"n":1000,"seed":42}}. GET or POST /api/v1/scenarios with the same payload plus name. GET or POST /api/v1/progress with a partial object such as {"rain":3,"dark":true}. Bit 1 marks completion, bit 2 bookmarks. Only fixed Python functions run. Limits include 10000 samples, 60 days, 8 binary gates and 500 scatter points. Requests are synchronous. JAX first use may be slow.

For every lesson supply a matching record in backend/stories.txt, backend/reading.txt and backend/practice.txt. For academy lessons add a pipe-delimited row in backend/academy.txt, register the ID in SECTIONS and GROUPS in backend/academy.py, and implement its function in backend/experiments.py. Supply bounds in UNITS and a guide for each graph. Rebuild the [lesson map](CURRICULUM_MAP.md) with `python backend/write_map.py`. See the [curriculum report](CURRICULUM_REPORT.md) for verification and progression. The original experiments use backend/catalog.py and models_math.py. Keep helpers available to the snippet generator in api.py. Add tests under backend/lab. To add a gate first confirm the public constructor and parameter contract with a smoke test, then extend engines.py, exact and sampled mappings, validation and the editor together. The constrained composer accepts all four two-bit inputs with fixed readout and PNOT, PSWAP and PCNOT. PditCycle and continuous operations are separate fixed exercises. No arbitrary wiring. The policy gradient exercise includes a tested Torx parameter-shift adapter following [the upstream example](https://docs.torx.ai/en/latest/08_stochastic_convolutional_networks.html). Optimization uses analytic, finite-difference and sampled slopes. PISING compares matrices and uses NumPy for categorical draws. Timing includes setup, excludes imports before the timer and reports no memory measurements.

See [getting started](https://docs.torx.ai/en/latest/getting-started.html), [introductory examples](https://docs.torx.ai/en/latest/01_introduction_to_parametrised_stochastic_circuits.html) and [framework paper](https://arxiv.org/abs/2608.01612).

## Verification

See [INSTALLATION_REPORT.md](INSTALLATION_REPORT.md). The Windows Python 3.13 offline core is pinned in requirements-lock.txt. The optional Ising fallback uses a Poisson expansion with rate 2 for the bounded two-spin generator. The frontend uses native MathML when KaTeX is unavailable. Rebuild after installing KaTeX.


## Exploring an equation

Hover over a symbol or focus it with Tab to read the lesson-specific definition. Tap, click, or press Enter to keep the explanation open. Escape dismisses it. To see an example, open Random variables and binomial counts, set Flips to 5 and leave p at 0.3. The predicted mean becomes 1.5 heads. Each simulated trial still has a whole number of heads.

Sliders update arithmetic immediately and request a simulation after a 450 ms pause. Typed edits use Run. A banner identifies plots that still show a previous run. Simulation-dependent calculations wait for matching results. Pinned comparisons keep their original inputs. Open Walk through the math for each step. In Gaussian clouds, explore the mean and standard deviation to emphasize the center line and the central interval. In Pbit circuits the equation describes the first gate and the charts describe the entire circuit.

For authors, frontend/Academy.tsx, definitions.ts, symbols.ts and live.ts handle the academy equations and steps. For the original simulations, frontend/notation.ts maps lesson IDs to annotated TeX, symbols, values and calculation steps. Each @identifier refers to a term in that model. Repeat the identifier for a repeated quantity. Give identical letters with different meanings distinct identifiers. Keep source templates in code and never accept arbitrary TeX from the browser. InteractiveMath.tsx renders the full expression through KaTeX and grants permission only to the htmlData annotation command. Add one guide per returned chart in frontend/ChartExplanation.tsx in simulation order. The render test checks chart guide counts and KaTeX output. Playwright checks the annotated controls on a disposable database.
