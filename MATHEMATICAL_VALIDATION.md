# Mathematical validation

## 5.2 · Practice and model studio

The 41 sets contain 129 distinct questions. The three settings per task produce 387 checks of reproducibility, initial and submitted state, hints and solution witnesses. Some retain a fixed counterexample. [Tests](backend/lab/test_challenges.py) exhaust the bounded answer spaces for time allocations, reconstructed totals, delay tails, two-point variance and reverse pricing. NumPy checks include broadcast support, transpose coordinates, gradient steps and marginalization. [The touch walkthrough](challenge_catalog_test.py) checks the first setting of every task. [A separate test](transfer_browser_test.py) uses a different solution from the supplied delay example.

* One sensor uses prior fault probability 0.2, sensitivity 0.8 and false-positive rate 0.1. Alarm mass is 0.16 + 0.08 = 0.24. The posterior is 0.16 / 0.24 = 2/3.
* Shared heat mixes two conditionally independent tables. The marginal failure rates are 0.15 and 0.20. Their product is 0.03. The joint probability is 0.8 × 0.05 × 0.1 + 0.2 × 0.55 × 0.6 = 0.07. Given heat, it becomes 0.55 × 0.6 = 0.33. Pairs compares every joint cell with its marginal product to absolute tolerance 1e−10 under current evidence.
* Three pumps uses factors AB and BC. Observing C = 1 leaves totals 6 × 1 + 1 × 4 = 10 and 1 × 1 + 2 × 4 = 9. The chance A works is 10/19. At temperature one, energies are negative natural logs. Zero weight excludes a state. Conditional inference is unavailable if total compatible weight is zero.
* [studio-test.mjs](frontend/studio-test.mjs) compares messages on forests to enumeration, including ternary and disconnected examples. A triangle shows a discrepancy after 12 rounds. An apparent fixed point on a cycle offers no accuracy guarantee. Tests verify the first 12 draw kernels directly and use a 0.05 absolute tolerance per occupancy over 5,000 seeded updates of a positive target. Gibbs can fail to traverse disconnected support.
* Wire 0 is left. Rows use 00, 01, 10, 11. Right multiplication by a row-stochastic transition advances the probability row. From 00 with first-wire flip probability p then controlled flip probability q the exact output is [1 − p, 0, p(1 − q), pq]. Sixteen pairs are checked against the equivalent Bayesian distribution. General factors do not imply a Torx gate implementation.
* [Django](backend/lab/test_studio.py) checks NumPy and native JAX against analytical results. Torx runs 1,024 samples. The fixed-seed tests allow 0.08 absolute deviation per state, above five worst-case binomial standard errors for an individual cell. The UI shows one standard error for context. [Snippet tests](studio_code_test.py) run 17 fixed examples locally. Django never evaluates submitted code.

These checks verify mathematics and software behavior on CPU. They do not establish hardware performance or learner retention.

## 5.1 · Visual challenge validation

The [bank](backend/challenge_bank.py) has 16 sets with 54 tasks. [test_challenges.py](backend/lab/test_challenges.py) checks all 162 version slots, including deterministic reproduction, allowed input types, unsuccessful initial configurations, successful witnesses, wrong selections and help progression. Three versions can share a conceptual example. The number of slots is not a count of distinct problems.

Independent checks use NumPy indexing, slices, sums, broadcast shapes, a matrix product and a coordinate rotation. Bounded enumeration checks alternative vector scores, perpendicular arrows, descent on a quadratic bowl, probability allocations, balanced transitions, gate compositions and inventory choices. Further references include two-step transition kernels, a central difference for the derivative, the posterior numerator and base, the precision bound and both actions at the market break-even price. The MCMC trace test also checks that no step rejects a mandatory return to the heavier state.

Browser witnesses come from the same bank. They test rendering, answer transport, native comparison, persistence and feedback. They are complemented by independent mathematical checks and deliberate errors. No simulation realization decides a grade. The Torx comparison checks the exact four-output law against the browser model before displaying finite draws. The JAX comparison checks the value and the derivative of x³ − 2x. No arbitrary code is submitted.

