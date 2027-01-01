import React from 'react'

const examples:Record<string,string[]>={
 rain:['Here a trial is one group of flips. With a heads chance of 0.3 per flip, expect about 30 heads per 100 flips over many groups.','Flip seven times per group. Each flip adds 0.3 heads on average, so expect 7 × 0.3 = 2.1 heads per group. Individual counts are whole numbers.','Set Flips to 1 for a weighted coin. Raise the sample count and watch the running fraction settle.'],
 dice:['A category is one possible label. Here labels run from 1 to 6.','With 0.5 on face six, the other five faces share 0.5. Each receives 0.1. Their total probability is 5 × 0.1 + 0.5 = 1.','Raise the chance of a six from 0.5 to 0.9. Which five predicted bars fall by the same amount? Do the sampled bars match each other exactly?'],
 bayes:['Conditional means we restrict the group we count. A joint probability needs both events to happen.','Picture sorting 100 cards into faulty and working piles. Of ten faults, eight trigger alerts. Of 90 working devices, 18 do too. The alert pile has 8 + 18 = 26 cards. Only 8 are faulty. The chance of a fault given an alert is 8 ÷ 26 ≈ 31%.','Set both sensor rates to 0.5. Why does the reading carry no information?'],
 station:['A success is a reading that agrees with an independent reference. The hidden quantity is the long-run chance of success.','Imagine two starting beads of each color. Eight successes and two failures give ten success beads out of fourteen. Reliability averages 10 ÷ 14.','Keep the starting weights at 2 each. Compare 4 hits and 1 miss with 16 hits and 4 misses. Both groups have 80% hits. Which gives a narrower interval for reliability?'],
 gaussian:['An anomaly is a difference from typical conditions. A normal distribution is a symmetric bell curve.','At zero rotation, scale a horizontal reading of 2 by 1.5 to get 3. Shift it by −1 to get 2 before noise. The noise setting is the standard deviation of a random change.','Set the scale to 2. Turn the cloud from 0° to 90°. Which direction now has the larger spread?'],
 markov:['A state is a category at one instant. A transition is a move, including staying put.','Start with 100 machines in A. With the original first column, expect about 60 in A, 10 in B and 30 in C after one step. Another step splits each new pile separately.','Make all columns identical. Explain why the initial state stops mattering after one step.'],
 gates_lab:['A bit stores 0 or 1. Read the left flag first. A parameter is a number that changes a gate’s behavior.','With input 10 and swap chance 0.3, expect about 300 of 1,000 outcomes to be 01 and about 700 to stay 10. Divide 0.3 by 0.7 to get the odds. Their natural log, about −0.847, is the gate score or logit.','Put PNOT before PCNOT and then reverse them. When does the control bit block a flip?'],
 ising:['Each spin is a two-position switch. A field rewards one position. A coupling rewards a relationship between positions.','At J = 1 with no fields, equal signs cost −1 and opposite signs cost +1. Moving from −− to −+ climbs two cost units. At β = 1 its rate is 1 ÷ (1 + exp(2)) ≈ 0.119 per time unit.','Set duration to zero. Why does each starting state stay put? This table with ones down the diagonal and zeros elsewhere is the identity matrix. Increase duration and look for two-flip outcomes.'],
 mixture:['A regime is a group with its own probability distribution. A mixture combines those groups according to their chances.','At p = 0.5 the three weights are 0.5, 0.3 and 0.2. With centers 0, 3 and −3 units the mean is 0.5 × 0 + 0.3 × 3 − 0.2 × 3 = 0.3 units.','Reduce shift to zero. Can coordinate X still identify the regime?'],
 hybrid:['Volatility measures the size of random steps. Persistence means the current regime tends to continue.','If the step is active, the mean moves from 2 to 2 + 0.1 + 0.6 = 2.7 units. An inactive step gives 2 + 0.1 = 2.1. The active step also doubles the noise spread.','Increase the leave rate. Do prolonged bursts become more or less common?'],
 mc:['A trajectory is one sequence over time. An ensemble is the collection of trajectories. A percentile marks a cutoff in sorted values.','If the event chance is 0.5, the standard error for 100 independent trials is √(0.5 × 0.5 ÷ 100) = 0.05. At 400 trials it falls to 0.025. A single run can still give a larger error.','Resample at fixed settings. Compare movement of the mean with movement of a single path.'],
 gibbs:['A sweep updates both spins once. A trace is the recorded sequence. A lag counts how far apart two readings are.','At coupling 1 and neighbor +1 the chance of plus is 1 ÷ (1 + exp(−2)) ≈ 0.881. Long runs of equal signs are therefore common.','Compare coupling 0 and 3. Count long stretches with the same sign. Why can many steps give little new information?'],
 optimize:['A decision is under your control. A loss assigns a penalty. Expected loss averages penalties over possible demand.','At x = 0.5 and equal chances with unit risk, each possible cost is 0.25. At x = 0 one outcome costs 1 and the other costs 0. The average is 0.5 × 1 + 0.5 × 0 = 0.5.','Increase the learning rate until updates overshoot. Compare the exact and sampled paths.'],
 gradient:['A logit is a freely adjustable number converted into a probability. A slope measures how fast expected cost changes.','If demand has chance 0.2 and a shortage costs 2, reserving costs 1 − 0.2 = 0.8 on average. Skipping the reserve costs 0.2 × 2 = 0.4 on average. At logit zero the switch slope is 0.25. The cost slope is 0.25 × 0.4 = 0.1.','Find the risk multiplier that makes the two decisions equally expensive.'],
 benchmark:['A benchmark times equivalent tasks. Warm-up includes work that may be cached on later calls.','Count 320 switches in 1,000 trials. The measured share is 320 ÷ 1,000 = 0.32. It differs from the target 0.30 by 0.02, or two percentage points.','Repeat with another seed. Can the fastest method also have the largest random error?'],
 space:['All variables here are synthetic. A proxy is a stand-in for something more complex. The observation is an assumed yes or no sensor reading.','Imagine 50 of 100 simulated anomalies cross the threshold. An 80% hit rate gives 50 × 0.8 = 40 true alerts. A 20% false alarm rate gives 50 × 0.2 = 10 false ones. Among alerts, the share above the limit is 40 ÷ (40 + 10) = 0.8.','Leave the seed unchanged and switch the reading. Which plots describe the same simulated worlds?']
}
export function Tutorial({id}:{id:string}){
 const [terms,example,task]=examples[id]
 return <><details><summary>More definitions and another example</summary><p>{terms}</p><p>{example}</p></details><details><summary>Try a variation</summary>{task}</details></>
}
export function Diagram({r,active}:any){
 const c=r.config
 if(r.lesson==='bayes'){
  const [a,b,d,e]=r.stats['Joint probabilities'].flat().map((v:number)=>+(v*c.n).toFixed(2))
  return <section><h3>Expected devices · one sensor reading</h3><div className="tree"><b>{c.n} devices</b>
  <div><div>Fault · {+(a+b).toFixed(2)}<p>↳ Alert {a}　Quiet {b}</p></div><div>Working · {+(d+e).toFixed(2)}<p>↳ Alert {d}　Quiet {e}</p></div></div></div>
  <p>Count only alerts. The fault share is {a} ÷ ({a} + {d}) ≈ {(100*a/(a+d)).toFixed(2)}%.</p>
  <table className="joint"><caption>Joint probabilities · one reading</caption>
  <thead><tr><th>Device</th><th>Alert</th><th>Quiet</th><th>Total</th></tr></thead>
  <tbody>{[[a,b],[d,e],[a+d,b+e]].map(([x,y],i)=><tr key={i}><th>{['Fault','Working','Total'][i]}</th>{[x,y,x+y].map((z,j)=><td key={j}>{(100*z/c.n).toFixed(2)}%</td>)}</tr>)}</tbody></table>
  <p>Read across for device totals or down for sensor totals. Change the hit rate and rerun. The device totals stay fixed.</p></section>
 }
 if(r.lesson==='ising'){
  const names=['−−','−+','+−','++']
  return <section className={active==="J"?"coupled":""}><h3>Spin interaction and allowed flips</h3>
  <div className="spin-pair"><b>Spin a</b><span className="spin-link">J = {c.J}</span><b>Spin b</b></div>
  <p className="read-chart">The line joins the two interacting flags. {c.J===0?'At zero coupling, only the fields affect cost.':c.J>0?'Matching signs reduce the interaction cost.':'Opposite signs reduce the interaction cost.'} The four combinations appear below.</p>
  <svg viewBox="0 0 400 200" role="img" aria-label="Four states connected along edges where one sign changes">
  <path d="M80 44 H320 V156 H80 Z" fill="none" stroke="currentColor" strokeDasharray="4 3"/>
  {names.map((s,i)=><g key={s} transform={'translate('+(i%2?320:80)+' '+(i<2?44:156)+')'}><rect x="-53" y="-29" width="106" height="58" rx="12" fill={r.stats.Energy[i]===Math.min(...r.stats.Energy)?'#13796e':'#455672'}/><text textAnchor="middle" fill="white" y="-3">{s}</text><text textAnchor="middle" fill="white" y="17">E = {+r.stats.Energy[i].toFixed(3)}</text></g>)}</svg>
  Green marks minimum cost. A dashed edge changes one sign. Positive J lowers both matching pairs relative to opposite pairs. Opposite corners require two flips. Read rates down each starting column of Q.</section>
 }
 if(r.lesson==='space')return <section><h3>Forward model → sensor update</h3><div className="nodes">{['Final exceedance','Posterior'].map(k=><div key={k} style={{background:'var(--wash)',width:'46%',borderRadius:12}}>{k}<br/><b>{(r.stats[k]*100).toFixed(2)}%</b></div>)}</div><p>Assumed reading · {c.alert?'alert':'quiet'}. Only the inference step uses this reading. Compare the two percentages to see how the sensor reweights the simulated worlds. A sensor with equal hit and false alarm rates leaves the probability unchanged.</p></section>
 return null
}
