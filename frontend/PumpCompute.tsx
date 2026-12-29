import {useState} from 'react'
import {system,thermal,dot,policies,sum,bits,Gate} from './equipment'
import {builder,maps,randomStream} from './trials'
import {Props,Range,Choices,Inspector,pc,Bars} from './PumpTools'
import {Link} from 'react-router-dom'

function useRun(api:Props['api'],key:string){
 const [run,show]=useState<any>({}),[busy,wait]=useState(false)
 async function execute(url:string,body:unknown){
 wait(true)
 try{show({key,data:await api(url,body)})}
 catch(e){show({key,error:String(e)+' · Browser model remains available.'})}
 finally{wait(false)}
 }
 return {busy,execute,result:run.key===key?run.data:null,error:run.key===key?run.error:''}
}

export function Compute({m,patch,api}:Props){
 const s=system(m),p=m.grid?s.grid.mass:s.posterior
 const [k,pick]=useState(0)
 const {mass,energy,raw}=thermal(p,m.temp/100)
 const z=sum(raw),beta=100/m.temp
 const {busy,execute,result,error}=useRun(api,JSON.stringify([m.temp,p]))
 return <div className="pumpSplit"><section>
 <h3>Same distribution, four implementations</h3>
 <p>Measure the log normalizer of the selected target. Can compilation pay for itself on this tiny workload?</p>
 <Choices items={['Four states','Rate grid']} value={+m.grid} set={i=>patch({grid:!!i})}/>
 <Range name="Temperature" min={25} max={300} step={25} value={m.temp} unit=" / 100" set={temp=>patch({temp})}/>
 <div className="pumpNodes">{['E ['+p.length+']','→ −βE','→ exp','→ sum','→ log'].map((v,i)=><button key={i} aria-pressed={k===i} onClick={()=>pick(i)}>{v}</button>)}</div>
 <p>Python evaluates one weight at a time. NumPy broadcasts a scalar over an array. vmap batches a scalar function. JIT traces a fixed shape and compiles that graph.</p>
 <button className="commit" disabled={busy} onClick={()=>execute('equipment-compute',{temp:m.temp,mass:p})}>{busy?'Measuring…':'Measure on server CPU'}</button>
 <div role="status">{error}</div>
 {result&&<><p>Float32 inputs · lower {result.trace.toFixed(3)} ms · compile {result.compile.toFixed(3)} ms</p>
 <table><thead><tr><th>Method</th><th>log Z</th><th>First ms</th><th>Warm ms</th></tr></thead><tbody>{Object.entries(result.runs).map(([name,r]:any)=><tr key={name}><td>{name}</td><td>{r.value.toFixed(5)}</td><td>{r.first.toFixed(3)}</td><td>{r.warm.toFixed(3)}</td></tr>)}</tbody></table>
 <p>Seven synchronized repeats, median shown. Transfer excluded. Caches and dispatch overhead matter. First vmap can include compilation. JIT first runs after explicit compilation.</p></>}
 </section><Inspector title="Forward and backward" formula="log Z(β) = log Σ exp(−βEᵢ)" chosen={k} select={pick}
 terms={[['E₀',energy[0].toFixed(4),'Negative natural log of the first target mass.'],['−βE₀',(-beta*energy[0]).toFixed(4),'Dimensionless scalar β = 1/T broadcasts across energies.'],['w₀',raw[0].toPrecision(4),'Exponential turns a score into a positive weight.'],['Z',z.toPrecision(5),'Sum removes the state axis.'],['log Z',Math.log(z).toFixed(5),'A scalar output suitable for reverse-mode differentiation.']]}
 steps={['Each weight changes at rate −Eᵢwᵢ as β rises.','Differentiate log by multiplying the incoming derivative by 1/Z.','d log Z / dβ = −Σ Eᵢwᵢ/Z = '+(-dot(mass,energy)).toFixed(5)+'.']}
 code={'import jax, jax.numpy as jnp\nE=jnp.array('+JSON.stringify(energy)+')\nf=lambda b: jnp.log(jnp.exp(-b*E).sum())\nprint(jax.value_and_grad(f)(float('+beta+')))'}>
 {result&&<p>Native JAX gradient {result.slope.toFixed(5)}. This checks the smooth graph. Sampled discrete outcomes cannot be differentiated the same way.</p>}
 <Link to="/learn?chapter=compute">Review keys, batches and functional updates</Link>
 </Inspector></div>
}

