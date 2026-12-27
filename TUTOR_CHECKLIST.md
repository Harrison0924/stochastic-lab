# Stochastic Lab teaching checklist

## Phase 2 acceptance checks

- Run `tutor_check.py` across the 68 lessons and optional exercise. Verify the original question, its incorrect-answer hint, both added answers, keyboard focus, symbol selection and scrolling.
- Check the transfer problems in `backend/transfer.txt` and `backend/transfer_more.txt`. Each row holds a scenario, result, explanation, extension, result and hint in that order. Check the denominator, units and independent-draw assumptions before editing answers.
- In Focus, visit every stage. In Compare, pin A, change a single input, inspect the highlighted delta, save and reopen on a second profile. Replaying a seed should preserve sampled values when the algorithm and inputs match.
- In each new lab, inspect a symbol, play and pause, change an input, switch modes and check a challenge. Opening a tab earns no credit. Verify a server achievement survives the import of older browser flags.
- Run `responsive_test.py` in Chromium and WebKit at all listed widths. Run `touch_test.py` for emulated gestures. Physical Safari and installed standalone mode remain manual checks.

## Original inventory checks

Each check records an individual content pass, a default backend run, a rendered lesson and a check of its equation metadata, field labels, chart guides and practice content. The final column gives one concrete experiment to repeat during review. Counts include repeated symbols only once per metadata key in a lesson. Browser coverage and remaining limitations are in [the review](TUTOR_REVIEW.md).

The [original inventory](lesson-baseline.json) preserves the original catalogue, shared renderer and lesson sources. The [current inventory](lesson-inventory.json) gives the terms, linked controls, defaults, steps, plots, examples, checks, hints, solutions and recaps. Numeric controls are recorded as default, minimum, maximum and step. Special controls such as gates and transition tables are in defaults.

## Mathematical Foundations

