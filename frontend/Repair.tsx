import {useState} from 'react'

type Drill=[string,string[],number[],string,string]
const exercises:Record<string,Drill[]>={
 axes:[
  ['Two days, three cups per day. Tap every cup on day two.',['1A','1B','1C','2A','2B','2C'],[3,4,5],'Read across a row to stay on one day.','Two rows of three give shape (2, 3). The row index changes down the table.'],
  ['Keep cup B across all days.',['1A','1B','1C','2A','2B','2C'],[1,4],'Keep the letter fixed.','A column fixes the cup. A row fixes the day.']],
 alignment:[
  ['Add [0, 2, 0] to each row. Select all changed values.',['3','4','5','6','7','8'],[1,4],'Align the three offsets with the three columns.','4 + 2 = 6 and 7 + 2 = 9. Both use the middle entry.'],
  ['Now use a column of offsets, 0 above 2. Which entries change?',['3','4','5','6','7','8'],[3,4,5],'A column of offsets supplies one correction per row.','The second row receives +2 at all three positions.']],
 groups:[
  ['Keep one total per sensor A, B, C. Select the readings for B.',['A₀','B₀','C₀','A₁','B₁','C₁'],[1,4],'Keep the letter, vary the day.','Day disappears when we add down the table. Sensors remain.'],
  ['Keep one total per day instead. Select all inputs to day 0.',['A₀','B₀','C₀','A₁','B₁','C₁'],[0,1,2],'Look for the same subscript.','Sensor disappears. The two outputs are the two days.']],
 population:[
  ['One alarm was heard. Keep the whole comparison group.',['Fault · alarm','Fine · alarm','Fault · quiet','Fine · quiet'],[0,1],'Keep false alarms too.','The alarm is known. The actual equipment status is unknown.'],
  ['Reverse the question. Among actual faults, how often was there an alarm? Select the base.',['Fault · alarm','Fine · alarm','Fault · quiet','Fine · quiet'],[0,2],'Fault is now the known condition.','Among faults includes silent misses. The base changes when the question reverses.']],
 repeat:[
  ['At A of weight 4, propose B of weight 1. Draw 0.8. What goes in the trace?',['A','B','Nothing'],[0],'Compare 0.8 with 1/4.','Reject B and record A. A rejection still uses one step.'],
  ['From A, reject B twice, then move to B. Select all steps spent at A.',['Step 1','Step 2','Step 3'],[0,1],'Write the state after each attempt.','A, A, B gives 2/3 at A. Saving only moves would give 0/1.']],
 mass:[['Allocate four tickets. Which sets make a full distribution?',['1, 2, 1','1, 1, 1','0, 4, 0'],[0,2],'Zero is allowed. Check the total.','Dividing each count by four gives a total probability of one only for the first and last sets.']],
 flow:[['Which arrows bring mass into B?',['A → B','B → A','B → B'],[0,2],'Read the destination first.','Add the contribution from each source ending at B.']],
 slope:[['At x = −1 on y = x² which small step goes downhill?',['Left','Right'],[1],'Which way is closer to zero?','Moving right lowers the height. The slope is −2 even though the height is 1.']],
 products:[['Pair [2, 3] with [4, 5]. Select the products for their dot product.',['2 × 4','3 × 4','3 × 5'],[0,2],'Match positions.','8 + 15 = 23. Each position contributes once.']],
 sampling:[['Which changes reduce sampling error with an unchanged model?',['More fresh trials','Replay one draw','Copy the output'],[0],'Copies repeat the same information.','Four times as many independent trials halve the error scale.']],
 factors:[['Weights are 2 and 6. Which denominator makes the probabilities add to one?',['2','6','8'],[2],'Sum every weight.','2/8 + 6/8 = 1. The largest weight alone misses some outcomes.']],
 gates:[['Select paths that turn a zero into one.',['Flip, hold','Flip, flip','Hold, flip'],[0,2],'Two flips cancel.','Add both paths with exactly one flip.']],
 program:[['For y = x² + 4, which branches change with x?',['x²','4'],[0],'A constant keeps its value.','Only the square contributes slope. Adding four changes height.']],
 decision:[['Loss is $20 with probability 1/4. Which price breaks even?',['$4','$5','$20'],[1],'Average over four equally likely cases.','One $20 loss in four cases gives an expected $5 per case.']]
}
const focused:Record<string,Drill[]>={
 'index-0':[['A shelf has three positions. Select all legal nonnegative indices.',['0','1','2','3'],[0,1,2],'Include the first position, zero.','The size is three. The largest index is one less.']],
 'expand-0':[['Add offsets to a table (4, 2). Which vectors align with its last axis?',['(4,)','(2,)','(3,)','(1,)'],[1,3],'Compare the rightmost sizes first.','Length two matches. A singleton stretches across both columns.']],
 'products-1':[['For [2, 3] times a column [4, 1], pick all terms in the matrix product.',['2 × 4','2 × 1','3 × 4','3 × 1'],[0,3],'Match positions before adding.','Two contributions give 8 + 3 = 11. A cellwise product keeps them separate.']],
 'gradients-2':[['Slide from x = 1 on y = x². Which landing points are lower?',['−1','0','−2','0.5'],[1,3],'Compare absolute distances from zero.','Crossing to −1 keeps the height at one. Moving to −2 raises it to four.']],
 'pairs-0':[['Two readings are both below their own means. What sign does their product of deviations have?',['Positive','Zero','Negative'],[0],'Try (−2) × (−3).','Both departures have the same sign. The product is +6.']],
 'pairs-1':[['X is equally likely to be −1, 0 or 1. If X is known to be 0, which Y = X² values remain possible?',['0','1'],[0],'Square only the retained X.','Originally Y could be 1. Conditioning rules that out even though covariance is zero.']],
 'spread-0':[['Pick each sample with no spread.',['4, 4','0, 1','0, 0','−1, 1'],[0,2],'Check distance from each sample’s own mean.','A constant sample has zero squared deviations, even around a nonzero mean.']],
 'signals-0':[['A signal is observed in 1 of 4 faults and 1 of 4 healthy units. How will the odds change?',['Rise','Stay the same','Fall'],[1],'Compare the signal under both explanations.','Each group loses the same fraction. The ratio stays unchanged.']],
 'programs-0':[['A draw is a function of a key. Which calls reproduce draw(k) in the same environment?',['draw(k)','draw(k) again','draw(fresh key) by design'],[0,1],'No hidden counter advances.','A fresh key is for a fresh draw. Coincidences are possible but a repeat is not guaranteed.']],
 'wires-0':[['In 01 the right bit controls the left. Select the result of an active controlled flip.',['00','01','10','11'],[3],'The right bit is one and stays one.','The left bit toggles from zero to one, giving 11.']],
 'traces-0':[['Keep the right bit zero. Select the allowed states.',['00','01','10','11'],[0,2],'Ignore the bit being updated.','00 and 10 form the conditional slice. Their weights determine the draw.']],
 'chains-0':[['For symmetric proposals from weight 2 to weight 8, which probability is valid?',['4','1','0.25'],[1],'A probability cannot exceed one.','The ratio is four. Capping it at one always accepts this uphill move in weight.']],
 'samples-0':[['Keep the successful deliveries. Each needs at least 2 boxes and at most 1 hour.',['2 boxes · 1 h','3 boxes · 2 h','1 box · 1 h','3 boxes · 1 h'],[0,3],'Both inequalities must hold.','Exactly on the boundary still counts.']]
}
export function Repair({skill,task,reason,finish}:{skill:string,task:string,reason:string,finish:()=>void}){
 const steps=focused[task]||exercises[skill]||exercises.axes
 const [k,step]=useState(0),[picked,pick]=useState<number[]>([]),[checked,check]=useState(false)
 const [prompt,labels,answer,hint,why]=steps[k]
 const ok=answer.length===picked.length&&answer.every(i=>picked.includes(i))
 return <section className="cq-repair"><small>Guided pause · {k+1} / {steps.length}</small>
 <p>Let’s check {reason||'a simpler example'}. Your original board is waiting.</p><h2>{prompt}</h2>
 <div className="cq-cells" style={{gridTemplateColumns:'repeat('+(labels.length===6?3:2)+',1fr)'}}>
 {labels.map((s,i)=><button key={i} aria-pressed={picked.includes(i)} onClick={()=>{check(false);pick(picked.includes(i)?picked.filter(j=>j!==i):[...picked,i])}}>{s}</button>)}</div>
 {checked&&<p role="status">{ok?why:hint}</p>}
 <div className="cq-row"><button onClick={finish}>Return to problem</button>
 {checked&&ok?k+1<steps.length?<button className="cq-main" onClick={()=>{step(k+1);check(false);pick([])}}>Try the contrast</button>:<b>Ready to retry</b>:
 <button className="cq-main" onClick={()=>check(true)}>Check this step</button>}</div></section>
}
