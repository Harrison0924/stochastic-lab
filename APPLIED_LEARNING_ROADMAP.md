# Applied learning roadmap

## Dispatch foundations, Missions 1 through 5

The station project opens at home. The mathematical reference and sandbox retain the independent curriculum. All station data are synthetic. Service floors, travel times, prices and resource limits are teaching assumptions. They have no operational validity.

Stage | Work in the visualization | Decision and downstream effect
---|---|---
1 | Trace a row of the freight matrix against [1, crates]. | Carry four or five crates. Minimize the initial quote under $125. Load changes later prices and stock coverage.
2 | Inspect a time on every route and move the deadline between seven and eight hours. | Achieve 78% on time. Keep the deadline and starting route for the warning.
3 | Filter the 100 observed days by weather and warning. | The false alarms belong in the denominator. Update from 20/100 to 16/(16+8) and meet 90% on time.
4 | Trace both contributions to tomorrow’s storm mass before advancing. | Choose day 1–5 and a route with at least 80% on time. From 2/3 storm, the kernel gives 13/30 then 19/60.
5 | Filter two batches and inspect successes and failures. | Select route, uptime scenario and draw count. Require 72% exact joint success and justify the worst-case SE within 3,200 draws.

For example, at eight hours Ferry misses half the storm trips. It goes from 90% on time before the warning to 66.7% after it. Tomorrow it reaches 78.3%, still short of the new 80% floor. On day two it reaches 84.2%. With four crates, 96% uptime and 90% stock coverage, its full success probability is 72.72%. Air also passes. Under the 90% uptime stress case Ferry falls below the floor. This is a reason to inspect the assumed failure rate before committing.

The trial generator uses independent weather, storm speed, equipment and demand draws. Fixed seeds 71 and 197 allow replay across routes. The largest per-batch standard error is 0.5/sqrt(n). Both 625 and 1,600 meet the error and cost constraints. The bound describes sampling spread, not a guaranteed absolute error. A lucky result cannot replace the exact service check.

## Project and access

The single-owner Django access middleware still covers every API request. GET and POST at /api/v1/station use the existing Record table under station/v1. The server validates shape, ranges and revision. The client checks educational goals. This is self-study progress, not a secure examination. A stale write receives 409. Reload to retrieve another device’s changes.

Each saved stage contains the route, load, deadline, evidence mask, day, equipment assumption, budget, rationale choice and interaction flags. The versioned model in frontend/stationModel.ts fixes the observations, rates, transition probabilities and seeds. Derived results are recomputed from those inputs. Version the record or migrate before changing those constants. No lesson flags, saved runs or bookmarks are repurposed.

Pin A holds a local snapshot. Replaying a checked stage creates an alternate path. Checking an earlier step drops dependent steps only on that branch. Save as comparison stores one alternate, replacing any previous comparison. Make primary requires confirmation and retains the prior primary as the comparison. Unsaved edits, walkthrough position and exploratory timings are ephemeral. No offline write queue was added.

## Assessed continuation and independent challenge

6. Infer equipment uptime and detector sensitivity from three reports in 20 independent synthetic checks. The equally weighted grid assumes no false alarms and reporting probability (1−U)S. Start with four cells and compare independent, conditional Gibbs and symmetric Metropolis-Hastings transitions. Record rejected proposals as repeats. Compare path, burn-in, mean, target mass and lag-one autocorrelation. Refine to 81 cells, diagnose dependence and retain the exact normalized grid. The learner saves a diagnostic sampler and burn-in. Exact weights prevent sampling luck from changing the operational model.
7. Compare 200, 1,000 and 10,000 single-delivery predictions against the posterior-weighted reference. Native Python, NumPy, JAX vmap and compiled JAX classify identical float32 rows on the server. The benchmark excludes draws and transfer, separates tracing, compilation and first call, and takes the median of seven synchronized repeats. The 100-call projection charges setup once. Require a worst-case two-point SE and a projection within twice the fastest engine plus 0.1 ms. The notebook records the chosen engine, sample count, successes and measured timings. If JAX is absent the interface only enables measured methods.
8. Enumerate 180 route, day, load, inspection and monitoring choices under the funded draw ceiling. Require at least 90% posterior mass with service at or above 80%. An inspection repairs detected faults immediately. Minimize base charges plus 20x² + 200(1−mean service)(1−x)². Compare gradient descent with the analytic reserve and all feasible minima. A plan within five cents of its own reserve optimum and $10 of the best contract qualifies. The grid is small enough to enumerate, so stochastic search would add avoidable uncertainty.
9. The independent reef-clinic challenge transfers the workflow to a new synthetic harbor log. The buoy selects an initial weather distribution. A separate kernel drives each voyage. Learners choose streamed or batched browser simulation, a trial budget, sailing day, boat and a structured confidence and limitations briefing. The score uses model probabilities, precision and feasible cost. The debrief compares feasible boats across days. This is a transfer assessment after the eight missions.

