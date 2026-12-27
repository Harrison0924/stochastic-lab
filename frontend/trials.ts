export function randomStream(seed:number){
 let x=seed>>>0
 return ()=>{
  x=(x+0x6D2B79F5)>>>0
  let t=Math.imul(x^(x>>>15),1|x)
  t^=t+Math.imul(t^(t>>>7),61|t)
  return ((t^(t>>>14))>>>0)/4294967296
 }
}
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0)
const avg=(a:number[])=>sum(a)/a.length
const series=(n:number,f:(i:number)=>number)=>Array.from({length:n},(_,i)=>f(i))
const frequency=(a:number[],n:number)=>series(n,i=>a.filter(x=>x===i).length/a.length)
export const rounded=(x:number)=>Number.isFinite(x)?+x.toPrecision(5):'undefined'
export type Outcome={x?:number[],paths?:number[][],lines:Record<string,number[]>,axis:string,stats:Record<string,number|string>,bars?:number[][],labels?:string[],steps?:number[][]}
export function sampling(tab,c,rnd):Outcome{
 const gibbs=tab===1,mh=tab===2
 const weights=gibbs?[c.weight,1,1,c.weight]:[1,1,mh?c.weight:1,1,1]
 const target=weights.map(w=>w/sum(weights))
 let state=0,accepted=0
 const trace=series(400,()=>{
  if(gibbs){
   const left=rnd()<.5,other=left?state%2:state>>1
   const bit=rnd()<c.weight/(1+c.weight)?other:1-other
   state=left?2*bit+other:2*other+bit
  }else{
   const proposal=(!mh&&rnd()<c.wait)?state:Math.min(4,Math.max(0,state+(rnd()<.5?-1:1)))
   if(rnd()<weights[proposal]/weights[state]){state=proposal;accepted++}
  }
  return state
 })
 const kept=trace.slice(tab===3?c.burn:0)
 const x=kept.slice(1),y=kept.slice(0,-1),mx=avg(x),my=avg(y)
 const corr=sum(x.map((v,i)=>(v-mx)*(y[i]-my)))/Math.sqrt(sum(x.map(v=>(v-mx)**2))*sum(y.map(v=>(v-my)**2)))
 const lines:Record<string,number[]>={[gibbs?'Bits as 2L + R':'Walk']:trace}
 if(!tab)lines.Fresh=series(400,()=>Math.floor(rnd()*5))
 return {axis:'Draw → state',lines,bars:[target,frequency(kept,target.length)],labels:gibbs?['00','01','10','11']:['0','1','2','3','4'],
 stats:{Kept:kept.length,'Lag 1':rounded(corr),...(mh?{'Accepted (includes wall stays)':accepted/400}:{})}}
}
export const maps={PNOT:[2,3,0,1],PSWAP:[0,2,1,3],PCNOT:[0,1,3,2]}
export function builder(tab,c,rnd):Outcome{
 let mass=series(4,i=>Number(i===c.initial)),states=series(1000,()=>c.initial)
 const steps=[mass]
 for(const [gate,p] of c.gates){
  const dest=maps[gate],next=[0,0,0,0]
  mass.forEach((v,i)=>{next[i]+=(1-p)*v;next[dest[i]]+=p*v})
  mass=next;steps.push(mass)
  states=states.map(i=>rnd()<p?dest[i]:i)
 }
 const labels=['00','01','10','11']
 return {axis:'Gate number → exact probability',lines:Object.fromEntries(labels.map((s,i)=>[s,steps.map(row=>row[i])])),steps,bars:[mass,frequency(states,4)],labels,stats:{Draws:1000,'Total mass':rounded(sum(mass))}}
}
export function energy(tab,c,rnd):Outcome{
 const discrete=tab>=3
 const edges=[[0,1],[1,2],[2,3],[3,0]]
 if(tab===4)edges.push([0,2])
 function cost(x:number){
  if(!discrete)return (x*x-1)**2+.2*(3*x-x**3)
  return sum(edges.map(([i,j])=>(((x>>i)^(x>>j))&1)?tab===4?-1:1:tab===4?0:-1))
 }
 const optimum=discrete?Math.min(...series(16,cost)):cost(-1)
 const stats:Outcome['stats']={'Exact minimum':rounded(optimum)}
 const paths:number[][]=[]
 const lines:Outcome['lines']={}
 for(const method of tab===0?['Descent']:tab===1?['Descent','Search']:['Cooling']){
  const start=performance.now()
  const scores=series(c.trials,i=>{
   let x=discrete?c.bits:c.start,best=cost(x)
   const path=[best],positions=[x]
   for(let j=0;j<c.iterations;j++){
    const temp=method==='Cooling'?c.temperature*(1-j/c.iterations):c.temperature
    const next=method==='Descent'?x-.04*(x*x-1)*(4*x-.6):discrete?x^(1<<Math.floor(rnd()*4)):Math.max(-2,Math.min(2,x+2*rnd()-1))
    const d=cost(next)-cost(x)
    if(d<=0||rnd()<Math.exp(-d/temp))x=next
    best=Math.min(best,cost(x));path.push(cost(x));positions.push(x)
   }
   if(i===0){paths.push(positions);lines[method]=path;stats[method+' final '+(discrete?'bits':'x')]=discrete?x.toString(2).padStart(4,'0'):rounded(x)}
   return best
  })
  stats[method+' ms']=rounded(performance.now()-start)
  stats[method+' mean best']=rounded(avg(scores))
  stats[method+' success (within 0.01)']=scores.filter(s=>s-optimum<=.01).length/c.trials
 }
 return {axis:'Step → energy · first trial',paths,lines,stats:{...stats,Trials:c.trials,'Steps per trial':c.iterations}}
}
export function budget(tab,c,rnd):Outcome{
 const p=c.deadline/100
 const paths:number[][]=[]
 const lines:Outcome['lines']={},stats:Outcome['stats']={'Model probability':p}
 for(const n of tab===0?[200,1000,10000]:[c.n]){
  for(const stratified of tab===2?[false,true]:[false]){
   const name=stratified?'Stratified':'Ordinary '+n
   const count=tab===3?Math.floor(c.budget/n):24
   const start=performance.now()
   const errors=series(count,()=>{
    let hits=0
    for(let i=0;i<n;i++)if((stratified?(i+rnd())/n:rnd())<p)hits++
    return hits/n-p
   })
   stats[name+' total ms']=rounded(performance.now()-start)
   lines[name]=errors
   stats[name+' trials']=count
   stats[name+' RMS error']=rounded(Math.sqrt(avg(errors.map(e=>e*e))))
   if(!stratified){
    stats[name+' theoretical SE']=rounded(Math.sqrt(p*(1-p)/n))
    const q=errors[0]+p,z=1.96,k=z*z/n
    const center=(q+k/2)/(1+k),width=z*Math.sqrt((q*(1-q)+k/4)/n)/(1+k)
    stats[name+' first estimate']=rounded(q)
    stats[name+' first 95% Wilson interval']=rounded(center-width)+' to '+rounded(center+width)
   }
  }
 }
 return {axis:'Trial → estimate minus model probability',lines,stats}
}
