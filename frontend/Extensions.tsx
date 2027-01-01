import {LagPlot} from './LagPlot'
import {ReadingPlot} from './ReadingPlot'
﻿import {useEffect,useMemo,useState} from 'react'
import {Plan,routes} from './stationModel'
import {boats,bound,coast,describe,descent,diagnostics,engines,inference,methods,pct,predict,proposals,sample,sizes} from './advanced'

type Props={c:Plan,save:(c:Plan)=>void,busy:boolean,api:(path:string,data:unknown)=>Promise<any>}
function Check({error,submit,busy}:{error:string,submit:()=>void,busy:boolean}){
 const [checked,set]=useState(false)
 return <div><button disabled={busy} className="commit" onClick={()=>{set(true);if(!error)submit()}}>Check decision</button>
 {checked&&error&&<p role="status">{error}</p>}</div>
}
function Choices({items,value,choose}:{items:string[],value:number,choose:(k:number)=>void}){
 return <div>{items.map((item,k)=><button key={item} aria-pressed={value===k} onClick={()=>choose(k)}>{item}</button>)}</div>
}
function Inference({c,save,busy}:Props){
 const [method,select]=useState(0),[visited,visit]=useState(0),[size,expand]=useState(2)
 const [step,seek]=useState(1),[playing,play]=useState(false),[burn,discard]=useState(0)
 const [diagnosis,diagnose]=useState(-1)
 const [focus,inspect]=useState(0),[answer,explain]=useState(-1),[compared,compare]=useState(false)
 const {trace,cells}=useMemo(()=>sample(c,size,method),[size,method,c])
 useEffect(()=>{
 if(!playing||step===trace.length)return
 const timer=setTimeout(()=>seek(step+1),450)
 return ()=>clearTimeout(timer)
 },[playing,step])
 const x=trace[step-1],kept=trace.slice(burn),cell=cells[focus]
 const {mean,rho}=diagnostics(kept.map(v=>cells[v.state].up))
 const exact=cells.reduce((s,v)=>s+v.w*v.up,0)
 const counts=cells.map(()=>0)
 kept.forEach(v=>counts[v.state]++)
 const comparison=useMemo(()=>methods.map((_,k)=>{
  const run=sample(c,size,k)
  return diagnostics(run.trace.slice(burn).map(v=>run.cells[v.state].up))
 }),[c,size,burn])
 const independent=compared&&diagnosis===0
 const interval=(a:number)=>a.toFixed(4)
 const labels=cells.map(v=>pct(v.up)+' up · '+pct(v.sensitivity)+' detect')
 function change(k:number){select(k);seek(1);play(false)}
 const error=method===0?'Select a dependent sampler and compare its path with independent draws.':
 !compared?'Inspect a grid cell and compare the sampled share with its target.':
 !independent?'For a fresh draw, every pair is eligible regardless of the previous cell. Which rule does that?':
 answer!==1?'A repeated state represents time spent at that state. What does dropping it do to the estimated shares?':''
 return <>
 <h2>6 · Can we trust the equipment?</h2>
 <p>We saw three fault reports in 20 independent checks. Was the equipment working, or did the sensor miss faults? Uptime U is the chance it works. Sensitivity S is the chance the sensor catches a real fault. Try two values for each around your {c.uptime}% uptime estimate. Give each pair the same starting chance. Assume no false alarms.</p>
 <div className="bench"><section>
 <h3>{size===2?'Four possible explanations':'81 possible explanations'} · target mass</h3>
 <p>Rows increase uptime from {pct(cells[0].up)} to {pct(cells.at(-1).up)}. Columns increase detection from 50% to 100%. Darker cells have more support.</p>
 <div className="posterior" style={{gridTemplateColumns:'repeat('+size+',1fr)'}}>{cells.map((v,k)=><button key={k} title={labels[k]} aria-label={labels[k]} aria-pressed={focus===k} style={{backgroundColor:'rgba(13,149,130,'+(.08+.65*v.w/Math.max(...cells.map(o=>o.w)))+')'}} onClick={()=>{inspect(k);if(size===9)compare(true)}}>{size===2?pct(v.w):k===x.state?'●':k===x.to?'○':''}</button>)}</div>
 <p>{labels[focus]}<br/>A report needs a fault and a detection. Its chance is q = (1−U)S = {pct(cell.alarm)}. Three reports and 17 quiet checks give weight q³(1−q)¹⁷. Divide by the sum of all cells’ weights to find this pair’s share. Every pair has the same number of possible report orders.</p>
 <p>Target <mark>{pct(cell.w)}</mark> · sampled {counts[focus]}/{kept.length} = {pct(counts[focus]/kept.length)}</p>
 <Choices items={methods} value={method} choose={change}/>
 <p>{['Pick a new pair using the table percentages. The last choice has no effect.','Keep one rate fixed. Use its row or column only. Divide each weight by their sum and draw the other rate using these chances.','Pick a direction at random. Stay put if it leads off the table. The trip back is just as likely to be proposed, so compare the two weights.'][method]}</p>
 <button onClick={()=>{if(step===1200)seek(1);play(!playing)}}>{playing&&step<1200?'Pause':'Play updates'}</button>
 <button onClick={()=>{play(false);seek(step%1200+1)}}>Next draw</button>
 {size===2&&<p>Advance at least one draw with each method, then record its comparison below.</p>}
 <input type="range" min="1" max="1200" aria-label="Chain step" value={step} onChange={e=>{play(false);seek(+e.target.value)}}/>
 <div className="pathstrip">{trace.slice(Math.max(0,step-5),Math.max(0,step-5)+8).map((v,j)=>{
 const t=Math.max(0,step-5)+j+1
 return <button key={t} aria-pressed={step===t} style={{borderBottomWidth:2+Math.floor(v.state/size)*2}} onClick={()=>{seek(t);inspect(v.state);play(false)}}>{t}<br/>{v.state}</button>})}</div>
 <small>Draw number above cell ID · thicker base means higher uptime. Tap to inspect.</small>
 </section><section>
 <h3>Draw {step} · {step<=burn?'discarded':'retained'}</h3>
 <button onClick={()=>inspect(x.from)}>Previous #{x.from}</button>
 <button onClick={()=>inspect(x.to)}>Candidate #{x.to}</button>
 <p>{labels[x.from]} → {labels[x.to]}</p>
 {method===2?<p>Accept with min(1, {interval(cells[x.to].w)} / {interval(cells[x.from].w)}) = {interval(x.chance)}. Uniform draw {interval(x.u)} → {x.u>=x.chance?'reject and repeat':'accept'}.</p>:
 <p>{method===1?'Update '+(x.changeRow?'uptime':'sensitivity'):'Independent draw'}. Probability {pct(x.chance)}. Draw {interval(x.u)} lands in cumulative interval [{interval(x.low)}, {interval(x.low+x.chance)}).</p>}
 <p>Record #{x.state} {x.state===x.from?'again':''}. Rejected proposals still count.</p>
 <h3>Full run · 1,200 draws</h3>
 <p>The starting cell can affect the first few draws. Skipping some early draws is called burn-in. The remaining draws might still miss a likely area.</p>
 <Choices items={['Keep all','Discard 50','Discard 200']} value={[0,50,200].indexOf(burn)} choose={k=>discard([0,50,200][k])}/>
 <p>Mean uptime {pct(mean)} vs exact {pct(exact)}. Lag-one autocorrelation {rho?.toFixed(3)??'undefined'}.</p>
 <ReadingPlot model={{kind:'line',label:'Retained uptime trace',unit:'%',x:'Draw',start:burn+1,values:kept.map(v=>100*cells[v.state].up),range:[0,100],reference:100*exact,referenceName:'Exact mean',note:'Read successive draws from left to right. Flat runs record the same uptime, including rejected proposals.'}}/>
 <LagPlot values={kept.map(v=>cells[v.state].up)} label="Uptime"/>
 <p>At lag one, autocorrelation compares each uptime with the one just before it. Near +1 means the two tend to rise and fall together. A walk that stays in one area for too long mixes poorly. Try another method and compare the paths.</p>
 <details open><summary>Compare mixing at this burn-in</summary>
 {comparison.map((d,k)=><p key={k}>{methods[k]} · mean {pct(d.mean)} · lag 1 {d.rho?.toFixed(3)??'undefined'} · absolute error {pct(Math.abs(d.mean-exact))}</p>)}
 <p>A small error on one run does not prove good mixing. Compare the lag and paths too.</p></details>
 {size===2?<><button disabled={step===1} onClick={()=>visit(visited|1<<method)}>Compare {methods[method]} with exact</button>
 <p>{methods.filter((_,k)=>visited&1<<k).join(' · ')||'Compare each method before scaling up.'}</p>
 <button disabled={visited!==7} onClick={()=>{expand(9);change(1);inspect(0)}}>Refine to 9 × 9</button></>:<>
 <p>Which rule forgets the last cell completely at every step?</p>
 <Choices items={['Fresh table draw','Conditional redraw','Neighbor proposal']} value={diagnosis} choose={diagnose}/>
 <p>Tap a cell in the finer grid. Choose a chain for diagnosis. Why keep repeated states?</p>
 <Choices items={['Repeats are independent','Dropping repeats biases occupancy','Every repeat is a fault']} value={answer} choose={explain}/>
 <p>With 81 cells direct normalization is still cheap. Carry its exact distribution forward. With many interacting parameters, computing local ratios may be much cheaper than listing all combinations.</p>
 <Check busy={busy} error={error} submit={()=>save({...c,sampler:method,burn})}/></>}
 </section></div></>
}

