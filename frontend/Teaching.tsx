import React from 'react'

const examples:Record<string,string[]>={
 rain:['A trial is one attempt. A probability of 0.3 means about 30 hits in 100 independent attempts over many repetitions.','Imagine seven coins with heads on one side. Add their chances to get 7 × 0.3 = 2.1 heads. No single batch has to contain a fractional head.','Set Flips to 1 for a weighted coin. Raise the sample count and watch the running fraction settle.'],
 dice:['A category is one possible label. Here labels run from 1 to 6.','With 0.5 on face six, the other five faces share 0.5. Each receives 0.1. Their total probability is 5 × 0.1 + 0.5 = 1.','Try a nearly certain six. Which bar loses the most mass?'],
 bayes:['Conditional means we restrict the group we count. A joint probability needs both events to happen.','Picture sorting 100 cards into faulty and working piles. Of ten faults, eight trigger alerts. Of 90 working devices, 18 do too. Count faults only in the alert pile to get 8 ÷ 26.','Set both sensor rates to 0.5. Why does the reading carry no information?'],
 station:['A success is a reading that agrees with an independent reference. The hidden quantity is the long-run chance of success.','Imagine two starting beads of each color. Eight successes and two failures give ten success beads out of fourteen. Reliability averages 10 ÷ 14.','Keep the success fraction fixed and multiply both counts by ten. Compare interval widths.'],
 gaussian:['An anomaly is a difference from typical conditions. A normal distribution is a symmetric bell curve.','Scaling a first coordinate of 2 units by 1.5 gives 3 units. A shift of −1 units leaves 2 units before noise. Noise SD is the typical size of a fresh random nudge.','Set angle to 90°. Which direction now carries the larger spread?'],
 markov:['A state is a category at one instant. A transition is a move, including staying put.','Start with 100 worlds in A. The first column routes 60 to A, 10 to B and 30 to C. Another step splits each new pile separately.','Make all columns identical. Explain why the initial state stops mattering after one step.'],
 gates_lab:['A bit stores 0 or 1. Read the left flag first. A parameter is a number that changes a gate’s behavior.','With input 10 and swap chance 0.3, expect 300 of 1000 outcomes to be 01. The remaining 700 stay 10. Recover the logit with ln(0.3 ÷ 0.7) ≈ −0.847.','Put PNOT before PCNOT and then reverse them. When does the control bit block a flip?'],
 ising:['Each spin is a two-position switch. A field rewards one position. A coupling rewards a relationship between positions.','At J = 1 with no fields, equal signs cost −1 and opposite signs cost +1. Moving from −− to −+ climbs two cost units. At β = 1 its rate is 1 ÷ (1 + exp(2)) ≈ 0.119 per time unit.','Set duration to zero. Explain the identity matrix. Increase duration and look for two-flip outcomes.'],
 mixture:['A regime is a group with its own probability distribution. A mixture combines those groups according to their chances.','At p = 0.5 the three weights are 0.5, 0.3 and 0.2. With centers 0, 3 and −3 units the weighted mean is 0.3 units.','Reduce shift to zero. Can coordinate X still identify the regime?'],
 hybrid:['Volatility measures the size of random steps. Persistence means the current regime tends to continue.','At 2 units, drift 0.1 and active bonus 0.6 give a next-step mean of 2.7 units. Noise SD 1 becomes 2 in the active state.','Increase the leave rate. Do prolonged bursts become more or less common?'],
 mc:['A trajectory is one sequence over time. An ensemble is the collection of trajectories. A percentile marks a cutoff in sorted values.','At 100 independent trials with event chance 0.5, the typical fraction error is 0.05. At 400 it falls to 0.025.','Resample at fixed settings. Compare movement of the mean with movement of a single path.'],
 gibbs:['A sweep updates both spins once. A trace is the recorded sequence. A lag counts how far apart two readings are.','At coupling 1 and neighbor +1 the chance of plus is 1 ÷ (1 + exp(−2)) ≈ 0.881. Long runs of equal signs are therefore common.','Compare coupling 0 and 3. Why can a long trace contain little new information?'],
 optimize:['A decision is under your control. A loss assigns a penalty. Expected loss averages penalties over possible demand.','At x = 0.5 and equal chances with unit risk, each possible cost is 0.25. At x = 0 one outcome costs 1, so average cost is 0.5.','Increase the learning rate until updates overshoot. Compare the exact and sampled paths.'],
 gradient:['A logit is a freely adjustable number converted into a probability. A slope measures how fast expected cost changes.','At demand chance 0.2 and risk 2, reserved expected cost is 0.8 and unreserved cost is 0.4. At logit zero the switch slope is 0.25. The cost slope is 0.25 × 0.4 = 0.1.','Find the risk multiplier that makes the two decisions equally expensive.'],
 benchmark:['A benchmark times equivalent tasks. Warm-up includes work that may be cached on later calls.','For 320 switches in 1000 trials, the observed chance is 0.32. Against 0.30 that is two percentage points of error.','Repeat with another seed. Can the fastest method also have the largest random error?'],
 space:['All variables here are synthetic. A proxy is a stand-in for something more complex. The observation is an assumed yes or no sensor reading.','Imagine 50 of 100 simulated anomalies cross the threshold. With 80% hits and 20% false alarms, 40 true and 10 false alerts give 40 ÷ 50 = 0.8.','Leave the seed unchanged and switch the reading. Which plots describe the same simulated worlds?']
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
