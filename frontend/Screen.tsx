import {useElementary} from './Elementary'
import {ReadingPlot,type PlotData} from './ReadingPlot'
import {createContext,useContext,useLayoutEffect,useRef,useState,ReactNode} from 'react'
import {Link,useLocation} from 'react-router-dom'
import './screen.css'

export const stages=['Understand','Visualize','Calculate','Compare','Apply'] as const
export const keys=stages.map(x=>x.toLowerCase())
export const SetPractice=createContext<(deck:string)=>void>(()=>{})
const Scope=createContext('')
export const useScope=()=>useContext(Scope)
export function useStage(){
 const q=new URLSearchParams(useLocation().search)
 return Math.max(0,keys.indexOf(q.get('stage')?.toLowerCase()))
}
export function readDraft<T>(key:string,initial:T):T{
 try{const raw=sessionStorage.getItem('screen53/'+key);return raw==null?initial:JSON.parse(raw)}catch{return initial}
}
export function writeDraft(key:string,value:unknown){
 try{sessionStorage.setItem('screen53/'+key,JSON.stringify(value))}catch{/* Memory state still works. */}
}
// Tab-local scratch space. Neither attempts nor proof records use these keys.
export function useDraft<T>(field:string,initial?:T){
 const scope=useScope()
 const key=scope+'/'+field
 const [v,set]=useState<T>(()=>scope?readDraft(key,initial):initial)
 useLayoutEffect(()=>{if(scope)writeDraft(key,v??null)},[scope,key,v])
 return [v,set] as const
}
export function useRouteSteps(owner?:string){
 const {pathname}=useLocation()
 const context=useScope()
 const scope=owner||context
 return (n:number)=>{
  const q=new URLSearchParams()
  if(scope.startsWith('chapter/'))q.set('chapter',scope.slice(8))
  q.set('stage',keys[n])
  return (scope.startsWith('chapter/')?'/learn':pathname)+'?'+q
 }
}
export function Frame({scope,title,section,tools,deck,children,status,reference}:{
 scope:string,title:string,section:string,tools?:ReactNode,deck:string,children:ReactNode,status?:string,reference:string
}){
 const stage=useStage(),url=useRouteSteps(scope)
 const explicit=new URLSearchParams(useLocation().search).has('stage')
 const last=readDraft('last/'+scope,'')
 const resume=explicit?-1:keys.findIndex((_,i)=>i!==0&&last===url(i))
 const area=useRef<HTMLDivElement>(null)
 const [selected,select]=useState(deck)
 const practice='/challenge?set='+selected+'&return='+encodeURIComponent(url(stage))
 useLayoutEffect(()=>{
  const node=area.current
  node.scrollTop=0
  node.focus({preventScroll:true})
  if(explicit)writeDraft('last/'+scope,url(stage))
 },[scope,stage,explicit])
 return <Scope.Provider value={scope}><SetPractice.Provider value={select}><main className="screen53" data-stage={keys[stage]}>
 <div className="s53-title"><div><small>{section}</small><h1>{title}</h1></div>
 <div className="s53-actions">{tools}<Link to={reference}>Full reference</Link></div></div>
 <div className="s53-steps" role="navigation" aria-label="Learning stages">
 {stages.map((s,i)=><Link key={s} aria-current={i===stage?'step':undefined} to={url(i)} replace={i===stage}><span>{i+1}</span>{s}</Link>)}
 <Link to={practice}><span>6</span>Practice</Link></div>
 <div ref={area} className="s53-page" tabIndex={-1} role="region" aria-label={stages[stage]+' · '+title}>{children}</div>
 <footer className="s53-footer">
 {resume>0?<Link to={url(resume)}>Resume {stages[resume]}</Link>:stage?<Link to={url(stage-1)}>← Previous</Link>:<Link to="/reference">Library</Link>}
 <small aria-live="polite">{status||stages[stage]} · {stage+1} / 6</small>
 <Link className="s53-next" to={stage<4?url(stage+1):practice}>{stage<4?'Continue →':'Test your understanding →'}</Link>
 </footer></main></SetPractice.Provider></Scope.Provider>
}

export function Walk({steps}:{steps:string[]}){
 const [n,set]=useDraft('walk',0)
 const i=Math.min(n,steps.length-1)
 return steps.length?<div className="s53-walk"><small>Calculation · {i+1} of {steps.length}</small>
 <div className="s53-track">{steps.map((_,k)=><button key={k} aria-label={'Calculation step '+(k+1)} aria-pressed={i===k} onClick={()=>set(k)}>{k+1}</button>)}</div>
 <div className="s53-line" aria-live="polite">{steps[i]}</div>
 <button disabled={!i} onClick={()=>set(i-1)}>Back a step</button>
 <button onClick={()=>set((i+1)%steps.length)}>{i===steps.length-1?'Replay':'Next step'}</button></div>:null
}