function Timing({c,api,save,busy}:Props){
 const [runs,set]=useState<Record<number,any>>({}),[status,report]=useState('')
 const [budget,pick]=useState(200),[engine,choose]=useState(-1),[repeat,select]=useState(0)
 const exact=predict(c),data=runs[budget],result=data?.runs[engines[engine]]
 const total=(v,k)=>v.first+(repeat?99*v.warm:0)+(k===3?data.trace+data.compile:0)
 const fastest=data?Math.min(...Object.entries(data.runs).map(([name,v])=>total(v,engines.indexOf(name)))):0
 async function measure(){
 report('Measuring')
 try{
 const measured={}
 for(const size of sizes)measured[size]=await api('station-benchmark',{plan:c,size})
 set(measured);report('')
 }catch(e){report(e.message)}
 }
 const error=!result?'Measure and select a method for your budget.':bound(budget)>.02?'200 draws can exceed two percentage points of standard error. Increase the budget.':
 !repeat?'Plan for 100 runs. Setup costs are paid once.':total(result,engine)>2*fastest+.1?'Compare the 100-run totals. Include setup once and 99 warm calls.':''
 return <><h2>7 · Fund a forecast service</h2>
 <p>The station needs 100 forecasts using tables of the same size. Pick the number of trips per forecast and a method. Keep the largest possible standard error (SE) at or below 2 percentage points. Allow up to twice the fastest measured time for that size, plus 0.1 ms for timing variation.</p>
 <p>Use the posterior mean uptime {pct(inference(c).mean)} for one trip. Averaging over equipment uncertainty gives exact supply probability {pct(exact)}. This shortcut does not give the joint risk of many trips sharing one hidden uptime.</p>
 <button disabled={status==='Measuring'} onClick={measure}>Measure all budgets</button> {status}
 <div className="bench"><section><h3>Samples vs precision</h3>
 {sizes.map(n=>{
 const v=runs[n]?.runs.NumPy
 return <button className="dispatch" key={n} aria-pressed={budget===n} onClick={()=>{pick(n);choose(-1)}}>{n} draws · SE ≤ {pct(bound(n))}{v&&<><br/>{v.count} wins · {pct(v.count/n)} · absolute error {pct(Math.abs(v.count/n-exact))}</>}</button>})}
 <p>Four times as many trips halves the limit on SE. One batch may still miss by more. Each method scores the same table of 32-bit numbers. We leave out the time to make and move the table.</p>
 <Choices items={['One call','100 calls']} value={repeat} choose={select}/>
 {data&&<p>{data.platform} · trace {data.trace.toFixed(3)} ms · compile {data.compile.toFixed(3)} ms. Caches may reduce setup. Warm time is the median of seven synchronized calls.</p>}
 </section><section><h3>Execution plan</h3>
 {engines.map((name,k)=>{
 const v=data?.runs[name]
 return <button key={k} disabled={!v} className="dispatch" aria-pressed={engine===k} onClick={()=>choose(k)}><b>{name}</b> · {['row → row → row','[columns] → array ops','scalar rule → mapped rows','trace → compile → reuse'][k]}
 {v&&<><br/>First {v.first.toFixed(3)} · warm {v.warm.toFixed(3)} · projected {total(v,k).toFixed(3)} ms
 <progress value={total(v,k)} max={Math.max(...Object.entries(data.runs).map(([n,r])=>total(r,engines.indexOf(n))))||1}/></>}</button>})}
 {result&&<ReadingPlot model={{kind:'bars',label:engines[engine]+' · projected time for '+(repeat?100:1)+' calls',unit:'ms',x:'Samples',labels:sizes.map(n=>n+' draws'),values:sizes.map(n=>{
 const test=runs[n],v=test.runs[engines[engine]]
 return v.first+(repeat?99*v.warm:0)+(engine===3?test.trace+test.compile:0)
 }),note:'Compare the same engine at each batch size. These projections use measured CPU timings. A longer bar means more time, including setup for JIT.'}} onPick={k=>pick(sizes[k])} selected={sizes.indexOf(budget)}/>}
 <p>Python checks one row at a time. NumPy works on whole columns. JAX vmap takes a rule for one trip and applies it to many trips. JIT builds a program for reuse. It only saves time if the later runs make up for that build.</p>
 <Check busy={busy} error={error} submit={()=>save({...c,budget,engine,wins:result.count,firstUs:Math.round(result.first*1000),warmUs:Math.round(result.warm*1000),setupUs:engine===3?Math.round((data.trace+data.compile)*1000):0})}/>
 </section></div></>
}
function Search({c,save,busy}:Props){
 const options=useMemo(()=>proposals(c),[c])
 const [plan,set]=useState({...c,inspect:0}),[start,move]=useState(0),[steps,run]=useState(0)
 const [reference,show]=useState(false)
 const o=options.find(v=>['days','route','load','inspect','budget'].every(k=>v[k]===plan[k]))
 const feasible=options.filter(v=>v.feasible),best=feasible[0]
 const xs=descent(o,start),x=xs[steps]
 const y=(v:number)=>145-125*(o.loss(v)-o.min)/(Math.max(o.loss(0),o.loss(1))-o.min)
 const point=(v:number)=>(10+300*v)+','+y(v)
 function update(p:Partial<Plan>){set({...plan,...p});run(0)}
 const error=plan.budget>c.budget?'Stay within the funded sample budget.':bound(plan.budget)>.02?'200 draws fail the precision bound.':
 o.safe<.9?'Too much posterior mass misses 80% service. Inspect equipment, wait or try a faster route.':
 !steps?'Try a downhill step before committing.':o.loss(x)>o.min+.05?'Keep descending until the reserve loss is within five cents of its stationary minimum.':
 !reference?'Compare your plan with all feasible shipments.':o.loss(x)>best.min+10?'More than $10 above optimum. Compare freight and waiting charges.':''
 return <><h2>8 · Negotiate a resilient contract</h2>
 <p>Find a plan that still works when the equipment is less reliable than expected. Mark each pair of rates that gives at least 80% service. Together those pairs must hold at least 90% of the updated probability. Spend at most $125 on freight. Use up to {c.budget} trips with SE at most 2 percentage points. Aim within $10 of the cheapest valid plan.</p>
 <div className="bench"><section><h3>Discrete choices</h3>
 <Choices items={routes} value={plan.route} choose={route=>update({route})}/>
 <Choices items={['Day 1','Day 2','Day 3','Day 4','Day 5']} value={plan.days-1} choose={k=>update({days:k+1})}/>
 <Choices items={['4 crates','5 crates']} value={plan.load-4} choose={k=>update({load:k+4})}/>
 <Choices items={['Skip inspection','Inspect for $6']} value={plan.inspect} choose={inspect=>update({inspect})}/>
 <p>We fix detected faults at once. Add the chance it works already (U) to the chance it breaks and we catch it ((1−U)S). Add up the updated chances of all cells that meet the service target.</p>
 <Choices items={sizes.map(n=>n+' draws')} value={sizes.indexOf(plan.budget)} choose={k=>update({budget:sizes[k]})}/>
 <p>Mean service {pct(o.mean)} · mass meeting floor <mark>{pct(o.safe)}</mark>. Base ${o.base.toFixed(2)} includes freight, $4 per waiting day after day one, inspection and $1 per 1,000 planned monitoring draws.</p>
 <button onClick={()=>show(true)}>Enumerate 180 plans</button>
 {reference&&<><p>{feasible.length} feasible. Tap a candidate to study its curve.</p>
 {feasible.slice(0,4).map((v,k)=><button key={k} className="dispatch" onClick={()=>update({route:v.route,days:v.days,load:v.load,inspect:v.inspect,budget:v.budget})}>{k===0?'Global minimum · ':''}{describe(v)} · ${v.min.toFixed(2)}</button>)}</>}
 </section><section><h3>Continuous reserve</h3>
 <p>Fraction x of backup reduces damage after failure. Expected dollars = base + 20x² + R(1−x)², where R = $200 × failure probability = ${o.risk.toFixed(2)}. Backup limits damage without changing delivery success.</p>
 <svg viewBox="0 0 320 160" role="img" aria-label="Expected cost versus reserve fraction with descent path">
 <polyline fill="none" stroke="currentColor" strokeWidth="2" points={Array.from({length:101},(_,k)=>point(k/100)).join(' ')}/>
 {xs.slice(0,steps+1).map((v,k)=><circle key={k} cx={10+300*v} cy={y(v)} r="3" fill="#df8c35"/>)}
 <circle cx={10+300*x} cy={y(x)} r="6" fill="var(--accent)"/></svg>
 <label>Start reserve {pct(start)}<input type="range" min="0" max="1" step=".01" value={start} onChange={e=>{move(+e.target.value);run(0)}}/></label>
 <p>Left 0% → right 100%. Lower costs sit lower. Move against slope 40x − 2R(1−x) with step size 0.002. Setting slope to zero gives x = R/(20+R) = {pct(o.best)}.</p>
 <button disabled={steps===100} onClick={()=>run(steps+1)}>Step downhill</button><button onClick={()=>run(100)}>Run 100 steps</button>
 <p>Step {steps} · {pct(x)} reserved · ${o.loss(x).toFixed(2)} vs minimum ${o.min.toFixed(2)}. Use exact enumeration here. Random search can miss good plans and is more useful when enumeration is too costly.</p>
 <Check busy={busy} error={error} submit={()=>save({...plan,reserve:Math.round(x*10000)})}/>
 </section></div></>
}

