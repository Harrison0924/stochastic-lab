import {useElementary} from './Elementary'
import {ReadingPlot,successPlot} from './ReadingPlot'
import {useDraft,useReading} from './Screen'
import {useState} from 'react'
import {batch,counts,model,Plan,posterior,initial,forecast} from './stationModel'
import {randomStream} from './trials'
import {conditionalMessage,predictWeather,sensors,update} from './explorationMath'
import {pct} from './advanced'
import type {ExerciseProps} from './Learn'
import {Lens,usePrior} from './MathLens'

export function Verify({why,complete,label='Check reasoning',note}:{why:string,complete:(note?:string)=>void,label?:string,note?:string}){
 const [message,set]=useState('')
 return <div><button className="commit" onClick={()=>{set(why||'The calculation checks out. Try the transfer question next.');if(!why)complete(note)}}>{label}</button>
 <div role="status">{message}</div></div>
}
export function Bars({values,labels,focus,pick,scale}:{scale?:number,values:number[],labels:string[],focus:number,pick:(k:number)=>void}){
 return <>{values.map((v,i)=><button key={i} className="mass" aria-pressed={focus===i} onClick={()=>pick(i)}><span>{labels[i]}{scale?(v>scale?" · over budget":""):" · "+pct(v)}</span><i style={{width:pct(Math.min(1,v/(scale||1)))}}/></button>)}</>
}
function Condition({complete}:ExerciseProps){
 const [mask,set]=useDraft('Condition.mask',0),[num,choose]=useDraft('Condition.num',-1)
 const names=['Storm · warning','Storm · silent','Calm · warning','Calm · silent']
 const total=counts.reduce((sum,n,k)=>sum+(mask&1<<k?n:0),0)
 const previous=usePrior(mask)
 const changed=previous==null?-1:counts.findIndex((_,i)=>!!((mask^previous)&1<<i))
 useElementary('conditioning',(changed<0?'':names[changed]+(mask&1<<changed?' added. ':' removed. '))+'The log still has 100 days. '+(total?'Only '+total+' count now. Each kept day carries '+pct(1/total)+' of this smaller group.':'Pick a group first. You cannot divide by zero.'))
 const reading=useReading({title:'Which days belong in the fraction?',plot:{kind:'bars',label:'Historical days',unit:'days',x:'Event',labels:names.map((s,i)=>(mask&1<<i?'✓ ':'')+s),values:counts,range:[0,100],note:'✓ marks the groups you kept. Each bar counts days with both conditions.'},values:names.map((s,k)=>s+' · '+counts[k]+(mask&1<<k?' ✓':'')),columns:2,
 entries:[['Kept',total+' of 100'],['Numerator',num>=0&&(mask&1<<num)?names[num]:'Choose a kept group']],
 steps:['All days = '+counts.join(' + ')+' = 100',total?'Selected days = '+counts.filter((_,i)=>mask&1<<i).join(' + ')+' = '+total:'Select days matching the observation in Visualize.',num>=0&&(mask&1<<num)?counts[num]+' / '+total+' ≈ '+pct(counts[num]/total):'Pick the event inside the selected population.'],impact:'Filtering changes the denominator. Count only members of that group in the numerator.'})
 if(reading)return reading
 return <div className="bench"><section>
 <h3>100 observed days</h3><p>Each dot is a day. Select the groups to keep after hearing a warning.</p>
 <div className="pairs">{names.map((name,k)=><button key={name} className="days" aria-pressed={!!(mask&1<<k)} onClick={()=>set(mask^1<<k)}>{name} · {counts[k]}<span>{Array.from({length:counts[k]},(_,j)=><i key={j}/>)}</span></button>)}</div>
 <p>Population kept · {counts.map((n,k)=>mask&1<<k?n:0).filter(Boolean).join(' + ')||'none'} = {total} days</p>
 <Lens label="Kept population" value={total} unit="days" help="Conditional probability">
 {changed>=0&&<p>{names[changed]} · {mask&1<<changed?'added':'removed'} {counts[changed]} days. {changed%2?'These days were silent.':'These days produced warnings, regardless of the weather.'}</p>}
 The log stays at 100. You are changing which days count in the denominator. {total===0?'A fraction with zero days is undefined.':'One kept day now counts for '+pct(1/total)+' of the group.'}
 </Lens>
 </section><section><h3>Which kept group is a storm?</h3>
 {names.map((name,k)=><button disabled={!(mask&1<<k)} aria-pressed={num===k&&!!(mask&1<<k)} key={k} onClick={()=>choose(k)}>{name}</button>)}
 <p>Days in both groups ÷ days you kept</p>
 {num>=0&&!!(mask&1<<num)?<p className="readout">{counts[num]} / {total} = {pct(counts[num]/total)}</p>:<p>Pick the days to put on top of the fraction. This count is the numerator.</p>}
 <details><summary>Explain the four groups</summary>Think of a warning as a positive test. A storm warning is a true positive. A calm warning is a false positive. Silence during a storm is a false negative. Calm silence is a true negative.</details>
 <Verify note="Warning population 16 true + 8 false. Storm share 16/24." key={mask+'-'+num} complete={complete} why={conditionalMessage(mask)||(num!==0?'The numerator needs both the event and the condition. Which group satisfies both?':'')}/>
 </section></div>
}
function Bayes({complete}:ExerciseProps){
 const [kind,change]=useDraft('Bayes.kind',0),[twice,again]=useDraft('Bayes.twice',false),[focus,select]=useDraft('Bayes.focus',-1),[answer,choose]=useDraft('Bayes.answer',-1)
 const [action,decide]=useDraft('Bayes.action',-1)
 const [hit,falseAlarm]=sensors[kind]
 const p=twice?posterior:.2
 const a=update(p,hit,falseAlarm)
 const prev=usePrior({p,hit,falseAlarm,posterior:a.p})
 useElementary('inference',<>
  {prev&&<>Last estimate {pct(prev.posterior)}. </>}A warning sounds on {pct(hit)} of storm days and {pct(falseAlarm)} of calm days. These are the chances of hearing the clue.
  <div className="tiny-cells"><span>Storm and bell<br/>{pct(p)} × {pct(hit)} ≈ {pct(a.storm)}</span><span>Calm and bell<br/>{pct(1-p)} × {pct(falseAlarm)} ≈ {pct(a.calm)}</span></div>
  Before the reading {pct(p)}<meter aria-label="Prior" value={p}/>
  After the reading {pct(a.p)}<meter aria-label="Posterior" value={a.p}/>
  Keep only bell days. Divide the storm part by both parts together. {hit===falseAlarm?'Both groups ring equally often. The bell tells us nothing here.':hit>falseAlarm?'The bell favors a storm.':'A bell favors calm weather.'} The day itself has not changed.
 </>)
 const direction=hit>falseAlarm?0:hit===falseAlarm?1:2
 const exposure=50*a.p
 const reason=focus<0?'Inspect either branch of the warning population.':
  answer!==direction?'Compare the hit rate with the false alarm rate. A signal favors the group where it happens more often.':
  action<0?'Which option costs less on average? The fee is certain, but damage only occurs in storms.':
  (action===0?30:exposure)>Math.min(30,exposure)+1e-9?
  'Use risk after the warning. Expected damage is $50 × '+pct(a.p)+' = $'+exposure.toFixed(2)+'. Compare that with the $30 fee.':''
 const reading=useReading({title:'What does a warning tell us?',plot:{kind:'bars',label:'Storm and sensor',unit:'%',decimals:2,x:'Event',labels:['Storm before','Alarm | storm','Alarm | calm','Storm | alarm'],values:[p,hit,falseAlarm,a.p].map(v=>100*v),range:[0,100],
 details:[
  twice?'Use the first update, 16 storm days among 24 warnings. Treat the next test as independent given the weather.':'The station saw 20 storms in 100 days. This is the starting risk before checking the sensor.',
  pct(p)+' × '+pct(hit)+' ≈ '+pct(a.storm)+' of all days have both storm and alarm.',
  pct(1-p)+' × '+pct(falseAlarm)+' ≈ '+pct(a.calm)+' of all days have a calm-weather alarm. They still count in the denominator.',
  'Divide the storm alerts by all alerts. '+pct(a.storm)+' / '+pct(a.total)+' ≈ '+pct(a.p)+'.'
 ],note:'Read | as “among”. The middle bars show how often the alarm sounds in each kind of weather. The last bar asks how often a storm occurs among alarms.'},values:['Storm & warning '+pct(a.storm),'Calm & warning '+pct(a.calm)],entries:[['Storm chance · prior → posterior',pct(p)+' → '+pct(a.p)]],
 steps:['Start with storm probability '+pct(p),'Storm and warning = '+pct(p)+' × '+hit+' ≈ '+pct(a.storm),'Calm and warning = '+pct(1-p)+' × '+falseAlarm+' ≈ '+pct(a.calm),'Storm given warning = storm weight / both weights ≈ '+pct(a.p),'Expected damage = $50 × storm probability ≈ $'+exposure.toFixed(2)],impact:'Compare expected damage with the $30 fee. A warning is useful only if its rates differ between states.'})
 if(reading)return reading
 return <div className="bench"><section><h3>Which source produced the signal?</h3>
 <p>Storms occurred on 20 of 100 days. That starting share is the base rate. Only the station sensor uses the log. The other two let you try different assumptions.</p>
 {['Station sensor','Uninformative','Inverted signal'].map((s,k)=><button key={s} aria-pressed={kind===k} onClick={()=>{change(k);choose(-1);select(-1);decide(-1)}}>{s}</button>)}
 <button aria-pressed={twice} onClick={()=>{again(!twice);choose(-1);decide(-1);select(-1)}}>Start after one station warning</button>
 <p>{twice?'Suppose a second sensor takes a fresh reading. In the same weather, knowing the first reading tells us nothing extra about the second.':'Start with all 100 days in the log.'} Starting storm risk {pct(p)}.</p>
 <Bars values={[a.storm,a.calm]} labels={['Storm & warning','Calm & warning']} focus={focus} pick={select}/>
 </section><section><h3>Trace a warning branch</h3>
 <button aria-pressed={focus===0} onClick={()=>select(0)}>{pct(p)} × {hit} = {pct(a.storm)}</button>
 <button aria-pressed={focus===1} onClick={()=>select(1)}>{pct(1-p)} × {falseAlarm} = {pct(a.calm)}</button>
 <Lens label={focus===0?'True warning':focus===1?'False warning':'Warnings'} value={pct(focus===0?a.storm:focus===1?a.calm:a.total)} help="Likelihood">
 {focus===0?'Multiply the storm share by the chance of a warning during a storm. These days count on top of the fraction and in the total below.':focus===1?'These are false alarms. Count them in all warnings below the line. They add no storms above it.':'Tap a branch to see why it counts.'}
 {prev&&<p>{prev.p!==p?'Starting risk '+pct(prev.p)+' → '+pct(p)+'. The same test now weights a different population.':'Hit rate '+pct(prev.hit)+' → '+pct(hit)+', false alarm rate '+pct(prev.falseAlarm)+' → '+pct(falseAlarm)+'. Starting risk stays fixed.'}
 {answer>=0&&' After the report, risk '+pct(prev.posterior)+' → '+pct(a.p)+'. Compare expected storm damage with the fee.'}</p>}
 </Lens>
 <p>All warnings · {pct(a.total)} of days. Does this signal raise storm risk?</p>
 {['Raises','Unchanged','Lowers'].map((s,k)=><button key={s} aria-pressed={answer===k} onClick={()=>choose(k)}>{s}</button>)}
 {answer>=0&&<p className="readout">{pct(a.storm)} / {pct(a.total)} = {pct(a.p)}</p>}
 <p>A storm today damages $50 of exposed freight. A cover prevents the entire loss for $30 in any weather. Which choice costs less on average after this warning?</p>
 {['Pay for cover','Accept exposure'].map((label,k)=><button key={label} aria-pressed={action===k} onClick={()=>decide(k)}>{label}</button>)}
 <Verify note={'Sensor comparison. Starting risk '+pct(p)+', hit '+pct(hit)+', false alarm '+pct(falseAlarm)+', posterior '+pct(a.p)+'. Expected loss $'+exposure.toFixed(2)+(action===0?' justifies $30 cover.':' is below $30 cover.')} key={[kind,answer,focus,twice,action].join()} complete={complete} why={reason}/>
 {!reason&&<p>Expected damage ${exposure.toFixed(2)}. The break-even risk is 30 / 50 = 60%. A warning can raise risk and still leave protection too expensive. Tomorrow’s decision needs a forecast.</p>}
 </section></div>
}
function Weather({complete}:ExerciseProps){
 const [a,onset]=useDraft('Weather.a',-1),[b,persist]=useDraft('Weather.b',-1),[day,advance]=useDraft('Weather.day',1),[cell,trace]=useDraft('Weather.cell',-1)
 const ready=a===.1&&b===.6
 const p=predictWeather(day-1)
 const factors=[1-a,a,1-b,b],start=[1-p,1-p,p,p]
 const flows=factors.map((v,k)=>v*start[k])
 const prior=usePrior({a,b,day,risk:flows[1]+flows[3]})
 useElementary('processes',a<0||b<0?'Choose both rates. Tomorrow’s storms can start on either a calm day or a storm day.':
  <><div className="tiny-cells"><span>Calm → storm<br/>{pct(flows[1])}</span><span>Storm → storm<br/>{pct(flows[3])}</span></div>{'Day '+day+'. From calm, '+pct(1-p)+' × '+pct(a)+' ≈ '+pct(flows[1])+'. From storm, '+pct(p)+' × '+pct(b)+' ≈ '+pct(flows[3])+'. Add these separate ways to end in storm. Risk '+(prior&&prior.a>=0&&prior.b>=0?pct(prior.risk)+' → ':'')+pct(flows[1]+flows[3])+'. The rest ends calm.'}</>)
 const rand=randomStream(237)
 let storm=rand()<posterior
 const path=[storm]
 for(let i=0;i<day;i++){storm=rand()<(storm?b:a);path.push(storm)}
 const reading=useReading({title:'Where does storm probability come from?',plot:a>=0&&b>=0?{kind:'line',x:'Day',start:0,label:'Storm risk',unit:'%',values:[...Array.from({length:day},(_,i)=>100*predictWeather(i)),100*(flows[1]+flows[3])],range:[0,100],note:'The curve joins forecast probabilities at whole days. Each new value adds the two flows into storm.'}:undefined,values:a<0||b<0?['Choose both rates in Visualize']:flows.map((v,i)=>(i<2?'Calm':'Storm')+' → '+(i%2?'storm ':'calm ')+pct(v)),columns:2,
 entries:[['Day',day],['Start storm',pct(p)],['Next storm',a<0||b<0?'Incomplete':pct(flows[1]+flows[3])]],
 steps:a<0||b<0?['Two paths can end in a storm.','Choose a storm probability for each starting state in Visualize.']:['From calm · '+pct(1-p)+' × '+a+' ≈ '+pct(flows[1]),'From storm · '+pct(p)+' × '+b+' ≈ '+pct(flows[3]),'Add the two incoming shares ≈ '+pct(flows[1]+flows[3])],impact:'A single path ends in one state. These flows account for every possible start.'})
 if(reading)return reading
 return <div className="bench"><section><h3>Build the kernel</h3>
 <p>Of 100 calm days, 10 lead to storms. Of 100 storm days, 60 lead to storms. Fill the storm column. The rest of each row gives the chance of calm weather.</p>
 {[0,1].map(k=><div key={k}><b>{k?'Storm':'Calm'} → storm </b>{[.1,.4,.6,.9].map(v=><button key={v} aria-pressed={(k?b:a)===v} onClick={()=>{(k?persist:onset)(v);advance(1);trace(-1)}}>{v}</button>)}</div>)}
 {a>=0&&b>=0&&<div className="pairs">{flows.map((v,k)=><button key={k} aria-pressed={cell===k} onClick={()=>trace(k)}>{k<2?'Calm':'Storm'} → {k%2?'storm':'calm'}<br/>{factors[k].toFixed(1)}<progress max={1} value={v}/></button>)}</div>}
 </section><section><h3>Day {day} · forecast and path</h3>
 {a>=0&&b>=0?<><p>Start {pct(p)} storm. Each bar shows joint mass, the share that takes that path.</p>
 <Lens label={'Day '+day+' storm risk'} value={pct(flows[1]+flows[3])} help="Matrix">
 {cell>=0&&<mark>{pct(start[cell])} × {factors[cell].toFixed(1)} = {pct(flows[cell])} arriving {cell%2?'stormy':'calm'}</mark>}
 <p>Add both paths into a storm. Tomorrow must be either stormy or calm, so the two totals must add to 100%.</p>
 {prior&&prior.a>=0&&prior.b>=0&&<p>Storm forecast {pct(prior.risk)} → {pct(flows[1]+flows[3])}. {prior.day!==day&&prior.a===a&&prior.b===b?'Only the horizon changed. Reuse each day’s forecast to start the next.':'Compare onset and persistence separately. Each rate multiplies only its own starting group on the first day.'}</p>}
 </Lens>
 <p className="readout">{pct(flows[1])} + {pct(flows[3])} ≈ {pct(flows[1]+flows[3])} storm</p>
 <p>One simulated sequence · {path.map(v=>v?'Storm':'Calm').join(' → ')}</p>
 {ready&&<><label>Days ahead<input type="range" min="1" max="8" value={day} disabled={cell<0} onChange={e=>advance(+e.target.value)}/></label>
 <p>If the storm chance p stops changing, then p = 0.1(1−p) + 0.6p. Collect the p terms to get 0.5p = 0.1, so p = 20%. Each day halves the gap to that steady chance. A single path can still stay stormy.</p></>}</>:<p>Choose one probability per starting state. Today starts at 16/24 after a warning.</p>}
 <Verify note={'Day '+day+' storm mass '+pct(flows[1]+flows[3])+' from onset 10% and persistence 60%.'} key={[cell,a,b,day].join()} complete={complete} why={!ready?'Divide by the days in the starting group. In the storm row, ask how many storm days stay stormy.':cell<0?'Trace one of the four transitions.':day===1?'Advance a day to compare the individual path with the mass forecast.':''}/>
 </section></div>
}
function Future({complete,plans}:ExerciseProps){
 const c:Plan=plans[4]||plans[3]||{...initial,groups:5,route:1,days:2}
 const m=model(4,c,c.route)
 const [picks,set]=useDraft('Future.picks',[-1,-1,-1]),[n,run]=useDraft('Future.n',0),[prediction,choose]=useDraft('Future.prediction',-1)
 const ready=!picks.includes(-1)
 const ok=m.hours[picks[0]]<=c.deadline&&picks[1]===0&&picks[2]+4<=c.load
 const rows=batch({...c,n},71)
 const wins=rows.filter(v=>v.ok).length
 const prev=usePrior({n,wins})
 const spread=(count:number)=>pct(Math.sqrt(m.success*(1-m.success)/count))
 useElementary('simulation',n?((prev?.n?'Last estimate '+prev.wins+'/'+prev.n+'. ':'')+wins+' successes ÷ '+n+' trips ≈ '+pct(wins/n)+'. Typical sampling error ≈ '+spread(n)+'. Four times as many independent trips halves that error scale. Any single estimate can still miss. The trip rules stay fixed.'):'Run some trips first. Count successes and divide by all trips, including failures.')
 const convergence=successPlot(rows,m.success)
 const reading=useReading({title:'How often will delivery succeed?',plot:n?convergence:undefined,values:[n+' trials',wins+' successes',n-wins+' misses'],entries:[['Exact model',pct(m.success)],['Estimate',n?pct(wins/n):'No batch'],['Standard error',n?spread(n):'—']],
 steps:['Require on-time arrival, working equipment and sufficient cargo.',ready?'Your example '+(ok?'meets':'misses')+' the requirements.':'Build one future in Visualize.',n?'Success frequency = '+wins+' / '+n+' ≈ '+pct(wins/n):'Choose a batch in Visualize.',n?'Expected sampling error scale = √(p × (1 − p) / '+n+') ≈ '+spread(n):'A larger batch generally reduces sampling noise.'],impact:'Here p is the exact model probability. More trials cannot correct a faulty demand assumption.'})
 if(reading)return reading
 return <div className="bench"><section><h3>Assemble one possible future</h3>
 <p>{plans[3]?'Your station plan':'Worked Ferry plan'} · day {c.days} · storm {pct(m.p)} · deadline {c.deadline} h · {c.load} crates</p>
 {[[...m.hours.map((h,k)=>['Calm','Storm A','Storm B'][k]+' '+h+' h')],['Working','Broken'],['Need four','Need five']].map((group,k)=><div key={k}>{group.map((s,j)=><button key={s} aria-pressed={picks[k]===j} onClick={()=>{set(picks.map((v,i)=>k===i?j:v));choose(-1);run(0)}}>{s}</button>)}</div>)}
 <p>Which vote does this trip earn?</p>
 {['Failure','Success'].map((s,j)=><button key={s} disabled={!ready} aria-pressed={prediction===j} onClick={()=>choose(j)}>{s}</button>)}
 {prediction>=0&&<Lens label="One delivery" value={ok?'success':'failure'} help="Probability">
 Timely {+(m.hours[picks[0]]<=c.deadline)} × running {+(picks[1]===0)} × stocked {+(picks[2]+4<=c.load)} = {+ok}.
 {ok?' All three requirements hold.':' A single failed requirement removes the vote.'} This constructed trip does not enter the random estimate.
 </Lens>}
 {n>0&&prev?.n>0&&prev.n!==n&&<p role="status">Batch {prev.n} → {n} histories. Estimate {pct(prev.wins/prev.n)} → {pct(wins/n)}. Expected sampling spread {spread(prev.n)} → {spread(n)}. The same seed shares a prefix. More histories reduce typical noise, but this particular estimate may move farther from exact risk.</p>}
 </section><section><h3>Repeat under the same model</h3>
 <p>Equal storm branches, independent {c.uptime}% uptime and 10% chance of needing five crates. The hand-built trip is excluded from random counts.</p>
 {[50,500,5000].map(v=><button key={v} disabled={prediction!==+ok} onClick={()=>run(v)}>{v} draws</button>)}
 {n>0&&<><p>Exact · {pct(m.onTime)} × {c.uptime/100} × {c.load===5?1:.9} = {pct(m.success)}</p>
 <p className="readout">Sample · {wins}/{n} = {pct(wins/n)}</p><ReadingPlot model={convergence}/>
 <p>For independent trips, the standard error is at most {pct(.5/Math.sqrt(n))}. Larger runs keep the earlier draws and add fresh ones. The estimate can still move farther from the exact answer on this run.</p></>}
 <details><summary>What if storms also cause breakdowns?</summary>
 <p>Keep the same overall uptime but place all breakdowns on storm days. The conditional failure rate becomes {pct((1-c.uptime/100)/m.p)}. Assume breakdowns are independent of speed within a storm.</p>
 <p>Full success becomes {pct((m.onTime-(1-c.uptime/100)*m.hours.slice(1).filter(t=>t<=c.deadline).length/2)*(c.load===5?1:.9))}. A breakdown during an already late trip cannot cause a second lost delivery. The saved station model retains independence.</p></details>
 <Verify note={'Day '+c.days+', '+wins+'/'+n+' full deliveries vs exact '+pct(m.success)+' at '+c.uptime+'% uptime.'} key={[...picks,prediction,n].join()} complete={complete} why={!ready?'Choose travel, equipment and demand.':prediction!==+ok?'If even one requirement fails, multiplying its zero vote removes this trip.':!n?'Compare the vote with a random batch.':''}/>
 </section></div>
}
export const core={conditioning:Condition,inference:Bayes,processes:Weather,simulation:Future}