- [x] [Functions and variables](http://127.0.0.1:8000/#/functions) · 8 terms · 3 numeric controls · 1 plot or diagram. Set gain to zero. Move x and watch which coordinate of the dot changes.
- [x] [Vectors and dot products](http://127.0.0.1:8000/#/vectors) · 19 terms · 4 numeric controls · 1 plot or diagram. Set w₂ to zero. Can changing the orange count still affect the total?
- [x] [Matrix operations](http://127.0.0.1:8000/#/matrices) · 8 terms · 6 numeric controls · 1 plot or diagram. Set b and c to zero, a to 2 and d to 1. Compare turning before stretching with stretching before turning.
- [x] [Linear and affine maps](http://127.0.0.1:8000/#/transform) · 6 terms · 5 numeric controls · 1 plot or diagram. Set a and d to zero, b to −1 and c to 1. With bias zero, which corner moves left?
- [x] [Eigenvectors and repeated maps](http://127.0.0.1:8000/#/eigen) · 4 terms · 2 numeric controls · 1 plot or diagram. Compare p = 0.25 and 0.75. Does the gap switch sign each time?
- [x] [Exponentials and natural logs](http://127.0.0.1:8000/#/exponential) · 4 terms · 1 numeric control · 1 plot or diagram. Compare x = −1, 0 and 1. Multiply the first and last weights.
- [x] [Odds, logits and sigmoid](http://127.0.0.1:8000/#/logits) · 6 terms · 1 numeric control · 1 plot or diagram. Try two scores with equal size and opposite signs. Add their chances.
- [x] [Derivatives and the chain rule](http://127.0.0.1:8000/#/tangent) · 8 terms · 2 numeric controls · 1 plot or diagram. Move x through zero. Which way does the touching line tilt on either side?
- [x] [Partial derivatives and gradients](http://127.0.0.1:8000/#/direction) · 10 terms · 2 numeric controls · 1 plot or diagram. Double y while keeping x fixed. What happens to the vertical part of the arrow?
- [x] [Integration and area](http://127.0.0.1:8000/#/integration) · 8 terms · 2 numeric controls · 1 plot or diagram. Double the number of slices. Compare the estimated area with the exact area.
- [x] [Local and global minima](http://127.0.0.1:8000/#/landscape) · 10 terms · 4 numeric controls · 2 plots or diagrams. Set a small positive tilt. Start in each valley and compare final costs.

## Probability and Stochastic Mathematics

- [x] [Random variables and binomial counts](http://127.0.0.1:8000/#/rain) · 8 terms · 4 numeric controls · 3 plots or diagrams. Increase the number of flips per trial while keeping p fixed. How does the peak move?
- [x] [Categorical distributions](http://127.0.0.1:8000/#/dice) · 7 terms · 3 numeric controls · 1 plot or diagram. Raise p. Which five bars fall together in the theory?
- [x] [Continuous probability and density](http://127.0.0.1:8000/#/uniform) · 8 terms · 3 numeric controls · 2 plots or diagrams. Halve L. Compare the height with the total area.
- [x] [Moments and correlation](http://127.0.0.1:8000/#/moments) · 4 terms · 5 numeric controls · 1 plot or diagram. Increase the spread of X. Does correlation have to increase with covariance?
- [x] [Joint, marginal and conditional mass](http://127.0.0.1:8000/#/conditional) · 9 terms · 5 numeric controls · 1 plot or diagram. Make hit and false alarm rates equal. Can the report distinguish the two groups?
- [x] [Bayesian inference and repeated evidence](http://127.0.0.1:8000/#/bayes) · 14 terms · 7 numeric controls · 2 plots or diagrams. Compare a warning with silence. Which one raises the revised chance?
- [x] [Beta–Bernoulli updating](http://127.0.0.1:8000/#/station) · 8 terms · 6 numeric controls · 1 plot or diagram. Add equal numbers of hits and misses. Watch the width of the curve.
- [x] [Stochastic kernels](http://127.0.0.1:8000/#/kernels) · 4 terms · 4 numeric controls · 1 plot or diagram. Set the hit and false alarm rates equal. Change the starting share and compare the next step.
- [x] [Markov chains and changing kernels](http://127.0.0.1:8000/#/markov) · 4 terms · 5 numeric controls · 3 plots or diagrams. Set season to zero and start in A. Change the first column and check day one.
- [x] [Continuous time and equilibrium](http://127.0.0.1:8000/#/rates) · 7 terms · 3 numeric controls · 1 plot or diagram. Double both rates. Does the final target change or just how quickly it is approached?
- [x] [Convergence and sample size](http://127.0.0.1:8000/#/convergence) · 10 terms · 2 numeric controls · 2 plots or diagrams. Resample and check whether error falls at every point.
- [x] [Monte Carlo trajectories](http://127.0.0.1:8000/#/mc) · 10 terms · 7 numeric controls · 5 plots or diagrams. Pin one run and raise the path count. Compare the typical errors.
- [x] [Gibbs sampling and mixing](http://127.0.0.1:8000/#/gibbs) · 14 terms · 4 numeric controls · 2 plots or diagrams. Reverse the sign of J. Which pairs become common?
- [x] [Metropolis–Hastings](http://127.0.0.1:8000/#/metropolis) · 11 terms · 4 numeric controls · 2 plots or diagrams. Raise beta. Look for longer stretches at one site.

## JAX Fundamentals

- [x] [JAX arrays and pure functions](http://127.0.0.1:8000/#/arrays) · 4 terms · 2 numeric controls · 1 plot or diagram. Change position 2 and compare the original and edited lists.
- [x] [Broadcasting and reductions](http://127.0.0.1:8000/#/broadcast) · 10 terms · 2 numeric controls · 1 plot or diagram. Raise the second offset by 2. Check every row total.
- [x] [Explicit random keys](http://127.0.0.1:8000/#/keys) · 8 terms · 3 numeric controls · 1 plot or diagram. Keep the seed and replay. Then resample to change the seed.
- [x] [Automatic differentiation](http://127.0.0.1:8000/#/autodiff) · 9 terms · 2 numeric controls · 1 plot or diagram. Change the difference step from 0.1 to 0.01. Compare the numerical slope with the automatic one.
- [x] [Vectorization with vmap](http://127.0.0.1:8000/#/batches) · 8 terms · 3 numeric controls · 1 plot or diagram. Increase p. Compare the two ways of counting the same draws.
- [x] [JIT compilation and tracing](http://127.0.0.1:8000/#/compiled) · 10 terms · 2 numeric controls · 1 plot or diagram. Increase grid size. Compare preparation time with the later calls.
- [x] [Functional time evolution](http://127.0.0.1:8000/#/scan) · 7 terms · 4 numeric controls · 1 plot or diagram. Set gain above one. Compare how the rule treats positive and negative balances.
- [x] [PyTrees and parameter updates](http://127.0.0.1:8000/#/trees) · 6 terms · 3 numeric controls · 1 plot or diagram. Vary the initial weight and rate. Watch whether the fitted slope approaches 2 and bias approaches 1.

## Torx Fundamentals

- [x] [Parametrised circuits and execution](http://127.0.0.1:8000/#/execution) · 5 terms · 5 numeric controls · 1 plot or diagram. Set p near one and switch between odd and even repeat counts.
- [x] [Pbits](http://127.0.0.1:8000/#/pbit) · 10 terms · 4 numeric controls · 1 plot or diagram. Compare the first five bits with the average across all draws.
- [x] [Pdits and PditCycle](http://127.0.0.1:8000/#/dial) · 8 terms · 5 numeric controls · 1 plot or diagram. Start at four and make backward moves rare. Locate the forward peak.
- [x] [Pmodes and Gaussian noise](http://127.0.0.1:8000/#/pmode) · 5 terms · 4 numeric controls · 1 plot or diagram. Double the noise spread and compare the variances.
- [x] [PNOT](http://127.0.0.1:8000/#/pnot) · 10 terms · 4 numeric controls · 1 plot or diagram. Switch the starting bit. Does the chance of changing also switch?
- [x] [PSWAP](http://127.0.0.1:8000/#/pswap) · 10 terms · 4 numeric controls · 1 plot or diagram. Compare starting pairs 01 and 11 using the same switch chance.
- [x] [PCNOT](http://127.0.0.1:8000/#/pcnot) · 10 terms · 4 numeric controls · 1 plot or diagram. Compare 00 and 10. Which can change the right bit?
- [x] [PReset](http://127.0.0.1:8000/#/reset) · 10 terms · 4 numeric controls · 1 plot or diagram. Start at zero and raise p. How much can the result change?
- [x] [PCopy](http://127.0.0.1:8000/#/copy) · 10 terms · 4 numeric controls · 1 plot or diagram. Compare a matching pair with an unequal pair.
- [x] [PJUMP](http://127.0.0.1:8000/#/jump) · 10 terms · 4 numeric controls · 1 plot or diagram. Compare the two starting pairs 10 and 01.
- [x] [PditShift and permutations](http://127.0.0.1:8000/#/shift) · 10 terms · 4 numeric controls · 1 plot or diagram. Compare starting positions zero and four.
- [x] [Circuit composer and joint readout](http://127.0.0.1:8000/#/gates_lab) · 13 terms · 2 numeric controls · 2 plots or diagrams. Swap the order of two different gates and compare the final probabilities.

## Advanced Torx

- [x] [Ising energy and PISING](http://127.0.0.1:8000/#/ising) · 11 terms · 7 numeric controls · 3 plots or diagrams. Change the sign of J with both fields zero. Which pair costs least?
- [x] [Boltzmann machines and equilibrium](http://127.0.0.1:8000/#/boltzmann) · 11 terms · 5 numeric controls · 2 plots or diagrams. Compare zero and high beta. Which arrangements gain weight?
- [x] [Graph walks and Trotter splitting](http://127.0.0.1:8000/#/diffusion) · 7 terms · 2 numeric controls · 1 plot or diagram. Compare one slice and twenty. Which is closer to simultaneous spreading?
- [x] [Conserved jumps with PJUMP](http://127.0.0.1:8000/#/reaction) · 11 terms · 5 numeric controls · 1 plot or diagram. Change the slice count while keeping total time fixed. Compare the final survival chances.
- [x] [Posterior bit denoising](http://127.0.0.1:8000/#/denoise) · 10 terms · 4 numeric controls · 1 plot or diagram. Set flip chance to 0.5 and vary prior brightness. What information remains?
- [x] [Shared filters and stochastic activations](http://127.0.0.1:8000/#/convolution) · 10 terms · 4 numeric controls · 1 plot or diagram. Set gain to zero. Do any locations still differ in theory?
- [x] [Gaussian transformations](http://127.0.0.1:8000/#/gaussian) · 20 terms · 7 numeric controls · 3 plots or diagrams. Rotate an uneven cloud. Compare its horizontal spread before and after.
- [x] [AffineGaussianGate](http://127.0.0.1:8000/#/affine) · 6 terms · 10 numeric controls · 1 plot or diagram. Set a and c to one and b and d to zero. Look for shared movement.
- [x] [MixtureGaussianGate](http://127.0.0.1:8000/#/mixture) · 6 terms · 4 numeric controls · 2 plots or diagrams. Increase the shift. How many peaks can you distinguish?
- [x] [Regime-switching dynamics](http://127.0.0.1:8000/#/hybrid) · 8 terms · 9 numeric controls · 5 plots or diagrams. Raise the chance of entering active mode. Compare the paths near the end.
- [x] [State estimation and smoothing](http://127.0.0.1:8000/#/filtering) · 9 terms · 4 numeric controls · 1 plot or diagram. Increase reading spread. Does the estimate follow each wiggle more or less?
- [x] [Langevin dynamics](http://127.0.0.1:8000/#/langevin) · 12 terms · 5 numeric controls · 1 plot or diagram. Reduce the step and increase the number of steps. Compare the final variance with one.
- [x] [Directed factor graph builder](http://127.0.0.1:8000/#/factors) · 7 terms · 5 numeric controls · 1 plot or diagram. Compare scale then shift with shift then scale. Now remove the second rule.
- [x] [Block Gibbs on a factor graph](http://127.0.0.1:8000/#/block) · 8 terms · 4 numeric controls · 1 plot or diagram. Try opposite signs for J and compare how often neighbors agree.

## Learning and Optimization

- [x] [Losses, cross-entropy and KL](http://127.0.0.1:8000/#/losses) · 9 terms · 2 numeric controls · 2 plots or diagrams. Set p to one half and θ to zero. Which losses reach zero?
- [x] [Gradient descent](http://127.0.0.1:8000/#/optimize) · 11 terms · 6 numeric controls · 3 plots or diagrams. Raise the shortage cost. Does the best reserve rise or fall?
- [x] [Pathwise gradients and REINFORCE](http://127.0.0.1:8000/#/estimators) · 8 terms · 5 numeric controls · 1 plot or diagram. Move θ to the target and compare the spread of the two estimates.
- [x] [Torx parameter-shift gradients](http://127.0.0.1:8000/#/gradient) · 14 terms · 5 numeric controls · 2 plots or diagrams. Raise shortage cost until the slope changes sign. Which way should the score move now?
- [x] [Contrastive divergence](http://127.0.0.1:8000/#/contrast) · 10 terms · 6 numeric controls · 1 plot or diagram. Compare one and two sampling steps per update. Which curve approaches the target sooner?
- [x] [Combinatorial optimization with MaxCut](http://127.0.0.1:8000/#/maxcut) · 13 terms · 3 numeric controls · 1 plot or diagram. Compare beta zero with a higher value. Does the last split always equal the best seen?
- [x] [Monte Carlo decisions and risk](http://127.0.0.1:8000/#/policy) · 6 terms · 4 numeric controls · 1 plot or diagram. Increase the penalty and compare the chosen capacity with the mean-only choice.
- [x] [CPU performance](http://127.0.0.1:8000/#/benchmark) · 7 terms · 3 numeric controls · 2 plots or diagrams. Change the trial count. Compare both the time and the error for each method.

## Capstone Project

- [x] [Probabilistic weather and atmospheric forecasting](http://127.0.0.1:8000/#/atmosphere) · 10 terms · 12 numeric controls · 6 plots or diagrams. Pin a run and switch the alert. Compare the exact wet chance with the simulated share.

## Capstone extension

- [x] [Synthetic ionosphere](http://127.0.0.1:8000/#/space) · 14 terms · 13 numeric controls · 7 plots or diagrams. Switch the alert and compare the estimate before and after the reading.
