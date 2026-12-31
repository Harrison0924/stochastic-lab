import {useDraft} from './Screen'
import {ReactNode,useEffect,useRef,useState} from 'react'
import {Tensor,address,axisNames,coords,indices,shapeText,size} from './arrayModel'
import './visualMath.css'

export const fmtCell=(v:number)=>String(+v.toFixed(4))
export const slot=(t:Tensor,i:number)=>t.shape.length?address(coords(t.shape,i)):''
export function NumberLine({value,min,max,label,set}:{value:number,min:number,max:number,label:string,set:(v:number)=>void}){
 return <div className="vm-number"><label>{label} = {value}
 <input aria-label={label} type="range" min={min} max={max} step=".1" value={value} onChange={e=>set(+e.target.value)}/></label>
 <div className="vm-play">{indices(max-min+1).map(i=><button key={i} aria-pressed={value===min+i} onClick={()=>set(min+i)}>{min+i}</button>)}</div>
 </div>
}
export type Change={what:string,where:string,why:string,fixed:string,next:string}
export function ChangeNote({value}:{value?:Change}){
 return value?<div className="vm-change" role="status"><b>{value.what}</b>
 <div>{value.where} {value.why}</div><div>{value.fixed}</div><em>{value.next}</em></div>:null
}
export function Options({items,current,onPick,label}:{items:readonly string[],current:number,onPick:(i:number)=>void,label:string}){
 return <div role="group" aria-label={label} className="vm-options">{items.map((x,i)=>
  <button key={x} aria-pressed={i===current} onClick={()=>onPick(i)}>{x}</button>)}</div>
}
export function Grid({t,name,active=[],selected=-1,pick,inside,old,axis}:{t:Tensor,name:string,active?:number[],selected?:number,pick:(i:number)=>void,inside?:(i:number)=>ReactNode,old?:Tensor,axis?:number}){
 const rank=t.shape.length,cols=t.shape.at(-1)??1,rows=t.shape.at(-2)??1
 return <div className="vm-array" role="group" aria-label={name} data-rank={rank}>
 <div className="vm-caption"><strong>{name}</strong><code>{shapeText(t.shape)}</code></div>
 <div className="vm-scroll">
 {indices(t.shape[0]&&rank===3?t.shape[0]:1).map(layer=>
  <div key={layer} className="vm-layer">
   {rank===3&&<b data-ax={axis===0}>layer {layer}</b>}
   <div className="vm-grid" style={{gridTemplateColumns:(rank>1?'1.4rem ':'')+'repeat('+cols+', minmax(44px,1fr))'}}>
    {rank>1&&<span/>}
    {rank>0&&indices(cols).map(j=><span key={'col'+j} data-ax={axis===rank-1}>{j}</span>)}
    {indices(rows*cols).flatMap(k=>{
     const i=layer*rows*cols+k
     return [rank>1&&k%cols===0?<span key={'row'+k} data-ax={axis===rank-2}>{Math.floor(k/cols)}</span>:null,
      <button key={i} aria-label={name+slot(t,i)+' = '+fmtCell(t.data[i])} aria-pressed={i===selected}
       data-lit={active.includes(i)} onClick={()=>pick(i)} onKeyDown={e=>{
        const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols,PageUp:-cols*rows,PageDown:cols*rows}[e.key]
        if(delta===undefined||e.altKey||e.metaKey||e.ctrlKey)return
        e.preventDefault()
        const next=i+delta
        const dest=e.currentTarget.closest('.vm-array')?.querySelectorAll('button')[next]
        if(dest){dest.focus();pick(next)}
       }}>
       {inside&&<small>{inside(i)}</small>}
       {old&&old.data[i]!==t.data[i]&&<del>{fmtCell(old.data[i])}</del>}
       {fmtCell(t.data[i])}</button>]
    })}
   </div>
  </div>)}
 </div></div>
}
export function Edit({label,value,change,min=-99,max=99}:{label:string,value:number,change:(v:number)=>void,min?:number,max?:number}){
 // Give each selected address its own field. An effect that copies props into a
 // draft can race the first keystroke after a tap, especially on touch WebKit.
 function apply(field:HTMLInputElement){
  const v=field.valueAsNumber
  if(Number.isInteger(v)&&v>=min&&v<=max&&v!==value)change(v)
  else field.value=String(value)
 }
 return <div className="vm-edit"><b>{label}</b>
 <button aria-label={'Decrease '+label} disabled={value<=min} onClick={()=>change(value-1)}>−</button>
 <input key={label+'='+value} type="number" aria-label={'Edit '+label} min={min} max={max} step={1} defaultValue={value}
  onBlur={e=>apply(e.currentTarget)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();e.currentTarget.blur()}}}/>
 <button aria-label={'Increase '+label} disabled={value>=max} onClick={()=>change(value+1)}>+</button></div>
}
export function Play({at,total,seek}:{at:number,total:number,seek:(i:number)=>void}){
 const [speed,pace]=useState(850),[running,run]=useState(false)
 const ref=useRef(seek)
 ref.current=seek
 useEffect(()=>{
  const pause=()=>run(false)
  window.addEventListener('lab-open-help',pause)
  return ()=>window.removeEventListener('lab-open-help',pause)
 },[])
 useEffect(()=>{
  if(!running)return
  if(at>=total-1){run(false);return}
  const timer=setTimeout(()=>ref.current(at+1),speed)
  return ()=>clearTimeout(timer)
 },[speed,at,running,total])
 const move=(i:number)=>{run(false);seek(i)}
 return <div className="vm-play">
 <button onClick={()=>move(0)}>Replay</button><button disabled={!at} onClick={()=>move(at-1)}>Back</button>
 <button disabled={total<2} onClick={()=>{if(at===total-1)seek(0);run(!running)}}>{running?'Pause':'Play'}</button>
 <button disabled={at>=total-1} onClick={()=>move(at+1)}>Step</button>
 <select aria-label="Playback speed" value={speed} onChange={e=>pace(+e.target.value)}><option value={1500}>Slow</option><option value={850}>Normal</option><option value={350}>Fast</option></select>
 <small>{at+1} / {total}</small></div>
}
export function Stack({t,selected,pick,axis}:{t:Tensor,selected:number,pick:(k:number)=>void,axis:number}){
 const [view,turn]=useDraft('VisualMath.view',[.56,.45,1])
 const drag=useRef<{x:number,y:number,view:number[],i:number}|null>(null)
 const [yaw,pitch,zoom]=view
 const point=(x:number[])=>{
  const [d,r,c]=x.map((u,i)=>u-(t.shape[i]-1)/2)
  const u=c*Math.cos(yaw)-r*Math.sin(yaw),z=r*Math.cos(yaw)+c*Math.sin(yaw)
  const scale=zoom*290/(Math.hypot(...t.shape))
  return {x:210+u*scale,y:182+(d*Math.cos(pitch)+z*Math.sin(pitch))*scale,z:z*Math.cos(pitch)-d*Math.sin(pitch)}
 }
 const points=t.data.map((v,i)=>({i,v,...point(coords(t.shape,i))}))
 const here=coords(t.shape,selected)
 return <>
 <svg className="vm-stack" viewBox="0 0 420 360" aria-label="Rotate the stack or use the matching tables below" role="img"
  onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current={x:e.clientX,y:e.clientY,view,i:Number((e.target as Element).closest('[data-dot]')?.getAttribute('data-dot')??-1)}}}
  onPointerMove={e=>{const p=drag.current;if(p)turn([p.view[0]+(e.clientX-p.x)*.012,p.view[1]+(e.clientY-p.y)*.012,zoom])}}
  onPointerUp={e=>{const p=drag.current;drag.current=null;if(p&&p.i>=0&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<6)pick(p.i)}}
  onPointerCancel={()=>drag.current=null}>
  {points.map(p=>coords(t.shape,p.i).map((v,k)=>{
   if(!v)return null
   const q=points[p.i-size(t.shape.slice(k+1))]
   return <line key={k} x1={p.x} x2={q.x} y1={p.y} y2={q.y} stroke={axis===k?'var(--accent)':'currentColor'} opacity={axis===k?.8:.18} strokeWidth={axis===k?3:1}/>
  }))}
  {[...points].sort((a,b)=>a.z-b.z).map(p=>{
   const on=coords(t.shape,p.i)[axis]===here[axis]
   return <g key={p.i} data-dot={p.i}><circle cx={p.x} cy={p.y} r="16" fill={on?'var(--accent)':'var(--paper)'} stroke={p.i===selected?'#dd8726':'var(--accent)'} strokeWidth={p.i===selected?5:1}/>
   <text x={p.x} y={p.y+5} textAnchor="middle" fontSize="14" fill={on?'var(--paper)':'currentColor'}>{p.v}</text></g>
  })}
 </svg>
 <div className="vm-play"><button onClick={()=>turn([yaw+.35,pitch,zoom])}>Turn</button><button onClick={()=>turn([yaw,pitch+.3,zoom])}>Tilt</button>
 <button onClick={()=>turn([yaw,pitch,Math.max(.5,zoom-.2)])}>Zoom −</button><button onClick={()=>turn([yaw,pitch,Math.min(2,zoom+.2)])}>Zoom +</button>
 <button onClick={()=>turn([.56,.45,1])}>Reset view</button></div>
   <p>Drag to rotate. Lines trace the {axisNames(t.shape)[axis]} direction. Filled circles share one {axisNames(t.shape)[axis]} index. Use the matching tables to select without rotation.</p></>
}
