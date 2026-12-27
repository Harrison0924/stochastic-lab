import {createContext,useContext,useEffect,useState,type ReactNode} from 'react'
import math from 'lab-equation'
import './vector.css'
import './guide.css'
import {useLocation} from 'react-router-dom'
import {modules,guides} from './course'

import {Steps} from './Navigation'
export function LabEntry({id}:{id:string}){
 const course=modules.find(m=>m[0]===id)
 return course?<a className="lab-entry" href={'#/'+course[1]+'-lab'}>Practice · {course[2]} →</a>:null
}
const Mode=createContext({guided:true,complete:()=>{}})
export const useGuide=()=>useContext(Mode)
export function Activities({title,items}:{title:string,items:Record<string,React.ComponentType>}){
 const route=useLocation()
 const key=route.pathname.slice(1,-4)
 const [lesson,,name,next,nextName]=modules.find(m=>m[1]===key)!
 const query=new URLSearchParams(route.search)
 const tab=Math.max(0,Math.min(Object.keys(items).length-1,parseInt(query.get('activity')||'1')-1||0))
 const guided=query.get('mode')!=='sandbox'
 const guide=(enabled:boolean)=>{window.location.hash='/'+key+'-lab?activity='+(tab+1)+(enabled?'':'&mode=sandbox')}
 const [version,replay]=useState(0)
 const [,refresh]=useState(0)
 const labels=Object.keys(items),Active=Object.values(items)[tab]
 const [scenario,action,summary]=guides[key][tab]
 const url=(i:number)=>'#/'+key+'-lab?activity='+(i+1)+(guided?'':'&mode=sandbox')
 const solved=(i:number)=>hasGoal(key+'-activity-'+i)
 const complete=()=>{try{localStorage.setItem('academy:last',url(tab).slice(1))}catch{};saveGoal(key+'-activity-'+tab);window.dispatchEvent(new CustomEvent('activity-solved',{detail:url(tab).slice(1)}));window.dispatchEvent(new Event('lab-progress'));refresh(v=>v+1)}
 useEffect(()=>{window.scrollTo(0,0)},[key,tab])
 const links=<Steps position={`Activity ${tab+1} of ${labels.length}`}
 previous={tab?[url(tab-1).slice(1),labels[tab-1]]:['/'+lesson,name]}
 next={tab+1<labels.length?[url(tab+1).slice(1),labels[tab+1]]:['/'+next,nextName]}/>
 return <Mode.Provider value={{guided,complete}}><div className="vl"><div className="vl-wrap">

  <div className="row"><h1>{title}</h1><div className="lab-tabs">
   <button aria-pressed={guided} onClick={()=>guide(true)}>Guided</button>
   <button aria-pressed={!guided} onClick={()=>guide(false)}>Sandbox</button>
   <button onClick={()=>replay(version+1)}>Restart activity</button>
  </div></div>
  <div className="row"><label className="activity-picker">Activity
   <select value={tab} onChange={e=>window.location.hash=url(+e.target.value)}>{labels.map((label,i)=><option key={label} value={i}>{solved(i)?'✓ ':''}{i+1} · {label}</option>)}</select></label>
   <div className="lab-tabs activities">{labels.map((label,i)=><a key={label} href={url(i)} aria-current={i===tab?'step':undefined}>{solved(i)?'✓':i+1} · {label}</a>)}</div>
   <small title="Solve at least one challenge in an activity to earn its check">Activities with a solved challenge · {labels.filter((_,i)=>solved(i)).length}/{labels.length}</small></div>
  {guided&&<div className="guide-intro"><div>{scenario}</div><div className="first-action"><b>Try this first</b> {action}</div></div>}
  <div className="vl-grid" key={tab+'-'+version}><Active/>{guided&&<div className="mobile-action"><b>Try this first</b> {action}</div>}</div>
  {guided&&<div className="guide-recap"><b>Takeaway · {labels[tab]}</b> {summary}</div>}
  {links}
 </div></div></Mode.Provider>
}
export type Symbols=Record<string,[string,string|number,string,string?]>
export function Equation({formula,live,result,terms,focus,select,observe}:{formula:string,live:string,result:ReactNode,terms:Symbols,focus:string,select:(id:string)=>void,observe?:ReactNode}){
 function render(line:string,numeric=false){
  return line.split(/(@\w+)/).map((part,i)=>{
   const id=part.slice(1)
   if(!part.startsWith('@')||!terms[id])return <span key={i}>{part}</span>
   const [tex,value,description,color]=terms[id]
   return <button key={i} className="math-key" data-symbol={id} aria-label={(numeric?"Current value ":"Symbol ")+(numeric?value:tex)+" · "+description} aria-pressed={focus===id} title={description}
    style={{'--tone':color||'#8bdcf5'} as React.CSSProperties} onFocus={()=>select(id)} onMouseEnter={()=>select(id)} onClick={()=>select(id)}>
    {numeric?<span key={value} className="changed">{value}</span>:<span dangerouslySetInnerHTML={{__html:math(tex)}}/>}
   </button>
  })
 }
 const selected=terms[focus]
 const operators=[...new Set([...formula].filter(op=>'×+/=≤≈'.includes(op)))]
 const meanings:Record<string,string>={
  '×':'Multiply the adjoining quantities. In a probability flow, take the indicated fraction of the starting group.',
  '+':'Add contributions to the same total. For probabilities, these groups must not overlap.',
  '/':'Divide the numerator by the denominator. In a proportion the denominator is the group you are counting from.',
  '=':'The two sides describe the same quantity. The lower line uses the current values.',
  '≤':'Include values below the upper limit and the limit itself.',
  '≈':'This is an estimate or rounded value. The underlying calculation keeps its precision.'
 }
 return <div className="live-math" data-focus={focus}>
  <div className="formula" aria-label="General equation">{render(formula)}</div>
  <div className="numeric" aria-label="Substitution">{render(live,true)}</div>
  <strong>{result}</strong>
  {selected&&<div className="meaning"><b>{selected[1]}</b> · {selected[2]}</div>}
  {observe&&<div className="observe">{observe}</div>}
  {!!operators.length&&<details><summary>Read the notation</summary>{operators.map(op=><div key={op}><b>{op}</b> {meanings[op]}</div>)}</details>}
 </div>
}
export function Term({id,tex,active,onSelect}:{id:string,tex:string,active:boolean,onSelect:()=>void}){
 return <button aria-label={id} aria-pressed={active} onClick={onSelect} dangerouslySetInnerHTML={{__html:math(tex)}}/>
}
export function useTerms(notes:Record<string,string>){
 const [focus,set]=useState(Object.keys(notes)[0])
 const term=(id:string,tex=id)=><Term id={id} tex={tex} active={focus===id} onSelect={()=>set(id)}/>
 const note=<div className="vl-note"><b>Tap a term to inspect it</b><br/>{notes[focus]}</div>
 return {focus,term,note,setFocus:set}
}
export function Hints({steps}:{steps:string[]}){
 const [level,set]=useState(0)
 return <><button disabled={level===steps.length} onClick={()=>set(level+1)}>Hint · {level}/{steps.length}</button>
 {steps.slice(0,level).map((s,i)=><div key={i}>{i+1}. {s}</div>)}</>
}
export function hasGoal(id:string){
 try{return !!localStorage.getItem('lab-goal:'+id)}catch{return false}
}
export function saveGoal(id:string){
 try{localStorage.setItem('lab-goal:'+id,'1')}catch{}
}
export function Goal({task,ok,why,hints}:{task:string,ok:boolean,why:string,hints:string[]}){
 const {guided,complete}=useGuide()
 const [saved,set]=useState(()=>hasGoal(task))
 if(!guided)return null
 return <div className="vl-panel">
   <b>{task}</b>
   <p role="status">{ok?'Goal met. ':''}{why}</p>
   <div className="row"><button className="vl-check" disabled={!ok} onClick={()=>{if(ok){saveGoal(task);set(true);complete()}}}>{saved?(ok?'✓ Solved':'Solved previously'):ok?'Save verified result':'Goal not yet met'}</button>
   <Hints key={task} steps={hints}/></div>
 </div>
}
export function horizontal(update:(x:number)=>void){
 return {style:{touchAction:'none',cursor:'ew-resize'},
   onPointerDown:(e:React.PointerEvent<SVGElement>)=>e.currentTarget.setPointerCapture(e.pointerId),
   onPointerMove:(e:React.PointerEvent<SVGElement>)=>{
     const el=e.currentTarget
     if(el.hasPointerCapture(e.pointerId))update(new DOMPoint(e.clientX,e.clientY).matrixTransform(el.ownerSVGElement!.getScreenCTM()!.inverse()).x)
   }}
}
