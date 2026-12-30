import {useState,useEffect,useRef} from 'react'
import type {ReactNode} from 'react'
import {Lens,Concept} from './MathLens'
import {Pair} from './equipment'
export type Props={m:Pair,patch:(change:Partial<Pair>)=>void,api:(path:string,data?:any)=>Promise<any>,feedback?:ReactNode}
export const pc=(v:number)=>v>0&&v<.00005?'<0.005%':v<1&&v>.99995?'>99.995%':(100*v).toFixed(2)+'%'
export function Range({name,value,set,min=1,max=99,unit='%',step=1}:{name:string,value:number,set:(x:number)=>void,min?:number,max?:number,unit?:string,step?:number}){
 return <div className="pumpRange"><label>{name}<b>{value}{unit}</b></label>
 <div><button aria-label={'Decrease '+name} disabled={value<=min} onClick={()=>set(Math.max(min,value-step))}>−</button>
 <input aria-label={name} type="range" min={min} max={max} step={step} value={value} onChange={e=>set(+e.target.value)}/>
 <button aria-label={'Increase '+name} disabled={value>=max} onClick={()=>set(Math.min(max,value+step))}>+</button></div></div>
}
export function Choices({items,value,set}:{items:string[],value:number,set:(k:number)=>void}){
 return <div className="pumpTabs">{items.map((name,k)=><button key={name} aria-pressed={value===k} onClick={()=>set(k)}>{name}</button>)}</div>
}
export function Playback({step,max,seek,min=1}:{step:number,max:number,seek:(k:number)=>void,min?:number}){
 const [playing,play]=useState(false),[speed,pace]=useState(450)
 const next=useRef(seek)
 next.current=seek
 useEffect(()=>{
  const pause=()=>play(false)
  window.addEventListener('lab-open-help',pause)
  return ()=>window.removeEventListener('lab-open-help',pause)
 },[])
 useEffect(()=>{
 if(!playing)return
 if(step>=max){play(false);return}
 const handle=setTimeout(()=>next.current(step+1),speed)
 return ()=>clearTimeout(handle)
 },[step,playing,speed,max])
 return <div className="pumpPlay"><button onClick={()=>{play(false);seek(min)}}>Replay</button>
 <button disabled={step<=min} onClick={()=>{play(false);seek(step-1)}}>Back</button>
 <button onClick={()=>{if(step===max)seek(min);play(!playing)}}>{playing?'Pause':'Play'}</button>
 <button disabled={step===max} onClick={()=>{play(false);seek(step+1)}}>Step</button>
 <select aria-label="Playback speed" value={speed} onChange={e=>pace(+e.target.value)}><option value="1000">Slow</option><option value="450">Normal</option><option value="80">Fast</option></select>
 <input type="range" aria-label="Playback position" min={min} max={max} value={step} onChange={e=>{play(false);seek(+e.target.value)}}/></div>
}
export type Term=[string,string,string]
export function Inspector({title,terms,chosen,select,formula,steps,children,code,help}:{title:string,terms:Term[],chosen:number,select:(k:number)=>void,formula:string,steps:string[],children?:ReactNode,code?:string,help?:Concept}){
 const [level,reveal]=useState(1)
 return <section className="pumpInspector">
 <details open className="calcDetail"><summary>Calculation · {title}</summary>
 <p className="pumpFormula">{formula}</p>
 <div className="pumpTerms">{terms.map(([name,v],i)=><button key={i} aria-pressed={i===chosen} onClick={()=>select(i)}>{name}<b>{v}</b></button>)}</div>
 {help&&terms[chosen]?<Lens label={terms[chosen][0]} value={terms[chosen][1]} help={help}>{terms[chosen][2]}</Lens>:<p>{terms[chosen]?.[2]}</p>}
 <ol>{steps.slice(0,level).map((s,k)=><li key={k}>{s}</li>)}</ol>
 <button onClick={()=>reveal(level>=steps.length?1:level+1)}>{level>=steps.length?'Replay calculation':'Next operation'}</button>
 {children}
 {code&&<details><summary>Python · current calculation</summary><pre>{code}</pre></details>}
 </details></section>
}
export function Bars({labels,p,chosen,select,compare}:{labels:string[],p:number[],chosen:number,select:(k:number)=>void,compare?:number[]}){
 return <div className="pumpBars">{labels.map((s,i)=><button key={i} aria-pressed={chosen===i} onClick={()=>select(i)}><span>{s}<b>{pc(p[i])}</b></span>
 <i style={{width:p[i]*100+'%'}}/>{compare&&<i className="previous" style={{width:compare[i]*100+'%'}}/>}</button>)}</div>
}
