import {randomStream} from './simulation'
import {indices} from './arrayModel'

export function matrixFacts([a,b,c,d]:number[]){
 const det=a*d-b*c,trace=a+d,disc=trace**2-4*det
 const inverse=det?[d,-b,-c,a].map(x=>x/det):null
 const roots=disc<0?[]:disc===0?[trace/2]:[(trace+Math.sqrt(disc))/2,(trace-Math.sqrt(disc))/2]
 const lines=roots.map(lambda=>{
  // Either nonzero row of M − λI gives a perpendicular direction.
  const [x,y]=Math.hypot(b,lambda-a)>=Math.hypot(lambda-d,c)?[b,lambda-a]:[lambda-d,c]
  const norm=Math.hypot(x,y)
  return {lambda,any:norm===0,u:norm?[x/norm,y/norm]:[1,0]}
 })
 return {det,trace,inverse,lines}
}

// A rare event estimator under a proposal with full support.
export function rareBatch(seed:number,n:number,p:number,q:number){
 if(!(p>0&&p<1&&q>0&&q<1&&Number.isInteger(n)&&n>0&&n<=10000))throw RangeError('Invalid sampling settings')
 const draw=randomStream(seed)
 let ordinary=0,hits=0
 const rows=indices(n).map(i=>{
  const u=draw()
  if(u<p)ordinary++
  if(u<q)hits++
  return {u,ordinary:ordinary/(i+1),estimate:hits*p/q/(i+1)}
 })
 return {rows,hits,ordinary,se:p*Math.sqrt((1-q)/(q*n)),directSE:Math.sqrt(p*(1-p)/n)}
}
