# Mathematical validation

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
