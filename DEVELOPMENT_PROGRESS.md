# Development progress · Stochastic Lab

## 5.4 · guided help and release review

Starting at d2debbe, 65183d0 connected workbenches and run calculations. 5064727 added walkthroughs, feedback and related practice. 3bfbb28 added offline deployment checks and native preflight. 569fa7e added selected calculations for arrays, products, warnings, transitions, Gibbs and Metropolis steps, energy, computation, messages and gates. Live help reads the state at opening. Reopen it after an edit. Independent challenge help uses a separate example and records assistance before display.

[Try a column](docs/elementary/walk-2.png) → [read the equation](docs/elementary/walk-4.png) → [apply it to your own data](docs/elementary/walk-live.png). In the small example the middle offset is 20. In the edited model it is 25. The same two places change. A phone screenshot exposed a logo selector coloring every cell. The revised test checks the computed colors in addition to the selected attributes.

See [release checks](RELEASE_READINESS.md) and the [chapter review](EDUCATIONAL_QUALITY_REVIEW.md). Remaining work includes observing a learner on iPad, checking specialist comparisons and rehearsing the whole deployment on an isolated Ubuntu clone.

## 5.4 · original elementary explanation preview at d2debbe

The lesson header, prerequisite dialogs, model studio and challenge screen offer **Explain it like I'm 7**. Each topic starts with an everyday situation. Change a small example and switch between Simple, Beginner, Worked, Math and Code. The Python snippets are for reading. No learner code goes to the server. Return to work or Escape dismisses the dialog.

Try the [marble boxes](docs/elementary/boxes.png) after changing b[1] from 20 to 25. Compare the separate example with the live result of 27. In [Bayes](docs/elementary/bell.png), keep only the four bell days. The two filled circles give 50% in the toy example. The station still uses its own evidence and reports 66.67% at the defaults. In [factor graphs](docs/elementary/tickets.png), double the weight of pairs starting with 1 and count 8 of 12 tickets.

The 27 example families cover routes by related ideas. Some are prerequisites for a more advanced lesson. The array workbench and chapter warning model pass live context. Other models generally use fixed examples. A challenge records assistance through the existing coached flag before opening help. The example receives no question data, solution or learner answer. A learner can try the existing smaller problem after repeated errors and start another version from results. This does not implement a new personalized recommendation algorithm. Chapter transfer and informal reference practice retain their existing progress rules.

Local validation included 70 Django tests, production TypeScript and Vite build, adaptive and screen regression scripts, and a WebKit journey covering a live array edit, levels, warning, factor weights and challenge state. The elementary script checked mapping for 69 lesson IDs and 12 chapters and ran 27 authored snippets. Route coverage does not establish comprehension. The next review should check each specialized topic and assessment for the best matching example and possible clues, add more live contexts and test with a learner on physical iPad and VoiceOver.

## Deployment tooling

Windows publication and Ubuntu release scripts are documented in [the operator guide](DEPLOYMENT_GUIDE.md). Use the reviewed 5.3 pin to keep the 5.4 preview separate. Local checks covered clean and dirty PowerShell previews, .env and wrong-branch rejection, Bash parsing, a disposable SQLite snapshot and valid and missing bundles. No push, live rollout or Ubuntu service rehearsal was performed. Test locking, service privileges, dependency versions, migration handling and recovery on a private Ubuntu staging copy before live use. Dependency drift needs operator review. No schema or package changes are required by the preview.

## 5.3 · plain-language learning and feedback

Revised the opening questions, examples or actions across twelve chapters, 69 reference lessons, 36 lab guides and nine station or clinic briefs. Rewrote 372 practice prompts across the challenge, independent case, transfer and reference banks. The separate adaptive drills now name a concrete step to try. The reference tutor recognizes common intermediate answers in 35 lessons and lets the learner ask for the rule, a starting calculation or a full solution. See the [audit, screenshots and limits](docs/INSTRUCTIONAL_AUDIT.md) and [authoring guide](docs/INSTRUCTIONAL_STYLE_GUIDE.md).

