export const ids=['foundations','distributions','conditioning','inference','processes','simulation','chains','energy','compute','circuits','decisions','capstone'] as const
export type Concept=typeof ids[number]
export type Chapter={
 id:Concept,title:string,requires:Concept[],objective:string,problem:string,intuition:string,
 investigation:string,worked:string,math:string,alternative:string,misconception:string,
 transfer:[string,string,string,number,string],connection:string,refs:string[],source:string,stage:number
}
export const chapters:Chapter[]=[
{
 id:'foundations',title:'Mathematical foundations',requires:[],stage:1,
 objective:'Trace the units in a price calculation and choose a supplier.',
 problem:'Two quotes have different booking charges. Comparing the fee per crate alone can select the expensive route.',
 intuition:'Pair each quantity with the fee that uses the same unit. Add only after both products are in dollars.',
 investigation:'Price a load',worked:'One booking at $40 plus four crates at $12 costs $88.',
 math:'C(q) = F + uq. F is dollars per trip, u dollars per crate and q crates. Multiplication cancels the crate units. Each row [F,u] times the column [1,q] gives one quote.',
 alternative:'Draw cost against load. The height at zero is the fixed charge. Each additional crate climbs one step of size u.',
 misconception:'A cheaper marginal crate can come with a higher starting charge.',
 transfer:['A print shop charges setup plus a fee per page. Which comparison works for a short run?','Compare per-page fees','Multiply both rate rows by [1, pages] and compare totals',1,'Use one setup on each quote, even for a single page.'],
 connection:'Cost is predictable here. Travel time can take several values for the same shipment.',refs:['functions','vectors','matrices','transform'],source:'stationModel.ts · model'
},
{
 id:'distributions',title:'Probability and distributions',requires:['foundations'],stage:2,
 objective:'Choose a delivery by its chance of missing a deadline.',
 problem:'Two carriers average six hours. A clinic closes after seven. Which carrier exposes it to a late delivery?',
 intuition:'Give each observed trip one vote. Stack equal travel times and count votes beyond the deadline.',
 investigation:'Compare tails',worked:'Four trips of 4, 4, 8, 8 hours average six. Two miss a seven-hour deadline.',
 math:'P(T > D) = late count / total count. T is travel time and D the cutoff in hours. The strict sign excludes arrivals exactly at closing. Equal votes assume representative trips.',
 alternative:'Expected time is the balancing point of weighted bars. Moving equal masses outward keeps the balance while changing the tail.',
 misconception:'An average below the cutoff does not ensure every trip arrives.',
 transfer:['Two batteries have equal mean life. A field test lasts eight hours. What distinguishes them?','Mass below eight hours','Mean life alone',0,'A battery that lasts exactly eight hours finishes the test.'],
 connection:'The distribution mixes storm and calm days. Separate them to see whether warnings help.',refs:['dice','uniform','moments','gaussian'],source:'stationModel.ts · model'
},
{
 id:'conditioning',title:'Joint and conditional probability',requires:['distributions'],stage:3,
 objective:'Recognize which observations belong in a conditional denominator.',
 problem:'A forecaster claims 80% of warnings indicate storms. The log actually says 80% of storms triggered warnings.',
 intuition:'The words after “given” decide who stays in the room. Count successes only among those who stayed.',
 investigation:'Rebuild the weather log',worked:'Of 20 storms, 16 sounded a warning. Of 24 warnings, 16 were storms. The overlap stays at 16.',
 math:'P(S | W) = P(S ∩ W) / P(W). S means storm and W warning. ∩ requires both. Dividing by the nonzero warning share rescales that group to one. Counts and probabilities give the same ratio.',
 alternative:'Cover the silent column. The visible column becomes the entire sample. Cover the calm row instead and a different set remains.',
 misconception:'A false alarm belongs in the warning group even though there was no storm.',
 transfer:['A machine rejects parts. To estimate the fraction of rejects that are defective, which group is the denominator?','All defective parts','All rejected parts',1,'The question starts with a rejected part. Include false rejects.'],
 connection:'Turn this count into a rule for combining a base rate with a new signal.',refs:['conditional','bayes'],source:'stationModel.ts · evidence'
},
{
 id:'inference',title:'Bayesian inference',requires:['conditioning'],stage:3,
 objective:'Decide whether a new signal should reverse a dispatch choice.',
 problem:'A warning has arrived. The log gives the past storm rate and sensor behavior. Should you pay for Air?',
 intuition:'Imagine two sources of warnings. Weight each source by how often its weather occurs before comparing their contributions.',
 investigation:'Weigh the evidence',worked:'Per 100 days, 20 × 0.8 = 16 true warnings and 80 × 0.1 = 8 false warnings. Storms supply 16/24.',
 math:'With prior p, hit rate h and false alarm rate f, posterior = ph / [ph + (1−p)f]. Products follow branches. Add the disjoint warning branches to count all ways to hear the alarm.',
 alternative:'Prior odds 1 to 4 multiply by the likelihood ratio 0.8/0.1 = 8. Posterior odds become 2 to 1. A ratio of one carries no news.',
 misconception:'A duplicate message from one sensor is one observation. Reusing it as independent evidence overstates confidence.',
 transfer:['A second app forwards the same lab report. How should you update?','Use the report once','Apply the same likelihood twice',0,'Two displays can have a single cause. Ask whether there was a new measurement.'],
 connection:'An updated belief describes today. To schedule tomorrow, move that mass through time.',refs:['bayes','station','filtering'],source:'stationModel.ts · posterior'
},
{
 id:'processes',title:'Stochastic processes and Markov chains',requires:['inference'],stage:4,
 objective:'Turn a belief about today into a distribution for dispatch day.',
 problem:'A warning raises current risk. Waiting helps only if weather can change.',
 intuition:'Split every starting group by its own transition chances. Gather flows arriving at the same destination.',
 investigation:'Route tomorrow’s probability',worked:'One third calm contributes 1/30 storm. Two thirds storm contributes 2/5. Together they give 13/30.',
 math:'A row [1−p,p] multiplies a matrix whose rows are today and columns tomorrow. Storm mass becomes (1−p)a + pb, with a onset and b persistence per day. Each row sums to one.',
 alternative:'Imagine 300 possible stations. Of 100 calm stations, 10 turn stormy. Of 200 stormy stations, 120 stay stormy. One station sees just one outcome.',
 misconception:'If a three-day storm is more likely to persist than a new one, the current weather label alone loses information.',
 transfer:['Machine wear depends on days since service. What state is useful for forecasting?','Working or broken alone','Include service age',1,'Two working machines can have different risks if one is overdue.'],
 connection:'Weather is only one cause of failure. Build a whole trip and repeat it.',refs:['kernels','markov','eigen','rates'],source:'stationModel.ts · forecast'
},
{
 id:'simulation',title:'Monte Carlo simulation',requires:['processes','distributions'],stage:5,
 objective:'Estimate delivery success and distinguish sampling noise from model error.',
 problem:'On-time travel alone cannot guarantee enough working supplies. A joint table grows with every new risk.',
 intuition:'Draw one possible trip. Give it one vote only if every requirement passes. Average those votes across independent trips.',
 investigation:'Build a future',worked:'With certain timely travel, 96% uptime and 90% stock coverage give 0.96 × 0.90 = 86.4% under independence.',
 math:'Estimate = Σ Iᵢ / n. Each indicator Iᵢ is one for a complete success and zero otherwise. Sum the votes and divide by n trips. For independent trials SE = √[p(1−p)/n], the standard deviation of the fraction.',
 alternative:'Run many imaginary batches. Their centers reflect the model. Their spread shrinks with more draws per batch, even when the model is biased.',
 misconception:'Extra trials cannot restore a missing dependence between weather and breakdowns.',
 transfer:['A queue model ignores lunch peaks. More runs agree but waits remain too short. What should change?','Increase the number of runs','Model arrivals by time of day',1,'Agreement addresses random variation. Check what the generator leaves out.'],
 connection:'The simulation assumes known rates. Use noisy inspection records to infer plausible rates.',refs:['mc','convergence','estimators','benchmark'],source:'stationModel.ts · batch'
},
{
 id:'chains',title:'MCMC and Gibbs sampling',requires:['simulation','conditioning'],stage:6,
 objective:'Diagnose why a chain can report misleadingly stable averages.',
 problem:'A fault can go undetected. The same report count can reflect either reliable equipment or an insensitive detector.',
 intuition:'Treat each plausible parameter pair as a location. Design a walk whose long-run occupancy matches its support.',
 investigation:'Inspect a proposal',worked:'A symmetric move from weight 4 to 1 is accepted one quarter of the time. The other three quarters record another visit to the current state.',
 math:'Metropolis accepts with min(1, new weight / old weight) for symmetric proposals. Gibbs fixes one coordinate and divides each allowed weight by their sum. Both use ratios, so a common unknown scale cancels.',
 alternative:'Count occupied seats at each tick. Recording only changes of seat erases the time spent in sticky states.',
 misconception:'Burn-in cannot rescue a walk that never crosses the gap between modes.',
 transfer:['A chain stays in one of two plausible clusters. Which check helps?','Compare chains started in opposite clusters','Delete repeated values',0,'The initial cluster should not determine a long-run estimate.'],
 connection:'A convenient way to specify a target is to assign costs to interactions.',refs:['gibbs','metropolis','block','langevin'],source:'advanced.ts · sample'
},
{
 id:'energy',title:'Energy-based probabilistic models',requires:['chains'],stage:6,
 objective:'Explain how a shared interaction changes joint failure risk.',
 problem:'Two devices share power. Each fails on half of toy trials. Do independent marginals predict simultaneous outages?',
 intuition:'Give incompatible combinations a penalty. Convert each penalty into a positive weight and divide by the total.',
 investigation:'Build a coupled pair',worked:'For energies 0, 2, 2, 0 at temperature 1, each matching state weighs 1 and each mismatch about 0.135.',
 math:'P(s) = exp(−E(s)/T) / Z. E is a dimensionless penalty for state s, T positive temperature on that scale, exp the exponential, Z the sum of all weights. The minus sign favors lower costs.',
 alternative:'A matching pair has two ways to agree. As T rises the penalty matters less and each of four states tends toward a quarter.',
 misconception:'Equilibrium gives a distribution. Choosing only a minimum deletes possible outcomes.',
 transfer:['Two backup servers share a breaker. What does multiplying their individual outage rates assume?','That both use the same software','That the outage events are independent',1,'A common power loss can make simultaneous outages unusually likely.'],
 connection:'Large joint models make repeated calculations expensive. Measure the same calculation across implementations.',refs:['ising','boltzmann','logits','factors','contrast'],source:'trials.ts · sampling'
},
{
 id:'compute',title:'Computational mathematics and JAX',requires:['simulation','chains'],stage:7,
 objective:'Choose an implementation using workload shape, accuracy and measured time.',
 problem:'One delivery is cheap to simulate. A service must evaluate many forecasts repeatedly before dispatch.',
 intuition:'Start with a single reading. Store several readings in a list, then arrange lists into a table. Once you can follow a value through the table, use the same idea to process many possible futures.',
 investigation:'Trace an execution',worked:'For 100 calls, count setup once, one first execution and 99 warm calls. A 20 ms setup needs 40 calls saving 0.5 ms each to break even.',
 math:'For n rows and four random values per row the shape is [n,4]. Comparing a column with one threshold broadcasts it across n rows. Sum Boolean successes to get one count.',
 alternative:'A graph shows the dependencies. Inputs feed comparisons, then a logical AND and a reduction. Batching changes the schedule while keeping the event fixed.',
 misconception:'Dispatch may return before a device finishes. Block on the result to time execution.',
 transfer:['You need one forecast before a deadline. Which timing matters?','Setup plus first synchronized call','Best warm time',0,'There may be no opportunity to reuse compiled work.'],
 connection:'Arrays compute a rule. A stochastic circuit gives a second representation of a transition.',refs:['arrays','broadcast','keys','batches','compiled','autodiff','scan','trees','execution'],source:'backend/station.py · benchmark'
},
{
 id:'circuits',title:'Torx and probabilistic circuits',requires:['processes','energy','compute'],stage:7,
 objective:'Match a small stochastic circuit to its transition law.',
 problem:'Can a random bit flip model the weather kernel? Check both starting states before claiming equivalence.',
 intuition:'A probabilistic gate assigns weights to possible outputs for a given input. Composing gates sends the resulting distribution through another rule.',
 investigation:'Compose two gates',worked:'Two independent flips with probability 0.2 change a bit exactly once with probability 2 × 0.2 × 0.8 = 0.32.',
 math:'For flip chance q the rows are [1−q,q] and [q,1−q]. Composition multiplies row kernels. Each intermediate path contributes a product. Add the paths ending at the desired bit.',
 alternative:'A truth table lists one output per deterministic input. A stochastic table lists a whole distribution per input. One CPU sample shows only one branch.',
 misconception:'One symmetric flip cannot model different calm-to-storm and storm-to-calm rates.',
 transfer:['A switch turns on with probability 0.1 and off with 0.4. Which representation fits?','One fixed random flip','A conditional two-row kernel',1,'A fixed flip uses the same probability in both directions.'],
 connection:'Use these distributions to compare the consequences of possible decisions.',refs:['pbit','dial','pnot','pswap','pcnot','gates_lab','factors','block'],source:'backend/engines.py · torx_samples'
},
{
 id:'decisions',title:'Optimization and decision-making',requires:['energy','compute','circuits'],stage:8,
 objective:'Separate feasibility from cost and choose a suitable search method.',
 problem:'A cheap plan can fail the service rule. A route is discrete but the reserve fraction changes continuously.',
 intuition:'Remove infeasible contracts first. For each remaining route descend the reserve curve, then compare its minimum with the others.',
 investigation:'Minimize reserve loss',worked:'At expected damage R = $20 the reserve loss is 20x² + 20(1−x)². Half reserve costs $10, versus $20 at either end.',
 math:'x is a fraction. The slope in dollars per unit fraction is 40x − 2R(1−x). At zero slope the two marginal costs balance and x = R/(20+R). Positive curvature ensures a minimum.',
 alternative:'Enumerate the short route list. On a huge rugged landscape, occasional uphill steps may escape a local valley but give no finite-run guarantee.',
 misconception:'Rounding a continuous optimum can violate a discrete constraint.',
 transfer:['There are six valid schedules, each cheap to score. How can you certify the best?','Evaluate all six','Use one random restart',0,'With a tiny feasible set there is no need to trust a local search.'],
 connection:'Now decide which tools to carry into an unfamiliar problem.',refs:['tangent','direction','landscape','losses','optimize','gradient','maxcut','policy'],source:'advanced.ts · proposals'
},
{
 id:'capstone',title:'Independent applied capstone',requires:['decisions','inference'],stage:9,
 objective:'Defend a delivery plan for the reef clinic under changing conditions.',
 problem:'A red buoy has been observed. Decide how to ship vaccines within the clinic’s cost and service constraints.',
 intuition:'Separate recorded conditions, assumptions and choices. Decide which unknown could reverse your recommendation.',
 investigation:'Brief the clinic',worked:'After committing, compare your voyage with other feasible departures in the debrief.',
 math:'State every rate with its population and time horizon. Charge costs in dollars per voyage. Compare only plans meeting the same service definition.',
 alternative:'Argue against your own recommendation. Identify one realistic change that would justify switching boats.',
 misconception:'An excellent simulated run is weak evidence about performance under a changed environment.',
 transfer:['A harbor moves its buoy. What must be checked before reusing the old forecast?','Whether the original code still runs','Whether readings have the same relationship to sea state',1,'The observation mechanism can change even when the program is unchanged.'],
 connection:'Review your notebook and identify which assumptions deserve new observations.',refs:['atmosphere','space'],source:'advanced.ts · coast'
}]
