import type {Outcome} from './trials'

type Goal=[task:string,ok:boolean,hint:string]
export function investigate(id:string,t:number,c:any,old:any,out:Outcome):Goal{
 if(!old)return ['Pin a baseline before changing the model.',false,'Choose Pin A to preserve the starting configuration.']
 const stats=out?.stats||{},mass=out?.bars?.[0]||[]
 const change=(key:string)=>old[key]!==c[key]
 const same=(...keys:string[])=>keys.every(k=>!change(k))
 const oneGate=(name:string)=>c.gates.length===1&&c.gates[0][0]===name
 const distinct=JSON.stringify(c.gates)!==JSON.stringify(old.gates)||change('initial')
 if(id==='sampling'){
  if(t===1)return ['Make a conditional match at least 90% likely.',change('weight')&&c.weight/(c.weight+1)>=.9,'Compare the agreement weight with the single unit of disagreement.']
  if(t===2)return ['Soften a sticky center so at least half of exit proposals are accepted.',change('weight')&&1/c.weight>=.5,'A proposal leaving a high-weight center faces a small weight ratio.']
  return ['Reduce voluntary waiting, discard an initial segment and retain at least 300 draws.',c.wait<old.wait&&c.burn>0&&c.burn<=100,'Burn-in alone cannot make the transition rule move faster.']
 }
 if(id==='builder'){
  if(t===0)return ['Use one PNOT to produce two equally likely outputs.',distinct&&oneGate('PNOT')&&mass.filter(x=>x===.5).length===2,'Split mass evenly between doing nothing and flipping.']
  if(t===1)return ['Find a starting pair that a certain PSWAP actually changes.',distinct&&oneGate('PSWAP')&&mass[c.initial]===0,'Swapping equal bits has no visible effect.']
  if(t===2)return ['From 10, use one certain PNOT and one certain PSWAP to finish at 00.',distinct&&c.initial===2&&c.gates.length===2&&c.gates.every(g=>g[1]===1)&&new Set(c.gates.map(g=>g[0])).size===2&&c.gates.every(g=>g[0]!=='PCNOT')&&mass[0]===1,'Trace which wire holds the one when PNOT is applied.']
  return ['Spread exact mass over all four outputs.',distinct&&mass.length===4&&mass.every(x=>x>0),'Try two nontrivial branching probabilities with a swap between flips.']
 }
 if(id==='energy'){
  if(t===0)return ['Start descent in the basin reaching the global minimum within 0.01.',change('start')&&Number(stats['Descent mean best'])<=Number(stats['Exact minimum'])+.01,'The left valley is deeper. Compare its value with the exact minimum.']
  if(t===1)return ['Keep a right-valley start and raise the chance of accepting uphill moves. Compare at least 30 trials.',c.start>.15&&c.temperature>old.temperature&&c.trials>=30&&same('start','seed'),'Use matched starts. A positive temperature allows uphill proposals but never guarantees escape.']
  if(t===2)return ['Design a cooling run whose unit uphill acceptance starts above half and ends below 1%.',change('temperature')&&Math.exp(-1/c.temperature)>.5&&Math.exp(-c.iterations/c.temperature)<.01,'The last temperature equals the starting temperature divided by the step count.']
  return [t===3?'Construct a minimum-energy ring before sampling.':'Choose a maximum cut as the starting partition.',change('bits')&&out?.lines.Cooling[0]===stats['Exact minimum'],t===3?'An edge rewards identical signs.':'Alternate around the square. A triangle prevents cutting every edge.']
 }
 if(id==='budget'){
  const p=c.deadline/100
  if(t===0)return ['Find a deadline that maximizes sampling variance.',change('deadline')&&p*(1-p)>=.25,'Equal hit and miss probabilities make an individual vote most variable.']
  if(t===1)return ['Halve theoretical SE at a fixed deadline.',same('deadline')&&c.n>=4*old.n,'SE scales inversely with the square root of sample size. Start with a small baseline.']
  if(t===2)return ['Use a sample count that is not a multiple of 100. Align a new deadline with a stratum boundary, so stratified hits are exact.',change('deadline')&&c.n%100!==0&&Number.isInteger(c.deadline*c.n/100),'Multiply the success fraction by the number of equal slices. At an integer boundary no slice straddles the cutoff.']
  return ['Plan at least 20 batches with worst-case SE at most two points per batch.',(change('budget')||change('n'))&&Math.floor(c.budget/c.n)>=20&&.5/Math.sqrt(c.n)<=.02,'Increase the batch size for precision. Divide the total budget by that size to check repetitions.']
 }
 if(t===0)return ['Replace an entry so its updated value is below every original entry.',change('gain')&&Number(stats['Selected value'])<0,'The smallest original entry is zero.']
 if(t===1)return ['Raise the threshold while preserving agreement between loop and mapped rows.',c.p>old.p&&same('seed','n')&&Number(stats['Maximum gap'])<1e-6,'Hold the draws fixed. Only the comparison threshold should change.']
 if(t===2)return ['Find a descending point where the manual and automatic slopes agree.',change('x')&&Number(stats['Automatic slope'])<0&&Math.abs(Number(stats['Manual slope'])-Number(stats['Automatic slope']))<1e-5,'Look near zero, where the negative linear term dominates the derivative.']
 if(t===3)return ['Change array length at fixed gain and collect a complete timing breakdown.',change('size')&&same('gain')&&['Compile ms','First call ms','Repeat median ms'].every(k=>Number.isFinite(stats[k])),'Shape can affect compilation. Runtime ordering is not graded.']
 return ['Resample with a new root seed while preserving exact within-run replay.',change('seed')&&same('noise','n')&&stats['Replay max error']===0,'Changing noise rescales the sample. Change the seed and check the replay error.']
}
