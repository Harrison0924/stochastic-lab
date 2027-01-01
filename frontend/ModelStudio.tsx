import {useElementary} from './Elementary'
import {Elementary} from './Elementary'
import {useEffect,useMemo,useState} from 'react'
import {Link} from 'react-router-dom'
import {api} from './client'
import {Play} from './VisualMath'
import {Model,Experiment,Circuit,Gate,bits,examples,range,variable,configs,flat,circular,infer,offset,fmt,pc,messages,experiment,transition,stages,sum} from './studioMath'
import {snippet} from './studioCode'
import {asNetwork,product,comparePair} from './studioMath'
import './studio.css'

type Saved={title:string,parent:string|null,model:Experiment}
type Change=(m:Experiment,why:string)=>void
type Run={engine:string,result:number[],samples:number}
const replace=<T,>(a:T[],i:number,t:T)=>a.map((x,k)=>k===i?t:x)
const str=(a:number[])=>a.map(fmt).join(' · ')
const id=(a:number[])=>a.join('')
const digits=(v:number)=>Number(v.toFixed(6))

function Native({m,active,exact,labels}:{m:Experiment,active:number,exact:number[],labels:string[]}){
 const [language,lang]=useState('Python'),[runs,set]=useState<Run[]>([]),[pending,wait]=useState(''),[err,warn]=useState('')
 const options=['NumPy','JAX',...(m.kind==='circuit'?['Torx']:[])]
 const src=snippet(m,language,active)
 async function run(engine:string){
  wait(engine);warn('')
  try{const r=await api('studio',{engine,model:m});set(a=>[...a.filter(x=>x.engine!==engine),r])}
  catch(e){warn(String(e))}
  finally{wait('')}
 }
 return <details className="ms-section"><summary>From model to code · compare engines</summary>
 <p>Select a {m.kind==='circuit'?'gate':'table'} to highlight its lines. {m.kind==='circuit'?'Start with the input bits. Each gate splits the chance of a state between acting and staying put. Read the final chances in bit order.':'Start with one weight per row. Multiply the entries that match the row. Set rows that disagree with evidence to zero. Divide by the total to get the updated chances.'} The server runs the numerical model only. You can copy the code to run separately.</p>
 <div className="ms-actions">{['Python',...options].map(x=><button key={x} aria-pressed={x===language} onClick={()=>lang(x)}>{x}</button>)}</div>
 <pre>{src.lines.map((s,i)=><span key={i} className={src.hot.includes(i)?'lit':''}>{s+'\n'}</span>)}</pre>
 {language==='JAX'&&<p>Array operations run on the chosen JAX device. Small tables often cost more to initialize than to multiply. The server pads unused rows and operations to fixed sizes.</p>}
 {language==='Torx'&&<p>Torx takes the log of the odds. For a gate with chance p, the odds are p ÷ (1−p). A single active wire uses position 0. We put the untouched bit back afterward. This is a simulation on a CPU.</p>}
 <div className="ms-actions">{options.map(en=><button key={en} disabled={!!pending} onClick={()=>run(en)}>Run {en}</button>)}</div>
 <p role="status">{pending?'Running '+pending+'…':err}</p>
 {runs.length>0&&<><p>Exact columns should agree up to rounding. The Torx column uses 1,024 samples. ± shows one theoretical sampling standard error √(p(1−p)/1024), not a pass threshold.</p>
 <div className="ms-scroll"><table><thead><tr><th>State</th><th>Browser exact</th>{runs.map(r=><th key={r.engine}>{r.engine} CPU</th>)}</tr></thead>
 <tbody>{labels.map((l,i)=><tr key={l}><th>{l}</th><td>{pc(exact[i])}</td>{runs.map(r=><td key={r.engine}>{pc(r.result[i])}{r.samples>0&&' ± '+pc(Math.sqrt(Math.max(0,exact[i]*(1-exact[i]))/r.samples))}</td>)}</tr>)}</tbody></table></div></>}
 </details>
}

