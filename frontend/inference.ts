export function posterior(prior:number,yes:number,no:number){
 const evidence=prior*yes+(1-prior)*no
 return evidence ? prior*yes/evidence : null
}
export const pct=(p:number)=>Number((100*p).toFixed(1))+'%'
// Each row stores the probability of sun. Rain is its complement.
export type Weather=[number,number]
export const step=(sun:number,[s,r]:Weather)=>sun*s+(1-sun)*r
export const stationary=([s,r]:Weather)=>s===1&&r===0?null:r/(1-s+r)
export const valid=(cells:number[])=>cells.length===4&&cells.every(x=>x>=0&&x<=1)&&
 Math.abs(cells[0]+cells[1]-1)<1e-9&&Math.abs(cells[2]+cells[3]-1)<1e-9
export const nextState=(sun:boolean,w:Weather,random:()=>number)=>random()<w[sun?0:1]
