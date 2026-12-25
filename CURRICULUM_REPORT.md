# Stochastic Lab curriculum report

## What changed

The [curriculum map](CURRICULUM_MAP.md) links to all 68 lessons. The count exceeds the suggested 40–60 so that individual gates, JAX transformations and the original experiments remain separately accessible and trackable. The React sidebar now groups lessons and reports completion for each section. The existing Django API, SQLite schema, KaTeX interaction, simulation workbench and Windows launchers remain in place.

Section | Lessons | What to try
---|---:|---
Mathematical Foundations | 11 | Change a linear map, inspect an eigenvector, convert odds to probabilities, move a tangent and compare gradient directions and local minima.
Probability and Stochastic Mathematics | 14 | Compare counts, densities and cumulative probabilities. Condition on a sensor, propagate kernels and compare independent simulation with Gibbs and Metropolis chains.
JAX Fundamentals | 8 | Update arrays, broadcast, split keys, check gradients and Jacobians, batch draws, time compilation, carry state with scan and update PyTrees.
Torx Fundamentals | 12 | Trace repeated circuits, vary pbit, pdit and pmode states, inspect branch matrices, compose gates and compare samples with probabilities.
Advanced Torx | 14 | Explore spin energies, local diffusion, reactions, reconstruction, shared filters, Gaussian gates, switching, filtering, smoothing, Langevin steps, directed factors and block Gibbs.
Learning and Optimization | 8 | Compare losses, optimize a decision, estimate stochastic gradients, fit energy parameters, explore MaxCut and measure CPU performance.
Capstone Project | 1 | Update a hidden atmospheric regime from a synthetic alert. Propagate correlated trajectories and compare the exact regime probability with Monte Carlo frequencies, event uncertainty and runtime.

The capstone uses a NumPy model with assumed coefficients. The correlation slider controls innovations. Observed correlation also depends on shared regimes and clipping. The exact wet probability checks the implementation against its own model. No meteorological validation or safety inference follows from this experiment.

## Sources and engine boundaries

The lesson map pairs each exercise with [JAX Quickstart](https://docs.jax.dev/en/latest/quickstart.html) or [key concepts](https://docs.jax.dev/en/latest/key-concepts.html), a [Torx notebook](https://extropic-torx.readthedocs-hosted.com/en/latest/examples.html), the [Torx documentation](https://extropic-torx.readthedocs-hosted.com/en/latest/), and the [framework paper](https://arxiv.org/abs/2608.01612). The [source repository](https://github.com/extropic-ai/torx) and installed package inform the examples. The labs are small original teaching models. A related notebook can use a more general algorithm.

* Native Torx exercises use DiscretePCircuit, BranchingSimulator, StateVectorSimulator on a repeated binary circuit, PNOT, PSWAP, PCNOT, PReset, PCopy, PJUMP, PditCycle, PditShift, HybridPCircuit, AffineGaussianGate, MixtureGaussianGate, directed deterministic factors and parameter shift. PISING supplies the comparison kernel. NumPy draws the displayed Ising endpoints.
* JAX examples cover immutable updates, indexing, reductions, random keys, split, grad, value_and_grad, jacfwd, second derivatives, vmap, jit, lowering, compilation, synchronization, lax.cond, scan, fori_loop and tree.map. The optimizer is a direct update without an Optax dependency.
* NumPy computes posterior pixel weights and convolution logits before Torx samples the bits. SciPy computes matrix exponentials. The four-spin Boltzmann example enumerates 16 states. Block Gibbs, contrastive divergence, pathwise and score estimates, MaxCut, filtering and the capstone use external numerical code. No fallback reports itself as a native run.

## Progress and compatibility

A read-only SQLite backup was made before development at `backups/lab-20261222-075511.sqlite3`. The original and live databases both contained zero lab_record rows when checked. No schema migration was needed. Progress uses the existing completion and bookmark flags keyed by lesson ID. Fifteen old IDs retain the same mathematical experiments. For example, `rain` still computes the binomial count with the original parameter keys, now presented as coin flips. The sixteenth ID `space` stays accessible from the capstone and by its original route. Its flags are independent of `atmosphere`. All 53 new IDs start incomplete. Historical scenarios use the same registry and retain their configurations. Browser tests write only to a separate temporary database.

## Verification

Windows, Python 3.13.1, Django 5.2.20, NumPy 2.4.6, SciPy 1.17.1, JAX and JAXLIB 0.8.2, Extropic Torx 0.0.3, one CPU device, Playwright 1.66.1.

* The Django suite executes the generated Python for all 68 lessons, the archived exercise and all six alternate engine configurations. It checks analytical examples, transition normalization, native adapters, data persistence and API contracts.
* An additional 136 HTTP runs exercised all numeric controls together at their lower bounds and then their upper bounds for every lesson. All returned charts. This covers endpoints of parameter ranges, without exhaustively testing combinations.
* A default native affine run returned sample mean [1.00125, −0.01600] against [1, 0]. The default synthetic capstone returned posterior 0.63158 and final rain frequency 0.348 with estimated standard error 0.01506.

### Final Windows run

`test.bat --quiet` exited 0. Backend passed all 20 tests in 19.233 seconds. Torx sampling, frontend type checking and build, startup, rendering and browser checks passed. Zero failures and zero skips. The log is `academy-final.log`. The earlier benchmark label failure was corrected without removing the native adapter assertion.

Playwright used Microsoft Edge at 1920×1080, 1440×900, 1024×768, 820×1180 and 390×844. It navigated all 68 lessons per viewport and checked KaTeX, guides and horizontal overflow. Selected interactions included keyboard, touch and hover, sigmoid and Gaussian definitions, factor reversal, circuit editing, downloads, validation, native runs and persistence after restarting the isolated server. Screenshots are in `screenshots/`, including `direction-1440.png`, `atmosphere-390.png` and `native-pswap.png`.

Browser PSWAP used input 10 and 10,000 trials at probability 0.30. Seed 42 produced 0.2989 twice, an absolute gap of 0.0011. Django reported 222.75 and 65.74 ms. Seed 43 gave 0.2955 in 62.68 ms. The standalone native test also gave 0.2989.

The managed server was stopped using `stop.bat --quiet` and started using `start.bat --quiet`. The root returned HTTP 200 and Python decoded 68 lessons and Torx 0.0.3 from the API. Windows PowerShell returned the lesson JSON as a string with Invoke-RestMethod, so use a case-sensitive JSON reader for symbol dictionaries such as X and x. Double-click **start.bat** for the browser or open [Stochastic Lab](http://127.0.0.1:8000/). Double-click **stop.bat** to stop the managed process.

## Scope and limits

The circuit editor supports up to eight binary gates on two wires. The factor builder supports one or two typed scalar nodes with configurable order, scale and shift. The graph sampler uses deterministic custom factors. Block Gibbs has its own NumPy illustration. Gaussian gate noise is diagonal in the editable native affine example. Off-diagonal output covariance comes from the transformation. Exact enumeration is confined to small systems because binary configurations grow exponentially.

The benchmark compares the same switch event, with different representation and setup costs. Select Torx for the full comparison. The dedicated JIT lesson separates tracing, compilation, first dispatch and repeat timing. CPU timings vary with caches and host load. Memory and physical hardware performance were not measured. The tests exercise the installed Windows environment only.
