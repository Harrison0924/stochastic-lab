import React,{useEffect,useState} from 'react'
import {fmt} from './notation'

// Follow the engine's exact distributions, never a second sequence of random draws.
export function Circuit({r}:any){
 const [stage,move]=useState(0)
 const [playing,play]=useState(false)
 const {series,x}=r.charts[1]
 const {gates}=r.config
 const labels=['00','01','10','11']
 const [name,p]=gates[stage-1]||[]
 const source={PNOT:[2,3,0,1],PSWAP:[0,2,1,3],PCNOT:[0,1,3,2]}[name]
 useEffect(()=>{
  if(!playing)return
  if(stage===gates.length){play(false);return}
  const timer=setTimeout(()=>move(stage+1),1100)
  return ()=>clearTimeout(timer)
 },[stage,playing])
 return <section>
 <h3>Follow the bits through the circuit</h3>
 <p>Each row is one possible pair. The bars show the calculated chances before sampling. Move through the gates to see how a pair can receive probability from two routes.</p>
 <div className="flow">{x.map((step,i)=><button key={i} aria-pressed={stage===i} onClick={()=>{play(false);move(i)}}>{i?'→ ':''}{step}</button>)}</div>
 <button onClick={()=>{if(stage===gates.length)move(0);play(!playing)}}>{playing?'Pause':'Play steps'}</button>
 <p aria-live="polite">{stage?name+' · Keep '+fmt(1-p)+' of each starting share in place. Send '+p+' through the active rule.':'Start with '+r.stats.Input+'. All the chance is here.'}</p>
 {labels.map((label,i)=>{
  const chance=series[label][stage]
  const from=stage?labels[source[i]]:label
  return <div className="edge" key={label}>
   <b>{label}</b>
   <progress aria-label={'Chance of '+label} value={chance} max={1}/>
   {fmt(100*chance)}%
   {stage>0&&<small>Stay {fmt(series[label][stage-1]*(1-p))} + from {from} via {name} {fmt(series[from][stage-1]*p)}</small>}
  </div>
 })}
 </section>
}
