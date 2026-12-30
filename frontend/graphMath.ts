export const operators=['+','−','×','square','exp','ln'] as const
export type Formula={op:typeof operators[number],left:number,right:number}
export type Value={v:number,dx:number,dy:number}
function local(op:Formula['op'],a:number,b:number){
 switch(op){
 case '+': return [a+b,1,1]
 case '−': return [a-b,1,-1]
 case '×': return [a*b,b,a]
 case 'square': return [a*a,2*a,0]
 case 'exp': return [Math.exp(a),Math.exp(a),0]
 case 'ln': return [Math.log(a),1/a,0]
 }
}
export function evaluate(x:number,y:number,nodes:Formula[]){
 const results:Value[]=[{v:x,dx:1,dy:0},{v:y,dx:0,dy:1}]
 for(const {op,left,right} of nodes){
  const a=results[left],b=results[right]
  if(!a||!b)throw RangeError('An input must come from an earlier node')
  const [v,l,r]=local(op,a.v,b.v)
  results.push({v,dx:l*a.dx+r*b.dx,dy:l*a.dy+r*b.dy})
 }
 return results
}
export function backward(values:Value[],nodes:Formula[]){
 const gradients=values.map(()=>0)
 gradients[gradients.length-1]=1
 return nodes.map((_,i)=>nodes.length+1-i).map(from=>{
  const {op,left,right}=nodes[from-2]
  const [,l,r]=local(op,values[left].v,values[right].v)
  const incoming=gradients[from]
  const edges=(operators.indexOf(op)<3?[left,right]:[left]).map((to,j)=>{
   const factor=j?r:l,before=gradients[to]
   gradients[to]+=incoming*factor
   return {to,factor,before,after:gradients[to]}
  })
  return {from,incoming,edges,gradients:gradients.slice()}
 })
}
export const bowl:Formula[]=[{op:'square',left:0,right:0},{op:'square',left:1,right:0},{op:'+',left:2,right:3}]
export const radius=(x:number,y:number)=>Math.hypot(x,y)
export function thermalBowl(x:number,y:number,t:number){
 const energy=x*x+y*y
 return {energy,density:Math.exp(-energy/t)/(Math.PI*t)}
}
