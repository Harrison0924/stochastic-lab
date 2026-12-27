// Lesson IDs follow the academy sequence. Each activity has a scenario, first action and takeaway.
import {workshops} from './workshops'
export const modules=[
 ['metropolis','sampling','Sampling and MCMC','arrays','Arrays'],
 ['trees','playground','JAX computational playground','execution','Execution'],
 ['gates_lab','builder','Probabilistic circuit builder','ising','Ising'],
 ['maxcut','energy','Energy landscapes and optimization','policy','Policy'],
 ['benchmark','budget','Monte Carlo simulation budget','atmosphere','Capstone'],
 ['vectors','vector','Vectors','matrices','Matrix operations'],
 ['moments','probability','Probability','conditional','Joint and conditional probability'],
 ['bayes','bayes','Bayesian inference','station','Beta–Bernoulli updating'],
 ['markov','markov','Markov chains','rates','Continuous time and equilibrium'],
 ['mc','monte','Monte Carlo','gibbs','Gibbs sampling and mixing']
]
export const guides:Record<string,string[][]>={
 vector:[
 ['Two walkers start together. Each arrow shows displacement in blocks. Right and up are positive. Its length is magnitude, and its heading is direction.',
 'Drag the cyan tip left. Will the walkers still head the same way? Watch the horizontal contribution to their dot product.',
 'The dot product measures alignment scaled by both lengths. The blue projection shows how far the first walk goes along the second, which helps separate useful forward motion from sideways motion.']
 ],
 probability:[
 ['A sorting machine sends each ball left or right at ten pegs in succession. Bin numbers count right turns. A distribution tells us how likely each bin is.',
 'Predict the busiest bin. Drop 20 balls and tap that bin. Compare its bar with the green prediction.',
 'Observed frequency counts what happened. The model predicts long-run shares, so a small batch can give a misleading picture of a machine’s bias.'],
 ['Each dot is one delivery time in minutes. A higher stack means more deliveries took that long. The mean is the time each would take if the total were shared equally.',
 'Move one dot right. Predict whether the gold average will move as far as the dot. Then try the data challenges.',
 'Two fleets can have the same average but different reliability. Variance averages squared distances from the mean, and standard deviation puts that spread back in minutes.'],
 ['Compare two couriers. The horizontal scale is minutes from the promised time. Negative means early, zero means on time and positive means late. Each bell curve models the pattern over many deliveries.',
 'Start with the gold average. Predict whether shifting the whole schedule will also change how consistent it is.',
 'A normal model needs both a center and a spread. Matching the average alone can hide a difference in how often customers face long delays.']
 ],
 monte:[
 ['Imagine measuring a circular field with a square aerial photo. The radius is one unit, so the square has area 4 and the circle has area π. Uniform random points let us estimate their area ratio.',
 'Add one point. Teal hits count toward the circle and blue misses count only toward the total. Predict the effect of a miss, then try 100 points.',
 'The hit fraction estimates the share of the square covered by the circle. More samples usually reduce uncertainty, although any particular batch can move the estimate farther from π.'],
 ['Each simulated throw costs two random coordinates and a distance check. You have 2,000 throws to investigate how much different estimates vary.',
 'Run a small trial, then change its size. Will a larger trial always land closer to π? A seed specifies the repeatable sequence of throws.',
 'Repeated independent trials show the variability of an estimate. Spending four times as much usually halves typical error, while replaying a seed checks reproducibility.'],
 ['A courier quotes a range of journey times in minutes. Our model gives intervals of equal length equal chances. The deadline splits simulated trips into on-time and late arrivals.',
 'Estimate the on-time share from the position of the gold line. Compare a small and large batch without changing the times.',
 'The share of successful trips estimates the chance of meeting a deadline. A larger trial reduces sampling noise but cannot fix an unrealistic travel model.']
 ],
 bayes:[
 ['A customer returns a broken bulb. Before inspection, production shares tell us its likely source. How should knowing it failed change that belief?',
 'Inspect A and B, then separate their faulty bulbs. Which factory do you expect to account for more returns?',
 'Conditioning means narrowing the group under consideration. The factory making fewer bulbs can supply more failures when its defect rate is high.'],
 ['Start with a chance of rain before seeing a clue. This starting belief is the prior. A likelihood tells how often a clue occurs under a particular condition.',
 'Select a clue and compare the two bars. Would it be easier to see this clue on rainy days or dry days?',
 'The updated probability is the posterior. It becomes the prior for the next clue, so the order of independent clues need not change the final answer.'],
 ['Review returns from two bulb suppliers. Bars show failure rates within each factory, while dots show expected failure counts. The question determines which group to count.',
 'Choose the group you know about before dividing. Does a high failure rate alone tell you where a faulty bulb came from?',
 'Reversing the condition changes the denominator. This matters when investigating rare faults, since a large supplier can contribute many failures even with a low failure rate.']
 ],
 markov:[
 ['Sunny and rainy are the two possible states of a day. Each arrow is a possible transition to tomorrow. A looping arrow means the weather stays the same.',
 'Start sunny. Predict tomorrow from the arrows, advance a day, then compare two ten-day paths. A probability describes a chance, not a promise.',
 'A Markov model uses the current state to choose the next one. Each day must end up somewhere, so the two chances leaving each state add to one.'],
 ['Imagine 100 towns split between sunny and rainy weather. Moving dots show the four possible flows. To find tomorrow’s sunny share, combine arrivals from both groups.',
 'Follow both arrows into Sunny. Tap an arrow and find its highlighted cell. Increase the return from rain and watch the two totals.',
 'A transition matrix is a table of outgoing chances. Multiplying a row of current shares by that table adds up the flows into each destination.'],
 ['Each dot is one town following the same weather rules independently. Compare the observed split with the model’s expected split over many days.',
 'Start mostly rainy, then advance ten days. Repeat from mostly sunny. Do the expected shares move toward the same mix?',
 'At a stationary mix, expected arrivals and departures balance. Real samples still fluctuate, and some transition rules never settle to a single common mix.'],
 ['Test whether a weather model makes sense before using its predictions. Each row accounts for every possible outcome from one starting state.',
 'Check each row total. Choose a cell and adjust its chance. What happens to the total when the other exit stays fixed?',
 'A valid model conserves probability. Its long-run behavior depends on which transitions are possible and how often they occur.']
 ]
}

for(const [key,rows] of Object.entries(workshops))guides[key]=rows.map(row=>row.slice(1,4) as string[])
