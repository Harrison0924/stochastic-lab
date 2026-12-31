import {correlationByLag} from './advanced'
import {ReadingPlot} from './ReadingPlot'

export function LagPlot({values,label}:{values:number[],label:string}){
 const acf=correlationByLag(values)
 if(!acf.length)return <p>Lag correlation is undefined. It needs at least two retained values and some variation.</p>
 return <ReadingPlot model={{kind:'bars',label:label+' · autocorrelation',x:'Lag',unit:'unitless',values:acf,range:[-1,1],
 note:'Lag k pairs draws k steps apart. Above zero means similar deviations from the mean, below zero means opposing deviations. A short trace can mislead. Small bars alone do not prove convergence.'}}/>
}
