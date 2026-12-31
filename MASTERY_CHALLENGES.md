# Interactive Mastery Challenges · 5.2 preview

Open **Learn → Practice** for the catalogue at `#/challenge`. Choose **Test your understanding** after a chapter investigation, or follow the practice link below Objects, Broadcast or Reduce in the array workbench. No set locks a chapter. **All sets** returns to the catalogue. An unfinished set opens at the first unsolved question. A finished set offers review and individual replays.

The 5.0 chapter tasks establish familiarity. The two legacy calculation-and-reason cases remain useful for formal practice. This additional exercise asks learners to commit to an arrangement, group, direction or prediction before seeing the worked arithmetic. The existing equipment, station and weather workspaces remain available for longer investigations. The new tasks use small synthetic examples and original diagrams. No external service grades them.

## Milestone inventory

The 16 original sets contain 54 questions. The additional 25 sets each have three tasks, giving 129 questions. The bank has 48 grid selections, 39 constructions using editable values, 39 choice boards, a draggable alignment, a matrix product board and an arrow board. A set URL appends `?set=` and the key in the tables below. No chapter locks or changes to older proofs.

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

### New 5.2 sets

|Chapter · key|Prerequisite|Independent task|Common error|
|---|---|---|---|
|1 · shape|counting|Build a stack and recover a camera layout|Confusing a scalar with a size-one list|
|1 · index|shape|Reject invalid addresses and reverse a transpose|Treating size as the final index|
|1 · order|index|Follow moved axes and preserve a day axis|Dropping an axis by indexing|
|1 · expand|shape|Mark the support of a shared correction|Matching leading dimensions|
|1 · calibrate|expand|Recover offsets and find cancellations|Applying column logic to a row|
|1 · summaries|index|Preserve row labels while centering|Keeping the wrong dimension|
|1 · reverse|summaries|Reconstruct values and pool groups|Ignoring group size|
|1 · vectors|components|Combine counts with durations|Mixing direction with length|
|1 · maps|basis|Stretch, reflect and detect collisions|Assuming every square map is invertible|
|1 · products|vectors|Distinguish two products and infer prices|Using only one pair|
|1 · rules|functions|Place a minimum and undo calibration|Reversing operations in forward order|
|1 · derivatives|slope|Match tangent slopes and reject a false minimum|Equating zero slope with a minimum|
|1 · gradients|derivatives|Build two partial rates and test step sizes|Overstepping the minimum|
|2 · weights|mass|Limit the tail while maintaining a delay rate|Confusing event and tail|
|2 · spread|mean|Recover a two-point law and change units|Scaling variance linearly|
|2 · pairs|variance|Find covariance terms and nonlinear dependence|Zero correlation implies independence|
|3 · tables|groups|Construct conditional rows and pool rates|Using equal weights for unequal counts|
|4 · signals|conditioning|Update odds and detect copied observations|Counting evidence twice|
|5 · forecasts|rows|Balance flows and test an absorbing chain|Confusing paths with population shares|
|6 · samples|expectation|Filter successes and plan precision|Sampling away model bias|
|7 · traces|conditional tables|Trace every proposal and compare chains|Dropping repeated states|
|8 · potentials|products|Marginalize weights and shift energies|Ignoring normalization|
|9 · programs|slopes|Propagate both branch gradients and compare timing|Reusing a key as a fresh trial|
|10 · wires|transitions|Recover branch weights and audit support|Changing a control bit|
|11 · plans|expectation|Filter dominated decisions and solve a tie|Averaging away a constraint|

## How evidence is recorded

* Each checked attempt goes to Django. The server evaluates a bounded integer array with the current question’s rule. It rejects out-of-range values, wrong types and stale revisions. The browser cannot set solved status directly. The answer and worked example are withheld until success or a deliberate fourth help action.
* Three hints build on one another. Incorrect answers stay in place. Undo and reset apply to the board and preserve attempts and help. Closing a page keeps checked answers and requested hints. Unsubmitted edits, undo steps and camera position are temporary.
* The first check and whether it used help survive replays. The review separates a clean solve, a retry and an assisted solve. Independent mastery of a set requires a first-check solve without help on the current version of every task, including the final transfer task. An independent solution on replay records improvement without erasing the first result. This is evidence of performance in the app. It cannot establish unaided retention.
* A guided pause becomes available after two unsuccessful checks or two hints. Opening it records assistance even if the learner returns immediately. The checked board syncs, while unsubmitted edits and the position inside a guided pause stay in memory. Historical records with no evidence of a specific misconception keep their original totals.
* Six optional routes offer up to 3, 6 or 9 tasks. Mixed practice ranks unfinished work, due reviews, prerequisites and contrasting examples. It first spreads choices across skills, then uses other sets. The topic selector permits unrestricted manual choice. Intervals are 1 UTC day for assisted work or retries and 3, 7 or 14 days for independent responses on distinct dates. Replaying one task changes its history but adds at most one item to independent breadth. Last-slot transfer counts are an instructional convention. They cannot certify retention.
* The authenticated single-owner Record store uses `visual51/<set>/<zero-based slot>`. Only a bounded summary and the current attempt are kept per slot. No schema migration or changes to learn4, practice5, bookmarks, station plans, weather or equipment records. Keep published slot semantics stable. A new incompatible question needs a new key.

## Development and verification

[Question and validation code](backend/challenge_bank.py) and [attempt handling](backend/challenges.py) are authoritative. [ChallengeBoards](frontend/ChallengeBoards.tsx) renders a typed union of boards. [Challenges](frontend/Challenges.tsx) owns focus, assistance, checking, session review and daily selection. Question variants cycle through three deterministic versions. Some conceptual checks deliberately retain their example or vary only option order. This is a finite teaching bank.

In a prepared local environment run the following from the repository root.

```text
python backend/manage.py test lab
npm --prefix frontend run build
python challenge_browser_test.py
python challenge_catalog_test.py
python adaptive_browser_test.py
python transfer_browser_test.py
python studio_browser_test.py
python studio_code_test.py
```

Use the installed Playwright WebKit browser. The tests create disposable databases. The catalogue test uses known witnesses through actual controls, including the optional native comparisons. Separate numerical tests exercise the predicates and selected wrong answers. Technical checks alone cannot measure educational impact.

## Remaining work

* Extend the limited examples of geometry, distribution shape, chain mixing and graph construction. There is no free-form equation editor, continuous density editor or arbitrary circuit execution in these screens. The forecasting transfer is a short grouping and cost decision. Independent selection and fitting of a full weather model stays in the longer project.
* Add novel transfer contexts for the fixed examples before using repeated wins to infer durable skill. Daily scheduling is a transparent heuristic. There is no retention study or automatic assessment of open explanations.
* Run a physical iPad and Pencil session, including Safari rotation, scrolling, zoom and VoiceOver. Ask learners to predict a slice, explain why two different dot-product answers work, form an unfamiliar warning denominator and return after a delay to solve a changed case. Record whether they explain the reasoning before using hints.
* The local release hold and staging steps in [release readiness](RELEASE_READINESS.md) still apply. No new dependencies, production configuration or infrastructure are needed.
