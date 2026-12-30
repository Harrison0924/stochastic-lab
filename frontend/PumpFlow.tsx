import {useState,useMemo} from 'react'
import {bits,labels,system,sum,draw,trials,historyOf,moveObservation} from './equipment'
import {Props,Range,Choices,Playback,Inspector,pc,Bars} from './PumpTools'
import {randomStream} from './trials'

export function Population({m,patch,feedback}:Props){
 const [k,select]=useState(3),[cdf,cut]=useState(1)
 const [source,mark]=useState<number|null>(null)
 function transfer(to:number,from=source){
  select(to)
  if(from===null){mark(to);return}
  patch({counts:moveObservation(m.counts,from,to)})
  mark(null)
 }
 const {prior:p}=system(m),pmf=[p[0],p[1]+p[2],p[3]]
 const mean=pmf[1]+2*pmf[2],variance=pmf[1]+4*pmf[2]-mean**2
 const modes=['rates','table','grid'] as const
 function add(index:number,delta:number){
 const counts=m.counts.map((x,i)=>i===index?x+delta:x)
 if(counts.every(x=>x>=1&&x<=997))patch({counts})
 }
 return <div className="pumpSplit"><section><h3>How many pumps can fail together?</h3>
 <Choices items={['Failure rates','Count table','Inferred rates']} value={modes.indexOf(m.source)} set={i=>patch({source:modes[i]})}/>
 {m.source==='rates'?<>
 <Range name="A down without shock" value={m.a} set={a=>patch({a})}/>
 <Range name="B down without shock" value={m.b} set={b=>patch({b})}/>
 <p>First draw a common power outage. Otherwise draw each pump independently.</p>
 </>:m.source==='table'?<><p>Editable synthetic survey, initially 50 / 20 / 10 / 20 days. Add or remove observations. Keep at least one per cell for a positive target.</p>
 <p aria-live="polite">Total {sum(m.counts)} days. {source===null?'Move one day by dragging a state onto another, or tap the source then the destination.':'Moving from '+bits[source]+'. Tap the destination or tap the same state to cancel.'}</p>
 {m.counts.map((v,i)=><div className="pumpCount" key={i}>
 <button aria-label={'Remove '+bits[i]} disabled={v<=1} onClick={()=>add(i,-1)}>−</button>
 <button data-bin={i} aria-label={'Mass '+bits[i]} aria-pressed={source===i}
 style={{touchAction:'none',flex:1}} onClick={e=>{if(e.detail===0)transfer(i)}}
 onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)}
 onPointerUp={e=>{
  const bin=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-bin]')?.dataset.bin
  if(bin!==undefined)transfer(+bin,+bin===i?source:i)
 }}>{bits[i]} · {v} days</button>
 <button aria-label={'Add '+bits[i]} disabled={v>=997} onClick={()=>add(i,1)}>+</button></div>)}</>:<p>Using the posterior predictive table from the sampler’s 20 calibration trials. The point-rate controls no longer determine the prior.</p>}
 {m.source!=='table'&&<Range name="Shared shock" value={m.shock} set={shock=>patch({shock})} min={0} max={40}/>}
 {feedback}
 <Bars labels={labels} p={p} chosen={k} select={select}/>
 </section>
 <Inspector help="Distribution" title="From states to a count" formula="P(X = x) = Σ mass of states with x failures" chosen={k} select={select}
 terms={bits.map((s,i)=>[s,pc(p[i]),m.source==='table'?m.counts[i]+' of '+sum(m.counts)+' observations. Increasing this count shrinks the shares of other states.':m.source==='grid'?'Average this joint cell over all 81 possible pairs of failure rates.':i===3?'P(11) = c + (1−c)ab. Either power fails or both individual pumps fail. Increasing common risk c raises joint risk.':'Multiply each pump outcome by the no-shock chance. Moving mass to a shared shock reduces this cell.'])}
 steps={['State '+bits[k]+' contributes '+pc(p[k])+' to X = '+(+bits[k][0]+ +bits[k][1])+'.','E[X] = 1 × '+pmf[1].toFixed(3)+' + 2 × '+pmf[2].toFixed(3)+' = '+mean.toFixed(3)+' pumps.','Var(X) = E[X²] − E[X]² = '+variance.toFixed(3)+' pumps².']}
 code={'p = '+JSON.stringify(p)+'\nmean = p[1]+p[2]+2*p[3]\nprint(mean, mean+2*p[3]-mean**2)'}>
 <Range name="Count at most" value={cdf} min={0} max={2} unit=" down" set={cut}/>
 <p>F({cdf}) = {pc(sum(pmf.slice(0,cdf+1)))}. These bars are masses at separate outcomes. A continuous density instead needs area over an interval.</p>
 </Inspector></div>
}

