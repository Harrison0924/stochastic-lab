export const range=(n:number)=>Array.from({length:n},(_,i)=>i)
export const clamp=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x))
export const fmt=(x:number)=>Number(x.toFixed(4))
export function stats(xs:number[]){
  const n=xs.length, sum=xs.reduce((a,b)=>a+b,0), mean=sum/n
  const squares=xs.reduce((a,x)=>a+(x-mean)**2,0)
  return {n,sum,mean,squares,variance:squares/n,sd:Math.sqrt(squares/n)}
}
export function binomial(n:number,p:number){
  const bins=[1,...range(n).map(()=>0)]
  for(let row=1;row<=n;row++)
    for(let k=row;k>=0;k--) bins[k]=bins[k]*(1-p)+(bins[k-1]||0)*p
  return bins
}
export const density=(x:number,m:number,s:number)=>Math.exp(-.5*((x-m)/s)**2)/(s*Math.sqrt(2*Math.PI))
export function area(lo:number,hi:number,m:number,s:number){
  const dx=(hi-lo)/500
  return range(500).reduce((a,i)=>a+dx*density(lo+(i+.5)*dx,m,s),0)
}
export function symmetric(xs:number[]){
  const sorted=[...xs].sort((a,b)=>a-b)
  return sorted.every((x,i)=>x+sorted[sorted.length-1-i]===sorted[0]+sorted.at(-1)!)
}

// Mulberry32. A fresh generator restarts the same trial.
export function randomStream(seed:number){
 return ()=>{
  seed=(seed+0x6D2B79F5)|0
  let t=Math.imul(seed^(seed>>>15),1|seed)
  t^=t+Math.imul(t^(t>>>7),61|t)
  return ((t^(t>>>14))>>>0)/4294967296
 }
}
export function sampleCircle(random:()=>number,n:number,plot?:(x:number,y:number,hit:boolean)=>void){
 let hits=0
 for(let i=0;i<n;i++){
   const x=2*random()-1,y=2*random()-1,hit=x*x+y*y<=1
   if(hit)hits++
   plot?.(x,y,hit)
 }
 return hits
}
export type Trial={seed:number,n:number,hits:number}
export function budgetGoal(rows:Trial[],task:number){
 const distinct=new Set(rows.map(r=>r.seed)).size
 const sizes=new Set(rows.map(r=>r.n)).size
 const spent=rows.reduce((s,r)=>s+r.n,0)
 return spent<=2000&&[
   sizes>=2&&distinct===rows.length,
   rows.length>=3&&distinct===rows.length&&sizes===1&&rows[0].n<=100,
   rows.length>=2&&distinct===rows.length&&sizes===1,
   rows.filter(r=>r.seed===42&&r.n===250).length>=2,
   spent>=1800&&distinct===rows.length&&rows.length>=3
 ][task]
}
