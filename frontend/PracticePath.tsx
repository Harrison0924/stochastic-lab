import {useElementary} from './Elementary'
import {ReadingPlot,type PlotData} from './ReadingPlot'
import {useDraft,useReading} from './Screen'
import {useState} from 'react'
import {Bars,Verify} from './Discovery'
import {weights, pairWeights, repeatTrace, rightBitStep} from './explorationMath'
import {pct} from './advanced'
import {rates,routes} from './stationModel'
import {Lens,usePrior} from './MathLens'
import type {ExerciseProps} from './Learn'

function Freight({complete}:ExerciseProps){
 const [q,load]=useDraft('Freight.q',4),[row,pick]=useDraft('Freight.row',-1),[term,show]=useDraft('Freight.term',0)
 const costs=rates.map(([f,u])=>f+u*q)
 const k=Math.max(0,row)
 const old=usePrior(q)
 const reading=useReading({title:'Which route fits the budget?',plot:{kind:'bars',label:'Shipping cost for '+q+' crates',unit:'dollars',x:'Route',values:costs,labels:routes,range:[0,Math.max(...costs,150)],note:'Compare each bill with the $100 limit. Each carrier charges its own fixed booking fee.'},values:costs.map((v,i)=>routes[i]+' $'+v),entries:[['Load',q+' crates'],['Route',routes[k]],['Total','$'+costs[k]]],
 steps:['One booking + '+q+' crates','Booking costs $'+rates[k][0],'Cargo costs '+q+' × $'+rates[k][1]+' = $'+q*rates[k][1],'Total $'+rates[k][0]+' + $'+q*rates[k][1]+' = $'+costs[k]],impact:'A new crate changes only the cargo part. The budget is $100.'})
 if(reading)return reading
 return <div className="bench"><section><h3>Rate card · synthetic dollars</h3>
 <p>Pack the four essentials. Add a spare if the cheapest trip stays within $100.</p>
 <button aria-pressed={q===4} onClick={()=>load(4)}>Four essential crates</button>
 <button aria-pressed={q===5} onClick={()=>load(5)}>Include spare</button>
 <p>Choose the cheapest feasible quote. Each bar represents cost against the $100 budget.</p>
 <Bars scale={100} labels={routes.map((s,j)=>s+' $'+costs[j])} values={costs} focus={row} pick={pick}/>
 </section><section><h3>{routes[k]} · trace the row</h3>
 {rates[k].map((v,j)=><button key={j} aria-pressed={term===j} onClick={()=>show(j)}>{j?'+ ':''}{j?q:1} × ${v}</button>)}
 <Lens label={term?'Cargo':'Booking'} value={rates[k][term]*(term?q:1)} unit="dollars" help="Dot product">
 {term?q+' crates at $'+rates[k][1]+' per crate':'One booking at $'+rates[k][0]} contributes ${rates[k][term]*(term?q:1)} of ${costs[k]}.
 {old!==undefined&&<p>At {routes[k]} · {old} → {q} crates. Cost ${rates[k][0]+old*rates[k][1]} → ${costs[k]}. Each extra crate adds ${rates[k][1]}. The booking fee stays fixed. {costs[k]>100?'This load exceeds the cap.':'Budget left $'+(100-costs[k])+'.'}</p>}
 </Lens>
 <Verify note="Five crates cost $100 on Pass, including the booking fee." key={row+'-'+q} complete={complete} why={row<0?'Select a carrier.':costs[row]>100?'This exceeds the cap. Check the fixed fee before removing the spare.':costs[row]>Math.min(...costs)?'Compare the complete totals.':q===4?'There is still room in the budget. Test a spare.':''}/>
 </section></div>
}
function Tails({complete}:ExerciseProps){
 const [values,set]=useDraft('Tails.values',[6,6,6,6]),[focus,inspect]=useDraft('Tails.focus',0),[deadline,move]=useDraft('Tails.deadline',7),[choice,select]=useDraft('Tails.choice',-1)
 const mean=values.reduce((s,v)=>s+v,0)/4
 const late=values.filter(v=>v>deadline).length/4
 const prior=usePrior({values,deadline})
 const group=4+2*focus,count=values.filter(v=>v===group).length
 const reading=useReading({title:'How many trips miss the deadline?',plot:{kind:'bars',label:'Trip frequency',unit:'%',x:'Time',labels:['4 h','6 h','8 h'],values:[4,6,8].map(h=>25*values.filter(v=>v===h).length),range:[0,100],note:'Each trip contributes 25 percentage points. Beyond '+deadline+' h counts as late.'},values,columns:4,entries:[['Deadline',deadline+' h'],['Mean',mean+' h'],['Late',pct(late)]],
 steps:['Four observations · '+values.join(', '),'Mean = ('+values.join(' + ')+') / 4 = '+mean+' h','Strictly above '+deadline+' hours · '+(values.filter(v=>v>deadline).join(', ')||'none'),'Late share = '+late*4+' / 4 = '+pct(late)],impact:'Reaching the deadline exactly is on time. Moving it changes which trips count, leaving travel times fixed.'})
 if(reading)return reading
 return <div className="bench"><section><h3>Construct four observed trips</h3>
 <p>Tap a trip to cycle its time 6 → 8 → 4 → 6 hours. Keep the six-hour average but create some late arrivals.</p>
 {values.map((v,k)=><button key={k} onClick={()=>{const next=v===8?4:v+2;select(-1);inspect((next-4)/2);set(values.map((x,j)=>j===k?next:x))}}>Trip {k+1} · {v} h</button>)}
 <Bars values={[4,6,8].map(h=>values.filter(v=>v===h).length/4)} labels={['4 h','6 h','8 h']} focus={focus} pick={inspect}/>
 </section><section><h3>Move the closing boundary</h3>
 <label>Close after {deadline} h<input type="range" min="6" max="8" value={deadline} onChange={e=>{select(-1);move(+e.target.value)}}/></label>
 <p className="readout">{values.join(' + ')} hours over 4 trips → {mean} h mean. Late share {pct(late)}.</p>
 <Lens label={group+' h group'} value={pct(count/4)} help="Expected value">
 {count} of four trips contribute {group} × {count}/4 = {group*count/4} h to the mean. {group>deadline?'Each is late.':'Arriving at or before closing counts as on time.'}
 {prior&&<p>Late share {pct(prior.values.filter(v=>v>prior.deadline).length/4)} → {pct(late)}. {prior.deadline!==deadline?'Closing moved from '+prior.deadline+' to '+deadline+' h. The same trips cross the boundary only when their late status changes. The mean stays fixed.':'Mean '+prior.values.reduce((s,v)=>s+v,0)/4+' → '+mean+' h. One changed trip shifts the mean by one quarter of its time change. Closing stays fixed.'}</p>}
 </Lens>
 <p>Which carrier has fewer late trips at the same mean?</p>
 {['Your observed trips','Always six hours'].map((s,k)=><button key={s} aria-pressed={choice===k} onClick={()=>select(k)}>{s}</button>)}
 <Verify note={'Trips '+values.join(', ')+' h, mean 6 h, late share '+pct(late)+' after '+deadline+' h.'} key={[...values,deadline,choice].join()} complete={complete} why={mean!==6?'Balance every two hours added with two hours removed.':!late?'Make at least one arrival strictly later than closing.':choice!==1?'The steady carrier always meets this cutoff. Compare late votes.':''}/>
 </section></div>
}
const bit=(s:number)=>s.toString(2).padStart(2,'0')

