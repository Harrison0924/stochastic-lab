import {useElementary} from './Elementary'
import {Frame,useStage,useDraft,useReading} from './Screen'
import {computing} from './Computing'
import {practice} from './PracticePath'
import {ProductsBench} from './ProductsBench'
import {Curve,Transform} from './CoordinateLab'
import {DistributionBench,NetworkBench} from './DistributionBench'
import {useEffect,useRef,useState} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {chapters,Chapter,Concept} from './curriculum'
import './station.css'
import {core} from './Discovery'
import {CheckCase,standing} from './Mastery'
import {initial,type Plan} from './stationModel'
import {coast,pct} from './advanced'

type Event='visited'|'applied'|'transfer'
export type ExerciseProps={plans:Plan[],unit:Chapter,complete:(note?:string)=>void,api:(path:string,body?:unknown)=>Promise<any>}
export const workspace:Record<string,number>={foundations:0,distributions:0,conditioning:1,inference:1,processes:2,simulation:3,chains:4,energy:5,compute:6,circuits:7,decisions:8,capstone:8}
const address=(id:Concept)=>'/learn?chapter='+id
function Transfer({unit,pass}:{unit:Chapter,pass:()=>void}){
 const [choice,set]=useDraft('answer',-1),[hint,reveal]=useDraft('hint',0)
 const [question,a,b,correct,why]=unit.transfer
 return <section><h3>Try a different setting</h3><p>{question}</p>
 {[a,b].map((label,k)=><button key={k} className="dispatch" aria-pressed={choice===k} onClick={()=>{set(k);if(k===correct)pass()}}>{label}</button>)}
 {choice>=0&&<p role="status">{choice===correct?'Yes. '+why:why}</p>}
 {choice!==correct&&<><button disabled={hint===2} onClick={()=>reveal(hint+1)}>Hint {hint}/2</button>
 {unit.transferHints.slice(0,hint).map(text=><p key={text}>{text}</p>)}</>}
 </section>
}
// Explore alternatives without ever posting a plan to the project.
function ReefPreview({saved}:{saved?:Plan}){
 const [boat,select]=useDraft('reef.boat',saved?.boat??0)
 const [sail,leave]=useDraft('reef.day',saved?.sail??1)
 const {rough,choices}=coast({...initial,signal:1,sail})
 const choice=choices[boat]
 const reading=useReading({
  title:'Can this boat meet the clinic’s target?',
  values:choices.map(v=>v.name+' · '+pct(v.success)),
  entries:[['Departure','Day '+sail],['Boat',choice.name],['Rough water',pct(rough)],['Cost','$'+choice.price],['On time',pct(choice.success)]],
  steps:['Among red signals, 12 of 18 days were rough. Start at 12 / 18.',
    'Repeat 0.12 × (1 − p) + 0.70 × p for '+sail+' day(s) → '+pct(rough)+' rough.',
    'Smooth and on time · '+pct(1-rough)+' × '+pct(choice.calm)+' ≈ '+pct((1-rough)*choice.calm),
    'Rough and on time · '+pct(rough)+' × '+pct(choice.wave)+' ≈ '+pct(rough*choice.wave),
    'Add both contributions → '+pct(choice.success)+' on time at $'+choice.price+'.'],
  impact:'The service target is 89%. Waiting changes sea risk and adds $8 per day to every quote.'
 })
 if(reading)return reading
 return <div className="bench"><section><h3>Departure after a red buoy signal</h3>
 <p>Explore synthetic options here. Your saved clinic plan stays unchanged.</p>
 {[1,2,3].map(day=><button key={day} aria-pressed={sail===day} onClick={()=>leave(day)}>Day {day}</button>)}
 <p>Rough water · {pct(rough)}</p>
 {choices.map((v,i)=><button key={v.name} className="mass" aria-pressed={boat===i} onClick={()=>select(i)}>
 <span>{v.name} · {pct(v.success)} on time</span><i style={{width:pct(v.success)}}/></button>)}</section>
 <section><h3>{choice.name} · ${choice.price}</h3>
 <p>On time in smooth water · {pct(choice.calm)}</p><p>On time in rough water · {pct(choice.wave)}</p>
 <p className="s53-note">The forecast puts {pct(rough)} of the weight on the rough rate. Compare the result with 89% before comparing prices.</p>
 <Link to="/investigate?stage=9&from=capstone">Open the independent project →</Link></section></div>
}
export default function Learn({api,data,immersive=false}){
 const stage=useStage()
 const route=useLocation()
 const target=new URLSearchParams(route.search).get('chapter')
 const [history,set]=useState<string[]>([]),[resume,restore]=useState<string>(),[error,warn]=useState('')
 const [plans,store]=useState<Plan[]>([])
 const [proof,remember]=useState<string[]>([])
 const map=useRef<HTMLDetailsElement>(null)
 const writes=useRef(Promise.resolve())
 useEffect(()=>{
 let live=true
 async function load(){
 try{
 await writes.current
 const [state,book]=await Promise.all([api('learning'),api('station')])
 if(live){set(old=>[...new Set([...old,...state.events])]);remember(state.practice||[]);store(book.plans);restore(old=>old||state.cursor||chapters[0].id)}
 }catch{if(live){restore(chapters[0].id);warn('Cannot sync learning history. Browser activities remain available.')}}
 }
 load()
 window.addEventListener('focus',load)
 return ()=>{live=false;window.removeEventListener('focus',load)}
 },[])
 const unit=chapters.find(u=>u.id===(target||resume))||chapters[0]
 useElementary(unit.id)
 const Exercise={...core,...practice,...computing}[unit.id]
 const index=chapters.indexOf(unit),next=chapters[index+1]
 const has=(u:Chapter,event:Event)=>history.includes(u.id+'/'+event)
 function mark(event:Event,note?:string){
 if(event==='transfer'&&has(unit,event))return
 writes.current=writes.current.then(async()=>{
 const state=await api('learning',{id:unit.id,event,note})
 set(old=>[...new Set([...old,...state.events])]);warn('')
 }).catch(()=>warn('Progress could not be saved. Reconnect and retry this step.'))
 }
 useEffect(()=>{if(resume){map.current?.removeAttribute('open');mark('visited');window.scrollTo(0,0)}},[unit.id,!!resume])
 useEffect(()=>{if(unit.id==='capstone'&&plans.length===9&&!has(unit,'applied'))mark('applied')},[unit.id,plans.length])
 if(!resume)return <main>Opening your study record…</main>
 const record=(u:Chapter)=>['visited','applied','transfer'].filter((e:Event)=>has(u,e)).join(' · ')||'Ready'
 const status=(u:Chapter)=>standing(u.id,history,proof)
 const recommended=chapters.find(u=>status(u)!=='Mastered')
 const challenge=unit.id==='foundations'?'linear':unit.id
 if(immersive)return <Frame key={unit.id} scope={'chapter/'+unit.id} title={unit.title} section={'Chapter '+(index+1)+' / '+chapters.length} deck={challenge}
 status={status(unit)} reference={address(unit.id)+'&view=reference'}
 tools={<select aria-label="Chapter" value={unit.id} onChange={e=>window.location.hash=address(e.target.value as Concept)}>
 {chapters.map((u,k)=><option key={u.id} value={u.id}>{k+1}. {u.title}</option>)}</select>}>
 {error&&<p role="alert">{error}</p>}
 {stage===0?<div className="s53-center s53-two">
 <section><small>What will you decide?</small><h2>{unit.problem}</h2><p>{unit.intuition}</p>
 <p className="s53-note">{unit.objective}</p>
 <details><summary>Explain another way</summary><p>{unit.alternative}</p></details>
 {unit.requires.length>0&&<details><summary>Review prerequisites</summary>{unit.requires.map(id=>{const u=chapters.find(x=>x.id===id);return <p key={id}><Link to={address(id)}>{u.title}</Link> · {u.intuition}</p>})}</details>}
 </section><section><small>Current example · synthetic data</small>
 {Exercise?<Exercise {...{plans,unit,api}} complete={note=>mark('applied',note)}/>:<ReefPreview saved={plans[8]}/>}
 <details><summary>Worked example</summary><p>{unit.worked}</p></details>
 <Link to={'/laboratory?view='+workspace[unit.id]}>Visual laboratory →</Link>
 <details><summary>Explore related lessons</summary>{unit.refs.map(id=><p key={id}><Link to={'/'+id}>{(data.lessons[id]||data.archive[id])?.text[0]||id}</Link></p>)}</details>
 </section></div>:stage===4?<div className="s53-center s53-two station journey">
 <Transfer unit={unit} pass={()=>mark('transfer')}/>
 <section className="s53-path"><small>Apply this in your project</small><p>{unit.connection}</p>
 <Link to={'/investigate?stage='+unit.stage+'&from='+unit.id}>Open {unit.stage===9?'Reef clinic':'Station dispatch'} →</Link>
 {![4,6,7,9].includes(index)&&<Link to={'/weather?stage='+[1,2,4,4,0,5,0,0,7,0,6,8][index]}>Weather Intelligence Laboratory →</Link>}
 <details><summary>Independent check</summary><CheckCase unit={unit} status={status(unit)} proof={proof} remember={remember}/></details>
 {next?<Link to={address(next.id)}>Continue to {next.title} →</Link>:<Link to="/notebook">Review project notebook</Link>}</section>
 </div>:<div className={stage===1?'station journey s53-live':'s53-reading'}>
 {stage===1&&<p className="s53-aim">{unit.investigation}</p>}
 {Exercise?<Exercise {...{plans,unit,api}} complete={note=>mark('applied',note)}/>:<ReefPreview saved={plans[8]}/>}
 {stage===2&&<details><summary>Read the mathematical rule</summary><p>{unit.math}</p></details>}
 </div>}
 </Frame>
 return <main className="station journey">
 <div className="chapter-picker"><label>Chapter <select aria-label="Chapter" value={unit.id} onChange={e=>window.location.hash='/learn?chapter='+e.target.value+'&view=reference'}>
 {chapters.map((u,k)=><option key={u.id} value={u.id}>{k+1}. {u.title}</option>)}</select></label>
 <Link to="/challenge">Practice</Link>
 <details ref={map}><summary>Concept map</summary>
 <p>Viewed records a visit. Completed records the chapter task. Practiced means an independent attempt. Understood requires a correct calculation and reason. Mastered requires both independent cases, the task and the transfer question. These are practice milestones.</p>
 {recommended&&<Link className="booklink" to={address(recommended.id)}>Next incomplete chapter · {recommended.title}</Link>}
 <div className="concept-map">
 {chapters.map((u,k)=><Link key={u.id} aria-current={unit===u?'step':undefined} to={address(u.id)} onClick={()=>map.current?.removeAttribute('open')}>
 <small>{u.requires.length?'From '+u.requires.map(id=>chapters.findIndex(v=>v.id===id)+1).join(' + ')+' →':'Start here'}</small>
 <b>{k+1} · {u.title}</b><span>{status(u)} · {record(u)}</span></Link>)}</div></details></div>
 {error&&<p role="alert">{error}</p>}
 <div key={unit.id}>
 <small>CHAPTER {index+1} OF 12　 /　 {record(unit)}</small>
 <h1>{unit.title}</h1>
 <p className="aim">{unit.objective}</p>
 <p>{unit.problem}</p><small>Synthetic teaching example</small>
 <details><summary>Review prerequisites or demonstrate understanding</summary>
 {unit.requires.map(id=>{const u=chapters.find(x=>x.id===id);return <p key={id}><Link to={address(id)}>{u.title}</Link> · {u.intuition}</p>})}
 <p>Want to check what you know? Try the question in a different setting below. You can open any chapter on the map.</p></details>
 <p>{unit.intuition}</p>
 <h2>{unit.investigation}</h2>
 {Exercise&&<Exercise {...{plans,unit,api}} complete={note=>mark('applied',note)}/>}
 <Link className="challengeJump" to={'/challenge?set='+challenge}>Test your understanding →</Link>
 {['inference','conditioning','chains','energy','compute','circuits'].includes(unit.id)&&<Link className="booklink" to={'/models?example='+({circuits:'Bit circuit',energy:'Three pumps',chains:'Three pumps',compute:'Shared heat'}[unit.id]||'One sensor')}>Build and compare a model →</Link>}
 <details><summary>Explore the objects behind this calculation</summary>
 <Link className="booklink" to={'/explore?tool='+['linear','probability','evidence','evidence','linear','sampling','sampling','calculus','arrays','graph','calculus','sampling'][index]}>Mathematical laboratory →</Link>
 {unit.id==='foundations'&&<>
 <details><summary>Start with one variable and a rule</summary><Curve initial={0}/></details>
 <details><summary>Build a quote from a row and a column</summary><ProductsBench/></details>
 <details><summary>What else can a matrix do?</summary><Transform/></details></>}
 {unit.id==='distributions'&&<details><summary>Compare mass, density and spread</summary><DistributionBench/></details>}
 {['conditioning','inference'].includes(unit.id)&&<details><summary>Construct a small network and test dependence</summary><NetworkBench/></details>}
 {unit.id==='processes'&&<details><summary>Matrix convention in the reference</summary>This chapter uses a row of probabilities times a matrix. The three-state reference stores starting states in columns and multiplies a column vector. Transpose both objects to translate conventions.</details>}
 </details>
 <Link className="labJump" to={'/laboratory?view='+workspace[unit.id]}>Visual laboratory · investigate equipment reliability →</Link>
 <details><summary>Walk through the mathematics</summary><p>{unit.math}</p></details>
 <details><summary>Show a simpler example</summary><p>{unit.worked}</p></details>
 <details><summary>Explain another way</summary><p>{unit.alternative}</p></details>
 <section><h3>{unit.stage===9?'Reef clinic':'Station dispatch'} · synthetic data</h3>
 <p>{plans.length>=unit.stage?'Your decision is saved. Inspect it or replay on a protected branch.':plans.length+1<unit.stage?'Earlier dispatch choices are needed for this application. The project resumes at your next unsolved decision.':'Use the model to make a decision.'}</p>
 <Link to={'/investigate?stage='+unit.stage+'&from='+unit.id}>Open project →</Link></section>
 <Transfer unit={unit} pass={()=>mark('transfer')}/>
 <CheckCase unit={unit} status={status(unit)} proof={proof} remember={remember}/>
 <p>{unit.connection}</p>
 {![4,6,7,9].includes(index)&&<p><Link to={'/weather?stage='+[1,2,4,4,0,5,0,0,7,0,6,8][index]}>Weather Intelligence Laboratory →</Link> · {['Index a record','Measure spread','Select matching days','Update with two readings','','Run an ensemble','','','Verify a gradient','','Fit the forecasting rule','Make a forecast'][index]}</p>}
 {next?<Link className="forward" to={address(next.id)}>Continue to {next.title} →</Link>:<Link to="/notebook">Review the project notebook</Link>}
 <details><summary>Reference and implementation</summary><p>{unit.source}</p>{unit.refs.map(id=><Link className="booklink" key={id} to={'/'+id}>{(data.lessons[id]||data.archive[id])?.text[0]||id}</Link>)}</details>
 </div></main>
}