function Flow({m,v,k,focus,choose}:{m:Model,v:number,k:number,focus:(i:number)=>void,choose:(j:number)=>void}){
 const directed=m.kind==='bayes',n=m.vars.length
 const x=(i:number,l:number)=>(i+.5)*100/l
 return <div className={'ms-flow '+(directed?'directed':'')}>
 <div className="ms-nodes">{m.vars.map((a,i)=><button key={i} aria-pressed={v===i} onClick={()=>focus(i)}>
 {a.name}<small>{a.states[m.given[i]]??'Unknown'}</small></button>)}</div>
 <svg viewBox="0 0 400 92" preserveAspectRatio="none" aria-hidden="true">
 <defs><marker id="tip52" orient="auto" markerWidth="6" markerHeight="6" refX="5" refY="3"><path fill="currentColor" d="M0 0L6 3L0 6Z"/></marker></defs>
 {m.tables.flatMap((f,i)=>f.scope.flatMap(j=>{
  if(directed&&i===j)return []
  const start=x(j,n)*4,end=x(i,m.tables.length)*4,depth=20+Math.abs(i-j)*20
  return <path key={i+'-'+j} d={directed?'M'+start+' 0 C'+start+' '+depth+' '+end+' '+depth+' '+end+' 3':'M'+start+' 0 L'+end+' 92'}
   fill="none" stroke={k===i?'var(--accent)':'currentColor'} strokeWidth={k===i?3:2} opacity={k===i?1:.55} markerEnd={directed?'url(#tip52)':undefined}/>
 }))}
 </svg>
 {!directed&&<div className="ms-nodes">{m.tables.map((f,i)=><button key={i} aria-pressed={k===i} onClick={()=>choose(i)}>φ{1+i}</button>)}</div>}
 <small>{directed?'Arrow → child table. A dependency alone does not establish cause.':'Circles are variables. Each square assigns weights to its connected states.'}</small>
 </div>
}

function Inference({m,v}:{m:Model,v:number}){
 const [mode,show]=useState(0),[round,seek]=useState(0),[count,budget]=useState(200),[tick,move]=useState(0)
 const runs=useMemo(()=>mode===0?messages(m,v,12):null,[m,v,mode])
 const draws=useMemo(()=>mode?experiment(m,mode===2,count):null,[m,mode,count])
 const exact=infer(m),names=m.vars.map(x=>x.name).concat(m.tables.map((_,i)=>'φ'+(i+1)))
 const frame=runs?.history[round],step=draws?.trace[tick]
 const result=frame?.belief??exact.marginal(draws.empirical,v)
 useElementary(frame?'factors':mode===2?'gibbs':'simulation',<>
  {names[v]} · read in order {m.vars[v].states.join(', ')}.
  {frame?<><p>Round {round+1}. Each rule sends a list of votes. For each possible answer, add the votes from matching rows. Divide by the total so the shares add to one.</p>
   {Object.keys(frame.terms).map(edge=><p key={edge}>{names[+edge.split(',')[0]]} → {names[v]} · {str(frame.edges[edge])}</p>)}
   {runs.loop?'A vote can circle back and count twice. Check against the exact result.':'Once all branches have reported, these rules on a tree give the exact answer.'}</>:
   <p>Draw {tick+1}. {step.i>=0?'Keep the other choices still and draw '+names[step.i]+' again. Start at '+id(exact.rows[step.start].x)+'. ':'Draw a whole row. '}
   The random number {fmt(step.u)} selects {id(exact.rows[step.end].x)}. {step.i>=0&&step.start===step.end?'It stayed put. This visit still counts.':''}</p>}
  <p>{frame?'Combined votes':count+' draws'} · {str(result)}. Exact · {str(exact.marginal(exact.after,v))}. The underlying rules stay fixed.</p>
 </>)
 return <div><div className="ms-actions">{['Messages','Independent','Gibbs'].map((name,i)=>
  <button key={i} aria-pressed={mode===i} onClick={()=>show(i)}>{name}</button>)}</div>
 {frame?<><p>A factor is a table of weights. A message is a list with one number for each possible value. At a variable, multiply the evidence and incoming numbers for that value. Leave out the message from the neighbor you are replying to. At a factor, add the products for rows that agree on that value. Divide each message by its total.</p>
 <p>{runs.loop?'A message can travel around this loop and count information twice. The estimate may keep changing or settle at the wrong value. Compare it with Exact.':'There is no loop. Once the messages have traveled in from every branch, you get the exact chances for the selected variable alone. These are its marginal probabilities.'}</p>
 <Play at={round} total={12} seek={seek}/>
 <div className="ms-rules">{Object.entries(frame.terms).map(([key,states])=>
  <div key={key}>{names[key.split(',')[0]]} → {names[v]} <b key={round}>{str(frame.edges[key])}</b>
  <details><summary>See the sum for this message</summary>
  <p>Group rows by the receiving state. Multiply factor weights by messages from the previous round. Missing messages start at one.</p>
  {states.map((parts,j)=><p key={j}>{m.vars[v].states[j]} · {parts.map(a=>a.map(fmt).join(' × ')).join(' + ')} ≈ {fmt(sum(parts.map(product)))}</p>)}
  <p>Divide each sum by {fmt(sum(states.flat().map(product)))} to get the message above.</p>
  </details></div>)}</div>
 <p>Multiply these incoming vectors entry by entry with the evidence for {names[v]}, then divide by the sum. A disconnected, unobserved variable stays uniform.</p></>:
 <><p>{mode===2?'Start at the first possible configuration. Visit each unobserved variable in turn, keeping the others fixed. Repeats count. No burn-in is discarded. Hard zeros can trap a chain and nearby samples can be correlated.':'Keep rows that match what we saw. Give each row part of a strip from 0 to 1, as wide as its updated chance. Pick a point at random on the strip. The row under that point wins.'}</p>
 <div className="ms-actions">{[200,1000,5000].map(n=><button key={n} aria-pressed={n===count} onClick={()=>budget(n)}>{n} draws</button>)}</div>
 <p>Inspect the first 12 draws · seed {m.seed}</p><Play at={tick} total={12} seek={move}/>
 <p>{step.i>=0?'From '+id(exact.rows[step.start].x)+' update '+names[step.i]+'. ':'Joint draw. '}
 {step.p.map((p,i)=>p?id(exact.rows[i].x)+' '+pc(p):'').filter(Boolean).join(' · ')}</p>
 <b>u = {fmt(step.u)} → {id(exact.rows[step.end].x)} {step.i>=0&&step.start===step.end?'· repeated state':''}</b></>}
 <p>{m.vars[v].name} · {m.vars[v].states.join(' / ')}</p>
 <b>{mode?'Frequency over '+count:'Round '+(round+1)} · {str(result)}</b>
 <p>Exact · {str(exact.marginal(exact.after,v))}</p></div>
}