function CountRepeats({start,choice,pick}:{start:0|3,choice:number,pick:(value:number)=>void}){
 const [i,inspect]=useState(0)
 const trace=repeatTrace(start),step=trace[i]
 const moves=trace.filter(t=>t.next!==t.state)
 const count=(rows:typeof trace)=>rows.filter(t=>t.next===start).length
 const share=(rows:typeof trace)=>count(rows)+' / '+rows.length+' = '+pct(count(rows)/rows.length)
 return <div className="trace-check">
 <h3>Would deleting repeats change the estimate?</h3>
 <p>Both machines agree at {bit(start)}. Estimate how often they agree while the first bit stays {bit(start)[0]}. Inspect a fresh, hand-picked Metropolis trace starting at {bit(start)}. Each tile shows the state after one proposal.</p>
 <div className="trace-tiles">{trace.map((t,j)=><button key={j} aria-pressed={i===j} onClick={()=>inspect(j)}>
 <small>Step {j+1}</small><b>{bit(t.next)}</b><small>{t.state===t.next?'Stay':'Move'}</small></button>)}</div>
 <p className="readout" aria-live="polite">Step {i+1} · {bit(step.state)} → try {bit(step.to)}. Draw {step.draw.toFixed(2)} {step.draw<step.probability?' < ':' ≥ '}min(1, {step.a}/{step.b}) = {step.probability}. Record {bit(step.next)}.</p>
 <p>Which records belong in the estimate of time spent in agreement?</p>
 {['Count only changes','Count every step'].map((s,k)=><button key={s} aria-pressed={choice===k} onClick={()=>pick(k)}>{s}</button>)}
 {choice>=0&&<div role="status">
 <p><strong>Only changes · {share(moves)}</strong> · Every move flips the bit, so the destinations alternate even when one state is much more likely.</p>
 <p><strong>Every step · {share(trace)}</strong> · Each rejection spends another step at {bit(start)}. Removing those steps loses the time the machines agree.</p>
 <p>Holding one bit fixed leaves two possibilities. The exact conditional chance of agreement is 4/(4 + 1) = 80%. This short example matches it by design. A random run could differ, and a fixed first bit cannot test the other half of the table.</p>
 </div>}
 </div>
}

