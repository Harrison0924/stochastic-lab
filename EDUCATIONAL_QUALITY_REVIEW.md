# Educational quality review

## Method

I reviewed the chapter definitions, learner controls, explanations, incorrect-answer paths and representative rendered transitions twice, before and after integration. The test cases probe arithmetic, visible consequences and feedback. The ratings below are editorial judgements about the tasks. They are neither learner test scores nor evidence of long-term learning.

Each number uses 1 for absent or misleading, 2 for partial or too abrupt, 3 for usable with remaining limitations and 4 for a strong inspectable example. Columns in order are prerequisites, correctness and assumptions, plain language, worked arithmetic, manipulation, computational connection, assessment, cognitive load management and application. A 4 applies to the reviewed example only.

|Learning area|Prereq|Math|Words|Steps|Visual|Code|Check|Load|Use|Evidence and weak point|
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
|1 Foundations|3|4|3|4|4|3|3|3|4|Price the shipment before the optional links. Array axes have visual help. Inverse derivation still moves quickly.|
|2 Distributions|3|4|3|4|4|3|3|3|4|Move the cutoff without changing recorded mass. The jump from bin height to density needs more independent practice.|
|3 Conditioning|3|4|4|4|4|3|4|3|4|Wrong denominator feedback and selective observations expose reversed questions. The examples are mostly binary.|
|4 Bayes|3|4|3|4|4|3|4|3|4|Weather shows why two likelihoods from the full table cannot just be multiplied. Compare the 5/6 coincidence with pressure 1011. Small samples remain fragile.|
|5 Markov|3|4|3|3|4|3|3|3|4|One-day inflows and row conventions are visible. Switching to the transposed reference still adds mental work.|
|6 Simulation|3|4|3|3|4|3|3|3|4|Replay a seeded day and inspect approximate intervals. Importance sampling is limited to one event and the Wilson formula is not derived.|
|7 MCMC|2|3|3|3|3|3|3|2|3|The last transition stays visible. A five-step counterexample asks whether deleting repeats preserves occupancy. Dependence diagnostics need more independent practice.|
|8 Energy|2|4|3|3|3|3|3|3|3|Normalizing sum and a conditional update explain changing joint failure with constant margins. Temperature still requires familiarity with exponentials.|
|9 JAX|3|4|3|4|4|4|3|2|4|Replay real keys, propagate slopes backward, and measure a forecasting workload. The full chapter is long. Use Explore for one operation.|
|10 Torx|2|4|3|3|3|4|3|2|3|Current gate mass and native draws share bit order. Three-variable factor graphs remain a short conceptual jump.|
|11 Decisions|3|4|3|4|3|3|3|3|4|Reserve slopes and enumeration show a continuous optimum between two tied decisions. The quadratic damage law is assumed.|
|12 Capstone|2|3|3|2|3|3|3|2|4|Clinic requires prior plans. Planning choices and free reasoning are only partially assessed.|
|Weather project|3|4|3|4|4|4|3|3|4|Matched draws isolate the effect of sensor error. Independent browser arithmetic, NumPy and JAX agree on the same loss. No holdout set. The final case tests a specified grouping rule and expected cost, not model discovery.|

## Where a learner can still get through by guessing

The original transfer choice has only two options and some legacy comparisons still ask for a direction that can be found by trial. All five native workshops now require a reason tied to a successful comparison. The new independent cases ask for an integer and a reason. Learners receive a worked solution and a changed case on the next try. Both cases, the chapter task and the transfer are required for the local Mastered label. The system does not validate free text, prevent coaching or establish retention. Four-axis transposition is a fixed-size teaching example. The reference library retains its historical decimal exercises and some code examples still assume the local project imports.

## Personal evaluation

1. Without hints, predict where a row entry will go when axes are exchanged. Ask the learner to explain why reshape gives a different destination. Then change the station and repeat.
2. At 78% humidity and 999 hPa ask why 5/6 appears twice. Change to 1011 hPa. Ask which days disappeared and which group belongs in the denominator.
3. Have the learner distinguish the sampled rainfall interval from the interval estimating the simulation probability. Ask which assumption 10,000 draws cannot repair.
4. Count how often the two machines agree in the [five-step trace](docs/preview/repeats.png). Ask what the two moves alone suggest. Compare two paths to a shared input in the graph. Ask for the slope before revealing it. Then ask why two random PNOT gates sometimes leave the starting bit unchanged.
5. Return the next day with a new cover cost and ask for the break-even probability without opening the worked solution. Record whether the learner justifies the decision independently, after a hint or only after a replay. Use hesitation and misconceptions to choose the next refinement.