Local checkpoints include `8c8c2de` for challenge prompts, `13df215` for reference exercises, `383e6b7` for chapters, labs, missions and adaptive help, `b16e41b` for reference guidance, `57007ed` for worked steps, engine labels and feedback, and `7d06a20` for extended examples and native gate checks.

The production build, 69 Django tests, nine numerical and curriculum suites and the 69-lesson render passed. WebKit exercised the 129 first challenge versions and 207 reference questions. Scoring keys and IDs remain stable. Use matching frontend and backend artifacts. No new dependency or database migration. Staging and learner evaluation remain open. Next, check older technical summaries and more complex code paths with someone encountering the terms for the first time.

## 5.3 · visual context and theme refinement

Recovered the stage-based preview at `7b5c374` with its lesson URLs, per-tab drafts, synced records and independent challenge engine. The next review found missing chart context in the new screens, a white inspector in dark labs, subdued chart colors, and a calculation layout that put a Markov legend below the visible workspace. See the [review and capture pairs](VISUAL_CONTEXT_REVIEW.md).

| Local checkpoint | Main changes |
|---|---|
| `31466fd` | Guided model snapshots include series. Live planes, contours, graphs, reference plots, cumulative percentages, observed traces, lag estimates and CPU projections stay with their explanations. |
| `85d810e` | Shared theme properties, Recharts axes and tooltips, native widgets, vector and playground inspectors, and a side-by-side calculation layout. |
| `624dbd1` | Station batch convergence, reserve decisions, dependency paths for differentiation, cubic counterexample, selected-state legibility and gain-specific feedback. |
| `8178d6c` | Tap explanations for false alarms and fixed-bit updates, the visual regression script and original WebKit screenshots. |
| `bbf66a6` | Regression coverage for both batch curves, filtering, search and restoring the full reference URL using Back. |

**Validation on disposable data.** TypeScript and Vite passed. Django passed 65 tests using the isolated DRF 3.18.3 overlay and the existing Python environment. The eight Node suites covered arrays, curriculum, equipment, forecast, pathways, station, studio and trials. The hosted preview verified Waitress, identity boundaries, existing progress, persisted weather and JIT reuse. The native comparisons exercised JAX and Torx CPU simulations. No dependencies changed.

WebKit covered the 12 chapter screens, 69 calculation routes, 69 static reference renders, 129 first question variants across 41 sets, tutorial recovery and separate browser contexts, challenge feedback, equipment, stations, workshop reasoning, studio restore, weather and native comparisons. Both themes were exercised in the four requested sizes for representative screens. Measured comparisons include a gain change, a posterior of 16/17 after a second warning, 25% versus 20% for a Metropolis flip and a Gibbs redraw, and $10 versus $20 for half reserve under two damage assumptions.

**Edge verification.** The full legacy browser test passed on Edge with a disposable database. Recorded Torx frequencies were 0.2989 for two runs at seed 42 and 0.2955 at seed 43 against the analytical 0.3. The touch suite and the responsive sweep at all four requested sizes passed. The historical Back assertion had expected the chapter introduction even though the preceding page was the full reference. The updated test verifies the exact reference URL and searches the drawer that now opens at all immersive widths.

**Resume here.** Use the visual review to reproduce the screens. Verify the production-sized staging bundle under memory pressure, two physical devices, real touch and accessibility before release. Do a learner walkthrough of axes, likelihood versus posterior and retained states. The test results establish software behavior only.

## 5.3 · immersive lessons · local preview

**Review at 1558d87.** The five links in Study changed the scroll position. The guided workbench, separate experiment, forms and reading shared a document. WebKit at 1024 × 768 measured 2,841 px for broadcasting, 3,142 for matrix operations, 2,836 for derivatives, 2,956 for moments and 2,989 for Bayes. A dedicated challenge already worked as an independent destination. The new shell uses that principle for lessons and preserves the challenge engine.

**Screen contract.** `frontend/Screen.tsx` and `screen.css` own the stage links, focus, calculation steps, A/B views and footer. `main.tsx` and `Navigation.tsx` use the curriculum drawer at all widths in lessons. The URL selects the active view. Try `#/learn?chapter=inference&stage=calculate`, `#/arrays?stage=visualize` or `#/broadcast?view=reference`. Use browser Back to return from prerequisite reading. The menu still opens the notebooks, investigations, library and optional practice.

