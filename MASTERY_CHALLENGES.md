# Interactive Mastery Challenges · 5.1 preview

Open **Learn → Practice** for the catalogue at `#/challenge`. Choose **Test your understanding** after a chapter investigation, or follow the practice link below Objects, Broadcast or Reduce in the array workbench. No set locks a chapter. **All sets** returns to the catalogue. An unfinished set opens at the first unsolved question. A finished set offers review and individual replays.

The 5.0 chapter tasks establish familiarity. The two legacy calculation-and-reason cases remain useful for formal practice. This additional exercise asks learners to commit to an arrangement, group, direction or prediction before seeing the worked arithmetic. The existing equipment, station and weather workspaces remain available for longer investigations. The new tasks use small synthetic examples and original diagrams. No external service grades them.

## Milestone inventory

Sixteen sets contain 54 questions. A set URL appends `?set=` and the key in this table. The first chapter groups several mathematical prerequisites. The array sets also prepare the learner for chapter 9. A chapter link is an invitation to practice. It never changes any existing achievement.

|Chapter · key|Prerequisite and refresher|Questions and independent skill|Misconception to notice|
|---|---|---|---|
|1 · arrays · 4|Ordered readings, zero-based counting · arrays|Compare four objects, build a shape, locate a value, isolate a slice on a stack or tables|Confusing axis count with entry count|
|1 · broadcast · 4|Shapes and indices · broadcast|Mark changed readings, drag or place offsets, repair a shape, calibrate two daily averages|Lining up from the left or applying an offset to the wrong group|
|1 · reduce · 4|Rows, columns and groups · broadcast|Trace a total, predict the disappearing axis, collect a stack output, identify a threshold breach|Keeping the axis that was combined or replacing an extreme with an average|
|1 · linear · 4|Pairs, signed products and axes · matrices|Move a vector to a target, find a perpendicular, select both factors of a matrix entry, construct a rotation|Accepting a zero arrow, using the same row twice or reversing the basis|
|1 · calculus · 3|Lines and coordinates · tangent|Fit measurements, move a tangent, choose a descent direction on contours|Confusing height with slope or following the uphill direction|
|2 · distributions · 3|Weights, totals and averages · moments|Allocate tickets, compare spread at fixed mean, shade an arrival interval|Ignoring normalization or reading density as probability|
|3 · conditioning · 3|Probability and tables · conditional|Select a population, isolate missed faults, construct equal conditional rates|Reversing the condition or equating counts in unequal groups|
|4 · inference · 3|Conditional rates · bayes|Predict a change from an alarm, build a posterior from event groups, restrict a retest population|Discarding false alarms or assuming independent tests|
|5 · processes · 3|Conditional probabilities · kernels|Connect incoming flows, complete transition rows, balance long-run flows|Confusing origins with destinations or balancing rates without population sizes|
|6 · simulation · 3|Events and proportions · convergence|Select successful futures, budget precision, diagnose shared failures|Using a larger sample to fix an inaccurate model|
|7 · chains · 3|Simulation and conditionals · metropolis|Compare a proposal probability, retain repeated states, interpret two traces|Using a Gibbs denominator for a Metropolis proposal or counting only moves|
|8 · energy · 3|Likelihood ratios and chains · boltzmann|Select high-probability configurations, normalize weights, reason about temperature|Mistaking minima for the entire distribution|
|9 · compute · 5|Shapes, arithmetic and gradients · batches|Trace mapped rows, combine broadcasting and reduction, identify shared gradient paths, predict value and derivative, choose a representation|Reducing a batch too early, confusing height with gradient or ignoring compilation cost|
|10 · circuits · 3|Binary transitions and joint states · gates_lab|Wire two gates, predict two independent flips, interpret finite sampling|Treating every gate as active, overlooking cancellation or equating software with hardware|
|11 · decisions · 3|Probabilities and costs · losses|Filter feasible routes, construct stock allocations, compare expected costs|Optimizing one fee before checking constraints|
|12 · capstone · 3|Conditioning and decision costs · weather|Select matching market days, reconstruct the probability with tickets, identify every minimum-cost action|Claiming extra evidence from duplicated samples or missing a tie|

## How evidence is recorded

* Each checked attempt goes to Django. The server evaluates a bounded integer array with the current question’s rule. It rejects out-of-range values, wrong types and stale revisions. The browser cannot set solved status directly. The answer and worked example are withheld until success or a deliberate fourth help action.
* Three hints build on one another. Incorrect answers stay in place. Undo and reset apply to the board and preserve attempts and help. Closing a page keeps checked answers and requested hints. Unsubmitted edits, undo steps and camera position are temporary.
* The first check and whether it used help survive replays. The review separates a clean solve, a retry and an assisted solve. Independent mastery of a set requires a first-check solve without help on the current version of every task, including the final transfer task. An independent solution on replay records improvement without erasing the first result. This is evidence of performance in the app. It cannot establish unaided retention.
* Mixed practice offers up to three distinct sets. It prioritizes unfinished reviews, due work and applied chapters before untouched foundations. After assistance or a retry the next review is due on the next UTC date. Independent solves on distinct UTC dates increase the interval to 3, 7 and 14 days. Repeating on one date cannot advance it twice. A learner can always revisit a set directly.
* The authenticated single-owner Record store uses `visual51/<set>/<zero-based slot>`. Only a bounded summary and the current attempt are kept per slot. No schema migration or changes to learn4, practice5, bookmarks, station plans, weather or equipment records. Keep published slot semantics stable. A new incompatible question needs a new key.

## Development and verification

[Question and validation code](backend/challenge_bank.py) and [attempt handling](backend/challenges.py) are authoritative. [ChallengeBoards](frontend/ChallengeBoards.tsx) renders a typed union of boards. [Challenges](frontend/Challenges.tsx) owns focus, assistance, checking, session review and daily selection. Question variants cycle through three deterministic versions. Some conceptual checks deliberately retain their example or vary only option order. This is a finite teaching bank.

In a prepared local environment run the following from the repository root.

```text
python backend/manage.py test lab
npm --prefix frontend run build
python challenge_browser_test.py
python challenge_catalog_test.py
```

Use the installed Playwright WebKit browser. The tests create disposable databases. The catalogue test uses known witnesses through actual controls, including the optional native comparisons. Separate numerical tests exercise the predicates and selected wrong answers. Technical checks alone cannot measure educational impact.

## Remaining work

* Extend the limited examples of geometry, distribution shape, chain mixing and graph construction. There is no free-form equation editor, continuous density editor or arbitrary circuit execution in these screens. The forecasting transfer is a short grouping and cost decision. Independent selection and fitting of a full weather model stays in the longer project.
* Add novel transfer contexts for the fixed examples before using repeated wins to infer durable skill. Daily scheduling is a transparent heuristic. There is no retention study or automatic assessment of open explanations.
* Run a physical iPad and Pencil session, including Safari rotation, scrolling, zoom and VoiceOver. Ask learners to predict a slice, explain why two different dot-product answers work, form an unfamiliar warning denominator and return after a delay to solve a changed case. Record whether they explain the reasoning before using hints.
* The local release hold and staging steps in [release readiness](RELEASE_READINESS.md) still apply. No new dependencies, production configuration or infrastructure are needed.
