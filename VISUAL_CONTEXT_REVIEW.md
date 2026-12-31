# Stochastic Lab 5.3 · visual context review

## What a learner can check

| Screen | Before | Updated | What to look for |
|---|---|---|---|
| Functions → Calculate | [Earlier](docs/visuals/before-line.png) | [Live line](docs/visuals/after-line.png) | Set the multiplier to −1. At x = 1 the line now reaches zero and the intercept stays at 1. |
| Markov chains → Calculate | [Earlier](docs/visuals/before-markov.png) | [Same run alongside the equation](docs/visuals/after-markov.png) | Each state has a line. Read all three at day one and compare with the three entries of the probability vector. |
| Binomial counts → Visualize | [Earlier](docs/visuals/before-rain.png) | [Updated](docs/visuals/after-rain.png) | The legend distinguishes an exact probability from a finite sample. Try changing the seed. |
| Vectors lab → Dot product | [Earlier](docs/visuals/before-inspector.png) | [Updated](docs/visuals/after-inspector.png) | Compare the component products with their sum in the inspector. |
| Probability lab | [Earlier](docs/visuals/before-lab.png) | [Updated](docs/visuals/after-lab.png) | The existing dark plotting surface and touch controls remain available. |
| Chapter 4 → Calculate | | [Second warning, portrait](docs/visuals/after-posterior.png) | Select the false alarm bar to see why calm days still contribute to the denominator. |

Earlier captures use the 7b5c374 frontend. These are local WebKit captures using synthetic data. The vector inspector baseline was reproduced separately with that revision's assets. The preview exercises do not depend on a production account.

## Findings and corrections

The previous checkpoint replaced scrolling with separate stages. In some lessons the graph stayed behind when the explanation moved to Calculate, or a comparison only retained numbers. This affected both new teaching models and the older experiment runner. A source scan of frontend and backend teaching strings identified 197 candidates, including repeated references and implementation text. The review grouped them by the component that renders the instruction. A mention of a graph can describe a dependency diagram, a probability trace or an ordinary function. Each needs its own representation.

| Area | Integration and checks |
|---|---|
| Individual reference lessons | The current experiment supplies the selected chart alongside its calculation, its chart guide and the visual explanation in the full reading. Selected introductions that discuss a plot show the experiment. Pinned and current experiment results can be compared on the same chart index. Inspect the axes and legend separately on each side. |
| Foundations and calculus | Reuse the coordinate plane, transformed point, tangent, contour or operation graph from the live model. Input, gain and selected quantities feed the numeric substitution. The independent differentiation case shows both paths from x. The cubic feedback demonstrates why a horizontal tangent alone cannot establish a minimum. |
| Probability and inference | Trip frequencies, historical groups, before/after failure probability and the warning model use labeled bars. The warning inspector separates conditional reporting rates from the probability of a storm among alarms. A second update assumes tests are independent given weather. |
| Forecast and simulation | Storm probability is plotted by day once both rates exist. The delivery chapter and mission 5 share a seeded, cumulative success plot. At trial k the point includes all successes in the first k trials divided by k. Changing the outcome filter only changes the individual trips shown. The dashed line uses the same assumptions as the batch. |
| Sampling and energy | The two-state update separates switch and stay from equilibrium weights. The equipment and inference workspaces show lag dependence beside trace data. At lag k the numerator sums centered products k steps apart. Divide by the sum of squared deviations over the full trace. Constant traces have undefined correlation. Short traces and small bars cannot certify convergence. Pair probabilities show the effect of changing temperature and penalty. |
| Numerical computation and decisions | The numerical graph and stochastic bit example show intermediate values. The timing comparison projects one or 100 calls from measured setup, first and warm timings for the selected engine. The reserve chart connects feasible tenths and follows the selected choice. |
| Existing challenges, adaptive help, studio, research, weather and notebook | Retained their own boards, network diagrams, factor tables, circuits, saved models and feedback. Checked the original challenge catalog, guided help and representative construction, restoration and native workflows. The visible board remains separate from graded answers. |

## Maintenance and limits

Use `ReadingPlot` for small serializable series in the guided screens. Pass the values computed by the lesson and specify the units, horizontal quantity, caption and interpretation. Optional per-bar explanations belong in the same snapshot as their numbers. Keep the existing Recharts experiment renderer for larger reference plots. Use the colors in `frontend/theme.css` for SVG and chart elements. Fixed navy instruments use their own contrasting foregrounds.

Run `python visual_context_test.py --catalog` from the root after building the frontend. The test uses the local disposable server and Playwright WebKit. Add `--capture` to refresh updated screenshots. The baseline flag is only for the old build. Other browser scripts may refresh their own documentation images.

On Windows with Edge, use the following additional checks from the repository root. The responsive test retains the other sizes by default. The station test checks each batch endpoint against an independently read successes/trials count and verifies that filters leave the plotted points unchanged.

```powershell
python station_browser_test.py
python browser_test.py
$env:LAB_WIDTHS = "390,820,1180,1440"
python isolated_ui.py touch_test.py responsive_test.py
```

The dark check looks for large opaque near-white backgrounds and SVG rectangles. It cannot detect all canvas pixels, hidden panels, thin strokes, translucent fills or every contrast defect. The selected posterior bar has a separate text contrast assertion. The catalog checks rendered chart geometry and nonempty axis guides. Neither these checks nor static source matching verify every sentence, changed parameter or rare error state. Inspect unusual native results, large text, long translated labels and real iPad gestures separately. Dense controls can scroll within the stage. A model with missing inputs, unavailable native execution or no trials cannot display a measured curve. Fix the inputs or run the experiment first. No substitute results are generated.