**Models.** The six representative groups use the existing array, product, coordinate, gradient, distribution and network workbenches. Calculate reads the same active indices and values. Pinning A takes a snapshot of displayed quantities. It is safe to edit B afterward. The chapter exercises in Discovery, PracticePath, Computing and Learn supply live arithmetic and comparisons to the same shell. Reef clinic explores provisional choices with the existing voyage calculation without committing a plan. Other reference lessons reuse the current run, chart selector, symbol inspector and comparison shelf. Their full articles and native examples have a separate link. The browser teaching examples can have different data from the full native experiment.

**Continuity.** Tab drafts use `sessionStorage` with a screen53 prefix, lesson or chapter scope and field. This includes edits, selected objects, undo history where available, guided responses and temporary pins. The stage query survives a reload. The authenticated reference cursor accepts only the five added stage names. The chapter, completed work, assessments and saved models continue to use their existing records. Practice receives a set ID and local return route. No model values or guided answers enter grading. Accessing a stage gives no new mastery credit.

### Broadcasting journey

| Stage | 1024 × 768 landscape | 768 × 1024 portrait |
| --- | --- | --- |
| Before | [Landscape](docs/screens/before-1024.png) | [Portrait](docs/screens/before-768.png) |
| Understand | [Landscape](docs/screens/understand-1024.png) | [Portrait](docs/screens/understand-768.png) |
| Visualize | [Landscape](docs/screens/visualize-1024.png) | [Portrait](docs/screens/visualize-768.png) |
| Calculate | [Landscape](docs/screens/calculate-1024.png) | [Portrait](docs/screens/calculate-768.png) |
| Compare | [Landscape](docs/screens/compare-1024.png) | [Portrait](docs/screens/compare-768.png) |
| Apply | [Landscape](docs/screens/apply-1024.png) | [Portrait](docs/screens/apply-768.png) |
| Practice | [Landscape](docs/screens/practice-1024.png) | [Portrait](docs/screens/practice-768.png) |

The landscape sequence changes the second offset from 20 to 25. Notice the two outputs, 27 and 30. Portrait continues with the edited model. Screenshots use WebKit with emulated touch.

### Acceptance evidence

* `screen_review.py` opened all 69 lesson routes and verified their assessment targets. It traced a selected tensor element, an edited supplier quote, a changed tangent input, split-log variance, basket pricing and removal of alarm evidence.
* `screens_browser_test.py` checks the active view, focusable stage links, edited broadcast inputs, reduction total, return from assessment, reload and browser history. Tested 768 × 1024, 1024 × 768, 1194 × 834, 1366 × 768, 1920 × 1080 and 390 × 844. At 1024 × 768 the broadcast board used 465 px and all six output cells were visible. Secondary inspector material scrolls inside its panel.
* `chapter_screens_test.py` covers all twelve chapters, Apply and Practice, live cost, curriculum dialog, native lesson comparison, remembered symbol and navigation without repeating the existing run. See [release notes](RELEASE_READINESS.md) for regression scope and limitations.


## 5.2 · Adaptive practice and model studio

Continued the clean c1d6702 checkout. [Checkpoint notes](DEVELOPMENT_52.md) cover the initial review, design, implementation order and validation. All changes are local. The existing schema, dependency pins, production services and historical record prefixes are preserved.

