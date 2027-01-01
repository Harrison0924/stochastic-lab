import {Elementary} from './Elementary'
import {useState} from 'react'

type Drill=[string,string[],number[],string,string]
const exercises:Record<string,Drill[]>={
 axes:[
  ['Each day has cups A, B and C. Select all three cups from day 2.',['1A','1B','1C','2A','2B','2C'],[3,4,5],'Read across a row to stay on one day.','Two rows of three give shape (2, 3). The row index changes down the table.'],
  ['Now select cup B on both days.',['1A','1B','1C','2A','2B','2C'],[1,4],'Keep the letter fixed.','A column fixes the cup. A row fixes the day.']],
 alignment:[
  ['Add 0, 2 and 0 across each row, in order. Select every number that changes.',['3','4','5','6','7','8'],[1,4],'Align the three offsets with the three columns.','4 + 2 = 6 and 7 + 2 = 9. Both use the middle entry.'],
  ['Now add 0 to the first row and 2 to the second. Select all numbers that change.',['3','4','5','6','7','8'],[3,4,5],'A column of offsets supplies one correction per row.','The second row receives +2 at all three positions.']],
 groups:[
  ['Each letter names a sensor. The small number is the day. Which readings go into the total for sensor B?',['A₀','B₀','C₀','A₁','B₁','C₁'],[1,4],'Keep the letter, vary the day.','Day disappears when we add down the table. Sensors remain.'],
  ['Now find one total per day. Which readings belong to day 0?',['A₀','B₀','C₀','A₁','B₁','C₁'],[0,1,2],'Look for the same small number, called a subscript.','Sensor disappears. The two outputs are the two days.']],
 population:[
  ['An alarm sounded. Select every group to count when finding the chance of a fault after an alarm.',['Fault · alarm','Fine · alarm','Fault · quiet','Fine · quiet'],[0,1],'Keep false alarms too.','The alarm is known. The actual equipment status is unknown.'],
  ['Now we know there was a fault. To find how often faults trigger alarms, which groups should we divide by?',['Fault · alarm','Fine · alarm','Fault · quiet','Fine · quiet'],[0,2],'Fault is now the known condition.','Among faults includes silent misses. The base changes when the question reverses.']],
 repeat:[
  ['You are at A. A move to B has a 1 in 4 chance of passing. Accept if the draw is below 0.25. You draw 0.8. What goes in the record?',['A','B','Nothing'],[0],'Compare 0.8 with 1/4.','Reject B and record A. A rejection still uses one step.'],
  ['Start at A. Two moves to B fail. The third works. Select every step that ends at A.',['Step 1','Step 2','Step 3'],[0,1],'Write the state after each attempt.','A, A, B gives 2/3 at A. Saving only moves would give 0/1.']],
 mass:[['Share four tickets between three prizes. Select every row that uses exactly four tickets.',['1, 2, 1','1, 1, 1','0, 4, 0'],[0,2],'Zero is allowed. Check the total.','Dividing each count by four gives a total probability of one only for the first and last sets.']],
 flow:[['Which arrows end in B, including any that start there?',['A → B','B → A','B → B'],[0,2],'Read the destination first.','Add the contribution from each source ending at B.']],
 slope:[['You are at x = −1 on the curve y = x². Which small step lowers y?',['Left','Right'],[1],'Which way is closer to zero?','Moving right lowers the height. The slope is −2 even though the height is 1.']],
 products:[['To find the dot product of [2, 3] and [4, 5], which products should you add?',['2 × 4','3 × 4','3 × 5'],[0,2],'Match positions.','8 + 15 = 23. Each position contributes once.']],
 sampling:[['Keep the same model. Which change usually makes an estimate vary less from run to run?',['More fresh trials','Replay one draw','Copy the output'],[0],'Copies repeat the same information.','Four times as many independent trials halve the error scale.']],
 factors:[['The only weights are 2 and 6. What should you divide both by so the chances add to 1?',['2','6','8'],[2],'Sum every weight.','2/8 + 6/8 = 1. The largest weight alone misses some outcomes.']],
 gates:[['Start at 0. A flip changes the bit and a hold leaves it alone. Which paths end at 1?',['Flip, hold','Flip, flip','Hold, flip'],[0,2],'Two flips cancel.','Add both paths with exactly one flip.']],
 program:[['In y = x² + 4, which part depends on x?',['x²','4'],[0],'A constant keeps its value.','Only the square contributes slope. Adding four changes height.']],
 decision:[['You pay $20 on one claim in four and $0 otherwise. What fee per claim covers the average payout?',['$4','$5','$20'],[1],'Average over four equally likely cases.','One $20 loss in four cases gives an expected $5 per case.']]
}
const focused:Record<string,Drill[]>={
 'index-0':[['Count three shelf positions starting at zero. Select every position number you can use.',['0','1','2','3'],[0,1,2],'Include the first position, zero.','The size is three. The largest index is one less.']],
 'expand-0':[['A table has 4 rows and 2 columns. Which vector shapes can you add across its rows using broadcasting?',['(4,)','(2,)','(3,)','(1,)'],[1,3],'Compare the rightmost sizes first.','Two entries match the two columns. One entry can serve both columns.']],
 'products-1':[['Multiply the row [2, 3] by the column [4, 1]. Which two products make up the result?',['2 × 4','2 × 1','3 × 4','3 × 1'],[0,3],'Match positions before adding.','Two contributions give 8 + 3 = 11. A cellwise product keeps them separate.']],
 'gradients-2':[['At x = 1 the height y = x² is 1. Which new x values give a lower height?',['−1','0','−2','0.5'],[1,3],'Compare absolute distances from zero.','Crossing to −1 keeps the height at one. Moving to −2 raises it to four.']],
 'pairs-0':[['Both readings are below average. Subtract each reading’s average from that reading. What sign do you get when you multiply the two differences?',['Positive','Zero','Negative'],[0],'Try (−2) × (−3).','Both departures have the same sign. The product is +6.']],
 'pairs-1':[['X can be −1, 0 or 1 with equal chances. You learn that X is 0. Which values of Y = X² are still possible?',['0','1'],[0],'Square only the retained X.','Originally Y could be 1. Conditioning rules that out even though covariance is zero.']],
 'spread-0':[['Select every pair where neither value differs from the average.',['4, 4','0, 1','0, 0','−1, 1'],[0,2],'Check distance from each sample’s own mean.','A constant sample has zero squared deviations, even around a nonzero mean.']],
 'signals-0':[['A light flashes on 1 in 4 faulty units and 1 in 4 working units. After a flash, how do the odds of a fault change?',['Rise','Stay the same','Fall'],[1],'Compare the signal under both explanations.','Each group loses the same fraction. The ratio stays unchanged.']],
 'programs-0':[['The key k sets the random sequence. Keep the same program and settings. Which calls are guaranteed to repeat draw(k)?',['draw(k)','draw(k) again','draw(fresh key) by design'],[0,1],'No hidden counter advances.','A fresh key is for a fresh draw. Coincidences are possible but a repeat is not guaranteed.']],
 'wires-0':[['Start at 01. This time the right bit controls the left. The gate acts and flips the left bit if the right is 1. Which pair comes out?',['00','01','10','11'],[3],'The right bit is one and stays one.','The left bit toggles from zero to one, giving 11.']],
 'traces-0':[['The right bit must stay at 0. Which pairs can you still use?',['00','01','10','11'],[0,2],'Ignore the bit being updated.','00 and 10 form the conditional slice. Their weights determine the draw.']],
 'chains-0':[['The forward and reverse steps are equally likely to be proposed. In Metropolis, what is the chance of accepting a step from weight 2 to weight 8?',['4','1','0.25'],[1],'A probability cannot exceed one.','The ratio is 8 ÷ 2 = 4. We use the smaller of 4 and 1, so this move always passes.']],
 'samples-0':[['Select all trips that deliver 2 or more boxes in 1 hour or less.',['2 boxes · 1 h','3 boxes · 2 h','1 box · 1 h','3 boxes · 1 h'],[0,3],'Check both the box count and the time for each trip.','Exactly on the boundary still counts.']]
}
export function Repair({skill,task,reason,finish}:{skill:string,task:string,reason:string,finish:()=>void}){
 const steps=focused[task]||exercises[skill]||exercises.axes
 const [k,step]=useState(0),[picked,pick]=useState<number[]>([]),[checked,check]=useState(false)
 const [prompt,labels,answer,hint,why]=steps[k]
 const ok=answer.length===picked.length&&answer.every(i=>picked.includes(i))
 return <section className="cq-repair"><small>Guided pause · {k+1} / {steps.length}</small>
 <p>Let’s check {reason||'a simpler example'}. Your original board is waiting.</p><Elementary topic={task.split('-')[0]}/><h2>{prompt}</h2>
 <div className="cq-cells" style={{gridTemplateColumns:'repeat('+(labels.length===6?3:2)+',1fr)'}}>
 {labels.map((s,i)=><button key={i} aria-pressed={picked.includes(i)} onClick={()=>{check(false);pick(picked.includes(i)?picked.filter(j=>j!==i):[...picked,i])}}>{s}</button>)}</div>
 {checked&&<p role="status">{ok?why:hint}</p>}
 <div className="cq-row"><button onClick={finish}>Return to problem</button>
 {checked&&ok?k+1<steps.length?<button className="cq-main" onClick={()=>{step(k+1);check(false);pick([])}}>Try the contrast</button>:<b>Ready to retry</b>:
 <button className="cq-main" onClick={()=>check(true)}>Check this step</button>}</div></section>
}
