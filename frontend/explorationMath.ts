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

// The one-coordinate illustration conditions on the first bit throughout.
export const pairWeights = [4, 1, 1, 4]
export function rightBitStep(state:number, draw:number, gibbs=false) {
  const to = state ^ 1
  const a = pairWeights[to], b = pairWeights[state]
  const probability = gibbs ? a/(a+b) : Math.min(1, a/b)
  return {state, draw, to, a, b, probability, next:draw < probability ? to : state}
}

export function repeatTrace(start:0|3) {
  let state:number = start
  return [.8, .45, .65, .1, .48].map(draw => {
    const step = rightBitStep(state, draw)
    state = step.next
    return step
  })
}
