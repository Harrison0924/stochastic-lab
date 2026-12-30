import {indices} from './arrayModel'
import {randomStream,stats} from './simulation'

export const variables=['Temperature','Humidity','Pressure','Wind','Rainfall']
export const units=['°C','%','hPa','km/h','mm']
// Six humid/low-pressure days, four humid-only, four low-only and ten neither.
// Rearrange rows into four synthetic weeks of six observations each.
const water=[2,6,14,10,6,0,2,0,0,0,14,0,0,0,0,10,0,0,0,0,0,0,0,0]
const humidity=[80,85,79,82,78,73,76,72,81,74,68,63,65,64,69,58,56,60,62,55,67,54,57,66]
export const days=indices(24).map(k=>{
 const i=k*7%24
 const low=i<6||(i>=10&&i<=13)
 return [15+(5*i%11),humidity[i],(low?995:1006)+i%7,5+(3*i%13),water[i]]
})
export const wet=(r:number[])=>r[4]>0
export const humid=(r:number[])=>r[1]>=70
export const low=(r:number[])=>r[2]<1005
export function relationship(x:number,y:number){
 const a=days.map(d=>d[x]),b=days.map(d=>d[y]),u=stats(a),v=stats(b)
 const products=a.map((m,i)=>(m-u.mean)*(b[i]-v.mean))
 const covariance=stats(products).mean
 return {u,v,covariance,correlation:covariance/(u.sd*v.sd),products}
}
export function update(group:number[][],condition:(r:number[])=>boolean){
 const accepted=group.filter(condition)
 const rain=group.filter(wet).length,hits=accepted.filter(wet).length
 if(!accepted.length||rain===0||rain===group.length)throw RangeError('Need support for both classes and the evidence')
 const prior=rain/group.length, hit=hits/rain, falseRate=(accepted.length-hits)/(group.length-rain)
 return {group,accepted,rain,hits,prior,hit,falseRate,evidence:accepted.length/group.length,p:hits/accepted.length}
}
export function evidence(h:boolean,l:boolean){
 const first=update(days,d=>humid(d)===h)
 const second=update(first.accepted,d=>low(d)===l)
 return [first,second]
}
export const amounts=[0,2,6,10,14]
export function sensorLaw(h:number,pressure:number,tolerance:number,signals:number){
 if(!Number.isInteger(tolerance)||tolerance<0||tolerance>5||![0,1,2].includes(signals))throw RangeError('Invalid sensor model')
 const options=indices(2*tolerance+1).map(i=>h-tolerance+i)
 const probs=options.map(v=>{
  const [a,b]=evidence(v>=70,pressure<1005)
  return [a.prior,a.p,b.p][signals]
 })
 const point=probs[tolerance]
 const average=probs.every(p=>p===point)?point:stats(probs).mean
 return {options,probs,point,average}
}

export function ensemble(law:number|number[],n:number,seed:number){
 const probs=typeof law==='number'?[law]:law
 if(!probs.length||probs.length>11||probs.some(p=>!Number.isFinite(p)||p<0||p>1)||!Number.isInteger(n)||n<1||n>10000||!Number.isInteger(seed))throw RangeError('Invalid ensemble')
 const p=stats(probs).mean
 // Keep the paired rain and amount draws identical across sensor assumptions.
 const sensor=randomStream(seed+10000)
 const draw=randomStream(seed),counts=amounts.map(()=>0)
 const paths=indices(n).map((_,i)=>{
  const reading=sensor(),tile=Math.floor(reading*probs.length),chance=probs[tile]
  const u=draw(),v=draw(),bin=u<chance?1+Math.floor(v*4):0
  counts[bin]++
  return {u,v,bin,reading,tile,chance,running:1-counts[0]/(i+1)}
 })
 const quantile=(q:number)=>{
  let total=0
  return amounts[counts.findIndex(k=>(total+=k)>=n*q)]
 }
 const estimate=(n-counts[0])/n
 const z=1.96,mid=(estimate+z*z/(2*n))/(1+z*z/n)
 const half=z*Math.sqrt(estimate*(1-estimate)/n+z*z/(4*n*n))/(1+z*z/n)
 return {paths,counts,estimate,interval:[quantile(.05),quantile(.95)],confidence:[mid-half,mid+half],se:Math.sqrt(p*(1-p)/n)}
}

// Two standardized predictors and a constant for the intercept.
const columns=[1,2].map(j=>stats(days.map(d=>d[j])))
export const features=(h:number,p:number)=>[1,...[h,p].map((v,i)=>(v-columns[i].mean)/columns[i].sd)]
export const X=days.map(d=>features(d[1],d[2])),Y=days.map(d=>Number(wet(d)))
export const score=(row:number[],w:number[])=>row.reduce((s,x,i)=>s+x*w[i],0)
export const predict=(row:number[],w:number[])=>1/(1+Math.exp(-score(row,w)))
export function lossAt(w:number[]){
 const predictions=X.map(row=>predict(row,w))
 const errors=predictions.map((p,i)=>p-Y[i])
 const losses=X.map((row,i)=>{
  const z=score(row,w)
  return Math.max(z,0)-z*Y[i]+Math.log1p(Math.exp(-Math.abs(z)))
 })
 const gradient=w.map((_,j)=>stats(errors.map((e,i)=>e*X[i][j])).mean)
 return {w,predictions,errors,losses,loss:stats(losses).mean,gradient}
}
export function train(rate:number,steps:number){
 if(!Number.isInteger(steps)||steps<0||steps>60||![.1,1,12].includes(rate))throw RangeError('Invalid training schedule')
 const trace=[lossAt([0,0,0])]
 for(let k=0;k<steps;k++){
  const {w,gradient}=trace[k]
  trace.push(lossAt(w.map((v,i)=>v-rate*gradient[i])))
 }
 return trace
}
export const initial={stage:1,row:0,field:1,other:4,h:78,pressure:999,tolerance:2,signals:2,mix:false,seed:37,n:200,rate:1,steps:0,note:''}
export type Weather=typeof initial
export const challengeP=evidence(true,false)[1].p
export function assess(percentage:number,interpretation:number,choice:number,limitation:number){
 if(!Number.isFinite(percentage)||Math.abs(percentage-100*challengeP)>.5)
  return 'Condition on both readings. Count wet days only inside the matching group and divide by its size. A simulated fraction may differ.'
 if(interpretation!==1)return 'An ensemble estimates a frequency under assumptions. Increasing the count narrows sampling error but cannot guarantee a particular outcome.'
 if(choice!==Number(challengeP*40>12))return 'Compare the $12 cover with $40 times the chance of rain. Paying on every dry day matters too.'
 if(limitation!==2)return 'Repeat draws reuse the same history. Consider the small number of matching days and whether future weather resembles them.'
 return ''
}
