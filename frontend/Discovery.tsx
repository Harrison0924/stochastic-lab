import {useState} from 'react'
import {batch,counts,model,Plan,posterior,initial,forecast} from './stationModel'
import {randomStream} from './trials'
import {conditionalMessage,predictWeather,sensors,update} from './explorationMath'
import {pct} from './advanced'
import type {ExerciseProps} from './Learn'

export function Verify({why,complete,label='Check reasoning',note}:{why:string,complete:(note?:string)=>void,label?:string,note?:string}){
 const [message,set]=useState('')
 return <div><button className="commit" onClick={()=>{set(why||'The calculation checks out. Try the transfer question next.');if(!why)complete(note)}}>{label}</button>
 <div role="status">{message}</div></div>
}
export function Bars({values,labels,focus,pick,scale}:{scale?:number,values:number[],labels:string[],focus:number,pick:(k:number)=>void}){
 return <>{values.map((v,i)=><button key={i} className="mass" aria-pressed={focus===i} onClick={()=>pick(i)}><span>{labels[i]}{scale?(v>scale?" · over budget":""):" · "+pct(v)}</span><i style={{width:pct(Math.min(1,v/(scale||1)))}}/></button>)}</>
}
function Condition({complete}:ExerciseProps){
 const [mask,set]=useState(0),[num,choose]=useState(-1)
 const names=['Storm · warning','Storm · silent','Calm · warning','Calm · silent']
 const total=counts.reduce((sum,n,k)=>sum+(mask&1<<k?n:0),0)
 return <div className="bench"><section>
 <h3>100 observed days</h3><p>Each dot is a day. Select the groups to keep after hearing a warning.</p>
 <div className="pairs">{names.map((name,k)=><button key={name} className="days" aria-pressed={!!(mask&1<<k)} onClick={()=>set(mask^1<<k)}>{name} · {counts[k]}<span>{Array.from({length:counts[k]},(_,j)=><i key={j}/>)}</span></button>)}</div>
 <p>Population kept · {counts.map((n,k)=>mask&1<<k?n:0).filter(Boolean).join(' + ')||'none'} = {total} days</p>
 </section><section><h3>Which kept group is a storm?</h3>
 {names.map((name,k)=><button disabled={!(mask&1<<k)} aria-pressed={num===k&&!!(mask&1<<k)} key={k} onClick={()=>choose(k)}>{name}</button>)}
 <p>Selected overlap / kept population</p>
 {num>=0&&!!(mask&1<<num)?<p className="readout">{counts[num]} / {total} = {pct(counts[num]/total)}</p>:<p>Choose the numerator above.</p>}
 <details><summary>Explain the four groups</summary>Think of a warning as a positive test. A storm warning is a true positive. A calm warning is a false positive. Silence during a storm is a false negative. Calm silence is a true negative.</details>
 <Verify note="Warning population 16 true + 8 false. Storm share 16/24." key={mask+'-'+num} complete={complete} why={conditionalMessage(mask)||(num!==0?'The numerator needs both the event and the condition. Which group satisfies both?':'')}/>
 </section></div>
}
function Bayes({complete}:ExerciseProps){
 const [kind,change]=useState(0),[twice,again]=useState(false),[focus,select]=useState(-1),[answer,choose]=useState(-1)
 const [action,decide]=useState(-1)
 const [hit,falseAlarm]=sensors[kind]
 const p=twice?posterior:.2
 const a=update(p,hit,falseAlarm)
 const direction=hit>falseAlarm?0:hit===falseAlarm?1:2
 const exposure=50*a.p
 const reason=focus<0?'Inspect either branch of the warning population.':
  answer!==direction?'Compare the hit rate with the false alarm rate. A signal favors the group where it happens more often.':
  action<0?'Which option costs less on average? The fee is certain, but damage only occurs in storms.':
  (action===0?30:exposure)>Math.min(30,exposure)+1e-9?
  'Use risk after the warning. Expected damage is $50 × '+pct(a.p)+' = $'+exposure.toFixed(2)+'. Compare that with the $30 fee.':''
 return <div className="bench"><section><h3>Which source produced the signal?</h3>
 <p>Observed base rate 20/100. Only the first sensor uses the station log. Alternatives are hypotheses.</p>
 {['Station sensor','Uninformative','Inverted signal'].map((s,k)=><button key={s} aria-pressed={kind===k} onClick={()=>{change(k);choose(-1);select(-1);decide(-1)}}>{s}</button>)}
 <button aria-pressed={twice} onClick={()=>{again(!twice);choose(-1);decide(-1);select(-1)}}>Start after one station warning</button>
 <p>{twice?'Assume a fresh test independent of the first given the weather.':'Use the historical population.'} Starting storm risk {pct(p)}.</p>
 <Bars values={[a.storm,a.calm]} labels={['Storm & warning','Calm & warning']} focus={focus} pick={select}/>
 </section><section><h3>Trace a warning branch</h3>
 <button aria-pressed={focus===0} onClick={()=>select(0)}>{pct(p)} × {hit} = {pct(a.storm)}</button>
 <button aria-pressed={focus===1} onClick={()=>select(1)}>{pct(1-p)} × {falseAlarm} = {pct(a.calm)}</button>
 <p>{focus===0?'Hit rate multiplies the storm share. This term also goes on top.':focus===1?'False positives contribute to all warnings, even though they add no storms.':'Tap a branch to see why it counts.'}</p>
 <p>All warnings · {pct(a.total)} of days. Does this signal raise storm risk?</p>
 {['Raises','Unchanged','Lowers'].map((s,k)=><button key={s} aria-pressed={answer===k} onClick={()=>choose(k)}>{s}</button>)}
 {answer>=0&&<p className="readout">{pct(a.storm)} / {pct(a.total)} = {pct(a.p)}</p>}
 <p>A storm today damages $50 of exposed freight. A cover prevents the entire loss for $30 in any weather. After this warning, minimize expected cost.</p>
 {['Pay for cover','Accept exposure'].map((label,k)=><button key={label} aria-pressed={action===k} onClick={()=>decide(k)}>{label}</button>)}
 <Verify note={'Sensor comparison. Starting risk '+pct(p)+', hit '+pct(hit)+', false alarm '+pct(falseAlarm)+', posterior '+pct(a.p)+'. Expected loss $'+exposure.toFixed(2)+(action===0?' justifies $30 cover.':' is below $30 cover.')} key={[kind,answer,focus,twice,action].join()} complete={complete} why={reason}/>
 {!reason&&<p>Expected damage ${exposure.toFixed(2)}. The break-even risk is 30 / 50 = 60%. A warning can raise risk and still leave protection too expensive. Tomorrow’s decision needs a forecast.</p>}
 </section></div>
}
function Weather({complete}:ExerciseProps){
 const [a,onset]=useState(-1),[b,persist]=useState(-1),[day,advance]=useState(1),[cell,trace]=useState(-1)
 const ready=a===.1&&b===.6
 const p=predictWeather(day-1)
 const factors=[1-a,a,1-b,b],start=[1-p,1-p,p,p]
 const flows=factors.map((v,k)=>v*start[k])
 const rand=randomStream(237)
 let storm=rand()<posterior
 const path=[storm]
 for(let i=0;i<day;i++){storm=rand()<(storm?b:a);path.push(storm)}
 return <div className="bench"><section><h3>Build the kernel</h3>
 <p>Of 100 calm days, 10 lead to storms. Of 100 storm days, 60 lead to storms. Fill the storm column. The remaining mass must go to calm.</p>
 {[0,1].map(k=><div key={k}><b>{k?'Storm':'Calm'} → storm </b>{[.1,.4,.6,.9].map(v=><button key={v} aria-pressed={(k?b:a)===v} onClick={()=>{(k?persist:onset)(v);advance(1);trace(-1)}}>{v}</button>)}</div>)}
 {a>=0&&b>=0&&<div className="pairs">{flows.map((v,k)=><button key={k} aria-pressed={cell===k} onClick={()=>trace(k)}>{k<2?'Calm':'Storm'} → {k%2?'storm':'calm'}<br/>{factors[k].toFixed(1)}<progress max={1} value={v}/></button>)}</div>}
 </section><section><h3>Day {day} · forecast and path</h3>
 {a>=0&&b>=0?<><p>Start {pct(p)} storm. Each bar shows joint mass, the share that takes that path.</p>
 {cell>=0&&<mark>{pct(start[cell])} × {factors[cell].toFixed(1)} = {pct(flows[cell])} arriving {cell%2?'stormy':'calm'}</mark>}
 <p className="readout">{pct(flows[1])} + {pct(flows[3])} ≈ {pct(flows[1]+flows[3])} storm</p>
 <p>One simulated sequence · {path.map(v=>v?'Storm':'Calm').join(' → ')}</p>
 {ready&&<><label>Days ahead<input type="range" min="1" max="8" value={day} disabled={cell<0} onChange={e=>advance(+e.target.value)}/></label>
 <p>In the long run p = 0.1 + 0.5p, so p = 20%. Each day halves the gap to equilibrium. One path can still stay stormy.</p></>}</>:<p>Choose one probability per starting state. Today starts at 16/24 after a warning.</p>}
 <Verify note={'Day '+day+' storm mass '+pct(flows[1]+flows[3])+' from onset 10% and persistence 60%.'} key={[cell,a,b,day].join()} complete={complete} why={!ready?'Use each starting group as its own denominator. The storm row asks about persistence.':cell<0?'Trace one of the four transitions.':day===1?'Advance a day to compare the individual path with the mass forecast.':''}/>
 </section></div>
}
function Future({complete,plans}:ExerciseProps){
 const c:Plan=plans[4]||plans[3]||{...initial,groups:5,route:1,days:2}
 const m=model(4,c,c.route)
 const [picks,set]=useState([-1,-1,-1]),[n,run]=useState(0),[prediction,choose]=useState(-1)
 const ready=!picks.includes(-1)
 const ok=m.hours[picks[0]]<=c.deadline&&picks[1]===0&&picks[2]+4<=c.load
 const rows=batch({...c,n},71)
 const wins=rows.filter(v=>v.ok).length
 return <div className="bench"><section><h3>Assemble one possible future</h3>
 <p>{plans[3]?'Your station plan':'Worked Ferry plan'} · day {c.days} · storm {pct(m.p)} · deadline {c.deadline} h · {c.load} crates</p>
 {[[...m.hours.map((h,k)=>['Calm','Storm A','Storm B'][k]+' '+h+' h')],['Working','Broken'],['Need four','Need five']].map((group,k)=><div key={k}>{group.map((s,j)=><button key={s} aria-pressed={picks[k]===j} onClick={()=>{set(picks.map((v,i)=>k===i?j:v));choose(-1);run(0)}}>{s}</button>)}</div>)}
 <p>Which vote does this trip earn?</p>
 {['Failure','Success'].map((s,j)=><button key={s} disabled={!ready} aria-pressed={prediction===j} onClick={()=>choose(j)}>{s}</button>)}
 {prediction>=0&&<p>Timely {+(m.hours[picks[0]]<=c.deadline)} × running {+(picks[1]===0)} × stocked {+(picks[2]+4<=c.load)} = {+ok}</p>}
 </section><section><h3>Repeat under the same model</h3>
 <p>Equal storm branches, independent {c.uptime}% uptime and 10% chance of needing five crates. The hand-built trip is excluded from random counts.</p>
 {[50,500,5000].map(v=><button key={v} disabled={prediction!==+ok} onClick={()=>run(v)}>{v} draws</button>)}
 {n>0&&<><p>Exact · {pct(m.onTime)} × {c.uptime/100} × {c.load===5?1:.9} = {pct(m.success)}</p>
 <p className="readout">Sample · {wins}/{n} = {pct(wins/n)}</p><progress max={1} value={wins/n}/>
 <p>Independent SE ≤ {pct(.5/Math.sqrt(n))}. Larger runs reuse the same random prefix. The error can rise even as typical spread falls.</p></>}
 <details><summary>What if storms also cause breakdowns?</summary>
 <p>Keep the same overall uptime but place all breakdowns on storm days. The conditional failure rate becomes {pct((1-c.uptime/100)/m.p)}. Assume breakdowns are independent of speed within a storm.</p>
 <p>Full success becomes {pct((m.onTime-(1-c.uptime/100)*m.hours.slice(1).filter(t=>t<=c.deadline).length/2)*(c.load===5?1:.9))}. A breakdown during an already late trip cannot cause a second lost delivery. The saved station model retains independence.</p></details>
 <Verify note={'Day '+c.days+', '+wins+'/'+n+' full deliveries vs exact '+pct(m.success)+' at '+c.uptime+'% uptime.'} key={[...picks,prediction,n].join()} complete={complete} why={!ready?'Choose travel, equipment and demand.':prediction!==+ok?'If even one requirement fails, multiplying its zero vote removes this trip.':!n?'Compare the vote with a random batch.':''}/>
 </section></div>
}
export const core={conditioning:Condition,inference:Bayes,processes:Weather,simulation:Future}