* **Practice** has 129 questions across 41 sets. [Inventory](MASTERY_CHALLENGES.md) · [Stack construction](docs/studio/stack.png) · [Delay allocation](docs/studio/tail.png). Distinct evidence across 14 skill groups guides six optional practice routes. A learner can choose a topic directly. The [guided pause](docs/studio/repair.png) preserves the board and records assistance. [Review](docs/studio/reviews.png) shows why a skill was chosen.
* **Model studio** opens at `#/models` from Explore and the Visual Mathematical Laboratory. Compare a [sensor update](docs/studio/sensor.png), [shared cause](docs/studio/heat.png), [message rounds](docs/studio/tree.png), [Gibbs trace](docs/studio/gibbs.png), [two-wire circuit](docs/studio/circuit.png) and [native comparison](docs/studio/native.png). Use Snapshots to save or branch. See [mathematical checks](MATHEMATICAL_VALIDATION.md).
* **Limits** include 4 variables, 2–3 states per variable, 6 factors, up to 3 variables per table, 20 permanent snapshot slots, 2 circuit wires and 5 gates. Snapshots preserve the seed and model. Display settings, code panel state and temporary edits are session-only. Inference offers bounded message steps and Gibbs sampling. Arbitrary graph execution, continuous and hybrid circuit authoring, confidence self-ratings, open-response grading and a retention study remain outside this preview.
* **Next evaluation** should start on a physical iPad. Ask a learner to construct a tensor, repair a mistaken condition and explain the difference between 3% and 7% in Shared heat. Ask again with a new context after several days. Check Safari rotation, VoiceOver, soft keyboard and Pencil targeting during the exercise.

### 5.2 verification

65 Django tests, eight Node suites, native CPU smoke, 17 generated snippets and the production build passed. Touch WebKit completed all 129 first settings. Independent tests checked 387 server settings, assisted retry, keyboard selection, a distinct correct allocation and restoration from a second browser context. The Pairs view passed at six widths. Legacy reference rendering and nine-width touch/responsive coverage passed. [Full checks and limitations](DEVELOPMENT_52.md) include the remaining Vite warnings. No migration, automatic push or deployment.

## 5.1 · Interactive Mastery Challenges

Started from 9e187d2. Reviewed Learn, the concept prerequisites, practice records, the array and graph models, the guided workshops and native gate demonstration. The legacy applied, transfer and two-case proofs stay separate. Visual challenges use a dedicated lazy route, server-side answer validation and an isolated visual51/ record per skill. Checked work and help usage sync through the existing owner boundary. Unsubmitted edits stay on the page.

The first 19 tasks covered arrays, calibration, reductions, vectors and calculus. Checked the example solutions and starting states for 57 generated tasks. The production build and challenge_browser_test.py passed for the foundation journey before adding further sets. See [calibration](docs/challenges/calibration.png), [stack](docs/challenges/tensor.png) and [matrix](docs/challenges/matrix.png).

The [milestone inventory](MASTERY_CHALLENGES.md) now covers 54 questions in 16 sets across all 12 chapters. Daily practice offers a short optional mix. Each record distinguishes a first check, a hint-assisted solve, a corrected answer and a clean independent result. The last task is the transfer task. Repeated clean solves on the same date cannot extend the review interval twice.

During browser review, a fresh variant left before its first check disappeared from daily practice. The scheduler now prioritizes that unfinished review. A new link reused the equipment link selector and broke the equipment journey. Separated the links and replayed the original test. The two-row [posterior builder](docs/challenges/inference-built.png) replaces a pair of numeric counters. [Transition arrows](docs/challenges/flows.png), [a tangent](docs/challenges/calculus-phone.png), [native differentiation](docs/challenges/native-slope.png) and [gate comparisons](docs/challenges/circuit-phone.png) provide further examples.

### Verification and release status