function Capstone({c,save,busy}:Props){
 const [plan,set]=useState({...c,signal:0,sail:1,boat:0,trials:200,strategy:-1,confidence:-1,limit:-1})
 const [forecast,issue]=useState(false),[ran,run]=useState(false)
 const {rough,choices,run:simulate}=coast(plan)
 function change(p:Partial<Plan>){set({...plan,...p});run(false);if('signal'in p||'sail'in p)issue(false)}
 const error=plan.signal!==1?'A red buoy was observed. Compare the red days with the entire record.':!forecast?'Issue a forecast for the chosen day.':
 !ran?'Test the alternatives using your current assumptions.':bound(plan.trials)>.02?'The uncertainty allowance is two points. Look at the draw count.':
 choices[plan.boat].success<.89?'The selected boat falls short of 89% service under the forecast.':
 choices[plan.boat].price>65?'A feasible voyage costs $57. Stay within $8 of that option.':
 plan.confidence!==1?'A stable simulated fraction does not certify the sea model.':
 plan.limit<1?'What could change outside the simulation?':''
 return <><h2>Independent challenge · Reef clinic</h2>
 <p>The clinic needs vaccines and the buoy is red. Choose a boat and a day. Reach at least an 89% chance of arriving on time. Stay within $8 of the cheapest trip that meets the target. You can simulate 10,000 trips per boat. Keep the largest possible standard error at or below 2 percentage points.</p>
 <div className="bench"><section><h3>Harbor log · 60 synthetic days</h3>
 <Choices items={['All days · 15 rough','Red · 12 rough, 6 smooth','Other · 3 rough, 39 smooth']} value={plan.signal} choose={signal=>change({signal})}/>
 <p>Starting rough share {pct(plan.signal===1?12/18:plan.signal===2?3/42:15/60)}. Rough water persists 70% of the time. Smooth turns rough 12% of the time.</p>
 <Choices items={['Tomorrow','In two days','In three days']} value={plan.sail-1} choose={k=>change({sail:k+1})}/>
 <button onClick={()=>issue(true)}>Issue outlook</button> {forecast&&<p>Rough water {pct(rough)}</p>}
 <Choices items={['Stream one voyage at a time','Process batches of 100']} value={plan.strategy} choose={strategy=>change({strategy})}/>
 <Choices items={sizes.map(n=>n+' trials')} value={sizes.indexOf(plan.trials)} choose={k=>change({trials:sizes[k]})}/>
 <button disabled={!forecast||plan.strategy<0} onClick={()=>run(true)}>Test fleet</button>
 {ran&&<p>Browser CPU · worst-case SE {pct(bound(plan.trials))} per boat. Streaming stores one case, batching groups 100 under the same random stream.</p>}
 </section><section><h3>Select a voyage</h3>
 {choices.map((v,k)=><button key={k} className="dispatch" aria-pressed={plan.boat===k} onClick={()=>set({...plan,boat:k})}>{v.name} · ${v.price} · smooth {pct(v.calm)} / rough {pct(v.wave)}{ran&&<><br/>Sample {pct(simulate(k)/plan.trials)} · forecast {pct(v.success)}</>}</button>)}
 <h3>Brief the clinic</h3>
 {ran&&<p>Selected forecast {pct(choices[plan.boat].success)}. If rough risk rises 10 points, service becomes {pct(choices[plan.boat].success-.1*(choices[plan.boat].calm-choices[plan.boat].wave))}. Which uncertainty can more trials address?</p>}
 <Choices items={['One good run proves reliability','More trials reduce sampling noise only']} value={plan.confidence} choose={confidence=>set({...plan,confidence})}/>
 <Choices items={['No uncertainty remains','Buoy accuracy could shift','Sea persistence could change']} value={plan.limit} choose={limit=>set({...plan,limit})}/>
 <Check busy={busy} error={error} submit={()=>save(plan)}/>
 </section></div></>
}
export function Advanced({i,...props}:Props&{i:number}){
 const Stage=[Inference,Timing,Search,Capstone][i-5]
 return <Stage {...props}/>
}
export function result(i:number,c:Plan){
 if(i===5){
 const d=inference(c)
 return methods[c.sampler]+' · discard '+c.burn+' · uptime '+pct(d.mean)+' ± '+pct(d.sd)+' posterior SD'
 }
 if(i===6)return engines[c.engine]+' · '+c.budget+' draws · '+c.wins+' wins · setup / first / warm '+[c.setupUs,c.firstUs,c.warmUs].map(x=>x/1000).join(' / ')+' ms'
 if(i===7){
 const o=proposals(c).find(v=>['route','load','days','inspect','budget'].every(k=>c[k]===v[k]))
 return describe(o)+' · reserve '+pct(c.reserve/10000)+' · $'+o.loss(c.reserve/10000).toFixed(2)+' · service '+pct(o.mean)
 }
 const v=coast(c).choices[c.boat]
 return v.name+' · day '+c.sail+' · $'+v.price+' · '+pct(v.success)+' · '+c.trials+' '+(c.strategy?'batched':'streamed')+' trials'
}
export function Debrief({i,c}:{i:number,c:Plan}){
 if(i===8)return <><p>The red buoy raises rough risk from 15/60 to 12/18. Weighting both sea states avoids rewarding a lucky voyage. More trials reduce sampling noise, but {c.limit===1?'buoy accuracy':'weather persistence'} may change.</p>
 {[1,2,3].map(sail=><p key={sail}>Day {sail} · {coast({...c,sail}).choices.filter(v=>v.success>=.89).map(v=>v.name+' $'+v.price+' ('+pct(v.success)+')').join(' · ')}</p>)}</>
 return <p>{[
 'Local updates preserve the target but can explore slowly. Use the exact 81-cell posterior for prediction so a sticky chain cannot bias the shipment.',
 'You funded repeated evaluations. Timings are specific to this machine and shape. The next contract can spend up to this many draws per evaluation.',
 'The stationary point minimizes the reserve loss for each shipment. Comparing all feasible minima checks the global result. The guarantee depends on detector calibration and immediate repairs.'
 ][i-5]}</p>
}

