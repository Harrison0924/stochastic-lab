import {useElementary} from './Elementary'
import {ReadingPlot,successPlot} from './ReadingPlot'
import {chapters} from './curriculum'
import {standing} from './Mastery'
import type {Weather} from './weatherModel'
import {Advanced,Debrief,result} from './Extensions'
import {useEffect,useState} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {modules} from './course'
import {batch,counts,feedback,evidence,initial,model,Plan,posterior,rates,routes,targets,weather} from './stationModel'
import './station.css'

const titles=['Price the shipment','Set a delivery promise','Respond to a warning','Choose a dispatch day','Stress-test the plan','Infer equipment reliability','Fund a forecast service','Optimize the contract','Reef clinic challenge']
const historyNotes=[
 'One fee covers the booking. Each extra crate adds the same price and gives us more stock.',
 'Storms can give two travel times. We split their chances equally. Moving the deadline changes which trips count as late.',
 'The warning changes today’s storm chance. We assume the sensor still works as it did in the log.',
 'Each day uses the same chances of a storm starting or continuing. The simulation starts with the risk on dispatch day.',
 'Each trial is a new trip. Demand and breakdowns are separate risks here. Next we check how often the equipment really works.',
 'Each pair of rates started with the same chance. The inspection reports changed those chances. We assumed no false alarms.',
 'We measured repeated runs on tables of the same size. Our choice limits how many trips the next plan can simulate.',
 'We checked every contract and found the least costly reserve for each. This assumed immediate repairs.',
 'The boat trip uses local weather data. If the buoy moves, check how often it shows red in rough water again.'
]
const labs=['vector','probability','bayes','markov','monte']
const refs=['vectors','moments','bayes','markov','mc']
const brief=[
 'The station needs four crates. You can send a fifth as a spare. Choose the load, then find the carrier with the lowest total bill for that load.',
 'The station can wait seven or eight hours. Try both deadlines. Compare all three routes and choose one that arrives on time often enough.',
 'The sensor just sent a warning. Select all past days with a warning. How many were stormy? Use that share to decide whether to change routes.',
 'You can wait up to five days before sending the shipment. Follow both paths to a storm tomorrow. Then pick a day and a route. Travel time starts when you send the load.',
 'Count a trip only if it arrives on time with enough supplies and working equipment. Inspect one success and one failure. Choose two batches of trips. You have 3,200 trips in all. The standard error (SE) in each batch must be at most 2 percentage points.'
]
const notes=[
 'Read one row per carrier. Multiply the price per crate by q, the number of crates. Add one booking fee. This is the dot product with [1, q]. A bulk discount would change this rule. Next, check travel time.',
 'T means travel time. Multiply each time by its chance and add to get the mean E[T]. Variance tells us how spread out the times are. For a deadline D, add only the chances on bars at or before D. A warning can change those chances.',
 'The sensor caught 16 of 20 storms. We need the chance of a storm when it gives a warning. Count all 16 true and 8 false warnings. Of the 24 warnings, 16 came during storms. This update assumes the sensor still works the same way.',
 'Each row shows how the weather can change in one day. For tomorrow’s storm chance, add new storms and continuing storms. Repeat for each extra day. This Markov model assumes today’s weather tells us all we need about the past.',
 'Divide the number of successes by the number of trips n. If each independent trip has success chance p, the spread of this estimate is SE = √(p(1−p)/n). It is largest at p = 0.5, giving 0.5/√n. Four times as many trips halves that limit. More trips cannot fix a missing link between weather and breakdowns.'
]
const percent=(x:number)=>(100*x).toFixed(1)+'%'
function summary(i:number,c:Plan){
 if(i>=5)return result(i,c)
 if(c.route<0)return 'No route selected'
 const m=model(i===2&&c.groups!==5?1:i,c,c.route)
 return routes[c.route]+' · '+c.load+' crates · $'+m.cost+(i?' · '+c.deadline+' h · '+percent(m.onTime)+' on time':'')+(i>=2?' · '+percent(m.p)+' storm':'')+(i>=3?' · day '+c.days:'')+(i===4?' · '+percent(m.success)+' supplied ('+c.uptime+'% uptime) · 2 × '+c.n:'')
}
function Futures({c,patch}:{c:Plan,patch:(x:Partial<Plan>)=>void}){
 const [filter,set]=useState('All'),[index,pick]=useState(0)
 const runs=[71,197].map(seed=>batch(c,seed))
 const rows=runs[index].map((x,j)=>({...x,j})).filter(x=>filter==='All'||x.ok===(filter==='Success'))
 const [point,inspect]=useState(0)
 const x=rows[point]||rows[0]
 return <>
 <p>Browser CPU · independent equipment uptime {c.uptime}%, demand 5 crates on 10% of trips, otherwise 4. Weather comes from day {c.days}.</p>
 <div>Equipment assumption { [96,90].map(uptime=><button key={uptime} aria-pressed={c.uptime===uptime} onClick={()=>patch({uptime,seen:0})}>{uptime===96?'Baseline 96%':'Stress case 90%'}</button>)}</div>
 <b>Draws per batch</b><div>{[100,625,1600,2500].map(n=><button key={n} aria-pressed={n===c.n} onClick={()=>{patch({n,seen:0});inspect(0)}}>{n}</button>)}</div>
 <p>{2*c.n} draws · worst-case SE {percent(.5/Math.sqrt(c.n))}</p>
 {runs.map((run,j)=>{
 const wins=run.filter(x=>x.ok).length
 return <button key={j} aria-pressed={j===index} onClick={()=>{pick(j);inspect(0)}}>Batch {'AB'[j]} · {wins}/{c.n} = {percent(wins/c.n)}</button>})}
 <ReadingPlot key={index+'-'+c.n} model={successPlot(runs[index],model(4,c,c.route).success)}/>
 <h3>Sampled futures</h3>
 {['All','Success','Failure'].map(f=><button key={f} onClick={()=>{set(f);inspect(0)}} aria-pressed={filter===f}>{f}</button>)}
 <div>{rows.slice(Math.floor(point/6)*6,Math.floor(point/6)*6+6).map((v,j)=><button key={v.j} aria-pressed={x===v} onClick={()=>{inspect(Math.floor(point/6)*6+j);patch({seen:c.seen|(v.ok?1:2)})}}>#{v.j+1} {v.ok?'✓':'×'}</button>)}</div>
 {!!x&&<><input aria-label="Browse futures" type="range" min="0" max={rows.length-1} value={point} onChange={e=>inspect(+e.target.value)}/>
 <p>#{x.j+1} · {x.storm?'Storm':'Calm'} · {x.time} h ≤ {c.deadline} h {x.time<=c.deadline?'✓':'×'} · {x.working?'Running':'Broken'} · need {x.demand}, carry {c.load} → <mark>count {+x.ok}</mark></p></>}
 </>
}
function Workbench({i,start,save,busy}:{i:number,start:Plan,save:(c:Plan)=>void,busy:boolean}){
 const [c,set]=useState(start),[pin,compare]=useState<Plan>(),[step,advance]=useState(0)
 const [cell,select]=useState(0),[msg,tell]=useState('')
 function patch(x:Partial<Plan>){set({...c,...x});tell('')}
 const r=Math.floor(cell/3),j=cell%3,m=model(i,c,r),p=weather(i,c)
 const prev=c.days===1?posterior:weather(3,{...c,days:c.days-1})
 const {total,hits}=evidence(c.groups)
 const worked=[
 ['Set four crates. Tap the Pass unit fee to trace 12 × 4.','Add the $40 booking. Compare $88 for four with Ferry’s $102. Try five crates.'],
 ['Drag to 8 h. Tap Ferry’s 9 h bar.','Only half the storms miss. Compare 90% on time with Pass at 80%.'],
 ['Keep storm warnings. The fraction is 16/16 because you excluded false alarms.','Add calm warnings. Now 16 of 24 warnings coincide with storms. Compare Air with Ferry.'],
 ['Follow calm → storm. One third of today’s mass contributes 1/30.','Follow storm → storm. Add 0.4 to get 43.33%. Try day two. At an 8 h deadline check Ferry.'],
 ['Try 100 draws. Even perfect agreement leaves a 5 point worst-case SE.','Try 625. Compare both batches with the exact prediction, then inspect a failed trip.']
 ][i]
 function demo(){
 if(step===2){advance(0);return}
 const next=[
 {load:step?5:4},{deadline:8},{groups:step?5:1},{days:1},{n:step?625:100}
 ][i]
 patch({...next,seen:0})
 select([1,5,0,step?3:1,0][i]);advance(step+1)
 }
 return <>
 <h2>{i+1} · {titles[i]}</h2>
 <p>{brief[i]} <strong>Cap $125{i>0?' · minimum '+percent(targets[i])+(i===4?' fully supplied':' on time'):''}</strong></p>
 <button onClick={demo}>{['Worked solution','Next step','End walkthrough'][step]}</button>
 {step>0&&<span> {worked[step-1]} <button onClick={()=>advance(0)}>Replay from start</button></span>}
 <div className="bench">
 <section>
 <h3>{['Cost matrix · tap a charge','Travel time T · tap a bar','Observed days · select groups','Transition matrix · tap a flow','Simulation design'][i]}</h3>
 {i===0&&<><p>Decision · crates { [4,5].map(load=><button key={load} aria-pressed={load===c.load} onClick={()=>patch({load})}>{load}</button>)}</p>
 {rates.map((row,k)=><div className="charges" key={k}><b>{routes[k]}</b>{row.map((v,l)=><button key={l} aria-pressed={cell===3*k+l} onClick={()=>{select(3*k+l);patch({seen:c.seen|1<<k})}}>${v}/{l?'crate':'trip'}</button>)}</div>)}</>}
 {i===1&&<><label>Deadline · {c.deadline} hours<input type="range" min="7" max="8" value={c.deadline} onChange={e=>patch({deadline:+e.target.value})}/></label>
 <p>Observed prior · 20 storms in 100 days. Assume equal chances of fast and slow travel during storms.</p>
 {routes.map((name,k)=>{
 const a=model(i,c,k)
 return <div key={k}><b>{name}</b><div className="bars">{a.hours.map((t,l)=><button key={l} aria-pressed={cell===3*k+l} style={{backgroundImage:'linear-gradient(to top, var(--wash) '+percent(a.mass[l])+', transparent 0)'}} onClick={()=>{select(3*k+l);patch({seen:c.seen|1<<k})}}>{['Calm','Storm A','Storm B'][l]}<br/>{t} h · {percent(a.mass[l])} {t>c.deadline?'late':''}</button>)}</div></div>})}</>}
 {i===2&&<><p>100 historical days. Each dot represents one day. Tap a group to include or exclude it.</p>{['Storm · warning','Storm · silent','Calm · warning','Calm · silent'].map((label,k)=><button className="days" key={k} aria-pressed={!!(c.groups&1<<k)} onClick={()=>patch({groups:c.groups^(1<<k)})}>{label} · {counts[k]}<span>{Array.from({length:counts[k]},(_,n)=><i key={n}/>)}</span></button>)}</>}
 {i===3&&<><p>Start · storm 16/24. Rows show today, columns tomorrow. A storm tomorrow can start from calm or persist from a storm. Add these disjoint flows. Each row sums to one.</p>
 <div className="flows">{['Calm → calm','Calm → storm','Storm → calm','Storm → storm'].map((label,k)=>{
 const rate=[.9,.1,.4,.6][k],mass=k<2?1-prev:prev
 return <button key={k} aria-pressed={cell===k} onClick={()=>{select(k);patch({seen:c.seen|(k===1?1:k===3?2:0)})}}>{label}<br/>{percent(mass)} × {rate}<span key={c.days+'-'+cell} style={{width:percent(mass*rate)}}/></button>})}</div>
 <label>Day {c.days}<input aria-label="Forecast day" disabled={c.seen!==3} type="range" min="1" max="5" value={c.days} onChange={e=>patch({days:+e.target.value})}/></label></>}
 {i===4&&<Futures key={c.route} c={c} patch={patch}/>}
 </section>
 <section>
 <h3>Trace the calculation</h3>
 {i===0&&<p>{routes[r]} · C(q) = F + uq<br/>{rates[r].map((v,l)=><button key={l} aria-pressed={l===j} onClick={()=>select(3*r+l)}>{l?'+ ':''}{v} × {l?c.load:1}</button>)} = ${m.cost}<br/><mark>${rates[r][j]*(j?c.load:1)} {j?'for cargo':'for booking'}</mark></p>}
 {i===1&&<div>{m.hours.map((h,k)=><button key={k} aria-pressed={j===k} onClick={()=>select(3*r+k)}>{h} h &times; {percent(m.mass[k])}</button>)}</div>}
 {i===1&&<p>{routes[r]} · E[T] = {m.mean.toFixed(2)} h · Var(T) = {m.variance.toFixed(2)} h²<br/>Mean term <mark>{m.hours[j]} × {m.mass[j]} = {(m.hours[j]*m.mass[j]).toFixed(2)} h</mark><br/>P(T &gt; {c.deadline}) = {percent(1-m.onTime)}. This bar contributes {percent(m.hours[j]>c.deadline?m.mass[j]:0)}.</p>}
 {i===2&&<p>Only the two warning groups update the dispatch model. Other selections describe different populations.<br/>Storms / selected days · <mark>{hits}/{total} {total?'= '+percent(hits/total):'· select a group'}</mark><br/>P(storm | warning) = 0.2 × 0.8 / (0.2 × 0.8 + 0.8 × 0.1). {c.groups===5?'Applied to all routes.':'Route predictions still use the prior.'}</p>}
 {i===3&&<div>{[1,3].map(k=><button key={k} aria-pressed={cell===k} onClick={()=>select(k)}>{k===1?'(1-p) x 0.10':'p x 0.60'}</button>)}</div>}
 {i===3&&<p>Selected flow · <mark>{percent((cell<2?1-prev:prev)*[.9,.1,.4,.6][cell])} to {cell%2?'storm':'calm'}</mark><br/>p′ = (1−p) × 0.10 + p × 0.60<br/>{percent((1-prev)*.1)} + {percent(prev*.6)} ≈ {percent(p)}</p>}
 {i===4&&<p>Exact prediction · P(on time) × {c.uptime/100} × {c.load===4?'0.90':'1'} for equipment and stock coverage. Storm risk {percent(p)}.</p>}
 <details><summary>Why this works · limits</summary><p>{notes[i]}</p><Link to={'/'+refs[i]}>Mathematical reference</Link> · <Link to={'/'+labs[i]+'-lab?activity=1&mode=sandbox'}>Explore in sandbox</Link></details>
 <h3>Dispatch decision</h3>
 {i>0&&<p>Predicted {i===4?'full supply':'on-time'} chance{ i===2&&c.groups!==5?' using the original 20% storm prior':''}. A more expensive route may avoid storm delays.</p>}
 {routes.map((name,k)=>{
 const a=model(i===2&&c.groups!==5?1:i,c,k)
 return <button className="dispatch" key={k} aria-pressed={c.route===k} onClick={()=>patch({route:k,...(i===4&&k!==c.route?{seen:0}:{})})}>{name} · ${a.cost} {i>0&&('· '+percent(i===4?a.success:a.onTime))}</button>})}
 {i===4&&<><p>Why trust this budget?</p>{['Batches agree','Worst-case SE meets target within budget','One batch beat the target'].map((s,k)=><button key={k} aria-pressed={c.reason===k} onClick={()=>patch({reason:k})}>{s}</button>)}</>}
 <p><button disabled={c.route<0} onClick={()=>compare(c)}>Pin A</button> {pin&&<button onClick={()=>{set(pin);tell('')}}>Restore A</button>}</p>
 {pin&&<p>A · {summary(i,pin)}<br/>B · {summary(i,c)}</p>}
 <button className="commit" disabled={busy} onClick={()=>{const error=feedback(i,c);tell(error);if(!error)save(c)}}>Check decision</button>
 <p role="status">{msg}</p>
 </section></div></>
}
export default function Station({api,sandbox}){
 const location=useLocation()
 const notebook=location.pathname==='/notebook'
 const query=new URLSearchParams(location.search)
 const origin=chapters.findIndex(u=>u.id===query.get('from'))
 const [notesById,loadNotes]=useState<Record<string,string>>({})
 const [events,updateEvents]=useState<string[]>([])
 const [proof,remember]=useState<string[]>([])
 const [forecast,showForecast]=useState<Weather>()
 const [forecastError,reportForecast]=useState(false)
 useEffect(()=>{
  if(!notebook)return
  const reload=()=>{
   api('learning').then(r=>{updateEvents(r.events);loadNotes(r.notes||{});remember(r.practice||[])}).catch(e=>fail(e.message))
   api('weather').then(r=>{showForecast(r.config);reportForecast(false)}).catch(()=>reportForecast(true))
  }
  reload()
  window.addEventListener('focus',reload)
  return ()=>window.removeEventListener('focus',reload)
 },[notebook])
 const requested=Number(query.get('stage'))-1
 const [plans,store]=useState<Plan[]>([]),[revision,version]=useState(-1)
 const [savedAlternate,archive]=useState<Plan[]>([])
 const [fork,branch]=useState<Plan[]>(),[i,open]=useState(0),[busy,lock]=useState(false)
 useElementary(['vectors','distributions','bayes','markov','mc','chains','compute','decisions','capstone'][i])
 const [error,fail]=useState(''),[done,finish]=useState(false)
 useEffect(()=>{api('station').then(x=>{archive(x.alternate||[]);store(x.plans);version(x.revision);const targeted=Number.isInteger(requested)&&requested>=0&&requested<=8
 open(Math.min(targeted?requested:8,x.plans.length));finish(targeted?requested<x.plans.length:x.plans.length===9)
 const k=Number(query.get('replay'))
 if(query.has('replay')&&Number.isInteger(k)&&x.plans[k]){branch(x.plans.slice(0,k+1));open(k);finish(false)}
 if(query.has('alternate')&&x.alternate?.length){branch(x.alternate);open(x.alternate.length-1);finish(true)}}).catch(e=>fail(e.message))},[])
 const active=fork||plans
 function go(k:number){open(k);finish(false);window.scrollTo(0,0)}
 async function persist(primary:Plan[],alternate:Plan[]){
 lock(true)
 try{
 const x=await api('station',{revision,plans:primary,alternate})
 version(x.revision);store(x.plans);archive(x.alternate);fail('')
 return true
 }catch(e){fail(e.message);return false}finally{lock(false)}
 }
 async function save(c:Plan){
 const next=[...active.slice(0,i),c]
 if(fork||i<plans.length)branch(next)
 else if(!await persist(next,savedAlternate))return
 finish(true);window.scrollTo(0,0)
 }
 async function promote(){
 if(!fork||!confirm('Make this branch primary? Your current primary will become the saved comparison.'))return
 if(await persist(fork,plans))branch(undefined)
 }
 const previous=active[i-1],current=active[i]
 const start=current?{...current,seen:0,...(i===3?{days:1}:{})}:{...(previous||initial),seen:0}
 return <main className="station">
 <div className="modes"><Link to={notebook?'/laboratory?history=1':'/laboratory'}>{notebook?'Reliability notebook':'Visual Mathematical Laboratory'}</Link><Link to="/weather">{notebook?'Saved weather forecast':'Weather Intelligence Laboratory'}</Link><Link to="/sandbox">Simulation sandbox</Link><Link to="/">Resume chapter</Link></div>
 {sandbox?<><h1>Simulation sandbox</h1><p>Explore independently. Project decisions stay unchanged.</p>{modules.map(([,id,title])=><section key={id}><Link to={'/'+id+'-lab?activity=1&mode=sandbox'}>{title} →</Link></section>)}</>:<>
 <small>FIELD PROJECT 01　/　SYNTHETIC EDUCATIONAL DATA</small>
 <h1>Research station logistics & forecasting</h1>
 {error&&<p role="alert">{error} <button onClick={()=>window.location.reload()}>Reload</button></p>}
 {revision>=0&&<>
 {!notebook&&<>
 {requested>active.length&&<p>That decision needs earlier station work. Start with the first outstanding dispatch below.</p>}
 <div className="stages">{titles.map((t,k)=><button disabled={busy||k>active.length} key={t} aria-pressed={i===k} onClick={()=>go(k)}>{active[k]?'✓ ':''}{k+1} · {t}</button>)}</div>
 {fork||(!done&&current)?<p>Alternate replay · temporary, primary notebook protected. <button onClick={()=>{branch(undefined);go(Math.min(8,plans.length));finish(plans.length===9)}}>Return to primary</button></p>:null}
 {fork&&done&&<div><button disabled={busy} onClick={()=>persist(plans,fork)}>Save as comparison</button><button disabled={busy} onClick={promote}>Make primary</button></div>}
 {i!==8&&previous&&<p>Carried forward · {summary(i-1,previous)}</p>}
 {done&&current?<section><small>{fork?'ALTERNATE':'SAVED'} · MISSION {i+1}</small><h2>{summary(i,current)}</h2>
 {i>=5?<Debrief i={i} c={current}/>:<><p>{notes[i]}</p>
 {routes.map((name,k)=><p key={k}>{summary(i,{...current,route:k})} · {feedback(i,{...current,route:k,seen:i===0?7:current.seen})||'Feasible'}</p>)}</>}
 {origin>=0&&requested===i&&chapters[origin+1]?<Link className="forward" to={'/learn?chapter='+chapters[origin+1].id}>Next chapter - {chapters[origin+1].title}</Link>:i<8?<button className="commit" onClick={()=>go(i+1)}>Continue - {titles[i+1]}</button>:<strong>Project complete</strong>}</section>:
 i>=5?<Advanced key={i+'-'+!!fork} {...{i,c:previous,save,busy,api}}/>:
 <Workbench key={i+'-'+!!fork} {...{i,start,save,busy}}/>}
 </>}
 {notebook&&forecastError&&<p role="status">Weather project unavailable. Other records are still shown.</p>}
 {notebook&&forecast&&!forecastError&&<section><h2>Weather forecast · synthetic</h2>
 <p>Step {forecast.stage}/8 · {forecast.h}% humidity · {forecast.pressure} hPa · {forecast.signals} readings applied · {forecast.mix&&forecast.signals?'sample humidity ±'+forecast.tolerance+' points · ':''}{forecast.n} futures with seed {forecast.seed} · {forecast.steps} updates at rate {forecast.rate}</p>
 {forecast.note&&<p>{forecast.note}</p>}<Link to="/weather">Reconstruct forecast →</Link></section>}
 {notebook&&<section><h2>Chapter record</h2>
 <p>Visited means opened. Applied means a completed investigation. Transfer records a correct choice in a different setting. None measures long-term retention.</p>
 <div className="chapter-record">{chapters.map((u,k)=><details key={u.id}>
 <summary>{k+1}. {u.title} · {standing(u.id,events,proof)} · {events.filter(e=>e.startsWith(u.id+'/')).map(e=>e.split('/')[1]).join(' / ')||'Unvisited'}</summary>
 {notesById[u.id]&&<p><b>Last investigation</b> · {notesById[u.id]}</p>}<p>{u.math}</p><p>{u.connection}</p><Link to={'/learn?chapter='+u.id}>Revisit investigation</Link>
 </details>)}</div></section>}
 <details open={notebook||undefined}><summary>Project notebook · {Math.min(8,plans.length)}/8 saved{plans.length===9?" + capstone":""}</summary>
 {!plans.length&&<Link to="/investigate">Start the first dispatch</Link>}
 {savedAlternate.length>0&&<section><b>Saved comparison</b>{savedAlternate.map((v,k)=><p key={k}>{k+1}. {summary(k,v)}</p>)}
 <button disabled={busy} onClick={()=>{if(notebook){window.location.hash='/investigate?alternate=1';return}branch(savedAlternate);go(savedAlternate.length-1);finish(true)}}>Open comparison</button></section>}
 <div className="history">{plans.map((plan,k)=><section key={k}><b>{k+1}. {titles[k]}</b>
 <p>Input - {k===0?'Rate matrix and 4 essential crates':k===8?'New harbor log and red buoy':summary(k-1,plans[k-1])}</p>
 <p>{historyNotes[k]}</p><p>Primary · {summary(k,plan)}</p>
 {fork?.[k]&&<p>Alternate · {summary(k,fork[k])}</p>}
 {k===2&&<p>20/100 prior → warning groups 16 + 8 → 16/24 storm.</p>}
 {k===4&&<p>Success counts for seeds 71 and 197 · {[71,197].map(seed=>batch(plan,seed).filter(x=>x.ok).length).join(' / ')}</p>}
 <button disabled={busy} onClick={()=>{if(notebook){window.location.hash='/investigate?replay='+k;return}branch(plans.slice(0,k+1));go(k)}}>Replay from here</button></section>)}</div>
 <p>Checked decisions sync through the owner database. Unchecked changes and unsaved alternate runs last only in this workspace.</p></details>
 </>}</>}
 </main>
}
