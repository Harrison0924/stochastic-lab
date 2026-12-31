import {LagPlot} from './LagPlot'
import {useState,useMemo} from 'react'
import {system,thermal,chain,occupancy,bits,sum,dot,calibratedForecast} from './equipment'
import {diagnostics, pct} from './advanced'
import {Props,Range,Choices,Playback,Inspector,pc} from './PumpTools'

export function Landscape({m,patch}:Props){
 const [term,focus]=useState(2)
 const [which,set]=useState(0),[cell,pick]=useState(0),[layer,show]=useState(0)
 const s=system(m),energy=m.page===5
 const base=m.grid?s.grid.mass:s.posterior,size=m.grid?9:2
 const selected=Math.min(cell,base.length-1)
 const temp=m.temp/100
 const {energy:E,mass:p,raw}=thermal(base,temp)
 const name=(i:number)=>m.grid?'('+s.grid.cells[i].a.toFixed(1)+', '+s.grid.cells[i].b.toFixed(1)+')':bits[i]
 const traces=useMemo(()=>[0,1].map(k=>chain(p,m.method,m.seed+k,m.grid?(k?72:8):(k?3:0),2000)),[m.grid,m.method,m.seed,p.join()])
 const paths=traces.map(v=>v.slice(0,m.steps))
 const v=paths[which][m.steps-1],occ=paths.map(path=>occupancy(path,m.burn,p.length))
 const index=!energy&&term>=0?[v.from,v.candidate,v.current][term]:selected
 const diff=sum(occ[0].map((x,k)=>Math.abs(x-occ[1][k])))/2
 const values=energy?(layer===0?E:p):[p,occ[0],occ[1]][layer]||p
 const max=Math.max(...values)
 const mh=m.method==='MH',conditional=m.method==='Gibbs'
 const chosen=energy?index:v.candidate
 const mode=p.indexOf(Math.max(...p))
 const example=s.grid.cells[index]
 const energyCells=index===mode?[index]:[index,mode]
 return <div className="pumpSplit"><section>
 <h3>{energy?'Where are the valleys?':'What does the sampler miss?'}</h3>
 <Choices items={['Four states','Unknown rates']} value={+m.grid} set={k=>{patch({grid:!!k,steps:1,burn:0});pick(0);show(0)}}/>
 {m.grid?<details><summary>Synthetic calibration log · 15 of 20</summary>
 Independent test rigs logged exactly one failure 15 times. The logs lost the pump labels. Every pair of rates a,b from 0.1 to 0.9 starts equally likely. Rows vary a, columns vary b. Two opposite explanations fit. The live alarm is a separate observation.
 <p>q = (1−c)[a(1−b)+(1−a)b], with common shock c = {m.shock}%. Weight each pair by q¹⁵(1−q)⁵. The combinatorial factor cancels.</p>
 <button onClick={()=>patch({source:'grid'})} aria-pressed={m.source==='grid'}>Use exact calibration in population</button>
 </details>:<p>Target · current four-state posterior. Rows are A, columns B. Use exact draws when these four probabilities are known.</p>}
 <Choices items={energy?['Energy','Probability']:['Target','Chain A','Chain B']} value={layer} set={show}/>
 <div className="pumpSurface" style={{gridTemplateColumns:'repeat('+size+', minmax(44px,1fr))'}}>
 {values.map((v0,i)=><button key={i} aria-label={name(i)+' '+(energy&&!layer?'energy '+v0.toFixed(4):pct(v0))} style={{backgroundColor:'rgba(17,149,132,'+(.04+.68*v0/(max||1))+')'}} aria-pressed={index===i} onClick={()=>{pick(i);focus(-1)}}>
 {energy?(i===mode?'▼':''):(i===v.current?'●':'')+(i===v.candidate?'◇':'')+(i===v.from?'·':'')}
 {!m.grid&&<div>{name(i)} · {energy&&!layer?v0.toFixed(2):pc(v0)}</div>}</button>)}</div>
 <p>{energy?'Darker means a larger displayed value. ▼ marks one minimum.':'● recorded · ◇ candidate · small dot previous. Markers can overlap.'}</p>
 <p>Cell {name(index)} · {m.grid?'q = '+pc(example.q)+' · ':''}target {pc(p[index])} · A {pc(occ[0][index])} · B {pc(occ[1][index])}</p>
 {energy?<Range name="Temperature" value={m.temp} min={25} max={300} step={25} unit=" / 100" set={temp=>patch({temp})}/>:<>
 <Choices items={['Fresh','Gibbs','MH']} value={['Fresh','Gibbs','MH'].indexOf(m.method)} set={k=>patch({method:(['Fresh','Gibbs','MH'] as const)[k]})}/>
 <p>{conditional?'Gibbs redraws one coordinate from its conditional distribution. Every update needs a normalized row or column. Try MH when summing that whole slice is costly.':mh?'Metropolis-Hastings (MH) uses a ratio. The normalizing sum cancels, so only two weights are needed here. A distant mode may take many local steps to reach.':'Each fresh draw uses the whole table and ignores the previous cell. Prefer this when the normalized table fits in memory.'}</p>
 <Choices items={['Follow A','Follow B']} value={which} set={set}/>
 <Playback step={m.steps} max={2000} seek={steps=>patch({steps,burn:Math.min(steps-1,m.burn)})}/>
 <svg viewBox="0 0 360 102" role="img" aria-label="Two traces of the first coordinate. Teal starts in the first row. Orange starts in the last row.">
 {m.burn>0&&<rect x="0" y="0" width={360*m.burn/m.steps} height="102" fill="#98a5b5" opacity=".25"/>}
 {paths.map((path,i)=><polyline key={i} fill="none" stroke={i?'#d28127':'var(--accent)'} strokeWidth={i===which?2:1} points={path.map((r,j)=>360*j/Math.max(1,m.steps-1)+','+(96-90*Math.floor(r.current/size)/(size-1))).join(' ')}/>)}</svg>
 <small>A teal · B orange · first coordinate over draws, shaded burn-in.</small>
 <div className="pumpTrace">{paths[which].slice(-7).map((x,i,all)=>{
 const t=m.steps-all.length+i+1
 return <button key={t} onClick={()=>{pick(x.current);patch({steps:t,burn:Math.min(m.burn,t-1)})}}>#{t}<br/>{name(x.current)}</button>})}</div>
 <Range name="Burn-in" min={0} max={m.steps-1} value={m.burn} set={burn=>patch({burn})} unit=" draws"/>
 </>}
 </section>
 {energy?<Inspector title={'State '+name(index)} formula="E = −ln p, w = exp(−E/T), P = w / Σw" chosen={0} select={i=>pick(energyCells[i])}
 terms={energyCells.map(i=>[name(i),E[i].toFixed(3),'Dimensionless energy from target mass '+pc(base[i])+'. More mass means lower energy.'])}
 steps={['−ln('+base[index].toPrecision(4)+') = '+E[index].toFixed(3)+'.','At T = '+temp+', this gives weight '+raw[index].toPrecision(4)+'.','Sum of weights = '+sum(raw).toPrecision(5)+'. Normalized mass '+pc(p[index])+'.']}
 code={'from math import exp\nE = '+JSON.stringify(E)+'\nw = [exp(-v/'+temp+') for v in E]\nprint(w['+index+']/sum(w))'}>
 {m.grid&&<p>Here E is −15 ln q − 5 ln(1−q) plus a common normalizing constant. The first term penalizes explaining too few single failures, the second penalizes explaining too many.</p>}
 {!m.grid&&<p>Energy is −ln prior − ln likelihood + ln evidence. For {bits[index]} these contributions are {(-Math.log(s.prior[index])).toFixed(3)}, {(-Math.log(s.likelihood[index])).toFixed(3)} and {Math.log(sum(s.raw)).toFixed(3)}.</p>}
 <p>Mean energy {dot(E,p).toFixed(3)}. At T = 1 the transformation recovers the original distribution. Cooling favors low penalties and can trap local walks. This is a model choice, not measured heat.</p>
 <p>Sampling counts all states in proportion. Minimizing selects the lowest energy. Operating cost in dollars is a different objective.</p>
 <button onClick={()=>patch({page:4})}>Sample this surface</button></Inspector>:
 <Inspector title={'Draw '+m.steps+' · '+(mh&&v.u>=v.probability?'reject and repeat':v.from===v.current?'same state':'move')} formula={mh?'α = min(1, π(new) / π(old))':conditional?'π(cell | fixed) = weight / slice sum':'Draw from the full normalized target'}
 terms={[['Previous',name(v.from),'Recorded state before this draw.'],['Candidate',name(v.candidate),'The proposed cell. Tap to inspect its target mass.'],['Recorded',name(v.current),'Add one visit here, including after a rejected proposal.']]} chosen={term} select={focus}
 steps={mh?['Choose one axis and ±1 uniformly. An outward proposal stays at the boundary. The reverse has equal chance.','Acceptance = min(1, '+p[chosen].toPrecision(3)+' / '+p[v.from].toPrecision(3)+') = '+pc(v.probability)+'. Rejection '+pc(1-v.probability)+'.','Draw '+v.u.toFixed(4)+(v.u<v.probability?' is below the threshold. Keep the proposal.':' is at or above it. Repeat the old state.')]:[conditional?'Hold '+(v.axis?'row':'column')+' fixed. Normalize the other coordinate.':'No previous state is needed for a fresh draw.','Selected mass '+pc(v.probability)+'. Draw '+v.u.toFixed(4)+' falls in ['+v.lo.toFixed(4)+', '+(v.lo+v.probability).toFixed(4)+').','Record '+name(v.current)+'. Even a redraw can leave a state unchanged.']}>
 {conditional&&<div className="pumpTrace">{v.allowed.map((i,j)=><button key={i} aria-pressed={index===i} onClick={()=>{pick(i);focus(-1)}}>{name(i)}<br/>{pc(v.conditional[j])}</button>)}</div>}
 {term===-1&&<p>Inspecting {name(index)} · target {pc(p[index])}. Tap Previous, Candidate or Recorded to follow the move again.</p>}
 <p>T = {temp}. {temp===1?'Sampling the exact target.':'Tempered experiment. Reset T to 1 for the original posterior.'}</p>
 <h3>Did the two starts agree?</h3>
 {paths.map((path,k)=>{
 const data=path.slice(m.burn).map(x=>Math.floor(x.current/size))
 const {mean,rho}=diagnostics(data)
 return <p key={k}>{k?'B':'A'} · start {name(path[0].from)} · mean {m.grid?'a':'A'} {(m.grid?(mean+1)/10:mean).toFixed(3)} · lag 1 {rho?.toFixed(2)??'undefined'}</p>})}
 <LagPlot values={paths[which].slice(m.burn).map(x=>Math.floor(x.current/size))} label={'Chain '+(which?'B':'A')+' · first coordinate'}/>
 <p>Exact mean {m.grid?'a':'A'} = {sum(p.map((x,i)=>x*(m.grid?s.grid.cells[i].a:Math.floor(i/2)))).toFixed(3)}. Burn-in excludes the shaded prefix to reduce the effect of initialization. Lag 1 compares neighbors in the retained trace. High positive correlation means less fresh information per step.</p>
 {m.grid&&temp===1&&<p>Day {m.days} outage if we trust each chain · A {pc(calibratedForecast(s,occ[0]))} · B {pc(calibratedForecast(s,occ[1]))} · exact grid {pc(calibratedForecast(s,s.grid.mass))}. Average the four state probabilities over visited rate pairs, then apply today’s sensor and the repair transitions. These comparisons leave your population unchanged.</p>}
 <p>Total variation between visit shares · {pc(diff)}. Zero means identical histograms. Both chains can miss the same region. One short trace or a small lag cannot prove convergence.</p>
 <p>Use unknown rates and compare the two starts after 500 steps. A model with ten rates on this grid has 9¹⁰ cells. Local ratios can avoid listing them, but mixing can be slow. Use enumeration here.</p>
 <button onClick={()=>patch({steps:500,burn:50})}>500 draws · discard 50</button>
 <button onClick={()=>patch({page:5})}>Inspect energy</button></Inspector>}
 </div>
}
