import {forecast,posterior} from './stationModel'
export function update(p:number,hit:number,falseAlarm:number){
 const storm=p*hit,calm=(1-p)*falseAlarm
 return {storm,calm,total:storm+calm,p:storm/(storm+calm)}
}
export const sensors=[[.8,.1],[.5,.5],[.2,.8]]
export function predictWeather(days:number){
 let p=posterior
 for(let t=0;t<days;t++)p=forecast(p)
 return p
}
export function weights(costs:number[],temp:number){
 const raw=costs.map(v=>Math.exp(-v/temp))
 return raw.map(x=>x/raw.reduce((a,b)=>a+b))
}
export function flip(p:number,q:number){return p*(1-q)+(1-p)*q}
export const conditionalMessage=(mask:number)=>mask===5?'':mask===3?'Those are all storms. You measured the sensor hit rate. Keep warnings regardless of weather.':mask&10?'A silent day cannot belong to the warning population.':mask===1?'Keeping only true warnings hides false alarms. Include both causes.':'Keep every warning, including those during storms.'