* Final Django run passed 56 tests with DRF 3.18.3 in the existing isolated test overlay. The challenge tests check all 162 version slots, invalid inputs, authenticated ownership, conflicts, independent mathematical oracles and alternative solutions. The production TypeScript and Vite build passed. The lazy challenge chunk was about 22.5 kB before compression. Existing large reference bundle and router directive warnings remain.
* WebKit exercised all 54 first-version questions at 390 × 844 using their actual controls, including native JAX and Torx, a wrong trace, replay and interrupted review. A separate journey covered keyboard activation, pointer drag, touch alternatives, a second browser context, rotated tablet layouts, hint escalation and wrong denominators. A stack reduction was checked at six widths from 320 to 1920. This was a representative size sweep, not every question at every size.
* Ran the original mastery, chapter, foundations, Explore, computation, equipment, station, weather, inspector and release browser scripts in groups during integration. All passed, including the equipment rerun. All 69 reference renders passed. The combined verify.py --preview command and every older Edge script were not rerun for this change.
* No schema, dependency or production changes. Physical iPad, Pencil, screen-reader and independent learner evaluation remain open. Consult the [remaining work](MASTERY_CHALLENGES.md#remaining-work) before treating repeated performance as durable mastery.

## Earlier releases

For the 5.0 preview see the [checkpoint journal](OVERNIGHT_DEVELOPMENT_PROGRESS.md), [validation](MATHEMATICAL_VALIDATION.md), [quality review](EDUCATIONAL_QUALITY_REVIEW.md) and [next work](NEXT_DEVELOPMENT_ROADMAP.md). The 4.1 history below remains available for comparison.

## 4.1 · Inspection and consistency checkpoint

Recovered commit da7a89a. The 20 interactive glossary topics reopen over the current investigation. Compare the [axis groups](docs/quality/axes.png), [prerequisite](docs/quality/prerequisite.png), [belief update](docs/quality/posterior.png), [delay comparison](docs/quality/moments.png) and [reference plot](docs/quality/native.png). Keyboard users can move through grids with arrows and switch layers with Page Up and Page Down. Legacy run comparisons appear after successful responses. The phone test replayed all 19 supported routes in reference_feedback_test.py. The isolated renderer reproduced all 69 pages with render_local.py. These checks establish technical consistency. Independent transfer and physical Pencil and VoiceOver use remain unmeasured.

Further development is tracked in [the cycle journal](OVERNIGHT_DEVELOPMENT_PROGRESS.md).

## 4.1 · Foundations

The [review inventory](FOUNDATIONS_REVIEW.md) records initial findings. First checkpoint completed the dense teaching model, linked table and equation views, 3D stack, branching through shape mismatches, sum, mean, minimum and maximum, playback and a transfer task. The visual and numerical layers share row-major addresses and explicit contribution lists. NumPy fixtures and the local touch journey passed. Next work covers related foundational operations and feedback.

**Second checkpoint.** Shared table, address, edit, playback, number line and feedback components now cover products, coordinate maps, local slopes and probability contributions. A binary graph enumerates exact evidence combinations and exposes the moments of its first two indicators. The equipment study reports changes only when one mathematical input changes. Comparing complete versions remains a separate action.

**Third checkpoint.** Learn 9 traces a gear check from selected entries to a count. Reversing the order of comparison and aggregation exposes a common modeling error. The smooth derivative example supports continuous contours, thermal density and scalar graph construction. No native dependency, authentication, schema, production configuration or deployment change was required.

### Run the sequence locally

1. From the repository root build with `npm.cmd --prefix frontend run build`. Use the existing environment and WebKit cache. For the numerical checks set `PYTHON` to the absolute path to the virtual environment interpreter and run `node array-test.mjs` inside `frontend`. Run `foundations_browser_test.py` from the root with that interpreter. It creates a temporary database and refreshes the [screenshots](docs/foundations).
2. In `#/broadcast`, edit the second offset. The corrected column goes from 22 and 25 to 27 and 30. Undo. Summing over axis 0 gives 25, 47, 69. Axis 1 gives 66, 75. Combining all positions gives 141. Ask the learner to predict how a length-two vector fails, [repair it](docs/foundations/mismatch.png), then solve the transfer problem without cues.
3. Select a 3D example. In Objects choose a layer and then a column. Check the same address in both representations. Rotate the device and select an axis for a [3D reduction](docs/foundations/portrait.png). Compare with [phone layout](docs/foundations/phone.png).

### Verification during this pass

- The production-mode TypeScript and Vite build passed locally. Vite still reports large chunks and ignored library directives. No deployment was run.
- `array-test.mjs` compared 100 ordered shape pairs with NumPy and exercised every supported axis, operation, singleton, scalar, slice and keep-dimensions mode in the fixture set. It also checked exact joint evidence, invalid graphs, conditional feedback and gradients against centered differences. Existing curriculum, station, trial and equipment Node checks passed.
- All 40 Django tests passed locally, including actual CPU JAX array calculations and native Torx checks, owner protection and data continuity. The legacy Edge sweep passed at five viewport sizes during integration. WebKit chapter, station and equipment journeys passed using disposable databases.
- The final WebKit foundations journey passed twice after correcting a number-field timing issue and the graph node replacement selector. It tested an incorrect prediction, bidirectional term selection, the 20 → 25 offset edit, undo, an invalid shape, axis retention, tensor views, an alternate table, derivative graph edits and a conditional link removal. See [representative screenshots](docs/foundations). These tests measure mathematical and software behavior. No human learning outcomes were measured.

### Boundaries of 4.1

Arrays use up to three axes with lengths one to four, small integer edits, single-index slices and one-axis or whole-array reductions. Local examples reset on navigation. Independent challenges give feedback without silently crediting existing chapter mastery. Learner-created graph drafts do not sync to the equipment notebook. The binary network is bounded to five ordered variables and the smooth graph to twelve scalar operations. The continuous map uses a quadratic surface. Generated code is inspectable and runs separately. The existing native engine still powers its own experiments. This pass does not add unrestricted graph execution, arbitrary energy surfaces or hybrid Torx gates.

Legacy reference drills, advanced experiments and some application panels still lack the complete four-level explanation pattern. This is a focused foundation sequence. Physical iPad and Pencil, VoiceOver and real learner transfer remain unverified. Observe whether the learner can explain a new axis choice a day later, then distinguish sensor bias from sampling variability without hints.

## Earlier 4.0 checkpoints

**Local release candidate for review. The full twelve-chapter educational standard remains open.** The 3.0 deployment, virtual environment, authentication settings, SQLite data and shared infrastructure were left alone. No package upgrades or deployment actions were taken.

## Stages implemented

| Stage | Changes | Checks |
|---|---|---|
| A | Subsystem audit, central typed chapter graph, prerequisite review, four destinations, concept map and independent progress events | Graph order and transfer keys, TypeScript, build |
| B | Interactive population filter, conditional reversal, sensor comparisons, second signal, weather matrix construction, path versus ensemble, assembled trip and repeated draws | Exact fractions, common mistakes, WebKit correction flow and resume |
| C | Freight units, equal-mean tails, sampler moves, coupled failure energy and local reserve slope. Shared station decisions remain available. | Reachability checks, exact weights, cost and gradient tests. The synthetic spare-crate exercise cap was corrected to $100. |
| D | Array execution graph, reduction, differentiation comparison, two-gate probability propagation, protected execution checks with bounded workloads | Native CPU JIT and circuit checks, failure redaction, busy handling and cached results |
| E | Linked dispatch return path, chapter notebook, saved discoveries, protected replay and existing reef-clinic transfer assessment | Full station path, stale write, comparison protection, second browser, chapter to project to next chapter and notebook replay |
| F | Mathematical tests, independent assessment fixtures, responsive screenshots, documentation, deployment guardrails and release risks | See validation record below |

The legacy workshop now retains one directional experiment about waiting probability and uses 21 task-specific checks for the remaining activities. These check configurations, model invariants, exact distributions, limits or numerical equivalence. The optional reference drills and original lesson IDs remain. The legacy equation panels now distinguish initial energy, cut size, cooling schedule, precision, budget, functional replacement, setup time and replay.

## Representative captures

Captured in headless WebKit with touch enabled using synthetic data and a disposable owner database.

- [Conditioning](docs/learning/conditioning.png) and [Bayesian evidence](docs/learning/bayes.png)
- [Forecast](docs/learning/forecast.png) and [one future](docs/learning/future.png)
- [Coupled failures](docs/learning/energy.png), [execution graph](docs/learning/execution.png) and [circuit](docs/learning/circuit.png)
- [Narrow phone view](docs/learning/phone.png)

## Local validation record

The production frontend build and 36 Django tests passed. The mathematical and curriculum suites passed. The reference renderer produced 69 lessons including the archived entry. The full Edge browser regression passed all five viewport sweeps and interaction checks. The targeted WebKit tests passed the new sequence and nine existing station decisions. The authenticated academy suite exercised comparison replay, two device profiles, 22 activities, the PWA manifest and simulated native outage. The tests use temporary databases. The original automation was updated to navigate to Reference, expand optional practice and perform the live comparison in place of a retired numeric prompt.

## Remaining work before sign-off

1. The graph and guided examples cover all twelve chapters. Depth still varies. The core sequence gives a short discovery and transfer prompt per chapter. A single successful response is weak evidence. Review alternative misconceptions, introduce delayed scenarios and evaluate unaided explanations with adult learners.
2. The weather population selector works on observed groups. Individual event sorting and free placement of probability mass remain future work. Equation terms are directly tappable in some investigations. Other steps still use explanatory text and the linked legacy notation panels. Provide a consistent term-by-term walkthrough and more contextual remediation.
3. The MCMC unit illustrates local obstacles and the applied project measures mixing on a small reference grid. It needs a controlled multi-chain multimodal comparison and fuller convergence diagnostics. The energy pair and three-bit conditional example are teaching models. The station baseline still uses independent weather and equipment draws, with a separate dependent stress calculation. No unobserved joint law has been inserted into saved 3.0 decisions.
4. The execution diagram and native comparisons cover the fixed event, a smooth gradient and a two-flip circuit. Higher-dimensional factor graphs and stochastic optimization use existing reference labs. A single interactive native workflow joining multiple coupled factors with the station model remains open. The native check does not prove arbitrary native workloads fit shared-host memory.
5. Chapter notes store the latest verified result. They do not save every intermediate diagram or a full history of tentative assumptions. The project retains checked primary and alternate decisions. The clinic briefing uses structured choices. Free-form reasoning is outside the automatic score.
6. Physical iPad testing remains. Verify landscape split view, portrait reflow, Pencil taps and scrubbing, grid scrolling, larger text, VoiceOver, keyboard focus, dark mode, background resume, interrupted saves and installed PWA behavior on a real device. Verify the previous shell refreshes after a coordinated release.
7. Review the existing dependency advisories in RELEASE_READINESS.md, then repeat the audits on the final lockfiles. Obtain explicit owner approval before any hosted action. Verify owner isolation, rollback, memory headroom and coexistence with NOVA in an approved environment.

## Equipment laboratory pass · review

Reviewed the existing twelve routes in WebKit. See INDEPENDENT_EDUCATIONAL_REVIEW.md for the initial findings and priorities. Existing 4.0 work remains in the working tree. The original station timeline stays separate from the reliability model.

### Reliability model checkpoint

Added a schema-1 pump model with separate joint law, evidence, transition kernel, exact history, seeded trials, diagnostic chains, temperature and expected costs. The owner endpoint appends versions under pumps/v1 without mutating earlier station records. Node oracles passed for the default 20.29% day-two outage, normalization, transition arithmetic, empirical sampling, chain updates and policy costs. UI wiring and browser validation follow.

### Connected workbench checkpoint

The Learn links and Investigate entry now share the same pump model across likelihoods, posterior forecasts, seeded histories and sampler diagnostics. The visual reviewer caught sticky navigation in element captures. The browser suite now captures complete pages. Protected append-only versions, parent selection, same-model comparisons, tablet rotation, phone widths and a second context restored successfully. The manual future is explicitly outside sample totals.

### Advanced checkpoint

Added the two-start grid walk with exact normalization, target and empirical occupancy, burn-in, conditional and proposal inspection, energy transformation, log-normalizer computation and a two-wire circuit. Executed actual CPU JAX and Torx locally. All 39 Django tests passed including invalid payloads, owner rejection and deterministic versus native gate checks. The operational endpoint enumerates four policies and preserves a separate user rationale. The native timings and manually edited path are deliberately ephemeral.

## Reliability walkthrough

Open `#/laboratory` and choose **New baseline draft** in the notebook if an older version opens. The bit order is A then B, with 1 for failure. Data are synthetic. The reliability study and the historical logistics project have separate records.

1. Compare the editable survey with the point-rate model. Moving one day from 00 to 11 preserves the sample size. Adding one day changes the denominator. Switch back to the point rates for the following checks.
2. In [Evidence](docs/reliability/evidence.png), inspect each contribution to the alarm. At the defaults P(11) is 15.40%. The A alarm raises it to 42.23%. Pin this model. Remove the shared shock in Population and explain why B now stays at 30% despite that alarm.
3. Return to the baseline. Trace the [incoming probability flows](docs/reliability/forecast.png). The row-vector forecast gives 20.29% on day two. Advance once for the day-three screenshots. Inspect an [outage history](docs/reliability/trials.png) and alter a draw manually. Its fate can change without altering the batch estimate or its interval.
4. Select **Unknown rates** in [Sampler](docs/reliability/sampler.png). The calibration log lost pump identities. Compare two local walks with fresh draws after 500 steps and 50 excluded draws. Each visit histogram implies a different predictive distribution. Compare both forecasts to the exactly enumerated grid at unit temperature. Only **Use exact calibration in population** or **Inferred rates** adopts this predictive model.
5. Explore [temperature](docs/reliability/energy.png), differentiate the same smooth [normalizer](docs/reliability/compute.png), then test whether a [two-wire circuit](docs/reliability/circuit.png) matches more than one probability. The circuit is a separate proposed representation. It does not automatically replace the forecast.
6. In [Decision](docs/reliability/decision.png) compare plans under the same risk cap. For the original day-two point model and $500 loss, Crew, Spare and Both are feasible. Spare minimizes expected cost at $55.15. Change the loss, explain your choice in the notebook and save. Open an earlier version and save a second child to compare assumptions.

### Scope and remaining work

| Workspace | Boundary of this preview |
|---|---|
| Population and Evidence | Discrete counts and a fixed acyclic two-pump model with one switchable sensor. Continuous density construction, arbitrary graph editing and an observation sequence editor remain open. |
| Forecast and Trials | Four fixed states, a parameterized row kernel and a final-day outage event. Custom states and path-dependent objectives remain open. The shared shock parameter applies to the point prior, calibration and future transitions. A survey prior stays fixed. |
| Sampler and Energy | Four cells or a discrete 9 × 9 rate grid. Two local chains can disagree despite seemingly stable traces. There is no continuous surface editor, general energy function builder or convergence certificate. |
| Compute and Circuit | A fixed log-normalizer graph and supported PNOT, PSWAP and PCNOT gates. Native execution uses CPU software. Arbitrary graph transformations, continuous or hybrid wires and an editable factor graph remain open. |
| Decision | Four discrete contracts, with a $5 near-optimality allowance for practice. Smooth reserve descent remains in the linked logistics investigation. |
| Assessment and persistence | The warning chapter now requires a decision under loss. Guided predictions give explanatory feedback and do not award mastery. The notebook appends schema-1 models and notes under `pumps/v1/`, replaying computed results from inputs and seeds. It does not store every prediction, unsaved change, pinned view, timing or manual simulation path. |

### Review pass verification

The production-mode TypeScript and Vite build passed locally. Node checks passed in `equipment-test.mjs`, `curriculum-test.mjs`, `station-test.mjs` and `trials-test.mjs`. The pump oracles include recovering the prior from the two sensor outcomes, independent enumeration of paths ending in 11, repeated states, and changes to the minimizing policy. With default inputs except $50 damage the crew wins. With default inputs except zero shock the base plan wins.

All 39 Django tests passed, including owner protection, invalid model rejection and local CPU execution. The legacy Edge sweep passed during the review. After the final lesson edits, WebKit passed `journey_browser_test.py`, `equipment_browser_test.py` and `station_browser_test.py` on disposable databases. The checks cover reversed evidence, a wrong protection purchase, reset of manually placed chain states, tap and drag count transfers, rejected arguments for a maintenance policy, second-context restore, tablet orientation changes and phone width. The browser also ran JAX and Torx requests. No production probes were made.

### Personal evaluation

Use a physical iPad for a think-aloud session. Try the prediction before expanding the calculation. Ask the learner to explain why A can inform B, identify what 5,000 trials cannot fix and explain a repeated MH state. Then ask for a contract recommendation after changing the loss, with an assumption that could reverse it. A day later, substitute two refrigerated rooms sharing power and ask which calculation transfers. Record where prompts were needed. Check Pencil drag, tap alternatives, VoiceOver order, [rotation](docs/reliability/portrait.png), split view and background resume. Browser automation cannot establish understanding or physical-device usability.