The notebook retains the same owner record and revision check. It accepts the original five-stage records and an optional comparison branch. The timeline shows stage inputs, assumptions, decisions and downstream effects. Timings are measurements on the original machine. Replays use current hardware. Inspecting an earlier stage does not change the saved path.

## Release checks

Run the frontend build, station-test.mjs, trials-test.mjs and render-test.mjs from frontend. Set LAB_API to a fresh server for the render suite. From the root run the Django lab tests, backend/smoke.py, station_browser_test.py and browser_test.py with the project Python. The station browser test starts its own temporary server and database. The browser cache may require PLAYWRIGHT_BROWSERS_PATH.

Physical iPad checks still needed

- In Safari and installed PWA mode, rotate between portrait and landscape during the chain animation. Check that the selected draw survives and both panels remain readable.
- Tap edge cells in the 9 by 9 grid, scrub burn-in and reserve trajectories, and verify horizontal scrolling stays inside the path strip.
- Confirm real authenticated device handoff, stale revision feedback and saved comparison recovery after backgrounding. Check loss of connectivity during a save and the native benchmark.
- Confirm dark mode contrast, zoom, VoiceOver labels and the onscreen keyboard in legacy exercises. Check PWA update behavior with the previous shell cached.

See RELEASE_READINESS.md for the dependency review. No deployment or dependency changes were made.

## Torx progression

1. Start with a binary working indicator. Compare its Bernoulli mass with repeated CPU draws. Define a two-state failure and repair kernel before assuming any temporal dependence.
2. For symmetric flip probability q, the kernel has rows [1−q,q] and [q,1−q]. A probabilistic NOT on a known input implements that channel. A generic asymmetric weather kernel needs state-dependent probabilities. A single symmetric flip does not implement it.
3. Prepare a probabilistic bit and trace small gate compositions. Enumerate joint input states and multiply transition matrices. Check the browser circuit against CPU frequencies and native Torx only with matching bit order, initialization, independent gate randomness and update schedule. Compare uncertainty intervals, not identical trajectories.
4. Introduce interacting failures through a specified joint model. Normalize exp(−E) on a tiny graph, inspect conditional updates and compare empirical occupation with exact weights. Use annealing for a discrete cost search and verify the best small configuration by enumeration. Sampling a distribution and finding its minimum are different goals.
5. Browser diagrams and seeded TypeScript runs illustrate the rules. The timing extension executes native JAX. Existing native Torx lessons require the optional package. None measures physical hardware gates. A matched station circuit and cross-engine comparison remain future work.

## Conversion audit and validation

Workshop previously checked a fixed decimal from workshops.ts regardless of the chart. The five workshop families now require a pinned run and a directional change in a computed quantity. These remain general comparison exercises. Per-activity strategic objectives, richer counterexamples and full conversion of the separate foundational labs remain open. Tutor and Study retain fixed practice in optional reference exercises. Existing release guidance still applies.


### Local results, 2026-12-29

The production build and 33 Django tests passed. Station mathematics, legacy trials and native Torx smoke checks passed. A fresh server rendered all 68 current lessons and the archived entry. The WebKit touch workflow passed through all eight missions and the independent challenge, including reload from five completed stages, a second browser context, protected replay and saved comparisons. The Edge regression ran in two parts. All five viewport sweeps passed. The original action test tried to fill a collapsed exercise. After adding the step to open it, the interaction, native and server-restart checks passed on rerun. Physical devices and production access remain untested.