export function Evidence({m,patch,feedback}:Props){
 const [k,select]=useState(3)
 const {prior:p,likelihood:l,raw,posterior:q}=system(m)
 const sensors=['A','B','off'] as const,signals=['alarm','quiet','none'] as const
 const linked=m.sensor!=='off'
 const b0=p[1]+p[3],b1=q[1]+q[3]
 return <div className="pumpSplit"><section><h3>Which pump did the sensor measure?</h3>
 <div className="pumpGraph">
 <div>{m.source==='rates'?'Common power':m.source==='grid'?'Calibrated pair':'Joint survey'}</div>
 <div>↙　　　　 ↘</div>
 <Choices items={['Pump A','Pump B']} value={sensors.indexOf(m.sensor)} set={i=>patch({sensor:sensors[i]})}/>
 <div>{linked?m.sensor==='A'?'↘　　　　':'　　　　↙':'No edge'}</div>
 <b>Sensor</b></div>
 <button onClick={()=>patch({sensor:'off'})}>Disconnect sensor</button>
 <p>Tap a pump to connect its state to the sensor. Arrows point only toward the observation. No feedback edge is allowed.</p>
 {linked&&<><Range name="Alarm if down" value={m.hit} set={hit=>patch({hit})}/>
 <Range name="Alarm if running" value={m.falseAlarm} set={falseAlarm=>patch({falseAlarm})}/></>}
 <Choices items={['Alarm','Silence','No evidence']} value={signals.indexOf(m.signal)} set={i=>patch({signal:signals[i]})}/>
 {feedback}
 <p>Teal · updated. Gold · prior. B failure {pc(b0)} → {pc(b1)}.</p>
 <Bars p={q} labels={labels} compare={p} chosen={k} select={select}/>
 </section><Inspector help="Likelihood" title="Reweight the four explanations" formula="P(state | report) = prior × likelihood / total" chosen={k} select={select}
 terms={bits.map((v,i)=>[v,pc(raw[i]),'Prior '+pc(p[i])+' × likelihood '+pc(l[i])+'. '+(!linked||m.signal==='none'?'No evidence changes this cell.':(v[m.sensor==='A'?0:1]==='1'?(m.signal==='alarm'?'True positive':'False negative'):(m.signal==='alarm'?'False positive':'True negative'))+'. A larger likelihood gives this cell more of the updated mass.')])}
 steps={['Unnormalized mass for '+bits[k]+' = '+raw[k].toFixed(5)+'.','Sum all four contributions = '+sum(raw).toFixed(5)+'.','Divide the selected mass by that sum → '+pc(q[k])+'.']}
 code={'prior = '+JSON.stringify(p)+'\nlike = '+JSON.stringify(l)+'\nw = [x*y for x,y in zip(prior,like)]\nprint([x/sum(w) for x in w])'}>
 <p>{!linked||m.signal==='none'?'The likelihood is constant at one. The observation has no effect.':m.hit===m.falseAlarm?'The sensor behaves identically in both states. Its constant likelihood cancels.':'The alarm is evidence about its parent. A second pump can change through their shared cause. Try zero shared shock with point rates, then reconnect A.'}</p>
 <p>Joint failure now <strong>{pc(q[3])}</strong>. The forecast starts from this complete updated distribution.</p>
 </Inspector></div>
}