function Walk({complete}:ExerciseProps){
 const [method,select]=useDraft('Walk.method',0),[state,move]=useDraft('Walk.state',0),[draw,choose]=useDraft('Walk.draw',.7),[visits,record]=useDraft<number[]>('Walk.visits',[])
 const {to,a,b,probability,next}=rightBitStep(state,draw,method===1)
 const [choice,pick]=useDraft('Walk.choice',-1)
 const previous=usePrior({state,method,draw,probability})
 const [last,save]=useDraft('Walk.last','')
 useElementary(method?'gibbs':'chains',<>
  Keep the left bit. {method?'Pick the right bit using both weights.':'Try flipping the right bit. Compare its weight to the current one.'}
  <div className="tiny-cells"><span>Start {bit(state)}<br/>weight {b}</span><span>Other {bit(to)}<br/>weight {a}</span><span data-on>Record {bit(next)}</span></div>
  Switch chance {method?a+' / ('+a+' + '+b+')':'min(1, '+a+' / '+b+')'} ≈ {pct(probability)}.
  Draw {draw} {next===state?'keeps us here. Count this turn too, or the visit totals can mislead.':'moves us to the other pair.'}
  {!!visits.length&&<p>Recorded so far · {visits.slice(-10).map(bit).join(' → ')}</p>}
 </>)
 const reading=useReading({title:'Will the right bit change?',
 plot:{kind:'bars',label:'One update from '+bit(state),unit:'%',x:'Next state',
 labels:['Switch to '+bit(to),'Stay at '+bit(state)],range:[0,100],values:[100*probability,100*(1-probability)],
 details:[
  (method?'Redraw the right bit. Its alternative has weight '+a+' out of '+(a+b)+'.':'Try the opposite bit. Its weight divided by the current weight is '+a+'/'+b+'. Cap this ratio at 1.'),
  (method?'Gibbs can redraw the current bit.':'A rejected flip repeats the current state.')+' The remaining chance is 1 − '+pct(probability)+' = '+pct(1-probability)+'.'
 ],note:'The first bit stays fixed. These bars predict the next step from here. Long-run frequencies concern many steps.'},
 values:[bit(state),'Try '+bit(to),'Record '+bit(next)],entries:[['Rule',method?'Gibbs':'Metropolis'],['Draw',draw],['Switch',pct(probability)],['Record',bit(next)]],
 steps:['Current weight '+b+' · alternative weight '+a,(method?'Conditional share = '+a+' / ('+a+' + '+b+')':'Acceptance = min(1, '+a+' / '+b+')')+' ≈ '+pct(probability),draw+(draw<probability?' < ':' ≥ ')+probability.toFixed(4)+' → record '+bit(next)],impact:'A repeat still contributes one visit. Removing repeats changes the observed proportions.'})
 if(reading)return reading
 return <div className="bench"><section><h3>Two bits · four states</h3>
 <p>Two machines each run (1) or stop (0). Matching states weigh 4, mismatches weigh 1. Divide each weight by 4 + 1 + 1 + 4 = 10 for the bars. A tap restarts the walk. Hold the first bit fixed to inspect one update.</p>
 <Bars labels={['00','01','10','11']} values={pairWeights.map(x=>x/10)} focus={state} pick={k=>{move(k);record([]);save('');pick(-1)}}/>
 {['Symmetric proposal','Gibbs redraw'].map((label,k)=><button key={k} aria-pressed={k===method} onClick={()=>select(k)}>{label}</button>)}
 <label>Hand-picked uniform (illustration only) {draw.toFixed(2)}<input type="range" min="0" max=".99" step=".01" value={draw} onChange={e=>choose(+e.target.value)}/></label>
 </section><section><h3>Which state enters the trace?</h3>
 <p>Current {state.toString(2).padStart(2,'0')} → try {to.toString(2).padStart(2,'0')}</p>
 <p className="readout">Change chance = {method?a+' / ('+a+' + '+b+')':'min(1, '+a+' / '+b+')'} = {pct(probability)}</p>
 <p>{method?'Gibbs chooses between both legal values. Their weights sum to '+(a+b)+'. A redraw may pick the original value.':'Metropolis proposes the opposite bit. Compare new weight with current weight. The reverse proposal is just as likely, so the proposal factors cancel.'}</p>
 <p>Draw {draw.toFixed(2)} {draw<probability?'is below':'meets or exceeds'} {probability.toFixed(2)}. Record {bit(next)} if you step now.</p>
 {previous&&previous.method!==method&&<p>The change chance went from {pct(previous.probability)} to {pct(probability)}. Switching rules changes the path through states. The four target weights stay fixed.</p>}
 {previous&&previous.draw!==draw&&<p>The draw changed from {previous.draw.toFixed(2)}. The chance of switching stays {pct(probability)}. Moving the draw across the cutoff changes only this one outcome.</p>}
 <p>Make one rejected proposal, then make a Gibbs update that changes the state. A single fixed coordinate cannot explore the full table. The station walk randomly selects which coordinate to change.</p>
 <button onClick={()=>{save(bit(state)+' → '+bit(next)+' because '+draw.toFixed(2)+(draw<probability?' < ':' ≥ ')+probability.toFixed(2));record([...visits.slice(-98),method*2+Number(next!==state)]);move(next)}}>Record draw</button>
 {last&&<p role="status">Last update · {last}. The equation above now starts at the recorded state.</p>}
 <p>{visits.slice(-5).map(v=>['Rejected · repeat','Accepted','Gibbs · same','Gibbs · moved'][v]).join(' → ')}</p>
 {visits.includes(0)&&visits.includes(3)&&<CountRepeats start={state>=2?3:0} choice={choice} pick={pick}/>}
 <Verify note="Time in a state includes rejections. Counting only moves distorts the target. Gibbs can redraw either admissible value." key={visits.length+'-'+choice} complete={complete} why={!visits.includes(0)?'Try leaving a high-weight state with a draw above the acceptance chance.':!visits.includes(3)?'Select Gibbs. A draw below its conditional change probability switches the bit.':choice<0?'Compare the five steps with the moves alone.':choice===0?'Counting changes measures destinations after a move. Which records show time spent waiting?':''}/>
 </section></div>
}
function Energy({complete}:ExerciseProps){
 const [penalty,set]=useDraft('Energy.penalty',0),[temp,heat]=useDraft('Energy.temp',1),[focus,pick]=useDraft('Energy.focus',0),[answer,choose]=useDraft('Energy.answer',-1)
 const costs=[0,penalty,penalty,0],p=weights(costs,temp)
 const previous=usePrior({penalty,temp,joint:p[3]})
 useElementary('energy',<>
  Mismatches cost {penalty}. At temperature {temp}, give each pair tickets worth exp(−cost / {temp}). Divide by all tickets to turn them into chances.
  <div className="tiny-cells">{p.map((v,i)=><span data-on={i===focus} key={i}>{bit(i)} · cost {costs[i]}<br/>{pct(v)}</span>)}</div>
  {previous&&<>Chance of 11 changed from {pct(previous.joint)} to {pct(p[3])}. </>}
  The two matching pairs still tie. Sampling allows a costly pair too. Minimizing picks only a cheapest pair.
 </>)
 const reading=useReading({title:'Which pair is most likely?',plot:{kind:'bars',label:'Pair probabilities',unit:'%',x:'State',labels:p.map((_,i)=>bit(i)),values:p.map(v=>100*v),range:[0,100],note:'Each bit marks a failure. Compare mismatches 01 and 10 with the aligned states.'},values:p.map((v,i)=>bit(i)+' · '+pct(v)),columns:2,entries:[['Mismatch cost',penalty],['Temperature',temp],['Both fail',pct(p[3])]],
 steps:['Costs in order 00, 01, 10, 11 · '+costs.join(', '),'Each mismatch has weight exp(−'+penalty+' / '+temp+') ≈ '+Math.exp(-penalty/temp).toFixed(4),'Total weight = 2 + 2 × exp(−'+penalty+' / '+temp+')','P(11) = 1 / total ≈ '+pct(p[3])],impact:'Higher mismatch cost favors agreement. Both matching pairs have the same weight.'})
 if(reading)return reading
 return <div className="bench"><section><h3>Two systems · 1 means failed</h3>
 <p>Try a shared power penalty for mismatches. This toy pair is separate from the station observations.</p>
 {[0,2,4].map(v=><button key={v} aria-pressed={penalty===v} onClick={()=>{choose(-1);set(v)}}>Mismatch +{v}</button>)}
 <label>Temperature {temp}<input type="range" min=".5" max="5" step=".5" value={temp} onChange={e=>heat(+e.target.value)}/></label>
 <Bars labels={['00','01','10','11'].map((s,k)=>s+' · E = '+costs[k])} values={p} focus={focus} pick={pick}/>
 </section><section><h3>From penalty to probability</h3>
 <p className="readout">exp(−{costs[focus]} / {temp}) = {Math.exp(-costs[focus]/temp).toFixed(3)}. Divide by Z = {(2+2*Math.exp(-penalty/temp)).toFixed(3)} → {pct(p[focus])}</p>
 <p>First failure {pct(p[2]+p[3])} · second failure {pct(p[1]+p[3])}. Both together {pct(p[3])}.</p>
 <details><summary>Build the normalizing sum</summary>
 <p>Convert each energy E to a positive weight with exp(−E/T). The negative sign gives a smaller weight to a larger penalty. Sum both matching weights and both mismatching weights.</p>
 <p>Z ≈ 1 + {Math.exp(-penalty/temp).toFixed(3)} + {Math.exp(-penalty/temp).toFixed(3)} + 1. Even though 11 always weighs one, its chance 1/Z depends on the other states.</p>
 <p>Fix the first bit at 1. Only 10 and 11 remain. A Gibbs update chooses 11 with probability 1 / (1 + exp(−{penalty}/{temp})) ≈ {pct(p[3]/(p[2]+p[3]))}.</p></details>
 {previous&&<p role="status">{previous.temp!==temp?'Temperature '+previous.temp+' → '+temp+'. '+(penalty?'Heating reduces the mismatch penalty relative to temperature. Cooling magnifies it.':'All energies are zero, so every weight stays one.'):'Mismatch penalty '+previous.penalty+' → '+penalty+'. Raising it suppresses 01 and 10 relative to 00 and 11.'} Joint failure {pct(previous.joint)} → {pct(p[3])}. Symmetry keeps each individual chance at 50%.</p>}
 <p>Introduce a positive penalty. What happens to joint outages compared with independent failures?</p>
 {['More frequent','Still 25%'].map((s,k)=><button key={k} aria-pressed={answer===k} onClick={()=>choose(k)}>{s}</button>)}
 <Verify note={'Mismatch cost '+penalty+', temperature '+temp+', joint failure '+pct(p[3])+' with equal margins.'} key={[answer,penalty,temp].join()} complete={complete} why={!penalty?'All weights are equal at zero penalty. Couple the pair first.':answer!==0?'Look at 11 alone. Keeping each margin at a half does not force the overlap to a quarter.':''}/>
 <details><summary>Why a sampler can get stuck</summary>00 and 11 are equally good global minima. A single bit flip must pass through a penalized state. At low temperature either valley can look like the only plausible one in a short run.</details>
 </section></div>
}
function Reserve({complete}:ExerciseProps){
 const [x,move]=useDraft('Reserve.x',.9),[risk,set]=useDraft('Reserve.risk',20),[answer,choose]=useDraft('Reserve.answer',-1)
 const loss=(v:number)=>20*v*v+risk*(1-v)**2
 const slope=40*x-2*risk*(1-x)
 const before=usePrior({x,risk,loss:loss(x),slope})
 const optimum=risk/(20+risk)
 const candidates=Array.from({length:11},(_,i)=>i/10)
 const minimum=Math.min(...candidates.map(loss))
 const curve:PlotData={kind:'line',x:'Reserve (%)',label:'Expected cost',unit:'dollars',labels:candidates.map(v=>String(Math.round(v*100))),values:candidates.map(loss),range:[0,60],note:'The line joins feasible choices on the tenths grid. Read the cost vertically. A downward slope favors more reserve.'}
 const reading=useReading({title:'How much reserve is enough?',plot:curve,values:['Spend $'+(20*x*x).toFixed(2),'Risk $'+(risk*(1-x)**2).toFixed(2)],entries:[['Reserve',x],['Risk price',risk],['Expected cost','$'+loss(x).toFixed(2)]],
 steps:['Cost = 20 × '+x+'² + '+risk+' × (1 − '+x+')² ≈ $'+loss(x).toFixed(2),'Slope = 40 × '+x+' − 2 × '+risk+' × (1 − '+x+') ≈ '+slope.toFixed(3),'Zero slope at '+risk+' / (20 + '+risk+') ≈ '+optimum.toFixed(3),'Best cost on the tenths grid = $'+minimum.toFixed(2)],impact:'The continuous minimum can fall between allowed choices. Compare feasible neighbors.'})
 if(reading)return reading
 return <div className="bench"><section><h3>Minimize expected loss in dollars</h3>
 <p>Raise the damage estimate. Does the bottom of the curve move toward a larger or smaller reserve?</p>
 {[20,60].map(r=><button key={r} aria-pressed={risk===r} onClick={()=>set(r)}>Damage ${r}</button>)}
 <ReadingPlot model={curve} selected={Math.round(10*x)} onPick={i=>move(candidates[i])}/>
 <div aria-label="Reserve choices in percent">{candidates.map((v,i)=><button key={i} aria-label={'Reserve '+i*10+'%'} aria-pressed={Math.abs(x-v)<.01} onClick={()=>move(v)}>{i*10}%</button>)}</div>
 <p>Reserve fraction (%) · selected cost ${loss(x).toFixed(2)}</p>
 <p>Reserve cost $20 × {x}² = ${(20*x*x).toFixed(2)}. Remaining damage ${risk} × (1 − {x})² = ${(risk*(1-x)**2).toFixed(2)}. Add both amounts.</p>
 {before&&<p role="status">{before.risk!==risk?'Damage at zero reserve changed from $'+before.risk+' to $'+risk+'. Only the uncovered term changes at this reserve.':'Reserve changed from '+pct(before.x)+' to '+pct(x)+'. More reserve raises the first term but lowers the second.'} Total ${before.loss.toFixed(2)} → ${loss(x).toFixed(2)}. Slope {before.slope.toFixed(1)} → {slope.toFixed(1)}.</p>}
 <details><summary>Compare continuous and discrete solutions</summary>
 <p>Set the slope to zero. Rearrange 40x = 2R(1−x) to get x = R/(20+R) = {risk}/(20+{risk}) = {pct(optimum)}. With positive curvature this gives the lowest continuous cost, ${loss(optimum).toFixed(2)}.</p>
 <p>Check every allowed bar. {candidates.filter(v=>Math.abs(loss(v)-minimum)<1e-8).map(v=>pct(v)+' costs $'+loss(v).toFixed(2)).join(' and ')}. {risk===60?'Two feasible settings tie because the optimum lies halfway between them.':'The optimum lies on the grid.'}</p></details>
 </section><section><h3>Which way is downhill?</h3>
 <p className="readout">40 × {x} − 2 × {risk} × (1 − {x}) = {slope.toFixed(1)} dollars per unit reserve</p>
 <p>Choose a nonflat point and predict a small improvement.</p>
 {['Reduce reserve','Increase reserve'].map((s,k)=><button key={k} aria-pressed={answer===k} onClick={()=>choose(k)}>{s}</button>)}
 {answer>=0&&<p>A small step costs ${loss(Math.min(1,Math.max(0,x+(answer?.01:-.01)))).toFixed(2)}.</p>}
 <Verify note={'At reserve '+pct(x)+' and damage $'+risk+', slope '+slope.toFixed(2)+' dollars per unit reserve.'} key={[x,risk,answer].join()} complete={complete} why={Math.abs(slope)<1e-8?'This point is stationary. Select a different point.':answer!==Number(slope<0)?'Positive slope means moving right raises cost. Negative slope means it lowers cost.':''}/>
 </section></div>
}
export const practice={foundations:Freight,distributions:Tails,chains:Walk,energy:Energy,decisions:Reserve}
