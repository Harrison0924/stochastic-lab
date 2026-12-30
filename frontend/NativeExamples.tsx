import {useState} from 'react'
import {api} from './client'
import {fmtCell as f} from './VisualMath'

export function NativeKeys({seed}:{seed:number}){
 const [report,set]=useState<any>(),[busy,wait]=useState(false),[error,warn]=useState('')
 async function run(){
  wait(true);warn('')
  try{
   const response=await api('runs',{lesson:'keys',config:{seed,noise:1,n:1000}})
   if(!response.backend.includes('JAX'))throw Error('Unexpected engine')
   set(response)
  }catch(e){warn(String(e))}
  finally{wait(false)}
 }
 return <div>
 <p>Try a separate experiment. A key is a value describing a pseudorandom stream. A normal draw models a measurement error centered at zero. Predict whether a second call with the same key starts a new stream.</p>
 <button disabled={busy} onClick={run}>{busy?'Requesting JAX…':'Compare native keys'}</button>
 {error&&<p role="alert">{error}</p>}
 {report&&<><p>{report.backend} · seed {seed} · 1,000 normal errors per call</p>
 <table><thead><tr><th>Key</th><th>Draw 0</th><th>Draw 1</th></tr></thead>
 <tbody>{['First','Replay','Split'].map((name,k)=><tr key={name}><th>{['a','a again','b'][k]}</th>
 {report.charts[0].series[name].slice(0,2).map((x,i)=><td key={i}>{f(x)}</td>)}</tr>)}</tbody></table>
 <p>Largest difference on replay {report.stats['Replay max error']}. Reusing a key can duplicate evidence by accident. Splitting provides separate subkeys. The measured sample correlation {f(report.stats['Split correlation'])} is not proof of independence.</p>
 <pre>{'from jax import random\na, b = random.split(random.key('+seed+'))\nfor key in (a, a, b):\n    print(random.normal(key, (1000,))[:2])'}</pre></>}
 </div>
}

export function NativeBit({q,step,input,p,browser}:{q:number,step:number,input:number,p:number,browser:number}){
 const [report,set]=useState<any>(),[busy,wait]=useState(false),[error,warn]=useState('')
 const [branch,choose]=useState(1)
 const prev=step===1?input:input*(1-q)+(1-input)*q
 const mass=branch?prev:1-prev
 const transition=branch?1-q:q
 const percent=(t:number)=>f(100*t)+'%'
 if(!step)return <p>Choose a gate to inspect the two routes into state 1.</p>
 async function run(){
  wait(true);warn('');set(undefined)
  try{
   const result=await api('runs',{lesson:'gates_lab',config:{engine:'Torx',initial:2*input,n:512,seed:43,gates:Array.from({length:step},()=>['PNOT',q])}})
   const {Theory,Sample}=result.charts[0].series
   if(result.backend!=='Torx'||Math.abs(Theory[2]-p)>1e-8||Sample[1]+Sample[3]!==0)throw Error('The circuit or bit order disagrees with this calculation.')
   set({value:Sample[2],theory:Theory[2]})
  }catch(e){warn(String(e))}
  finally{wait(false)}
 }
 return <details><summary>Inspect transitions and compare Torx</summary>
 <p>Use rows for the incoming bit and columns for the outgoing bit. Each row sums to 1. Tap an entry in the second column to follow mass into 1.</p>
 <table><thead><tr><th>From</th><th>To 0</th><th>To 1</th></tr></thead>
 <tbody>{[0,1].map(i=><tr key={i}><th>{i}</th><td>{f(i?q:1-q)}</td>
 <td><button aria-pressed={branch===i} aria-label={'From '+i+' to one'} onClick={()=>choose(i)}>{f(i?1-q:q)}</button></td></tr>)}</tbody></table>
 <p>Incoming {branch} carries {percent(mass)}. Multiply by {f(transition)} to send {percent(mass*transition)} into 1. Add {percent(p-mass*transition)} from the other row for {percent(p)}.</p>
 {q===0||q===1?<p>The deterministic endpoints work in the browser. This native gate uses log(q/(1−q)), which must be finite. Choose an interior probability.</p>:<>
 <button disabled={busy} onClick={run}>{busy?'Running Torx…':'Compare this circuit on Torx'}</button>
 {error&&<p role="alert">{error}</p>}
 {report&&<><p role="status">Exact {percent(report.theory)} · browser {percent(browser)} · native Torx {percent(report.value)}. Each sample uses 512 draws. Expected fluctuation scale √(p(1−p)/512) ≈ {percent(Math.sqrt(p*(1-p)/512))}.</p>
 <p>Torx BranchingSimulator samples the active left wire. In the reference readout the right bit stays 0, so 10 represents an output one. The same seed number can produce different paths across libraries.</p>
 <pre>{`import numpy as np
import jax.numpy as jnp
from jax import random
from torx.psc import BranchingSimulator, PNOT, DiscretePCircuit
q = ${q}
K = np.array([[1-q, q], [q, 1-q]])
print((np.array([${1-input}, ${input}]) @ np.linalg.matrix_power(K, ${step}))[1])
sim = BranchingSimulator(num_samples=512)
c = DiscretePCircuit([PNOT(0) for _ in range(${step})])
logit = jnp.log(q/(1-q))
program = sim.build_circuit(c, [jnp.array([logit]) for _ in range(${step})])
draws = sim.sample(program, jnp.array([${input}], dtype=jnp.int32), random.key(43))
print(draws.mean())`}</pre></>}
 </>}
 </details>
}
