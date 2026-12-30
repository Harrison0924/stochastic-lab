import {Pair,bits,system,sum} from './equipment'
import type {Change} from './VisualMath'

const percent=(x:number)=>(x*100).toFixed(2)+'%'
const compare=(a:number,b:number)=>percent(a)+' → '+percent(b)
const labels={a:'A down without shock',b:'B down without shock',shock:'Common shock',fail:'Daily failure',repair:'Daily repair',hit:'Alarm if down',falseAlarm:'Alarm if running',sensor:'Sensor parent',signal:'Observation',n:'Histories',source:'Population source',days:'Days ahead',seed:'Random seed',counts:'Survey counts'}

// Compare complete snapshots only when the edit has a single identifiable cause.
export function pumpFeedback(before:Pair,after:Pair):Change|undefined{
 const changed=(Object.keys(after) as (keyof Pair)[]).filter(k=>JSON.stringify(before[k])!==JSON.stringify(after[k]))
 if(changed.length!==1)return
 const k=changed[0]
 if(!(k in labels))return
 const unit=['a','b','shock','fail','repair','hit','falseAlarm'].includes(k)?'%':''
 const what=labels[k]+' · '+before[k]+unit+' → '+after[k]+unit
 const a=system(before),b=system(after)
 const risk='Day '+after.days+' outage '+compare(a.final[3],b.final[3])+'.'
 if(k==='n'||k==='seed'){
  const se=(n:number)=>Math.sqrt(b.final[3]*(1-b.final[3])/n)
  return {what,where:'Expected sampling spread '+compare(se(before.n),se(after.n))+'.',
   why:k==='seed'?'A new stream selects new histories. Equal counts can still occur.':'For independent histories the standard error is √(p(1−p)/n). Quadrupling n halves it. The same seed reuses the shorter batch as a prefix.',
   fixed:'Exact risk stays '+percent(b.final[3])+'. Extra draws cannot fix wrong assumptions.',
   next:'Compare another seed. Even a larger batch can land farther from the exact risk.'}
 }
 if(k==='days'||k==='fail'||k==='repair')return {what,where:'Final risk '+compare(a.final[3],b.final[3])+'.',
  why:k==='days'?'Each extra day multiplies the previous distribution by the same transition table. Recovery can outweigh new failures.':
  'From '+(k==='fail'?'00':'11')+', the next chance of 11 goes '+compare(a.rows[k==='fail'?0:3][3],b.rows[k==='fail'?0:3][3])+'. Without a shock, '+(k==='fail'?'both running pumps must fail.':'both down pumps must remain down.'),
  fixed:'The alarm still gives '+percent(b.posterior[3])+' at day zero.',next:'Compare the first step with the last before scheduling a crew.'}
 if(['signal','hit','falseAlarm','sensor'].includes(k)){
  const marginal=(x:number[])=>x[1]+x[3]
  return {what,where:'Updated 11 '+compare(a.posterior[3],b.posterior[3])+'. B down '+compare(marginal(a.posterior),marginal(b.posterior))+'.',
   why:after.sensor==='off'||after.signal==='none'?'No observation is applied. All four weights are unchanged.':
   'The selected report weights 11 by '+percent(b.likelihood[3])+'. Divide by the combined report probability '+percent(sum(b.raw))+'. '+(after.sensor==='A'&&after.source==='rates'&&after.shock===0?'Independent failures leave B unchanged.':'An informative sensor can also shift the other pump through dependence.'),
   fixed:'Prior 11 stays '+percent(b.prior[3])+'. '+risk,next:'Make the two alarm rates equal and inspect the posterior.'}
 }
 const c=after.shock/100
 const why=after.source==='table'?(k==='shock'?'Only future transitions use the shock here.':'Divide every count by '+sum(after.counts)+'. A transfer keeps the total fixed. Adding one day also changes the denominator.'):
 after.source==='grid'?'Average the joint law over calibration weights. Shock affects the weights as well as the law.':
 'P(11) = '+c+' + '+(1-c).toFixed(2)+' × '+after.a/100+' × '+after.b/100+'. '+(c?'A power loss can disable both. Only the remaining days use independent failure rates.':'No shared shock remains. Multiply the individual failure probabilities.')
 return {what,where:'Prior 11 '+compare(a.prior[3],b.prior[3])+'. '+risk,why,
  fixed:'Sensor quality and the calibration log stay fixed.',next:'Inspect '+bits[3]+' in Evidence before choosing protection.'}
}
