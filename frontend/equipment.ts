import {randomStream} from './trials'

export const spaces=['Population','Evidence','Forecast','Trials','Sampler','Energy','Compute','Circuit','Decision'] as const
export const bits=['00','01','10','11']
export const labels=['Both running','B down','A down','Both down']
export type Gate=['PNOT'|'PSWAP'|'PCNOT',number]
export type Pair={
 schema:1, a:number,b:number,shock:number,source:'rates'|'table'|'grid',counts:number[],
 sensor:'A'|'B'|'off',hit:number,falseAlarm:number,signal:'alarm'|'quiet'|'none',
 fail:number,repair:number,days:number,n:number,seed:number,
 grid:boolean,method:'Fresh'|'Gibbs'|'MH',burn:number,steps:number,temp:number,
 gates:Gate[],initial:number,limit:number,damage:number,choice:number,
 page:number,mode:'Guided'|'Free',note:string
}
export const baseline:Pair={
 schema:1,a:20,b:30,shock:10,source:'rates',counts:[50,20,10,20],
 sensor:'A',hit:85,falseAlarm:10,signal:'alarm',fail:8,repair:40,days:2,n:500,seed:71,
 grid:false,method:'MH',burn:0,steps:40,temp:100,
 gates:[['PNOT',20],['PCNOT',80]],initial:0,limit:15,damage:500,choice:0,page:0,mode:'Guided',note:''
}
export const sum=(v:number[])=>v.reduce((a,b)=>a+b,0)
export function moveObservation(counts:number[],from:number,to:number){
 if(from===to||!(counts[from]>1&&counts[to]<997))return counts
 return counts.map((n,i)=>n+Number(i===to)-Number(i===from))
}
export function norm(v:number[]){
 const z=sum(v)
 if(!(z>0))throw Error('The selected evidence is impossible under this model.')
 return v.map(x=>x/z)
}
export const dot=(p:number[],q:number[])=>sum(p.map((x,i)=>x*q[i]))
export function joint(a:number,b:number,c:number){
 return [(1-a)*(1-b)*(1-c),(1-a)*b*(1-c),a*(1-b)*(1-c),a*b*(1-c)+c]
}
// Independent test rigs, 15 exactly-one outages in 20 trials. The sensor on today's pair is separate.
export function rateGrid(m:Pair){
 const cells=Array.from({length:81},(_,i)=>{
  const a=(Math.floor(i/9)+1)/10,b=(i%9+1)/10
  const pair=joint(a,b,m.shock/100),q=pair[1]+pair[2]
  return {a,b,pair,q,w:q**15*(1-q)**5}
 })
 const mass=norm(cells.map(v=>v.w))
 const prior=bits.map((_,i)=>dot(mass,cells.map(v=>v.pair[i])))
 return {cells,mass,prior}
}
export function system(m:Pair){
 const grid=rateGrid(m)
 const prior=m.source==='table'?norm(m.counts):m.source==='grid'?grid.prior:joint(m.a/100,m.b/100,m.shock/100)
 const likelihood=bits.map(s=>{
  if(m.signal==='none'||m.sensor==='off')return 1
  const p=(s[m.sensor==='A'?0:1]==='1'?m.hit:m.falseAlarm)/100
  return m.signal==='alarm'?p:1-p
 })
 const raw=prior.map((x,i)=>x*likelihood[i]),posterior=norm(raw)
 const rows=bits.map(s=>{
  const next=(bit:string)=>bit==='0'?m.fail/100:1-m.repair/100
  return joint(next(s[0]),next(s[1]),m.shock/100)
 })
 const history=[posterior]
 for(let i=0;i<m.days;i++)history.push(advance(history[i],rows))
 return {grid,prior,likelihood,raw,posterior,rows,history,final:history[m.days]}
}
export function advance(p:number[],rows:number[][]){
 return p.map((_,k)=>dot(p,rows.map(row=>row[k])))
}
// Average over calibration uncertainty BEFORE conditioning on today's sensor.
export function calibratedForecast(s:ReturnType<typeof system>,weights:number[]){
 const mixture=bits.map((_,k)=>dot(weights,s.grid.cells.map(x=>x.pair[k])))
 let p=norm(mixture.map((v,i)=>v*s.likelihood[i]))
 for(let day=1;day<s.history.length;day++)p=advance(p,s.rows)
 return p[3]
}
export function draw(p:number[],u:number){
 let lo=0
 for(let i=0;i<p.length;i++){
  const hi=lo+p[i]
  if(u<hi||i===p.length-1)return {state:i,u,lo,hi}
  lo=hi
 }
}
export function historyOf(s:ReturnType<typeof system>,uniforms:number[]){
 let p=s.posterior
 return uniforms.map(u=>{const d=draw(p,u);p=s.rows[d.state];return d})
}
export function trials(m:Pair,s:ReturnType<typeof system>,seed=m.seed){
 const rand=randomStream(seed)
 const paths=Array.from({length:m.n},()=>historyOf(s,Array.from({length:m.days+1},rand)))
 const lost=paths.filter(p=>p[m.days].state===3).length
 const estimate=lost/m.n,z=1.96,k=z*z/m.n
 const center=(estimate+k/2)/(1+k),half=z*Math.sqrt((estimate*(1-estimate)+k/4)/m.n)/(1+k)
 return {paths,lost,estimate,low:center-half,high:center+half}
}
export function thermal(p:number[],t:number){
 const energy=p.map(x=>x===0?Infinity:-Math.log(x))
 const raw=energy.map(e=>Math.exp(-e/t))
 return {energy,raw,mass:norm(raw)}
}
export function chain(p:number[],method:Pair['method'],seed:number,start:number,n:number){
 const rand=randomStream(seed),size=Math.sqrt(p.length)
 let current=start
 return Array.from({length:n},()=>{
  const from=current,row=Math.floor(from/size),col=from%size
  const axis=rand()<.5?0:1
  const ids=Array.from({length:size},(_,k)=>axis?k+row*size:k*size+col)
  const allowed=method==='Fresh'?p.map((_,i)=>i):ids
  const conditional=norm(allowed.map(i=>p[i]))
  let candidate:number,probability:number,u:number,lo=0
  if(method==='MH'){
   const i=(axis?col:row)+(rand()<.5?-1:1)
   candidate=ids[i]??from
   probability=Math.min(1,p[candidate]/p[from])
   u=rand()
   if(u<probability)current=candidate
  }else{
   const result=draw(conditional,rand())
   lo=result.lo;u=result.u
   current=candidate=allowed[result.state]
   probability=conditional[result.state]
  }
  return {from,candidate,axis,u,lo,probability,current,allowed,conditional}
 })
}
export function occupancy(trace:ReturnType<typeof chain>,burn:number,size:number){
 const counts=Array(size).fill(0) as number[]
 for(const v of trace.slice(burn))counts[v.current]++
 return norm(counts)
}
export function policies(m:Pair){
 // A technician boosts each down pump's daily repair chance. A spare starts only on joint loss.
 return [0,1,2,3].map(k=>{
  const crew=!!(k&1),spare=!!(k&2)
  const fixed=(crew?12*m.days:0)+(spare?45:0)
  const risk=system({...m,repair:crew?Math.min(100,m.repair+30):m.repair}).final[3]*(spare?.1:1)
  return {name:['Base','Crew','Spare','Both'][k],risk,fixed,cost:fixed+m.damage*risk,ok:risk<=m.limit/100+1e-12}
 })
}
