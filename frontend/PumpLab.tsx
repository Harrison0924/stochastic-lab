import {useEffect,useState,memo} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {baseline,Pair,spaces,system,policies,trials} from './equipment'
import {pc,Choices} from './PumpTools'
import {Population,Evidence,Forecast,Trials} from './PumpFlow'
import {Landscape} from './PumpLandscape'
import {Compute,Circuit,Decision} from './PumpCompute'
import './station.css'
import './equipment.css'
import {pumpFeedback} from './pumpFeedback'
import {ChangeNote,Change} from './VisualMath'

const chapters=['distributions','inference','processes','simulation','chains','energy','compute','circuits','decisions']
const views=[Population,Evidence,Forecast,Trials,Landscape,Landscape,Compute,Circuit,Decision]
const lessons=[
 ['How much risk is hidden by two individual rates?','A common outage can disable both pumps. Multiplying marginal rates loses this dependency. Count 00, 01, 10 and 11 first. Then restrict the population to observations compatible with a report.','Under independent failures, how do you find joint risk?','Multiply the rates','Add the rates',0,'Only multiply when knowing A leaves the probability of B unchanged.'],
 ['Should an A alarm change our belief about B?','The conditional denominator counts every way to see the observation. When only rates are given, multiply each prior state share by its likelihood to reconstruct those counts. Normalize before making a forecast.','With point rates, a positive shared shock chance and A hits more frequent than false alarms, what happens to B risk after an A alarm?','It stays fixed','It rises',1,'A failure makes the common outage more plausible. Without shared causes the indirect update can vanish.'],
 ['Will repairs restore service by dispatch?','An alarm describes the present. Project its four masses through a row kernel. If age changes failure risk, expand the state before using this memory assumption.','Can a broken pair recover in one interval with positive repair and no certain shock?','Yes','No',0,'A repair transition can leave the failed state. A posterior is not a permanent label.'],
 ['Can we trust an outage estimate?','One branch per day gives a history. Repeat independent histories to estimate a path event. For these four states prefer exact propagation when only final risk matters.','What does a larger batch reduce?','Sensor bias','Sampling spread',1,'A larger sample represents the assumed model more precisely, including any bias.'],
 ['Which pump is less reliable?','Our previous simulator assumed fixed rates. Invert the calibration likelihood to infer them. Fresh posterior draws need a normalized table. Gibbs needs only one slice, while symmetric Metropolis needs just a ratio. Compare starts before trusting either walk.','A walk stays near one corner. What should you test?','Discard repeats','Compare opposite starts',1,'Repeats represent residence time. Slow travel between separated regions can hide a second explanation.'],
 ['Why is a plausible region hard to reach?','Write energy as negative log mass. Local moves across a high barrier have low acceptance. Cooling changes the target. It does not give better samples from the original distribution.','At which temperature does this construction recover the input mass?','T = 1','As T approaches zero',0,'At unit temperature exponentiation undoes the logarithm. Lower temperature favors the modes.'],
 ['How much computation can we reuse?','Normalizing a large target repeats a scalar calculation. Map it across states and reduce. Include compilation for a one-off job. Avoid differentiating a hard sampled decision as though it were smooth.','Which operation removes the state axis?','The sum','The exponential',0,'One exponential per state preserves shape. The reduction combines entries.'],
 ['Can a random gate make correlated failures?','JAX executes array operations. Torx describes stochastic gates and samples their outcomes. Check both the input and the conditional transition law. A general energy factor need not be a gate.','From 00, can PCNOT alone create 11?','Yes','No',1,'Its control is zero. First generate uncertainty on the left wire.'],
 ['Which maintenance contract should we buy?','A probability law gives risk, not its dollar value. Set constraints and losses before searching. Enumerate four contracts exactly. Use descent only for a smooth continuous choice.','Does the lowest energy state identify the cheapest contract?','No','Yes',0,'Energy describes state weights. The objective prices interventions and consequences.']
] as const
type Version={id:string,cursor:number,parent:string|null,model:Pair}
const Report=memo(function Report({m}:{m:Pair}){
 const s=system(m),o=policies(m)[m.choice]
 return <p>{m.source} · common shock {m.shock}% · repair {m.repair}% · seed {m.seed} · Prior 11 {pc(s.prior[3])} → {m.sensor} {m.signal} → {pc(s.posterior[3])} → day {m.days} {pc(s.final[3])} · {trials(m,s).lost}/{m.n} sampled outages · {o.name} ${o.cost.toFixed(2)} {o.ok?'feasible':'over limit'}</p>
})
export default function Equipment({api}){
 const query=new URLSearchParams(useLocation().search)
 const [m,set]=useState<Pair>(baseline),[versions,load]=useState<Version[]>([]),[parent,base]=useState<string|null>(null)
 const [ready,open]=useState(false),[message,status]=useState(''),[busy,wait]=useState(false)
 const [answer,predict]=useState(-1),[review,check]=useState(false),[pin,compare]=useState<Pair>()
 const [expanded,toggle]=useState(query.has('history'))
 const [more,showMore]=useState(false)
 const [feedback,describe]=useState<Change>()
 useEffect(()=>{
 let live=true
 api('equipment').then(({versions:list})=>{
 if(!live)return
 load(list);showMore(list.length===30)
 const saved=list[0],view=Number(query.get('view'))
 set({...saved?.model||baseline,...(query.has('view')&&Number.isInteger(view)&&views[view]?{page:view}:{})})
 base(saved?.id||null);open(true)
 }).catch(()=>{open(true);status('History unavailable. Working on a local draft.')})
 return ()=>{live=false}
 },[])
 const s=system(m),page=m.page,View=views[page],lesson=lessons[page]
 function patch(change:Partial<Pair>){
 describe(pumpFeedback(m,{...m,...change}))
 set(old=>({...old,...change}))
 if(change.page!==undefined||change.mode){predict(-1);check(false)}
 status('Unsaved draft')
 }
 async function save(){
 wait(true)
 try{
 const v=await api('equipment',{parent,model:m})
 load(old=>[v,...old]);base(v.id);status('Saved version '+v.cursor)
 }catch{status('Save failed. Draft retained. Try again after reconnecting.')}
 finally{wait(false)}
 }
 async function older(){
 try{
 const result=await api('equipment?before='+versions.at(-1).cursor)
 load(old=>[...old,...result.versions]);showMore(result.versions.length===30)
 }catch{status('Cannot fetch older versions.')}
 }
 if(!ready)return <main>Opening reliability study…</main>
 return <main className="station pump">
 <div className="pumpTitle"><div><small>RESEARCH STATION　/　SYNTHETIC DATA</small><h1>Visual Mathematical Laboratory</h1><Link to="/models">Build a network, factor graph or circuit →</Link></div>
 <Choices items={['Guided discovery','Free exploration']} value={m.mode==='Guided'?0:1} set={k=>patch({mode:k?'Free':'Guided'})}/></div>
 <div className="pumpTabs spaces">{spaces.map((name,i)=><button key={i} aria-pressed={page===i} onClick={()=>patch({page:i})}>{name}</button>)}</div>
 <div className="pumpRibbon"><b>Two cooling pumps · 1 means down</b><span>Both down</span>
 {['Prior','After signal','Day '+m.days].map((v,i)=><button key={i} onClick={()=>patch({page:i})}>{v} <b>{pc([s.prior,s.posterior,s.final][i][3])}</b></button>)}</div>
 {m.mode==='Guided'&&<div className="pumpPrompt"><h2>{lesson[0]}</h2>
 <p>{lesson[1]}</p><b>Predict · {lesson[2]}</b>
 <Choices items={[lesson[3],lesson[4]]} value={answer} set={k=>{predict(k);check(false)}}/>
 {answer>=0&&<button onClick={()=>check(true)}>Explain prediction</button>}
 {review&&<p role="status">{answer===lesson[5]?'That follows. ':'Reconsider. '}{lesson[6]}</p>}</div>}
 <View key={page} {...{m,patch,api}} feedback={<ChangeNote value={feedback}/>}/>
 <div className="pumpFoot">
 <Link to={'/learn?chapter='+chapters[page]}>Related chapter</Link>
 <button onClick={()=>compare(m)}>Pin for comparison</button>
 <button className="commit" disabled={busy} onClick={save}>Save version</button>
 {page<8&&<button onClick={()=>{patch({page:page+1});window.scrollTo(0,0)}}>Next · {spaces[page+1]} →</button>}
 <span role="status">{message}</span>
 </div>
 {pin&&<section><b>Pinned model</b><Report m={pin}/><b>Draft</b><Report m={m}/><button onClick={()=>compare(undefined)}>Close comparison</button></section>}
 <details open={expanded} onToggle={e=>toggle(e.currentTarget.open)}><summary>Reliability notebook · {versions.length} loaded</summary>
 <p>Goal · keep at least one pump running on dispatch day. Unknowns include failure, repair and common power loss. The synthetic calibration log stays fixed. Inputs, rules, random seeds and choices replay from each saved snapshot. Native timings are transient.</p>
 <label>Assumptions and decision<textarea maxLength={400} value={m.note} onChange={e=>patch({note:e.target.value})}/></label>
 <p>Draft based on {versions.find(v=>v.id===parent)?.cursor||'initial model'}. Saving appends a version. Reopen an older one to branch. Leaving discards unsaved changes.</p>
 <button onClick={()=>{base(null);patch(baseline)}}>New baseline draft</button>
 {expanded&&versions.map(v=><section key={v.id}><b>Version {v.cursor} · {spaces[v.model.page]} · {v.parent?'from '+(versions.find(r=>r.id===v.parent)?.cursor||v.parent.slice(0,6)):'root'}</b>
 <Report m={v.model}/><p>{v.model.note}</p>
 <details><summary>Inspect inputs and equations</summary><p>Joint risk from rates c + (1−c)ab. Multiply the initial table by sensor likelihoods and normalize, then apply the row matrix once per day. Contract loss = price + residual risk × damage.</p><pre>{JSON.stringify(v.model,null,2)}</pre></details>
 <button onClick={()=>{base(v.id);patch(v.model);window.scrollTo(0,0)}}>Open draft</button><button onClick={()=>compare(v.model)}>Compare with draft</button></section>)}
 {more&&<button onClick={older}>Earlier versions</button>}
 </details></main>
}