function NumberField({label,value,apply,max}:{label:string,value:number,apply:(x:number)=>void,max:number}){
 const [draft,set]=useState(String(digits(value)))
 const x=Number(draft),bad=!draft.trim()||!Number.isFinite(x)||x<0||x>max||x>0&&x<.0001||max===1&&x<1&&x>.9999
 return <label>{label}<input type="number" min={0} step="any" max={max} value={draft} aria-invalid={bad}
  onChange={e=>set(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}
  onBlur={()=>{if(bad)set(String(digits(value)));else if(digits(x)!==digits(value))apply(digits(x))}}/>
 {bad&&<small role="alert">Use 0 to {max}. Smallest nonzero weight or complement is 0.0001.</small>}</label>
}


function Independence({m}:{m:Model}){
 const [pair,set]=useState([m.vars.length-2,m.vars.length-1])
 const [cell,select]=useState(-1)
 const result=comparePair(m,pair[0],pair[1])
 const c=result?.cells[cell]??result?.cells.at(-1)
 const [a,b]=pair.map(i=>m.vars[i])
 return <section className="ms-independence"><h2>Can I multiply the two probabilities?</h2>
 <p>If two events are independent, their joint probability equals the product of their individual probabilities. Compare every pair of states under the current evidence.</p>
 <div className="ms-actions">{pair.map((n,k)=><label key={k}>{k?'Second':'First'} variable
 <select value={n} onChange={e=>{set(replace(pair,k,+e.target.value));select(-1)}}>{m.vars.map((s,i)=><option value={i} key={i}>{s.name}</option>)}</select></label>)}</div>
 {!result?<p>Choose two different variables and leave both unknown. You can still observe a third variable.</p>:<>
 <small>Rows · {a.name}　Columns · {b.name}. Each cell shows joint probability above the independent prediction.</small>
 <div className="ms-compare" style={{gridTemplateColumns:'repeat('+b.states.length+', 1fr)'}}>{result.cells.map((d,i)=>
 <button key={i} aria-pressed={c===d} onClick={()=>select(i)}><small>{a.states[d.i]} / {b.states[d.j]}</small><b>{pc(d.joint)}</b><small>{pc(d.independent)}</small></button>)}</div>
 <p className="ms-math">{pc(c.x)} × {pc(c.y)} ≈ {pc(c.independent)}<br/>Joint · {pc(c.joint)}</p>
 <p>{result.match?'Every pair agrees within rounding. These two variables are independent under the present evidence.':'At least one pair differs. Using just the marginal probabilities loses information about shared outcomes.'}</p>
 {m.vars.length>=3&&<p>Try changing only an observation outside this pair. Under Shared heat, the two pump tables depend on the same hidden condition. Observing it can explain their association.</p>}
 </>}
 </section>
}

function Network({m,change,compare}:{m:Model,change:Change,compare?:Experiment}){
 const [node,pick]=useState(0),[sel,choose]=useState(0),[row,inspect]=useState(0),[page,tab]=useState(0)
 const [target,aim]=useState<number>()
 const [error,warn]=useState(''),[newName,name]=useState(''),[labels,states]=useState('No, Yes')
 const directed=m.kind==='bayes',v=Math.min(node,m.vars.length-1),k=directed?v:Math.min(sel,m.tables.length-1)
 const f=m.tables[k],a=m.vars[v],r=infer(m),j=Math.min(row,r.rows.length-1),now=r.rows[j]
 const tag=(i:number)=>m.vars[i].name
 const old=compare&&compare.kind!=='circuit'&&JSON.stringify(compare.vars)===JSON.stringify(m.vars)?infer(compare):null
 const before=r.marginal(r.before,v),after=r.marginal(r.after,v)
 useElementary(page===3&&r.e?'':m.kind==='bayes'?'network':'factors',!r.e?'No row fits all your clues with positive weight. The total is zero, so dividing cannot give updated chances. Try removing one clue.':a.name+' in order '+a.states.join(', ')+'. Before clues ['+str(before)+']. After ['+str(after)+']. Multiply the rules for each row. Keep matching rows and add their weights for each state. Divide by the surviving total when it is positive. The clues filter rows without rewriting the rules.')
 const selected=f?offset(m,f.scope,now.x):-1
 const event=target===undefined||target>=a.states.length?a.states.length-1:target
 const surviving=r.rows.filter(t=>t.ok&&t.x[v]===event)
 function put(next:Model,why:string){
  if(circular(next)){warn('That arrow closes a directed cycle. Remove a reverse dependency first.');return}
  warn('');change(next,why)
 }
 function add(){
  const title=newName.trim(),options=labels.split(',').map(s=>s.trim())
  if(!title||m.vars.some(x=>x.name===title)||options.length<2||options.length>3||options.some(s=>!s||s.length>24)||new Set(options).size!==options.length){
   warn('Use a fresh variable name and two or three distinct state names of up to 24 characters each.');return
  }
  const next={...m,vars:[...m.vars,variable(title,options)],given:[...m.given,-1]}
  if(directed)next.tables=[...m.tables,flat(next,[m.vars.length])]
  put(next,title+' starts uniform and independent. Existing weights and observations stay fixed.')
  pick(m.vars.length);name('');tab(0);inspect(0)
 }
 function remove(){
  const next={...m,vars:m.vars.filter((_,i)=>i!==v),given:m.given.filter((_,i)=>i!==v)}
  next.tables=m.tables.flatMap((t,i)=>{
   if(directed?i===v:t.scope.includes(v))return []
   const scope=t.scope.filter(h=>h!==v).map(h=>h>v?h-1:h)
   return [t.scope.includes(v)?flat(next,scope):{...t,scope}]
  })
  pick(0);choose(0);inspect(0)
  put(next,tag(v)+' removed. '+(directed?'Affected child rows reset to uniform.':'Its incident factors were removed.'))
 }
 function connect(i:number){
  const scope=f.scope.includes(i)?f.scope.filter(h=>h!==i):directed?[i,...f.scope]:[...f.scope,i]
  if(!scope.length||scope.length>3){warn('Use one to three variables per table.');return}
  put({...m,tables:replace(m.tables,k,flat(m,scope))},'Changed the scope of table '+(k+1)+'. Each new row starts '+(directed?'uniform.':'with unit weights.'))
 }
 function edit(t:number,x:number){
  const values=f.values.slice(),d=a.states.length
  values[t]=x
  if(directed){
   const start=t-t%d,other=range(d).map(i=>i+start).filter(i=>i!==t)
   const rest=sum(other.map(i=>values[i]))
   other.forEach(i=>values[i]=(1-x)*(rest?values[i]/rest:1/other.length))
   if(other.some(i=>values[i]>0&&values[i]<.0001-1e-12)){warn('That edit leaves a state below 0.0001. Adjust its neighbor first.');return}
   if(d===2)values[other[0]]=digits(1-x)
  }
  const at=configs(m,f.scope)[t]
  inspect(r.rows.findIndex(row=>f.scope.every((h,l)=>row.x[h]===at[l])))
  put({...m,tables:replace(m.tables,k,{...f,values})},'Table '+(k+1)+' at '+id(at)+' changed from '+fmt(f.values[t])+' to '+fmt(x)+'. '+(directed?'The other entries in this conditional row share the remainder.':'Only matching products change directly. Normalizing can move every probability.'))
 }
 const sections=['Beliefs','Tables','Joint states','Inference','Pairs']
 return <>
 <div className="ms-panels">
 <div className="ms-section">
 <h2>{directed?'Bayesian network':'Factor graph'}</h2>
 <p>{directed?'Choose a variable. Predict which other beliefs will shift if you observe its state.':'A factor scores each combination of its variables. Try doubling one weight. Which probabilities change?'}</p>
 <Flow m={m} v={v} k={k} focus={i=>{pick(i);warn('')}} choose={i=>{choose(i);tab(1);warn('')}}/>
 <h3>Observe · {tag(v)}</h3>
 <div className="ms-actions">{['Unknown',...a.states].map((s,i)=><button key={i} aria-pressed={m.given[v]===i-1}
 onClick={()=>put({...m,given:replace(m.given,v,i-1)},tag(v)+' changed from '+(a.states[m.given[v]]??'unknown')+' to '+s+'. Evidence filters joint states. Table values stay fixed.')}>{s}</button>)}</div>
 <details><summary>Build · variables and connections</summary>
 <p>Changing connections resets that table. Removing a variable removes incident factors or resets affected child tables. Undo restores the previous model.</p>
 <div className="ms-actions"><label>New variable<input value={newName} maxLength={24} onChange={e=>name(e.target.value)}/></label>
 <label>States separated by commas<input value={labels} onChange={e=>states(e.target.value)}/></label></div>
 <div className="ms-actions"><button disabled={m.vars.length>=4} onClick={add}>Add variable</button>
 <button disabled={m.vars.length<=1} onClick={remove}>Remove {tag(v)}</button></div>
 <h3>{directed?'Parents of '+tag(v):'Variables in φ'+(k+1)}</h3>
 {!directed&&<div className="ms-actions">
 <button disabled={m.tables.length>=6} onClick={()=>{choose(m.tables.length);tab(1);put({...m,tables:[...m.tables,flat(m,[v])]},'New unit weights multiply every score by one. Edit them to favor a state.')}}>Add factor on {tag(v)}</button>
 {f&&<button onClick={()=>{choose(0);put({...m,tables:m.tables.filter((_,i)=>i!==k)},'Removed φ'+(k+1)+'. Other scores remain fixed.')}}>Remove φ{k+1}</button>}</div>}
 <div className="ms-actions">{f&&m.vars.map((x,i)=>i===v&&directed?null:<button key={i} aria-pressed={f.scope.includes(i)} onClick={()=>connect(i)}>{tag(i)}</button>)}</div>
 {directed&&<button onClick={()=>{choose(v);put({...m,kind:'factor'},'Each conditional table became a factor. All products and beliefs are identical until you edit a weight.')}}>Convert to factors</button>}
 </details>
 {error&&<p role="alert">{error}</p>}
 </div>
 <div className="ms-section">
 <div className="ms-actions">{sections.map((s,i)=><button key={i} aria-pressed={page===i} onClick={()=>tab(i)}>{s}</button>)}</div>
 {r.e===0&&<p role="alert">{r.z?'No compatible mass. Clear evidence or change a table.':'All products are zero. Raise compatible weights before normalizing.'}</p>}
 {page===0&&<>
 <h2>What changes for {tag(v)}?</h2>
 <small>Before evidence → after evidence</small>
 {a.states.map((s,i)=><button className="ms-pair ms-event" key={i} aria-pressed={i===event} onClick={()=>aim(i)}><b>{s}</b><span>{pc(before[i])} → <strong>{pc(after[i])}</strong></span>
 <span className="ms-bars"><i style={{width:pc(before[i])}}/><i style={{width:pc(after[i])}}/></span></button>)}
 {!!r.e&&<><p>Keep the configurations matching all observations. They carry <b>{pc(r.e/r.z)}</b> of the original mass.</p>
 <p className="ms-math">P({tag(v)} = {a.states[event]} | evidence) = {fmt(sum(surviving.map(t=>t.keep)))} / {fmt(r.e)} = {pc(after[event])}</p>
 <details><summary>Build the numerator</summary><p>Each term keeps {tag(v)} at {a.states[event]} and matches all observations. Tap a term to see its factors.</p>
 {surviving.length?surviving.map(t=><button key={id(t.x)} onClick={()=>{inspect(r.rows.indexOf(t));tab(2)}}>{id(t.x)} · {fmt(t.w)}</button>):'No matching states. The numerator is zero.'}</details>
 <p>{m.given[v]>=0?'You fixed this variable. Inspect a neighbor to see what its observation tells you.':
 !m.given.some(x=>x>=0)?'No observation yet. Mark a neighboring state, then come back here.':
 after.every((x,i)=>Math.abs(x-before[i])<1e-9)?'These observations leave the proportions unchanged. This one comparison cannot prove independence in general.':
 'Conditioning kept different fractions of the original groups. Compare their surviving weights under Joint states.'}</p></>}
 {compare&&<p>{old?'Comparison after evidence · '+str(old.marginal(old.after,v))+' → '+str(after):'Comparison requires the same variables and state order.'}</p>}
 <button onClick={()=>tab(2)}>Inspect the products →</button>
 </>}
 {page===1&&(!f?<p>Add a factor under Build to assign weights.</p>:<>
 <h2>{directed?'P('+tag(v)+(f.scope.length>1?' | '+f.scope.slice(0,-1).map(tag).join(', '):'')+')':'φ'+(k+1)+' · '+f.scope.map(tag).join(' × ')}</h2>
 <p>{directed?'Each row sums to one. Edit a probability and leave the field to rebalance the rest of that row.':'These are relative weights from 0 to 100. Zero rules a state out.'}</p>
 <div className="ms-table">{configs(m,f.scope).map((x,i)=>
  <div key={i} className={i===selected?'lit':''}><NumberField key={JSON.stringify(f.values)+i}
    label={x.map((s,l)=>m.vars[f.scope[l]].states[s]).join(' · ')} value={f.values[i]} max={directed?1:100} apply={x=>edit(i,x)}/></div>)}</div>
 <small>Order · {f.scope.map(tag).join(' then ')}. The highlighted entry contributes to {id(now.x)}.</small>
 </>)}
 {page===2&&<>
 <h2>One product per configuration</h2>
 <p>{m.vars.map(t=>t.name+' ('+t.states.join('/')+')').join(' · ')}. States start at index 0.</p>
 <div className="ms-scroll"><table><thead><tr><th>Pick</th><th>Weight</th><th>Prior</th><th>Given</th></tr></thead>
 <tbody>{r.rows.map((t,i)=><tr key={i} className={i===j?'lit':''}><td><button aria-pressed={i===j} onClick={()=>inspect(i)}>{id(t.x)}</button></td>
 <td>{fmt(t.w)}</td><td>{pc(r.before[i])}</td><td>{t.ok?pc(r.after[i]):'Excluded'}</td></tr>)}</tbody></table></div>
 <p className="ms-math">w({id(now.x)}) = {now.terms.length?now.terms.map((s,l)=><button key={l} aria-pressed={k===l} onClick={()=>{directed?pick(l):choose(l);tab(1)}}>{l?'× ':''}{fmt(s)}</button>):'1'} = {fmt(now.w)}</p>
 <p>Tap a term to edit its table. Divide by all weights summed ({fmt(r.z)}) for the prior or by surviving weights ({fmt(r.e)}) for a compatible state.</p>
 <details><summary>Translate to energy</summary>
 <p>At temperature 1 choose E = −log w. Each positive factor contributes its negative natural log. Adding energies replaces multiplication.</p>
 <p>{now.w?now.terms.map(x=>'('+fmt(-Math.log(x))+')').join(' + ')+' = '+fmt(-Math.log(now.w)):'A zero factor means infinite energy and zero probability.'}</p>
 <p>Sampling visits states according to normalized exp(−E). Finding the minimum only identifies the most heavily weighted states.</p></details>
 </>}
 {page===3&&!!r.e&&<Inference m={m} v={v}/>}
 {page===4&&!!r.e&&(m.vars.length>1?<Independence key={m.vars.length} m={m}/>:<p>Add another variable to check independence.</p>)}
 </div></div>
 {!!r.e&&<Native key={JSON.stringify(m)} m={m} active={k} exact={r.after} labels={r.rows.map(t=>id(t.x))}/>}
 <p><Link to="/challenge?set=potentials">Practice joint weights</Link> · <Link to="/challenge?set=signals">Practice evidence</Link></p>
 </>
}


function CircuitLab({m,change,compare}:{m:Circuit,change:Change,compare?:Experiment}){
 const [index,focus]=useState(0),[source,pick]=useState(m.initial)
 const k=Math.min(index,m.gates.length-1),g=m.gates[k],t=transition(g)
 const {history,exact,sample}=stages(m)
 useElementary('circuits','Gate '+(k+1)+' · '+g.name+'. In order '+bits.join(', ')+', input '+bits[source]+' has '+pc(history[k][source])+'. Split it using ['+str(t[source])+']. Add all inputs to get ['+str(history[k+1])+']. Final exact ['+str(exact)+']. Browser trials ['+str(sample)+']. Drawing again can change the counts while the rule stays fixed.')
 const old=compare?.kind==='circuit'?stages(compare).exact:null
 const equivalent=asNetwork(m)
 const update=(x:Partial<Gate>)=>change({...m,gates:replace(m.gates,k,{...g,...x})},
  'Gate '+(k+1)+' changed. Its input and all earlier stages stay fixed. Recompute each later row distribution from this output.')
 const swap=(i:number)=>{const gates=m.gates.slice();[gates[i],gates[k]]=[g,gates[i]]
  change({...m,gates},'Order changed. Each gate acts on the output of its predecessor.');focus(i)}
 const op=(a:Gate)=>a.name==='PNOT'?'Flip '+a.wire:a.name==='PCNOT'?'If '+a.wire+' is 1, flip '+(1-a.wire):'Exchange bits'
 return <>
 <div className="ms-panels"><div className="ms-section">
 <h2>Two probabilistic bits</h2>
 <p>Pick a known input. Prepare independent random bits with separate flips. Can you make the second bit depend on the first?</p>
 <div className="ms-actions">{bits.map((b,i)=><button key={b} aria-pressed={m.initial===i} onClick={()=>{change({...m,initial:i},'The start changed to '+b+'. All switch probabilities stay fixed.');pick(i)}}>{b}</button>)}</div>
 <p>Wire 0 is the left bit. Gates act from top to bottom.</p>
 <div className="ms-wires">{m.gates.map((a,i)=><button key={i} aria-pressed={i===k} onClick={()=>focus(i)}>
 <b>{i+1}　{a.name}</b><span>{op(a)}</span><b>{pc(a.p)}</b></button>)}</div>
 <div className="ms-actions">
 <button disabled={m.gates.length>=5} onClick={()=>{change({...m,gates:[...m.gates,{name:'PNOT',wire:1,p:.5}]},'Independent half-chance flip added. The acted-on bit becomes fair.');focus(m.gates.length)}}>Add gate</button>
 <button disabled={k===0} onClick={()=>swap(k-1)}>Earlier</button>
 <button disabled={k===m.gates.length-1} onClick={()=>swap(k+1)}>Later</button>
 <button disabled={m.gates.length===1} onClick={()=>{focus(0);change({...m,gates:m.gates.filter((_,i)=>i!==k)},'Gate removed. Remaining gates connect directly.')}}>Remove</button>
 </div>
 <h3>Edit gate {k+1}</h3>
 <div className="ms-actions">
 <label>Operation<select value={g.name} onChange={e=>update({name:e.target.value as Gate['name']})}>{['PNOT','PSWAP','PCNOT'].map(n=><option key={n}>{n}</option>)}</select></label>
 {g.name!=='PSWAP'&&<label>{g.name==='PCNOT'?'Control':'Target'} wire<select value={g.wire} onChange={e=>update({wire:+e.target.value})}><option>0</option><option>1</option></select></label>}
 <label>Activation<select value={Math.round(g.p*100)} onChange={e=>update({p:+e.target.value/100})}>{range(99).map(i=><option key={i} value={i+1}>{i+1}%</option>)}</select></label></div>
 <p>With probability {pc(g.p)}, {op(g).toLowerCase()}. Otherwise keep the input. Torx parameter log(p / (1 − p)) = {fmt(Math.log(g.p/(1-g.p)))}.</p>
 </div>
 <div className="ms-section">
 <h2>Follow one gate</h2>
 <p>Each row is a possible input, each column a destination. Select a source to trace its share.</p>
 <table><thead><tr><th>From</th>{bits.map(s=><th key={s}>{s}</th>)}</tr></thead>
 <tbody>{t.map((a,i)=><tr key={i} className={source===i?'lit':''}><td><button aria-pressed={source===i} onClick={()=>pick(i)}>{bits[i]}</button></td>
 {a.map((x,j)=><td key={j}>{fmt(x)}</td>)}</tr>)}</tbody></table>
 <p className="ms-math">{bits[source]} carries {pc(history[k][source])} × [{str(t[source])}] → [{str(t[source].map(y=>y*history[k][source]))}]</p>
 <p>{t[source][source]===1?'This input stays put even on activation. ':''}Sum contributions from all four inputs to get the output row.</p>
 <h3>State order · 00 / 01 / 10 / 11</h3>
 <p>Before · {str(history[k])}<br/>After · {str(history[k+1])}</p>
 <h3>Final probability · exact / browser sample</h3>
 {bits.map((s,i)=><div className="ms-pair" key={i}><b>{s}</b><span>{pc(exact[i])} / {pc(sample[i])}</span>
 <div className="ms-bars"><i style={{width:pc(exact[i])}}/><i style={{width:pc(sample[i])}}/></div></div>)}
 <small>1,024 independent browser trials. Native Torx draws its own samples. Both are software simulations, without physical stochastic hardware.</small>
 {old&&<p>Saved final · {str(old)}</p>}
 </div></div>
 <Native key={JSON.stringify(m)} m={m} active={k} exact={exact} labels={bits}/>
 {equivalent&&<div className="ms-section"><h2>Recover the same distribution from two tables</h2>
 <p>From 00 the first flip puts {pc(m.gates[0].p)} on wire 0 being one. Only that branch can flip wire 1. The probability of 11 is {fmt(m.gates[0].p)} × {fmt(m.gates[1].p)} = {pc(exact[3])}. This construction uses these two gates in this order.</p>
 <button onClick={()=>change(equivalent,'The two circuit steps became a prior and a conditional table. Check the four joint entries, then observe wire 1 to infer the control.')}>Open equivalent network</button></div>}
 <p>These gates implement specific transitions. A general factor table would require a separate construction. <Link to="/challenge?set=circuits">Practice circuit paths</Link></p>
 </>
}

function keyResult(m:Experiment){
 if(m.kind==='circuit')return 'Final ['+str(stages(m).exact)+']'
 const r=infer(m)
 return m.vars.map((a,i)=>a.name+' = '+a.states.at(-1)+' '+pc(r.marginal(r.after,i).at(-1))).join(' · ')
}

export default function ModelStudio(){
 const example=new URLSearchParams(window.location.hash.split('?')[1]).get('example')
 const [m,set]=useState(Object.hasOwn(examples,example)?examples[example]:examples['One sensor']),[why,note]=useState(''),[undo,store]=useState<Experiment>()
 const [saved,list]=useState<Saved[]>([]),[title,name]=useState(''),[parent,branch]=useState<string|null>(null)
 const [status,say]=useState(''),[saving,wait]=useState(false),[base,select]=useState(''),[epoch,reset]=useState(0)
 const other=saved.find(s=>s.title===base)
 function change(next:Experiment,reason:string){
  store(m);set(next);note(reason)
 }
 function open(next:Experiment,from:string|null){
  store(undefined);set(next);reset(e=>e+1);branch(from);note('');say('');name('')
 }
 function refresh(){api('studio').then(x=>list(x.saved)).catch(e=>say(String(e)))}
 useEffect(refresh,[])
 async function save(){
  wait(true)
  try{const row=await api('studio',{title:title.trim(),parent,model:m})
   list(a=>[...a,row]);branch(row.title);name('');say('Saved '+row.title+'. Changes form a new branch.')}
  catch(e){say(String(e))}
  finally{wait(false)}
 }
 return <main className="ms">
 <div className="ms-header"><Link to="/laboratory">← Visual laboratory</Link><Link to="/challenge">Practice →</Link></div>
 <small>RESEARCH STATION　 /　 SYNTHETIC EXAMPLES</small>
 <div className="ms-header"><h1>Model studio</h1>
 <div className="ms-actions"><label>Load example<select value="" onChange={e=>open(examples[e.target.value],null)} disabled={saving}>
 <option disabled value="">Choose a model…</option>{Object.keys(examples).map(s=><option key={s}>{s}</option>)}</select></label>
 <button disabled={!undo||saving} onClick={()=>{set(undo);store(undefined);note('Last edit undone.')}}>Undo</button></div></div>
 <details className="ms-section ms-shelf"><summary>Snapshots · {saved.length} of 20 {parent?' · based on '+parent:''}</summary>
 <p>Save before loading another model. Each save adds a permanent copy with its tables, observations and seed. Unsaved edits stay in this screen.</p>
 <div className="ms-actions"><label>Snapshot name<input maxLength={24} value={title} onChange={e=>name(e.target.value)}/></label>
 <button disabled={!title.trim()||saving||saved.length>=20} onClick={save}>Save snapshot</button>
 <button onClick={refresh}>Refresh shelf</button>
 <label>Compare with<select value={base} onChange={e=>select(e.target.value)}><option value="">No comparison</option>
 {saved.map(s=><option key={s.title}>{s.title}</option>)}</select></label></div>
 <p role="status">{status}</p>
 {saved.map(s=><button key={s.title} disabled={saving} onClick={()=>open(s.model,s.title)}>Open {s.title}{s.parent&&' · from '+s.parent}</button>)}
 </details>
 <div className="ms-header"><Elementary topic={m.kind==='bayes'?'network':m.kind}/><b>{m.kind==='circuit'?'Switches · seeded trials':'Discrete variables · exact enumeration'}</b>
 <button onClick={()=>change({...m,seed:(m.seed+1)%1000000},'Only the seed changed. A different pseudorandom sequence leaves exact probabilities fixed.')}>New seed · {m.seed}</button></div>
 {why&&<div role="status" className="ms-change">{why}{undo&&<small>Before · {keyResult(undo)}<br/>Now · {keyResult(m)}</small>}</div>}
 {m.kind==='circuit'?<CircuitLab key={epoch} m={m} change={change} compare={other?.model}/>:<Network key={epoch} m={m} change={change} compare={other?.model}/>}
 </main>
}
