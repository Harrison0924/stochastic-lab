# Stochastic Lab teaching and usability review

The [chapter checklist](TUTOR_CHECKLIST.md) covers all 68 numbered lessons and the optional synthetic ionosphere exercise. The existing lesson identifiers, progress flags, saved scenarios, database schema, simulation engines and export paths remain in place.

## Inventory

[The baseline](lesson-baseline.json) records the original catalog and the renderer, examples, mathematical models and chart sources needed to interpret it. In particular, some old examples and symbols lived only in React. The legacy API formula alone did not identify the expression a student actually saw.

[The updated inventory](lesson-inventory.json) is keyed by route. It records 620 equation term entries, 297 numeric controls and 110 backend chart definitions. A term repeated in one formula can share a key. Counts include operators, constants and interactive punctuation. The seven chapters contain 11, 14, 8, 12, 14, 8 and 1 lessons respectively. The extension is separate.

The inventory includes the API formula, rendered expression template, expandable expression where applicable, term dictionary, input bindings, numeric ranges, control labels, default run walkthrough, series, guide, example, question, hint, solution and recap. In an expression template, @ followed by a name refers to a dictionary entry. The UI adds diagrams to these data sets, including a matrix cell explorer, transition graph, circuit playback and sensor tree. The function and dot product use custom displays of the backend data. The inventory captures one run. Sample results and timings may change with the execution environment.

## What the review found

| Area | Learner problem | Change |
| --- | --- | --- |
| Foundations | The horizontal output guide looked like a second function. The second vector weight was fixed. The summation appeared before anyone explained a product. | The graph separates the line, input point, slope step and intercept. The basket explains the dot, both subscripts, prices and counts. Select a matrix cell to trace its row and column. |
| Probability | Words like mass and conditional were used before defining the relevant group. A count and a long-run average were easy to confuse. | Counts, frequencies, areas, conditioning groups and simulated paths have separate examples. Trial count and path length have different roles. |
| JAX | The array initially replaced 2 with 2. Keys, mapping and compilation were introduced through technical names. | The default replacement is 4. The examples separate addresses from values, replay from fresh draws and setup from repeated execution. |
| Torx | Gates shared a transition formula without explaining which output each branch reached. | Gates have distinct situations, questions and branch calculations. Circuit playback follows the backend distribution at each gate. |
| Advanced Torx | Terms such as posterior, independent noise and covariance appeared in compact chart captions. | Lessons explain what was observed, which group was selected and what changes the spread. Worked steps isolate a site, coordinate or update when the full calculation is large. |
| Learning | Losses and update rules obscured the sign of a change. Benchmark text named NumPy but used Python’s first error bar. | The examples show error, direction and update separately. Benchmark now reports method fractions and uses the NumPy result for the displayed difference. |
| Capstone and extension | An observed warning, a hidden regime, rainfall and simulated threshold events were easy to conflate. | Separate updates show the observed evidence and the next-day transition. Warnings retain the synthetic-data limitation. |

The previous Academy equation builder used the entire lesson paragraph as a fallback description. The same letter could accidentally bind to a control with a different meaning. For example the filter estimate m is independent of the control that counts time steps. The previous walkthrough also inserted a practice question and its answer, while the recap copied part of its explanation. The new sources separate these responsibilities. The old first-point lookup quiz was removed.

## Where to edit

- `backend/stories.txt` supplies intuition, example, hint and takeaway. `backend/reading.txt` supplies plain-language notation and a specific experiment. `backend/practice.txt` supplies question, answer and solution. Each record starts with the existing lesson ID. The catalog joins these with the math and reference sources.
- `frontend/Academy.tsx`, `definitions.ts`, `symbols.ts`, `notation.ts` and `InteractiveMath.tsx` handle lesson meanings, operations, related settings, KaTeX interaction and keyboard, pointer and touch behavior.
- `frontend/live.ts` and `notation.ts` provide calculated steps. `Tutor.tsx` contains the practice form, control labels, function graph and paired contributions. `Pairs.tsx` supplies the expanded dot product and matrix explorer.
- `Circuit.tsx`, `ChartExplanation.tsx`, `AxisGuide.tsx` and `Teaching.tsx` supply the circuit playback, reading guides, axes and supporting diagrams.
- The vector API accepts older x, y and gain fields, treating missing w2 as 1. The first three represent v₁, v₂ and w₁. The interface uses the mathematical names. Reset selects the grocery example. Loading a saved basket preserves its previous values.

## Validation

- The production TypeScript and Vite build passed. Vite reports the existing large bundle warning and ignores library-level client directives.
- Django passed 26 tests, including the legacy basket configuration, independent weights, function result, benchmark alignment, content completeness, reproducible examples and native computations.
- The server render test passed 69 routes. It checks the returned config, KaTeX output, term descriptions, related field names, chart guide coverage, numeric control counts, practice separation and selected live values against backend results.
- The mobile browser walkthrough passed 69 routes at 390 pixels. It checks keyboard focus and Escape, incorrect feedback, hidden solution before an attempt, requested reveal, correct retry and layout width. It also taps the orange price and exercises gate playback.
- The full Edge regression passed for all 68 numbered lessons at widths of 390, 820, 1024, 1440 and 1920 pixels. It exercised mouse hover, keyboard focus, touch emulation, vector price changes, matrix selection, native simulations, saved progress after restart and exports.
- Manual screenshot review included the function graph, the phone-width basket, a selected matrix cell, convergence bars, JAX arrays, circuit stages, an affine point cloud, the risk objective and the weather update. The array default and several chart captions changed after that review.

With the managed lab running locally, run the following from the repository root in PowerShell. The comprehensive browser suite uses a disposable database and its own port. The mobile check leaves progress unchanged.

```powershell
.venv/Scripts/python backend/manage.py test lab
.venv/Scripts/python browser_test.py
.venv/Scripts/python tutor_check.py
Set-Location frontend
npm.cmd run build
$env:WRITE_INVENTORY='1'
node render-test.mjs
```

## Limits of the checks

These checks cover all routes at their defaults and selected changed settings. They do not exhaust all parameter combinations or prove every intermediate numerical statement. A large simulation illustrates its rule through representative updates and aggregate statistics. The Python section retains the full implementation and its fixed simulation constants. Some technical captions and research vocabulary remain in the advanced sections. Touch was emulated in Edge. No physical touchscreen, screen-reader study or independent learner study was performed.