## 5.0 development preview · 2026-12-30

All six numerical suites passed with Node and the local Python interpreter. The Django suite ran with the proposed REST framework wheel. Exact checks on counts and indices complement tolerance checks on floating-point values.

|Experiment|Independent check and outcome|
|---|---|
|Arrays and linear maps|array-test.mjs passed shape, indexing, broadcasting, reductions, matrix and invalid-input cases. The calibrated table [[11,22,33],[14,25,36]] gives [25,47,69] over rows, [66,75] across columns and 141 overall. NumPy agreed on the four-axis permutation. Inverse and eigenvector checks cover real 2 × 2 examples.|
|Graph derivatives|For f = x²y + x² at (2,−3), the two paths into x contribute −12 and 4. The input slopes are (−8,4). Forward and reverse propagation agreed with JAX.|
|Conditional probability|The station gives 16/(16+8) = 2/3, then 0.10 × 1/3 + 0.60 × 2/3 = 13/30 tomorrow. Weather has a separate population. Prior 8/24 becomes 6/10 with high humidity and 5/6 with additional low pressure. forecast-test.mjs checks all four evidence pairs by Bayes with conditional likelihoods.|
|Fitting|NumPy population variance, covariance with divisor 24 and correlation agree within 1e−9. After ten unit updates from zero, weights and mean log loss agree with JAX within 1e−5. Central differences with step 1e−5 agree with three analytic derivatives to 1e−7. The endpoint compares synchronized float32 results to float64 NumPy with absolute tolerance 3e−5 plus NumPy relative tolerance.|
|Independent trials|First 50 paths at fixed seed match the 1,000-path prefix, including boundary probabilities. At p = 1/4, mean squared error over seeds 0–99 at 1,000 trials was below one fifth of that at 50. A single estimate may get worse. The simulation frequency interval excludes uncertainty in the historical model.|
|Importance sampling|With proposal q = 1/2 and target p = 0.02 a failure contributes 0.04. Its expectation is 0.02. The mean of 200 seeded 1,000-draw batches was within 0.0003. Variance per draw is p²(1/q − 1).|
|Applied decisions|High humidity with normal pressure gives one wet day in four. Expected uncovered loss is $40 × 1/4 = $10 against $12 protection. For the $60 reserve example 70% and 80% tie at $15.20. Continuous 75% yields $15.|
|Native replay|backend/smoke.py tested PNOT, PSWAP and PCNOT with 10,000 simulated trials per gate. Observed 0.2989 against 0.30. compute_browser_test.py checked both input states yielding 0.32 and 0.68 analytically, boundary messages and JAX key replay. These are CPU simulations.|

curriculum-test.mjs, equipment-test.mjs, station-test.mjs and trials-test.mjs also passed. Django checks include invalid sizes, stale revisions, contention, assessment feedback and the owner boundary. Browser checks rejected a wrong reason even when the numerical answer or native configuration was valid. No forecast skill, long-run convergence or human learning effect is inferred.

## Oracles