export function Forecast({m,patch,feedback}:Props){
 const [start,from]=useState(3),[end,to]=useState(3),[seed,resample]=useState(71)
 const s=system(m),p=s.history[m.days-1],flows=p.map((v,k)=>v*s.rows[k][end])
 const rng=randomStream(seed)
 const path=s.history.reduce((list,row,i)=>[...list,draw(i?s.rows[list[i-1].state]:row,rng())],[] as ReturnType<typeof draw>[])
 let steady=s.posterior
 for(let t=0;t<500;t++)steady=steady.map((_,j)=>sum(steady.map((x,i)=>x*s.rows[i][j])))
 return <div className="pumpSplit"><section><h3>Route probability into day {m.days}</h3>
 <Range name="Daily failure if up" value={m.fail} set={fail=>patch({fail})}/>
 <Range name="Repair if down" value={m.repair} set={repair=>patch({repair})}/>
 <Range name="Daily common shock" value={m.shock} set={shock=>patch({shock})} min={0} max={40}/>
 {feedback}
 <p>Shock overrides repairs. Otherwise both pumps update independently. These constant rates ignore time since last service.</p>
 <div className="pumpMatrix"><small>From ↓</small>{bits.map(b=><b key={b}>→ {b}</b>)}
 {s.rows.map((r,i)=><div key={i} style={{display:'contents'}}><b>{bits[i]}</b>{r.map((v,j)=><button key={j} aria-label={bits[i]+' to '+bits[j]} aria-pressed={start===i&&end===j} onClick={()=>{from(i);to(j)}}>{(v*100).toFixed(1)}%</button>)}</div>)}</div>
 <Playback step={m.days} max={10} seek={days=>patch({days})}/>
 <p>One seeded history · {path.map(v=>bits[v.state]).join(' → ')}</p>
 <button onClick={()=>resample(seed+1)}>Another path</button>
 </section><Inspector help="Matrix" title={'Incoming flows to '+bits[end]} formula="p′ⱼ = Σᵢ pᵢ Kᵢⱼ" chosen={start} select={from}
 terms={bits.map((b,i)=>[b+' → '+bits[end],pc(flows[i]),pc(p[i])+' in '+b+' yesterday × '+pc(s.rows[i][end])+' conditional transition. This is just one route to today’s destination.'])}
 steps={['Multiply each starting share by its entry in column '+bits[end]+'.','Adding the four flows gives '+pc(s.final[end])+' in '+bits[end]+'.','After 500 steps this cell has '+pc(steady[end])+'. This is a numerical check, not a general convergence proof.']}
 code={'p = '+JSON.stringify(p)+'\nK = '+JSON.stringify(s.rows)+'\nprint([sum(a*b for a,b in zip(p,col)) for col in zip(*K)])'}>
 <svg viewBox="0 0 360 176" role="img" aria-label="Flows into selected next state. Line widths encode joint shares.">
 {flows.map((v,i)=><g key={i}><text x="5" y={25+i*43} fill="currentColor">{bits[i]} · {pc(p[i])}</text>
 <path d={'M112 '+(20+i*43)+' C200 '+(20+i*43)+' 205 86 274 86'} stroke={start===i?'var(--accent)':'#89a69d'} fill="none" strokeWidth={1+v*27} opacity={start===i?1:.6}/></g>)}
 <text x="275" y="91" fill="currentColor">→ {bits[end]}</text></svg>
 <Bars labels={bits.map(b=>b+' → '+bits[end])} p={flows} chosen={start} select={from}/>
 <p>Each row sums to one. The column-vector convention uses Kᵀp instead of pK. One path draws a destination from a single row. The ensemble retains all paths.</p>
 </Inspector></div>
}

