# 4.1 · Foundational review

### Follow-up review of the 4.1 preview

The original gain, alarm and density views could change slope, posterior mass or scale without accounting for the difference. The array preset could display a correct total even when a learner could not identify the missing axis. MathLens and foundationFeedback now connect editable values and arithmetic to the selected group. The global glossary offers a small independent demonstration without leaving the selection. ReferenceTrace compares completed server responses, flags simultaneous changes and supports keyboard inspection on supported plots. The review covered functions, vectors, matrices, transforms, exponential weights, slopes, direction, arrays, broadcast, differentiation, compilation, keys, batches, uniform, rain, dice, moments, conditioning and Bayes.

Remaining gaps include change-and-pin workshop objectives, especially array and timing exercises, advanced bespoke charts, unassessed free explanations and physical-device testing. Do not assign mastery based on an exploratory gesture. The previous inventory follows.

Baseline 54c579c. Source inventory covers the ordered academy, chapter exercises, applied station, equipment, workshops and native kernels. I opened arrays, broadcast, matrices, transform, moments, tangent, Learn 1 and 9 and the pump population in touch-enabled WebKit. Other findings below come from source inspection. Observations describe the starting point.

| Lessons | Assumed knowledge and prior coverage | Visible operation, control and explanation gap | Practical transfer to test |
|---|---|---|---|
| functions, vectors, Learn 1 | Arithmetic is explained beside the formula. Variables, operators and units arrive together. | Freight shows products and a quote. VectorLab already has draggable arrows. A quote needs a visible chain from changing quantity through one product to a total. | Price another basket and predict which terms stay fixed. |
| matrices, transform, eigen | Vectors taught, zero-based table coordinates deferred. | The price chart presents totals. A transformed drawing alone leaves the roles of the two matrix columns unclear. | Select a row and column, then transform a basis direction. |
| exponential, logits, integration | Functions taught. Inverse operations and area assumed. | Rate controls and output curves leave the step from repeated multiplication to an inverse unclear. | Recover a number of growth periods. Explain why height alone cannot give a continuous probability. |
| tangent, direction, landscape, autodiff | Smooth functions precede gradients. | Moving a point reveals a slope, with little contrast between a finite change, a local rate and a directional derivative. | Predict how changing direction affects the sign. |
| rain, dice, uniform, moments, distributions, population | Counts and probability taught. | The pump count editor conserves days on transfer. The moment formulas compress weighted deviations and the distinction between density and mass. | Compare two laws with equal means but unequal spread. |
| conditional, bayes, station, Learn 3–4, pump sensor | Joint cells taught. | Frequency filter and two sensor branches are useful. The learner must reconstruct why B changes under an A alarm and when that disappears. | Remove the shared cause, check B, then vary sensor quality. |
| kernels, markov, rates, convergence, mc, Learn 5–6 | Conditional probability taught. | Incoming flows and exact histories exist. The old and new sampling uncertainties disappear when replacing a batch. | Explain why a larger run can still be farther from the reference. |
| arrays, broadcast, Learn 9, JAX workshop | Array rank, singleton axes, shape and slicing assumed. | Highest priority. Native arrays (3,2) and (2,) give correct values. Bars omit aligned indices, intermediate sums and incompatible shapes. Learn starts at random draws. | Build column corrections for a different table, then retain one result per sensor. |
| keys, batches, compiled, scan, trees, execution | Shapes assumed. | Actual measurements and key replay exist. Syntax, array transformation and scheduling need clearer separation. | Trace one trial, batch the rule and decide whether compilation pays. |
| gibbs, metropolis, energy, Torx, optimization, capstone | Depend on conditional slices, weights, indexing and smooth slopes. | Existing paired chains, gate tables and discrete enumeration are useful. Extra advanced functionality is outside this pass. | Explain a repeated state or an expected-cost decision without mistaking one draw for a distribution. |

Covariance and correlation lack a dedicated early treatment. Teach them as paired deviations before advanced correlated models. Preserve one-based mathematical subscripts in legacy examples while identifying zero-based array coordinates explicitly. See DEVELOPMENT_PROGRESS.md for delivery boundaries.

## Implementation inventory

| Entry points | Added or revised investigation | How to assess transfer |
|---|---|---|
| `arrays`, `broadcast`, Learn 9, JAX workshop | [Before](docs/foundations/before.png) and [after](docs/foundations/broadcast.png). Address, slice, align, combine, reduce and compare in one model. The store exercise also traces actual server results. | The factory table reverses the roles of rows and columns. A compatible correction still fails if it adjusts the wrong dimension. |
| `vectors`, `matrices`, Learn 1 and 9 | [Product trace](docs/foundations/matrix.png) with editable pairs and subtotal, linked to the geometric lab | Predict which supplier can change the bill for both orders. |
| `transform`, Learn 1 | [Original and transformed grids](docs/foundations/transform.png) with active basis column | Null out one point coordinate and explain why changing one column no longer moves it. |
| `functions`, `exponential`, `tangent`, Learn 1 | [Movable secant and tangent](docs/foundations/slope.png), line, square, exponential and inverse logarithm | Produce a positive height with negative slope. |
| `direction`, `landscape`, `autodiff`, Learn 9 | [Contour map](docs/foundations/gradient.png), normalized continuous density and [editable derivative graph](docs/foundations/graph.png) | Swap the addition of two squares for multiplication. Predict how one coordinate now affects the slope in the other. |
| `dice`, `uniform`, `moments`, Learn 2 | Discrete logs and [continuous bins](docs/foundations/density.png). The illustration is a transfer example with hours as its unit. | Explain why a density of 2 per hour can represent half the observations. |
| `conditional`, `bayes`, Learn 3 and 4 | [Small binary graph](docs/foundations/network.png), exact joint enumeration, evidence filtering, covariance and standardized correlation | Explain why a structurally present sensor link with identical rates adds no information. |
| Learn 9 and `playground` | Shapes before code, two operation orders, functional update, random streams, vectorization and link to measured compilation | Give two sets of readings with the same mean but different counts below the threshold. |
| Laboratory Population, Evidence, Forecast, Trials | Before/after explanations computed from the saved model structure and current draft | Distinguish changing failure assumptions from reducing Monte Carlo error. |

Other catalog lessons in the baseline review keep their previous activities. These prompts are suggested checks for an evaluator. Automated tests check selected calculations and feedback, not whether a learner can explain them independently.