| Case | Expected behavior |
|---|---|
| Freight | One booking plus five crates on Pass costs 40 + 5 × 12 = 100 dollars. The spare exactly meets the exercise cap. The operational dispatch has its own $125 cap. |
| Distribution | Trips 4, 6, 6, 8 and four trips of 6 have equal means. A seven-hour deadline has late probabilities 1/4 and 0. |
| Conditioning | For counts 16, 4, 8, 72 the warning population is 24. The bit mask 5 alone selects the two warning groups. Mask 3 describes storms and returns an explanation of reversal. |
| Updating | Prior 1/5, hit 4/5 and false warning 1/10 give posterior 2/3. Equal rates leave the prior fixed. Reversed rates lower it. A second likelihood requires conditional independence. |
| Process | With rows [0.9,0.1] and [0.4,0.6], day one is 13/30 storm and day two is 19/60. The limiting probability is 1/5. Each row sums to one. The older three-state reference normalizes columns and left-multiplies the probability column. |
| Delivery | At eight hours Ferry on day two has on-time probability 101/120. Four crates and 96% uptime give service 0.7272. Independent SE is at most 0.5 divided by the square root of n. Simulated trips use seeded streams and the test compares repeated batches with the oracle. |
| Dependence | The optional stress case places all failures on storm days. If f is unconditional breakdown probability, conditional breakdown is f divided by storm probability. Subtract f times the storm on-time fraction from marginal on-time probability, then apply stock coverage. This requires f no larger than storm probability, which holds in the available forecasts. |
| Chain | Gibbs normalizes the varying coordinate. Neighbor proposals have symmetric off-diagonal probabilities. Boundary attempts stay put. Every rejection contributes one repeated state. The two grids normalize to one. Lag-one correlation and a short trace cannot certify mixing. |
| Pair | Energies [0,d,d,0] give equal half margins and double-outage probability 1/(2 + 2 exp(−d/T)). Test conservation at three temperatures. |
| Computational equivalence | Identical float32 rows feed four event counters. The server rejects disagreement. The browser stream need not reproduce the native sample. JAX checks the reserve gradient 20 at x = 0.75. Two independent 20% flips give 0.32. The seeded Torx execution is checked within 0.10, with separate binary support and count checks. |
| Optimization | Enumerate 180 contracts at both uptime assumptions, both deadlines and two funded budgets. For each feasible contract verify descent from both endpoints against the stationary loss. Check that multiple choices qualify. |
| Clinic | Red buoy leads to 12/18 rough today. Tomorrow is 0.12/3 + 0.70 × 2/3. Stream and grouped classifications must agree for a matched sequence. |

## Reproduction

Use the project Python environment. Build with npm run build in frontend. Run node curriculum-test.mjs, node station-test.mjs and node trials-test.mjs there. The curriculum checks cover typed graph order, transfer keys, incorrect population selections, weather forecasts, kernels, energy and 21 pairs of changed versus unchanged workshop configurations. Native workshop fixtures check assessment logic with supplied statistic fields. The server and browser suites separately execute native calculations.

From the repository root run python backend/manage.py test lab, python journey_browser_test.py, python station_browser_test.py, python browser_test.py and python academy_test.py. Use the installed Playwright cache. For frontend/render-test.mjs point LAB_API to a disposable Django server ending in /api/v1/. The web suites create temporary databases. Do not direct tests at the hosted owner database.

## Interpretation

A wrong denominator, a broken trip marked successful and a false transfer choice are explicit negative cases. The tests check that correction changes feedback, that transfer persists separately from an application and that a different browser can resume. They do not establish the quality of an explanation for a particular learner. Revisit after a delay, ask the learner to invent another example and compare their reasoning without prompts. Real iPad accessibility and production memory remain separate acceptance checks.

## Final follow-up experiments

* For one fixed first bit, the conditional target is (0.8, 0.2) for agreement and disagreement. Metropolis gives balanced flow 0.8 × 0.25 = 0.2 × 1. Gibbs gives 0.8 × 0.2 = 0.2 × 0.8. curriculum-test.mjs checks both starting modes and the strict comparison at the Metropolis cutoff. The [constructed five-step trace](docs/preview/repeats.png) gives 4/5 agreement using every record and 1/2 using moves alone. It illustrates the bias of ignoring holding times.
* At 70% humidity, ±2 points and 999 hPa, two possible readings are below the cutoff and three meet it. Assuming equal probabilities conditional on the reported measurement gives (2 × 1/4 + 3 × 5/6) / 5 = 0.6. Expected rainfall is 0.6 × 8 = 4.8 mm. With seed 37, 10,000 paired draws gave 59.85% with sensor error versus 83.24% treating the reading as exact. The per-future comparison holds the uniform rain and amount draws fixed. forecast-test.mjs verifies the matching, thresholds, sample prefixes, variance scale and no-signal case. It also checks that a point reading is recovered at tolerance zero. The assumed distribution of measurement error has no empirical calibration.
