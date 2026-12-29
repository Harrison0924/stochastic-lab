import {randomStream} from './trials'

export const routes=['Pass','Ferry','Air']
export const rates=[[40,12],[70,8],[100,5]]
export const counts=[16,4,8,72] // storm warning, storm silent, calm warning, calm silent
export const prior=(counts[0]+counts[1])/100
export function evidence(groups:number){
 const selected=counts.map((n,k)=>groups&(1<<k)?n:0)
 const total=selected.reduce((a,b)=>a+b),hits=selected[0]+selected[1]
 return {total,hits,probability:total?hits/total:prior}
}
export const posterior=evidence(5).probability
export const forecast=(p:number)=>.1*(1-p)+.6*p
export const initial={uptime:96,route:-1,load:4,deadline:8,groups:0,days:1,n:100,reason:-1,seen:0}
export type Plan=typeof initial & Partial<{
 sampler:number,burn:number,budget:number,engine:number,warmUs:number,firstUs:number,setupUs:number,wins:number,
 inspect:number,reserve:number,signal:number,sail:number,boat:number,trials:number,strategy:number,confidence:number,limit:number
}>
export function weather(i:number,c:Plan){
 let p=i<2||c.groups!==5?prior:evidence(c.groups).probability
 if(i>=3)for(let d=0;d<c.days;d++)p=forecast(p)
 return p
}
export function model(i:number,c:Plan,r:number){
 const p=weather(i,c)
 const cost=rates[r][0]+rates[r][1]*c.load
 const hours=[[4,10,11],[5,8,9],[6,7,7]][r]
 const mass=[1-p,p/2,p/2]
 const mean=mass.reduce((s,w,j)=>s+w*hours[j],0)
 const variance=mass.reduce((s,w,j)=>s+w*(hours[j]-mean)**2,0)
 const onTime=mass.reduce((s,w,j)=>s+(hours[j]<=c.deadline?w:0),0)
 const success=onTime*(c.uptime/100)*(c.load===4?.9:1)
 return {p,cost,hours,mass,mean,variance,onTime,success}
}
export function batch(c:Plan,seed:number){
 const {hours,p}=model(4,c,c.route)
 const rand=randomStream(seed)
 return Array.from({length:c.n},()=>{
  const storm=rand()<p,slow=rand()<.5,working=rand()<c.uptime/100,demand=rand()<.1?5:4
  const time=hours[storm?slow?2:1:0]
  return {storm,time,working,demand,ok:working&&time<=c.deadline&&demand<=c.load}
 })
}
export const targets=[0,.78,.9,.8,.72]
export function feedback(i:number,c:Plan){
 if(c.route<0)return 'Choose a route for dispatch.'
 if(i===0&&!(c.seen&(1<<c.route)))return 'Trace a charge on your chosen route.'
 if(i===1&&(c.seen&7)!==7)return 'Inspect a travel time on each route before comparing tails.'
 if(i===2&&c.groups!==5)return c.groups&10?'A silent day cannot explain a warning. Remove silent days.':'Include both true and false alarms to count all warnings.'
 if(i===3&&c.seen!==3)return 'Trace both sources of tomorrow’s storms on day one.'
 if(i===4){
  if(c.n>1600)return 'Two batches exceed the 3,200 draw limit.'
  if(.5/Math.sqrt(c.n)>.02)return 'Even one batch must meet the two-point error bound. Increase its size.'
  if(c.seen!==3)return 'Inspect one success and one failure to check the event definition.'
  if(c.reason!==1)return 'Consider the largest possible Bernoulli variance. Agreement between two runs can happen by chance.'
 }
 const m=model(i,c,c.route)
 if(m.cost>125)return 'Over $125. Try a cheaper route or revisit the load.'
 if(i===0&&m.cost>model(i,c,0).cost)return 'Compare total charges. A smaller unit fee can hide a larger fixed fee.'
 if((i===4?m.success:m.onTime)+1e-10<targets[i])return 'Below the service floor. Compare the storm delays or choose a safer route.'
 return ''
}
