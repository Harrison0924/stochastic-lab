import {useState} from 'react'
import './readingPlot.css'

// A serializable observation. Comparison cards never recalculate the pinned series.
export type PlotData={
 kind:'bars'|'line',label:string,unit:string,x:string,values:number[],labels?:string[],details?:string[],decimals?:number,
 note:string,reference?:number,referenceName?:string,range?:[number,number],start?:number
}
// Use the complete, ordered batch even when the learner filters individual trips.
export function successPlot(rows:{ok:boolean}[],exact:number):PlotData{
 let wins=0
 return {kind:'line',x:'Trial',label:'Running success share',unit:'%',
  values:rows.map((r,i)=>100*(wins+=Number(r.ok))/(i+1)),range:[0,100],
  reference:100*exact,referenceName:'Exact model',
  note:'Each point divides all successes so far by trials so far. A longer run usually fluctuates less, but can move away from the dashed model probability. More trials cannot correct a bad assumption.'}
}
const fmt=(x:number)=>Number(x.toFixed(4)).toString()

export function ReadingPlot({model:m,onPick,selected}:{model:PlotData,onPick?:(i:number)=>void,selected?:number}){
 const [point,inspect]=useState<number>()
 const n=m.values.length
 if(!n||!m.values.every(Number.isFinite))return null
 const i=Math.min(n-1,Math.max(0,selected??point??n-1))
 const name=(j:number)=>m.labels?.[j]??String(j+(m.start??1))
 const pick=(k:number)=>{inspect(k);onPick?.(k)}
 const min=m.range?.[0]??Math.min(0,...m.values)
 const max=m.range?.[1]??Math.max(1,...m.values,m.reference??0)
 const x=(j:number)=>52+324*(j+(m.kind==='bars'?.5:0))/Math.max(1,n-(m.kind==='line'?1:0))
 const y=(v:number)=>153-132*(v-min)/(max-min)
 const ticks=[...new Set([0,Math.floor((n-1)/2),n-1])]
 const data=m.kind==='line'?m.values.map((v,j)=>x(j).toFixed(2)+','+y(v).toFixed(2)).join(' '):''
 return <figure className="reading-plot" aria-label={m.label}>
 <figcaption><strong>{m.label}</strong> · {m.unit}</figcaption>
 {m.kind==='bars'&&m.labels?
 <div className="reading-bars">{m.values.map((v,j)=>
  <button key={j} aria-pressed={j===i} onClick={()=>pick(j)}>
   <span>{name(j)}</span><span className="reading-track"><i style={{width:100*(v-min)/(max-min)+'%'}}/></span><b>{m.decimals==null?fmt(v):Number(v.toFixed(m.decimals))}</b>
  </button>)}
  {m.details?.[i]&&<p role="status"><strong>{name(i)}</strong> · {m.details[i]}</p>}
 </div>:
 <><svg viewBox="0 0 400 185" role="img" aria-label={m.x+' horizontally, '+m.label+' vertically in '+m.unit}
 onPointerDown={e=>{
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse())
  const k=(pt.x-52)/324
  pick(Math.max(0,Math.min(n-1,m.kind==='bars'?Math.floor(k*n):Math.round(k*(n-1)))))
 }}>
 {[min,(min+max)/2,max].map(t=><g key={t}><line x1="52" x2="376" y1={y(t)} y2={y(t)} stroke="var(--plot-grid)"/>
 <text x="46" y={y(t)+4} textAnchor="end">{fmt(t)}</text></g>)}
 {m.kind==='line'?<polyline points={data} stroke="var(--accent)" strokeWidth="2.4" fill="none"/>:
 m.values.map((v,j)=><rect key={j} x={x(j)-130/n} width={260/n} y={Math.min(y(v),y(0))} height={Math.abs(y(v)-y(0))} fill="var(--accent)"/>)}
 {m.reference!=null&&<path stroke="var(--plot-gold)" strokeDasharray="6 4" strokeWidth="2.5" d={'M52 '+y(m.reference)+'h324'}/>}
 {ticks.map(j=><text key={j} x={x(j)} y="177" textAnchor="middle">{name(j)}</text>)}
 <circle cx={x(i)} cy={y(m.values[i])} r="5" fill="var(--text)" stroke="var(--paper)" strokeWidth="1.5"/>
 </svg>
 <label>{m.x} {name(i)} · {fmt(m.values[i])} {m.unit}
 <input aria-label={'Inspect '+m.x} type="range" disabled={n===1} min={0} max={n-1} value={i} onChange={e=>pick(+e.target.value)}/></label></>}
 {m.reference!=null&&<div className="reference-key">Dashed · {m.referenceName} {fmt(m.reference)} {m.unit}</div>}
 <p>{m.note}</p></figure>
}
