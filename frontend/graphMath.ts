export const operators=['+','−','×','square','exp','ln'] as const
export type Formula={op:typeof operators[number],left:number,right:number}
export type Value={v:number,dx:number,dy:number}
export function evaluate(x:number,y:number,nodes:Formula[]){
 const results:Value[]=[{v:x,dx:1,dy:0},{v:y,dx:0,dy:1}]
 for(const {op,left,right} of nodes){
  const a=results[left],b=results[right]
  if(!a||!b)throw RangeError('An input must come from an earlier node')
  const [v,l,r]=op==='+'?[a.v+b.v,1,1]:op==='−'?[a.v-b.v,1,-1]:
   op==='×'?[a.v*b.v,b.v,a.v]:op==='square'?[a.v*a.v,2*a.v,0]:
   op==='exp'?[Math.exp(a.v),Math.exp(a.v),0]:[Math.log(a.v),1/a.v,0]
  results.push({v,dx:l*a.dx+r*b.dx,dy:l*a.dy+r*b.dy})
 }
 return results
}
export const bowl:Formula[]=[{op:'square',left:0,right:0},{op:'square',left:1,right:0},{op:'+',left:2,right:3}]
export const radius=(x:number,y:number)=>Math.hypot(x,y)
export function thermalBowl(x:number,y:number,t:number){
 const energy=x*x+y*y
 return {energy,density:Math.exp(-energy/t)/(Math.PI*t)}
}
