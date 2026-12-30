import type {Change} from './VisualMath'
import {jointTable,Node} from './foundationMath'

const f=(v:number)=>String(+v.toFixed(4))
const pc=(v:number|null)=>v===null?'undefined':f(100*v)+'%'
export function median(counts:number[]){
 const n=counts.reduce((s,v)=>s+v,0)
 function middle(rank:number){
  for(let i=0;i<counts.length;i++){
   if(rank<counts[i])return i
   rank-=counts[i]
  }
  throw RangeError('Empty sample')
 }
 return (middle(Math.floor((n-1)/2))+middle(Math.floor(n/2)))/2
}
export type CurveState={type:number,x:number,g:number,h:number}
export function curvePoint({x,g,type,h}:CurveState){
 const fn=(z:number)=>type===0?g*z+1:type===1?z*z:2**z
 const y=fn(x),rate=type===0?g:type===1?2*x:Math.LN2*y
 return {fn,y,rate,sec:(fn(x+h)-y)/h}
}
export function curveChange(a:CurveState,b:CurveState):Change{
 const s=curvePoint(a),t=curvePoint(b)
 const heights='Output '+f(s.y)+' → '+f(t.y)+'. Tilt '+f(s.rate)+' → '+f(t.rate)+'.'
 if(a.type!==b.type)return {what:'Rule changed at x = '+b.x,where:heights,
 why:'The new rule changes how input determines both height and local rate.',fixed:'The two input positions are fixed.',next:'Move left of zero and compare the signs.'}
 if(a.g!==b.g)return {what:'Multiplier '+a.g+' → '+b.g,where:heights,
 why:'At x = '+b.x+' the change in height is '+b.x+' × ('+b.g+' − '+a.g+') = '+f(b.x*(b.g-a.g))+'.',
 fixed:'The starting value stays 1. Both lines pass through (0, 1).',
 next:'At zero quantity a change in unit price has no effect on the bill.'}
 if(a.h!==b.h)return {what:'Horizontal step '+a.h+' → '+b.h,where:'Average slope '+f(s.sec)+' → '+f(t.sec)+'.',
 why:b.type?'Moving Q changes the interval used to estimate the local rate.':'On a line every interval has the same rise per unit.',
 fixed:'P and its tangent stay fixed.',next:'Compare average slope with the instantaneous rate '+f(t.rate)+'.'}
 return {what:'x moved '+a.x+' → '+b.x+'.',where:heights,
 why:b.type===0?'Each input step adds '+b.g+' times that step to the output.':b.type===1?'Squaring removes the sign, but the slope 2x keeps it.':'Each extra input unit doubles the output and the slope.',
 fixed:'The rule stayed fixed.',next:'Use the slope to anticipate a small move from this position.'}
}
export type NetworkState={nodes:Node[],given:Record<number,number>}
export function networkChange(before:NetworkState,after:NetworkState):Change{
 const a=jointTable(before.nodes,before.given),b=jointTable(after.nodes,after.given)
 const evidence=JSON.stringify(before.given)!==JSON.stringify(after.given)
 const edits=after.nodes.flatMap((n,k)=>JSON.stringify(n)!==JSON.stringify(before.nodes[k])?[k]:[])
 const where='B after evidence '+pc(a.posterior[1])+' → '+pc(b.posterior[1])+'. Matching mass '+pc(a.denominator)+' → '+pc(b.denominator)+'.'
 const next='Compare the matching share containing B failures with the full matching share.'
 if(evidence&&!edits.length&&before.nodes.length===after.nodes.length){
  const describe=(s:NetworkState)=>Object.entries(s.given).map(([k,v])=>s.nodes[+k].name+' '+(v?'yes':'no')).join(', ')||'No evidence'
  return {what:describe(before)+' → '+describe(after),where,
   why:'Keep only compatible histories before dividing. This changes the population you are asking about.',
   fixed:'The joint probabilities before observing anything stay fixed.',next}
 }
 if(!evidence&&before.nodes.length===after.nodes.length&&edits.length===1){
  const i=edits[0],old=before.nodes[i],node=after.nodes[i]
  const sameParents=JSON.stringify(old.parents)===JSON.stringify(node.parents)
  const positions=node.yes.flatMap((v,k)=>old.yes[k]===v?[]:[k])
  if(sameParents&&positions.length===1){
   const j=positions[0],matches=node.parents.map((p,k)=>after.nodes[p].name+' '+(j.toString(2).padStart(node.parents.length,'0')[k]==='1'?'yes':'no')).join(', ')
   return {what:node.name+(matches?' given '+matches:'')+' · '+old.yes[j]+'% → '+node.yes[j]+'%',where,
    why:'Only histories in that branch are reweighted. Its “no” probability moves in the opposite direction to '+(100-node.yes[j])+'%.',
    fixed:'The other conditional inputs and selected evidence stay fixed.',next}
  }
  if(!sameParents)return {what:'Changed the inputs of '+node.name,where,
   why:old.parents.length<node.parents.length?'Copying the old rates leaves the probabilities unchanged until the new parent distinguishes cases.':'Removing the link uses the former “no” rates for both cases. That also changes the model assumptions.',
   fixed:'The evidence is unchanged.',next}
 }
 return {what:'Compared two network configurations',where,why:'Each total uses its own factors and observations.',fixed:'Both use the same definition of B failure.',next}
}
