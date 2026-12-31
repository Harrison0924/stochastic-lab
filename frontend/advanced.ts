import {Plan,model,routes} from './stationModel'
import {randomStream} from './trials'

export const sizes=[200,1000,10000]
export const engines=['Python','NumPy','JAX vmap','JAX JIT']
export const pct=(x:number)=>(100*x).toFixed(2)+'%'
export const bound=(n:number)=>.5/Math.sqrt(n)
export const methods=['Independent','Gibbs','Metropolis-Hastings']

// Equal prior mass per grid cell. A detector only reports actual faults.
export function distribution(c:Plan,size=9){
 const cells=Array.from({length:size*size},(_,k)=>{
  const up=c.uptime/100-.08+.11*Math.floor(k/size)/(size-1)
  const sensitivity=.5+.5*(k%size)/(size-1)
  const alarm=(1-up)*sensitivity
  return {up,sensitivity,alarm,w:alarm**3*(1-alarm)**17}
 })
 const sum=cells.reduce((s,x)=>s+x.w,0)
 return cells.map(x=>({...x,w:x.w/sum}))
}
export function inference(c:Plan){
 const cells=distribution(c)
 const mean=cells.reduce((s,x)=>s+x.up*x.w,0)
 const sd=Math.sqrt(cells.reduce((s,x)=>s+x.w*(x.up-mean)**2,0))
 return {mean,sd,cells}
}
export function sample(c:Plan,size:number,method:number){
 const cells=distribution(c,size),rand=randomStream(43)
 let state=0
 const trace=Array.from({length:1200},()=>{
  const from=state,row=Math.floor(from/size),col=from%size
  const changeRow=rand()<.5,u=rand()
  let to=from,chance=1,low=0
  if(method===2){
   // Reflect out-of-grid proposals by staying put. Off-diagonal q is symmetric.
   const step=rand()<.5?-1:1
   const next=(changeRow?row:col)+step
   if(next>=0&&next<size)to+=step*(changeRow?size:1)
   chance=Math.min(1,cells[to].w/cells[from].w)
  }else{
   const ids=method===0?cells.map((_,k)=>k):Array.from({length:size},(_,k)=>changeRow?k*size+col:row*size+k)
   const sum=ids.reduce((s,k)=>s+cells[k].w,0)
   for(const k of ids){
    to=k
    chance=cells[k].w/sum
    if(u<low+chance||k===ids.at(-1))break
    low+=chance
   }
  }
  if(method!==2||u<chance)state=to
  return {from,to,chance,u,low,state,changeRow}
 })
 return {trace,cells}
}
// Biased sample ACF. The denominator uses the whole retained path for each lag.
export function correlationByLag(values:number[],limit=12){
 if(values.length<2||values.every(x=>x===values[0]))return []
 const mean=values.reduce((s,x)=>s+x,0)/values.length
 const d=values.map(x=>x-mean)
 const norm=d.reduce((s,x)=>s+x*x,0)
 return Array.from({length:Math.min(limit,values.length-1)},(_,i)=>{
  let cross=0
  for(let t=i+1;t<d.length;t++)cross+=d[t]*d[t-i-1]
  return cross/norm
 })
}
export function diagnostics(values:number[]){
 const mean=values.reduce((a,b)=>a+b,0)/values.length
 const rho=correlationByLag(values,1)[0]??null
 return {mean,rho}
}
export function predict(c:Plan){
 return model(4,c,c.route).onTime*(c.load===5?1:.9)*inference(c).mean
}
export function proposals(c:Plan){
 const {cells}=inference(c)
 const options=[]
 for(let days=1;days<=5;days++)for(let route=0;route<3;route++)
 for(const load of [4,5])for(const inspect of [0,1])for(const budget of sizes){
  const m=model(4,{...c,days,load},route)
  const success=(x:typeof cells[number])=>m.onTime*(load===5?1:.9)*(x.up+inspect*(1-x.up)*x.sensitivity)
  const mean=cells.reduce((s,x)=>s+success(x)*x.w,0)
  const safe=cells.reduce((s,x)=>s+(success(x)>=.8?x.w:0),0)
  const base=m.cost+4*(days-1)+6*inspect+budget/1000
  const risk=200*(1-mean)
  const loss=(x:number)=>base+20*x*x+risk*(1-x)**2
  const best=risk/(20+risk)
  const feasible=safe>=.9&&budget<=c.budget&&bound(budget)<=.02&&m.cost<=125
  options.push({days,route,load,inspect,budget,mean,safe,base,risk,loss,best,min:loss(best),feasible})
 }
 return options.sort((a,b)=>a.min-b.min)
}
export function descent(option:ReturnType<typeof proposals>[number],start:number){
 const xs=[start]
 for(let t=0;t<100;t++){
  const x=xs[t]
  xs.push(x-.002*(40*x-2*option.risk*(1-x)))
 }
 return xs
}
export function describe(o:ReturnType<typeof proposals>[number]){
 return routes[o.route]+' day '+o.days+' · '+o.load+' crates · '+(o.inspect?'test':'skip test')+' · '+o.budget+' draws'
}

// A separate coastal dispatch with a new observation model.
export const boats=['Skiff','Launch','Cutter']
export function coast(c:Plan){
 const prior=c.signal===1?12/18:c.signal===2?3/42:15/60
 let rough=prior
 for(let t=0;t<c.sail;t++)rough=.12*(1-rough)+.7*rough
 const choices=boats.map((name,k)=>{
  const calm=[.96,.97,.99][k],wave=[.45,.82,.96][k]
  const success=(1-rough)*calm+rough*wave
  const price=[42,57,78][k]+(c.sail-1)*8
  return {name,calm,wave,price,success}
 })

 const run=(k:number)=>{
  const rand=randomStream(107)
  let wins=0
  const stride=c.strategy===1?100:1
  for(let n=0;n<c.trials;n+=stride){
   const group=Array.from({length:stride},()=>[rand(),rand()])
   for(const [sea,draw] of group)if(draw<(sea<rough?choices[k].wave:choices[k].calm))wins++
  }
  return wins
 }
 return {rough,choices,run}
}