type Entry=[string,string|number]
type Snapshot={plot?:PlotData,title:string,entries:Entry[],values:string[],columns:number}
export type Case={question:string,choices:string[],answer:number,why:string,hint:string}
export type Guide={plot?:PlotData,figure?:ReactNode,title:string,intro:string,why:string,entries:Entry[],values:(string|number)[],columns?:number,steps:string[],task:Case,impact:string,example?:ReactNode,board?:ReactNode,edit?:ReactNode}
function Tile({data,other}:{data:Snapshot,other?:Snapshot}){
 return <div className="s53-tile">
 {data.plot?<ReadingPlot model={data.plot}/>:<div className="s53-sample" style={{gridTemplateColumns:'repeat('+data.columns+', minmax(0, 1fr))'}}>
 {data.values.map((x,i)=><b key={i} data-diff={other&&x!==other.values[i]}>{x}</b>)}</div>}
 {data.entries.map(([s,x],i)=><div key={s+i} className="s53-stat" data-diff={other&&(s!==other.entries[i]?.[0]||x!==other.entries[i]?.[1])}><span>{s}</span><strong>{x}</strong></div>)}</div>
}
export type Reading=Pick<Guide,'plot'|'title'|'entries'|'values'|'columns'|'steps'|'impact'|'board'>
export function useReading(data:Reading){
 const stage=useStage(),scope=useScope()
 useElementary('',undefined,[data.title,...data.steps,data.impact].join(' '))
 // Capture the first observation before editing a chapter in Visualize.
 useLayoutEffect(()=>{
  if(!scope||stage>1||readDraft(scope+'/pin',null))return
  writeDraft(scope+'/pin',snapshotOf(data))
 },[scope,stage])
 if(!scope||stage===1)return null
 if(stage===0)return <Tile data={snapshotOf(data)}/>
 return <GuideScreens data={data}/>
}
function snapshotOf(d:Reading):Snapshot{
 return {plot:d.plot,title:d.title,entries:d.entries,values:d.values.map(String),columns:d.columns||Math.min(d.values.length,3)||1}
}
export function GuideScreens({data:d}:{data:Reading & Partial<Guide>}){
 const stage=useStage(),url=useRouteSteps()
 const snapshot=snapshotOf(d)
 const [pin,save]=useDraft<Snapshot>('pin',snapshot)
 const [choice,answer]=useDraft<{question:string,k:number}>('application')
 const task=d.task,picked=task&&choice?.question===task.question?choice.k:-1
 if(stage===3)return <div className="s53-center s53-compare">
 <div className="s53-row"><h2>What changed?</h2><button onClick={()=>save(snapshot)}>{pin?'Replace A with B':'Pin current as A'}</button></div>
 {pin?<><div className="s53-columns">
 <section><small>A · Pinned</small><h3>{pin.title}</h3><Tile data={pin}/></section>
 <section><small>B · Current</small><h3>{d.title}</h3><Tile data={snapshot} other={pin}/></section></div>
 <p>{JSON.stringify(pin)===JSON.stringify(snapshot)?'Both views match. Change one input in Visualize and come back.':pin.title!==d.title?'The operation or selection differs. Read the labels before comparing positions.':'Highlighted values differ from A. Unmarked entries match at the displayed precision.'} {d.impact}</p></>:
 <><p>Pin this model, edit one input, then return here to see both versions.</p><Tile data={snapshot}/></>}
 <Link to={url(1)}>Edit B in Visualize →</Link></div>
 if(stage===4&&task)return <div className="s53-center s53-two"><section><small>Use the model</small><h2>{task.question}</h2>
 {task.choices.map((s,k)=><button className="s53-choice" aria-pressed={picked===k} key={k} onClick={()=>answer({question:task.question,k})}>{s}</button>)}
 {picked>=0&&<p className="s53-note" role="status">{picked===task.answer?task.why:task.hint}</p>}</section>
 <div className="vm"><small>Current example</small>{d.figure||d.example||<Tile data={snapshot}/>}<Link to={url(2)}>Review calculation</Link></div></div>
 if(stage===2)return <div className="s53-center s53-two"><section className="vm"><h2>{d.title}</h2>{d.figure||d.board||<Tile data={snapshot}/>}</section>
 <div>{d.figure&&d.board&&<div className="vm">{d.board}</div>}<Walk key={d.title} steps={d.steps}/><p>{d.impact}</p><Link to={url(1)}>Edit inputs</Link></div></div>
 return <div className="s53-center s53-two"><div><small>Start here</small><h2>{d.title}</h2><p>{d.intro}</p><p className="s53-note">{d.why}</p>
 <details><summary>How does the calculation work?</summary>{d.steps.map((s,i)=><p key={i}>{s}</p>)}</details>{d.edit}</div>
 <section className="vm"><small>Live example</small>{d.figure||d.example||<Tile data={snapshot}/>}</section></div>
}