export function Trials({m,patch,feedback}:Props){
 const s=system(m),[filter,set]=useState(0),[t,pick]=useState(0),[index,inspect]=useState(0)
 const [batch,second]=useMemo(()=>[trials(m,s),trials(m,s,m.seed+1)],[m])
 const [hand,edit]=useState<number[]|null>(null)
 const list=batch.paths.map((path,i)=>({path,i})).filter(x=>!filter||(x.path[m.days].state===3)===(filter===2))
 const item=list[index]||list[0],path=hand?historyOf(s,hand):item?.path||batch.paths[0],step=Math.min(t,m.days)
 const d=path[step],row=step?s.rows[path[step-1].state]:s.posterior
 return <div className="pumpSplit"><section><h3>What happened on this trip?</h3>
 <button aria-pressed={!!hand} onClick={()=>edit(hand?null:path.map(d=>d.u))}>{hand?'Return to random trial':'Construct a future'}</button>
 {hand?<p>Edited path · excluded from both estimates. Tap a day and drag its draw. All later transitions reuse their original uniforms with the new starting state.</p>:<>
 <Choices items={['100 draws','500 draws','5,000 draws']} value={[100,500,5000].indexOf(m.n)} set={k=>{patch({n:[100,500,5000][k]});inspect(0)}}/>
 <button onClick={()=>{patch({seed:m.seed%999997+2});inspect(0)}}>New batches</button>
 {feedback}
 <p>Seed {m.seed} · {batch.lost}/{m.n} joint outages. Next seed · {second.lost}/{m.n}.</p>
 <Choices items={['All','Service','Outage']} value={filter} set={k=>{set(k);inspect(0)}}/>
 {item?<><Range name="History" unit={' of '+list.length} min={1} max={list.length} value={Math.min(index+1,list.length)} set={v=>inspect(v-1)}/>
 <p>Trial #{item.i+1}. Select a day to inspect the draw.</p>
 </>:<p>No matching paths. Showing the first unfiltered trial.</p>}</>}
 <div>{path.map((v,i)=><button key={i} aria-pressed={step===i} onClick={()=>pick(i)}>Day {i}<br/>{bits[v.state]}</button>)}</div> {hand&&<Range name="Draw in thousandths" min={0} max={999} unit=" / 1000" value={Math.min(999,Math.round(d.u*1000))} set={v=>edit(hand.map((x,i)=>step===i?v/1000:x))}/>}
 <p>Day {m.days} · {path[m.days].state===3?'Outage':'Service available'}</p>
 <p>Draw {d.u.toFixed(5)} lands in [{d.lo.toFixed(5)}, {d.hi.toFixed(5)}). {bits[d.state]} is selected.</p>
 <div className="pumpDraw">{row.map((v,k)=><i key={k} style={{width:100*v+'%',backgroundColor:d.state===k?'#117971':'#b8cccc'}}/>)}<b style={{left:100*d.u+'%'}}/></div>
 <p>00 · 01 · 10 · 11 in cumulative order. Day zero uses the posterior. Later draws use the row for the previous pair.</p>
 </section><Inspector help="Probability" title="Estimate the chance of losing both" formula="p̂ = final 11 count / independent histories" chosen={step} select={pick}
 terms={path.map((v,i)=>['Day '+i,bits[v.state],i===m.days?(hand?'Outside the sample. This would contribute ':'Only final 11 contributes one outage vote. This history contributes ')+Number(v.state===3)+'.':'This state selects the next row. An outage here might be repaired before dispatch.'])}
 steps={['Batch estimate '+pc(batch.estimate)+' vs exact '+pc(s.final[3])+'.','Estimated SE = √[p̂(1−p̂)/n] = '+pc(Math.sqrt(batch.estimate*(1-batch.estimate)/m.n))+'.','95% Wilson interval '+pc(batch.low)+' to '+pc(batch.high)+'. Across repeated independent batches this procedure aims for 95% coverage of model risk.']}>
 <p>Steps within a history are dependent. Histories are independent under fixed assumptions. More draws reduce Monte Carlo noise. A wrong failure rate can bias every batch.</p>
 </Inspector></div>
}