export function Circuit({m,patch,api}:Props){
 const [stage,move]=useState(m.gates.length),[state,pick]=useState(3)
 const t=Math.min(stage,m.gates.length)
 const run=builder(0,{...m,gates:m.gates.map(([name,v])=>[name,v/100])},randomStream(m.seed))
 const exact=run.steps[t],final=t===m.gates.length
 const {busy,execute,result,error}=useRun(api,JSON.stringify([m.initial,m.gates,m.seed]))
 const gate=m.gates[Math.max(0,t-1)],q=gate[1]/100
 const prev=run.steps[Math.max(0,t-1)],partner=maps[gate[0]][state]
 function edit(g:Gate){patch({gates:m.gates.map((v,i)=>i===t-1?g:v)})}
 return <div className="pumpSplit"><section>
 <h3>Can a shared switch explain both outages?</h3>
 <p>Focused comparison · two binary wires, A on the left. This generative circuit is a candidate model. It does not implement the posterior automatically.</p>
 <Choices items={bits.map(v=>'Start '+v)} value={m.initial} set={initial=>patch({initial})}/>
 <div className="pumpTrace"><button aria-pressed={!t} onClick={()=>move(0)}>Input</button>{m.gates.map(([name,p],i)=><button key={i} aria-pressed={t===i+1} onClick={()=>move(i+1)}>→ {name}<br/>{p}%</button>)}</div>
 {t>0&&<><Choices items={Object.keys(maps)} value={Object.keys(maps).indexOf(gate[0])} set={i=>edit([Object.keys(maps)[i] as Gate[0],gate[1]])}/>
 <Range name="Activation" value={gate[1]} set={x=>edit([gate[0],x])}/></>}
 <button disabled={m.gates.length>=6} onClick={()=>{move(m.gates.length+1);patch({gates:[...m.gates,['PNOT',50]]})}}>Append gate</button>
 <button disabled={!t||m.gates.length===1} onClick={()=>{move(t-1);patch({gates:m.gates.filter((_,i)=>i!==t-1)})}}>Remove selected</button>
 <p>Teal · exact after stage {t}. Gold · {final?'1,000 browser trials':'before this gate'}.</p>
 <Bars p={exact} compare={final?run.bars[1]:prev} chosen={state} select={pick} labels={bits}/>
 <button disabled={busy} onClick={()=>execute('runs',{lesson:'gates_lab',config:{gates:m.gates.map(([name,v])=>[name,v/100]),engine:'Torx',n:1000,seed:m.seed,initial:m.initial}})}>{busy?'Sampling…':'Run full native Torx circuit'}</button>
 <p role="status">{error}</p>
 {result&&<><p>Torx CPU simulator · 1,000 shots · final stage only. Distinct streams can differ.</p>{bits.map((v,i)=><p key={v}>{v} · exact {pc(run.steps.at(-1)[i])} · browser {pc(run.bars[1][i])} · native {pc(result.charts[0].series.Sample[i])}</p>)}</>}
 </section><Inspector title={'Read wire pair '+bits[state]} formula="K = (1−q)I + qG" chosen={state} select={pick}
 terms={bits.map((v,i)=>[v,pc(exact[i]),'Joint mass after the selected stage. Index = 2A + B.'])}
 steps={t?['With probability '+pc(1-q)+' keep state '+bits[state]+'.','The active permutation sends '+bits[partner]+' here. Add '+pc(q)+' of its old mass.','New share = '+pc(prev[state]*(1-q))+' + '+pc(prev[partner]*q)+' ≈ '+pc(exact[state])+'.']:['A known input places unit mass in one state.']}>
 <p>PNOT flips A. PSWAP exchanges the wires. PCNOT toggles B only when A = 1. Each gate uses a fresh activation. The backend kernel uses columns for inputs, the transpose of this row convention.</p>
 <p>Compare final P(11) {pc(run.steps.at(-1)[3])} with forecast {pc(system(m).final[3])}. Matching one cell cannot certify the whole distribution.</p>
 <Link to="/learn?chapter=circuits">Why gate kernels differ from arbitrary graphs</Link>
 </Inspector></div>
}

export function Decision({m,patch}:Props){
 const opts=policies(m),o=opts[m.choice],best=Math.min(...opts.filter(v=>v.ok).map(v=>v.cost))
 const [reason,set]=useState(-1)
 const accepted=o.ok&&o.cost<=best+5
 return <div className="pumpSplit"><section><h3>Keep power on at minimum expected cost</h3>
 <Range name="Maximum outage risk" value={m.limit} max={50} set={limit=>patch({limit})}/>
 <Range name="Outage loss" value={m.damage} min={50} max={5000} step={50} unit=" dollars" set={damage=>patch({damage})}/>
 <p>The crew adds 30 percentage points to daily repair, capped at 100%, for $12 per day. A $45 independent spare fails on 10% of calls. Evaluate the final day only.</p>
 <div className="pumpBars">{opts.map((v,i)=><button key={i} aria-pressed={m.choice===i} onClick={()=>{patch({choice:i});set(-1)}}><span>{v.name} · {pc(v.risk)} {v.ok?'feasible':'over limit'}<b>${v.cost.toFixed(2)}</b></span><i style={{width:100*v.cost/Math.max(...opts.map(x=>x.cost))+'%'}}/></button>)}</div>
 </section><Inspector title={o.name+' · day '+m.days} formula="Expected dollars = fixed + risk × loss" chosen={m.choice} select={choice=>{patch({choice});set(-1)}}
 terms={opts.map(v=>[v.name,'$'+v.cost.toFixed(2),'Fixed $'+v.fixed+' plus residual risk '+pc(v.risk)+' times loss.'])}
 steps={['Reject plans above '+m.limit+'% risk.','Expected damage = $'+(o.risk*m.damage).toFixed(2)+'.',Number.isFinite(best)?'Best feasible total $'+best.toFixed(2)+'.':'No plan qualifies. Revisit the constraints.']}>
 <p>Which argument supports the recommendation?</p>
 <Choices items={['Lowest outage rate regardless of price','Within risk limit and $5 of best feasible cost','A trial succeeded']} value={reason} set={set}/>
 {reason>=0&&<p role="status">{!o.ok?'Risk exceeds the agreed limit.':!accepted?'Another feasible plan saves more than $5.':reason!==1?'A simulation draw or the safest plan alone cannot justify expected spending.':'Supported. Would correlated spare failure change your choice? Save a version and compare.'}</p>}
 <Link to="/investigate?stage=8">Compare continuous reserve optimization</Link>
 </Inspector></div>
}
