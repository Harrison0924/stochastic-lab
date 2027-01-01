import {useElementary} from './Elementary'
import {useDraft,useScope,useReading} from './Screen'
import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import type {ExerciseProps} from './Learn'
import {Bars,Verify} from './Discovery'
import {flip} from './explorationMath'
import {pct} from './advanced'
import {randomStream} from './trials'
import {ArrayBench} from './ArrayBench'
import {ProductsBench} from './ProductsBench'
import {GradientBench} from './GradientBench'
import {Lens} from './MathLens'
import {Options} from './VisualMath'
import {NativeKeys,NativeBit} from './NativeExamples'

export function Readiness({api}:{api:ExerciseProps['api']}){
 const [report,show]=useState<Record<string,any>>({}),[pending,wait]=useState('')
 const working=Object.values(report).some(v=>['Initializing','Compiling'].includes(v?.state))
 useEffect(()=>{
 let live=true
 async function refresh(){
  try{
   const data=await api('readiness')
   if(!live)return
   show(old=>{
    for(const k of Object.keys(data)){
     if(data[k].state==='Unchecked'&&['Busy','Connection unavailable'].includes(old[k]?.state))data[k]=old[k]
    }
    return data
   })
  }catch{if(live)show({error:true})}
 }
 if(!pending&&!working)refresh()
 const timer=pending||working?setInterval(refresh,1500):undefined
 return ()=>{live=false;clearInterval(timer)}
 },[pending,working])
 async function probe(engine:string){
 wait(engine)
 show(old=>({...old,[engine]:{state:'Initializing'}}))
 try{
 const r=await api('readiness',{engine})
 show(old=>({...old,error:false,[engine]:r}))
 }catch{show(old=>({...old,[engine]:{state:'Connection unavailable'}}))}
 finally{wait('')}
 }
 return <section><h3>Execution checks · server CPU</h3>
 <p>Run a small example on demand. Successful checks are cached for ten minutes. Each engine is checked separately. The browser models above run without these checks.</p>
 {['NumPy','JAX','Torx'].map(name=>{
 const v=report[name]
 return <div className="probe" key={name}><button disabled={!!pending} onClick={()=>probe(name)}>Test {name}</button>
 <span role="status">{report.error?'Connection unavailable':v?.state||'Unchecked'}</span>
 {v?.storm!=null&&<span>Row times kernel · {pct(v.storm)} storm</span>}
 {v?.slope!=null&&<span>JIT value and gradient at 75% reserve · ${v.loss} and slope {v.slope}</span>}
 {v?.ones!=null&&<span>Two independent 20% flips of zero · {v.ones}/{v.draws} ones vs exact 32% · seed {v.seed}</span>}</div>
 })}
 </section>
}
function Compute({complete,plans,api}:ExerciseProps){
 const [key,seed]=useDraft('Compute.key',43),[node,inspect]=useDraft('Compute.node',0),[edited,change]=useDraft('Compute.edited',false),[answer,choose]=useDraft('Compute.answer',-1)
 const [trial,select]=useDraft('Compute.trial',0),[order,arrange]=useDraft('Compute.order',0)
 const rand=randomStream(key)
 const rows=Array.from({length:3},()=>Array.from({length:4},()=>Math.floor(rand()*100)/100))
 const uptime=(plans[4]?.uptime||96)/100
 const original=rows[0][2]
 if(edited)rows[0][2]=.99
 const mask=rows.map(row=>row[2]<uptime)
 const count=mask.filter(Boolean).length
 const gear=rows.map(r=>r[2]),mean=gear.reduce((a,b)=>a+b,0)/3
 const nodes=['Rows [3,4]','Gear [3]',order?'Mean []':'Compare [3]',order?'Compare []':'Sum []']
 const code=['u = jax.random.uniform(key, (3, 4))',edited?'equipment = u.at[0,2].set(0.99)[:, 2]':'equipment = u[:, 2]',order?'avg = jnp.mean(equipment)':'ok = equipment < uptime',order?'test = avg < uptime':'total = jnp.sum(ok)']
 const numpy=['u = rng.random((3, 4))',edited?'v = u.copy(); v[0,2] = 0.99; equipment = v[:, 2]':'equipment = u[:, 2]',order?'avg = np.mean(equipment)':'ok = equipment < uptime',order?'test = avg < uptime':'total = np.sum(ok)']
 const effects=['Three trials by four draws. One row represents one future.','Take column 2 from every row. Fixing that column leaves three values.',order?'Averaging erases individual outcomes.':'Compare each draw with the same threshold '+uptime+'. A mask is a list of yes or no results.',order?'One yes or no about the average cannot count successes.':'Adding one for true and zero for false gives '+count+' working trips. The sum has no axes.']
 const guided=useScope()
 useElementary('compute',<>
  The key {key} fixes the starting draws. Read one equipment number per trip. A number below {uptime} counts as working.
  <div className="tiny-cells">{nodes.map((v,i)=><span key={i}>{v}</span>)}</div>
  {gear.join(', ')} → {order?'average '+mean.toFixed(3)+' → '+(mean<uptime?'yes':'no')+'. One yes or no loses the count.':mask.map(t=>t?'yes':'no').join(', ')+' → '+count+' working trips.'} Changing the order changes the question even with identical draws.
 </>)
 const reading=useReading({title:'Can one average count working trips?',board:<div className="s53-graph">
  {nodes.map((name,k)=><button key={k} aria-pressed={node===k} onClick={()=>inspect(k)}>{k?'↓ ':''}{name} · {[rows[trial].join(' / '),gear.join(' / '),order?mean.toFixed(4):mask.join(' / '),order?String(mean<uptime):count][k]}</button>)}
  <p>{effects[node]}</p><code>{code[node]}</code>
 </div>,values:gear.map((v,i)=>v+' · '+(mask[i]?'working':'failed')),entries:[['Key',key],['Uptime',pct(uptime)],['Operation',order?'Average first':'Compare first'],['Output',order?String(mean<uptime):count]],
 steps:['From three rows of four draws take column 2.',gear.join(', '),order?'Average = ('+gear.join(' + ')+') / 3 ≈ '+mean.toFixed(3):'Below '+uptime+'? '+mask.join(', '),order?'Mean below '+uptime+'? '+String(mean<uptime):'Add true values · '+mask.map(Number).join(' + ')+' = '+count],impact:effects[3]})
 if(reading)return reading
 return <>{!guided&&<><ArrayBench/><details><summary>From elementwise addition to matrix operations</summary>
 <p>Use + to add matching entries. Use @ to multiply each row by each column and sum the paired products. NumPy and JAX use the same operators on arrays.</p><ProductsBench/></details>
 <h3>Apply the same operations to delivery trials</h3></>}<div className="bench"><section>
 <h3>Follow one part of the station event</h3>
 <p>Each row is one future. Columns represent weather, speed, equipment and demand draws. These rounded browser draws illustrate shapes. JAX uses its own generator.</p>
 <button onClick={()=>{seed(43);change(false);choose(-1)}}>Replay key 43</button>
 <button onClick={()=>{seed(key+1);change(false);choose(-1)}}>New stream</button>
 <p>Seed {key}. In JAX reuse a key to reproduce an array. Use random.split(key) for distinct subkeys.</p>
 <table><thead><tr>{['Sky','Speed','Gear','Load'].map(h=><th key={h}>{h}</th>)}</tr></thead>
 <tbody>{rows.map((row,i)=><tr key={i}>{row.map((v,k)=><td key={k}>{k===2?<button aria-pressed={i===trial} onClick={()=>{select(i);inspect(1)}}>{v.toFixed(2)}</button>:v.toFixed(2)}</td>)}</tr>)}</tbody></table>
 <button aria-pressed={edited} onClick={()=>{change(!edited);choose(-1);select(0);inspect(1)}}>Replace first gear draw with 0.99</button>
 <p>Source [0,2] = {original.toFixed(2)} → working copy {gear[0].toFixed(2)}. {edited?(original<uptime)===mask[0]?'Both values give the same test result.':'Only trial 0 crosses the threshold.':'Select replacement to compare.'} The other 11 positions stay fixed.</p>
 <details><summary>Functional update and random keys</summary>
 <p>A functional update returns a new value. In NumPy explicitly copy before assigning. In JAX give each independent random operation a distinct key. Different libraries need not draw identical numbers.</p>
 <pre>{'import numpy as np, jax, jax.numpy as jnp\nu = np.array('+JSON.stringify(rows.map((r,k)=>k?r:[r[0],r[1],original,r[3]]))+')\nv = u.copy()\nv[0,2] = 0.99\n\nv = jnp.array(u).at[0,2].set(0.99)\nkey = jax.random.key('+key+')\nk1, k2 = jax.random.split(key)'}</pre>
 <NativeKeys key={key} seed={key}/></details>
 </section><section><h3>Execution graph · tap a node</h3>
 {nodes.map((s,k)=><button key={s} aria-pressed={node===k} onClick={()=>inspect(k)}>{k?'→ ':''}{s}</button>)}
 <Options label="Operation order" items={['Compare first','Average first']} current={order} onPick={i=>{arrange(i);choose(-1);inspect(2)}}/>
 <p className="readout">{[rows[trial].join(' · '),gear.join(' · '),order?mean.toFixed(4):mask.join(' · '),order?String(mean<uptime):mask.map(Number).join(' + ')+' = '+count][node]}</p>
 <Lens label={['Trials','Equipment column',order?'Mean':'Pass flags',order?'One decision':'Pass count'][node]} value={node===0?'all draws':node===1?gear.join(', '):node===2?(order?mean.toFixed(4):mask.join(', ')):order?String(mean<uptime):count}
 shape={node===0?[3,4]:node===1||node===2&&!order?[3]:[]} help={node===0?'Matrix':node===1?'Index':'Axis'}>
 {effects[node]} {order?'The individual votes are no longer available after averaging.':'The trial order is preserved until the final sum.'}
 </Lens>
 <p>Trial {trial} · {gear[trial]} &lt; {uptime} gives {String(mask[trial])}. The mean is {mean.toFixed(4)}. Its single test gives {String(mean<uptime)}.</p>
 <details><summary>Translate this node to NumPy and JAX</summary>
 <p>NumPy · <code>{numpy[node]}</code></p><p>JAX · <code>{code[node]}</code></p>
 <p>To reproduce the displayed calculation, supply the actual browser values instead of generating different draws.</p>
 <pre>{'import jax.numpy as jnp\nu = jnp.array('+JSON.stringify(rows)+')\nuptime = '+uptime+'\nequipment = u[:, 2]\n'+code.slice(2).join('\n')+'\nprint('+(order?'test':'total')+')'}</pre>
 <p>Vectorization applies the same rule across a batch. For equipment shape (3,), <code>jax.vmap(lambda x: x &lt; uptime)(equipment)</code> returns three flags, just like a loop. JIT traces operations for the input shapes, then compiles them. A short run may never repay setup.</p>
 <Link to="/laboratory?view=6">Measure a smooth graph and trace its derivative</Link></details>
 <p>Replace the first draw and follow the sum. How can you batch the row test without changing its meaning?</p>
 {['Compare each gear draw before summing','Compare the mean gear draw once'].map((v,k)=><button key={v} aria-pressed={answer===k} onClick={()=>choose(k)}>{v}</button>)}
 <Verify note={'Seed '+key+'. After replacing the first gear draw, '+count+' of three gear checks passed.'} key={[key,node,edited,answer,order].join()} complete={complete} why={!edited||node!==3?'Follow the updated array to the last node.':order||answer!==0?'Thresholding can discard information. The mean cannot tell how many rows passed.':''}/>
 <details><summary>Why a gradient needs another graph</summary><p>A threshold count jumps. Its local derivative usually says nothing about the next jump. Differentiate a smooth reserve loss instead. At x = 0.75, 20x² + 20(1−x)² has slope 40x − 40(1−x) = 20. JAX tracks operations and propagates derivatives backward.</p><Link to="/autodiff">Inspect automatic differentiation</Link></details>
 </section></div>{!guided&&<><details><summary>Build a smooth graph and trace its gradient</summary><GradientBench/></details><Readiness api={api}/></>}</>
}
function Circuits({complete,api}:ExerciseProps){
 const [q,set]=useDraft('Circuits.q',.2),[input,prepare]=useDraft('Circuits.input',0),[step,trace]=useDraft('Circuits.step',0),[answer,choose]=useDraft('Circuits.answer',-1)
 const first=flip(input,q),second=flip(first,q)
 const p=[input,first,second][step]
 const rand=randomStream(43)
 let ones=0
 for(let j=0;j<512;j++){
 let bit=input
 for(let k=0;k<step;k++)if(rand()<q)bit=1-bit
 ones+=bit
 }
 const guided=useScope()
 useElementary('circuits',<>
  Each gate flips the bit with chance {pct(q)}. A one comes from a zero flipping or a one staying put.
  <div className="tiny-cells">{[input,first,second].map((value,i)=><span key={i} data-on={step===i}>{i?'Gate '+i:'Start'}<br/>{pct(value)} on</span>)}</div>
  At this step the exact chance is {pct(p)}. The browser counted {ones} ones in 512 tries ({pct(ones/512)}). Samples can vary with a new seed. The gate rule stays fixed.
 </>)
 const reading=useReading({title:'What does each switch do?',plot:{kind:'bars',label:'Probability of bit 1',unit:'%',x:'Stage',values:[input,first,second].slice(0,step+1).map(v=>100*v),labels:['Start','1 gate','2 gates'],range:[0,100],note:'Each new bar keeps some of the previous ones and gains flipped zeros. These are theoretical probabilities.'},values:[input,first,second].slice(0,step+1).map((v,i)=>'Step '+i+' · '+pct(v)),entries:[['Flip probability',pct(q)],['P(1)',pct(p)],['Browser sample',ones+' / 512']],
 steps:['Start P(1) = '+pct(input),...[input,first].slice(0,step).map((v,i)=>'Step '+(i+1)+' · '+pct(v)+' × '+(1-q).toFixed(2)+' + '+pct(1-v)+' × '+q+' ≈ '+pct(i?second:first)),'Browser sample share = '+ones+' / 512 ≈ '+pct(ones/512)],impact:'Ones can persist or arrive from zero. A second flip can cancel the first. The seeded software sample can differ from the exact result.'})
 if(reading)return reading
 return <><div className="bench"><section><h3>From one bit to a circuit</h3>
 <p>Initialize a bit. Each gate independently flips it with chance q. Follow the distribution from left to right.</p>
 {[0,1].map(v=><button key={v} aria-pressed={input===v} onClick={()=>prepare(v)}>Input {v}</button>)}
 <label>Flip q = {q}<input type="range" min="0" max="1" step=".1" value={q} onChange={e=>set(+e.target.value)}/></label>
 {['Input','→ PNOT','→ PNOT again'].map((v,k)=><button key={v} aria-pressed={step===k} onClick={()=>trace(k)}>{v}</button>)}
 <Bars labels={['Input P(1)','After one gate','After two gates']} values={[input,first,second]} focus={step} pick={trace}/>
 </section><section><h3>What does Torx represent?</h3>
 <p>The input and output are binary states. The gate represents a transition law. BranchingSimulator is a software sampling algorithm running on a CPU. No physical stochastic hardware is involved.</p>
 <p className="readout">{step?('P(1) = '+pct(1-(step===1?input:first))+' × '+q+' + '+pct(step===1?input:first)+' × '+(1-q).toFixed(1)):'Initial state'} → {pct(p)}</p>
 <p>Browser samples · {ones}/512 ones. The readiness check below always tests two 20% gates starting at zero.</p>
 <NativeBit key={[input,q,step].join()} {...{q,input,step,p}} browser={ones/512}/>
 <p>Why can two flips return to the starting state?</p>
 {['Two flips cancel','The second gate ignores its input'].map((v,k)=><button key={v} aria-pressed={answer===k} onClick={()=>choose(k)}>{v}</button>)}
 <Verify note="Two independent 20% flips give 32% final ones starting at zero." key={[step,input,q,answer].join()} complete={complete} why={input!==0||q!==.2||step!==2?'Match the native reference with zero input and two 20% gates.':answer!==0?'Trace 0 → 1 → 0 alongside 0 → 0 → 0. Both paths end at zero.':''}/>
 <details><summary>Couple three bits</summary><p>Start at 00, flip the first bit at random and conditionally toggle the second when the first is one. A certain controlled toggle gives only 00 and 11. The hardware-independent browser builder accepts this exact endpoint. The native logit gate needs a probability strictly between zero and one.</p>
 <p>Add a third bit C. Pair factors f(A,B) and f(B,C) reward agreement. Given A and C, multiply the two weights for each possible B and normalize. With agreement weight 4 and both neighbors one, B is one with probability 16/17. A conditional update samples this law.</p>
 <Link to="/builder-lab">Compose gates</Link> · <Link to="/factors">Trace a factor graph</Link></details>
 </section></div>{!guided&&<Readiness api={api}/>}</>
}
export const computing={compute:Compute,circuits:Circuits}
