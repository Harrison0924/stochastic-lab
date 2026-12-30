import {aggregate,indices} from './arrayModel'
export const total=(x:number[])=>aggregate(x,'sum')
export function moments(counts:number[]){
 const n=total(counts)
 if(!n||counts.some(v=>v<0))throw RangeError('Provide nonnegative counts and at least one observation')
 const mass=counts.map(c=>c/n)
 const contributions=mass.map((p,i)=>p*i),mean=total(contributions)
 const spread=mass.map((p,i)=>p*(i-mean)**2)
 return {n,mass,contributions,mean,spread,variance:total(spread)}
}
// Binary variables, topological input order. Parents appear most significant first.
export type Node={name:string,parents:number[],yes:number[]}
export function jointTable(nodes:Node[],given:Record<number,number>){
 if(nodes.length<2||nodes.length>6)throw RangeError('Use two to six variables')
 nodes.forEach(({parents,yes},k)=>{
  if(parents.some(i=>!Number.isInteger(i)||i<0||i>=k)||new Set(parents).size!==parents.length||
   yes.length!==2**parents.length||yes.some(x=>!(x>=0&&x<=100)))throw RangeError('Invalid conditional table')
 })
 const rows=indices(2**nodes.length).map(i=>{
  const state=i.toString(2).padStart(nodes.length,'0').split('').map(Number)
  const factors=nodes.map((node,j)=>{
   const p=node.yes[node.parents.reduce((ix,v)=>2*ix+state[v],0)]/100
   return state[j]?p:1-p
  })
  const p=factors.reduce((v,x)=>v*x,1)
  const keep=Object.entries(given).every(([k,v])=>state[+k]===v)
  return {state,factors,p,keep}
 })
 const denominator=total(rows.filter(r=>r.keep).map(r=>r.p))
 const pair=indices(4).map(i=>total(rows.filter(r=>2*r.state[0]+r.state[1]===i).map(r=>r.p)))
 const prior=nodes.map((_,k)=>total(rows.filter(r=>r.state[k]).map(r=>r.p)))
 const posterior=nodes.map((_,k)=>denominator?total(rows.filter(r=>r.keep&&r.state[k]).map(r=>r.p))/denominator:null)
 const [a,b]=prior,cov=pair[3]-a*b
 const scale=Math.sqrt(a*(1-a)*b*(1-b))
 return {prior,posterior,denominator,rows,pair,cov,corr:scale?cov/scale:null}
}
