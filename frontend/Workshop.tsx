import {investigate} from './investigations'
import {nativeCase,RunChange} from './WorkshopReason'
import React,{useEffect,useState,useMemo} from 'react'
import {Activities,Equation,Goal,useGuide} from './Lab'
import {workshops} from './workshops'
import {modules} from './course'
import {sampling,builder,energy,budget,randomStream,maps,rounded,Outcome} from './trials'
import source from './trials.ts?raw'
import {useShelf} from './shelf'

const engines={sampling,builder,energy,budget}
import {ArrayBench} from './ArrayBench'
const jaxIds=['arrays','batches','autodiff','compiled','keys']
const names={n:'Samples per batch',budget:'Total draws',wait:'Wait probability',weight:'Relative weight',burn:'Discard first',deadline:'Deadline (min)',trials:'Trials',iterations:'Steps per trial',start:'Starting x',p:'Threshold p',size:'Array length',noise:'Standard deviation',index:'Array index',delta:'Step size'}
const colors=['#61e1c2','#ffb356','#98b7ff','#ed97df']
function Chart({out,frame}:{out:Outcome,frame:number}){
 const values=Object.values(out.lines).flat(),lo=Math.min(...values,0),hi=Math.max(...values,0)|| (lo===0?1:0)
 return <>
 <h3>{out.axis}</h3>
 <svg viewBox="0 0 450 190" role="img" aria-label={out.axis}>
 {[lo,hi].map((v,i)=><text key={i} x="1" y={i?15:166} fill="white" fontSize="11">{rounded(v)}</text>)}
 <path d="M55 10V166H440" fill="none" stroke="#70889e"/>
 {Object.values(out.lines).map((line,j)=>{
  const x=i=>55+385*i/Math.max(1,line.length-1),y=v=>166-156*(v-lo)/(hi-lo)
  const end=Math.floor(frame*(line.length-1))
  return <g key={j}><polyline points={line.slice(0,end+1).map((v,i)=>x(i)+','+y(v)).join(' ')} stroke={colors[j]} opacity=".8" strokeWidth="1.8" fill="none"/><circle cx={x(end)} cy={y(line[end])} r="4" fill={colors[j]}/></g>
 })}
 <text x="55" y="185" fill="white" fontSize="12">{out.x?.[0]??(out.axis.startsWith('Step')||out.steps?0:1)}</text>
 <text x="440" textAnchor="end" y="185" fill="white" fontSize="12">{out.x?.at(-1)??Object.values(out.lines)[0].length-(out.axis.startsWith('Step')||out.steps?1:0)}</text>
 </svg>
 {Object.entries(out.lines).map(([k,v],i)=><span key={k} style={{color:colors[i]}}>{k} · {rounded(v[Math.floor(frame*(v.length-1))])}　</span>)}
 {out.paths&&<Landscape out={out} frame={frame}/>}
 {out.bars&&<><h3>Final shares · exact / sampled</h3>{out.labels.map((label,i)=><div key={label}>{label} {out.bars.map((row,j)=><div key={j} style={{background:'linear-gradient(90deg,'+colors[j]+'55 '+row[i]*100+'%,transparent 0)'}}>{rounded(row[i]*100)}%</div>)}</div>)}</>}
 {out.steps&&<details open><summary>Exact shares · 00 / 01 / 10 / 11</summary>{out.steps.map((s,i)=><p key={i}>{i} → {s.map(rounded).join(' / ')}</p>)}</details>}
 {Object.entries(out.stats).map(([k,v])=><div className="stat" key={k}>{k}<strong>{v}</strong></div>)}
 </>
}

function equation(id,t,c,out?:Outcome){
 const stat=(name:string)=>Number(out?.stats[name])
 const ms=(name:string)=>rounded(stat(name))
 const support=out?.bars?.[0].filter(v=>v>0).length||0
 const broken=[0,1,2,3].filter(i=>((c.bits>>i)^(c.bits>>((i+1)%4)))&1).length
 const diagonal=(c.bits^(c.bits>>2))&1,prob=c.deadline/100
 const {weight:w,wait,deadline,temperature,gates}=c
 const p=gates?.[0][1]
 const rules:any={
  sampling:[
   ['1 − @wait','Probability a walk attempts a move',1-wait,{wait:['q',wait,'Chance of choosing to wait before trying a step. A wall can also stop a move.']}],
   ['@weight / (@weight + 1)','Conditional match',w/(1+w),{weight:['w',w,'A match gets w shares for every one share given to a mismatch.']}],
   ['1 / @weight','Center exit acceptance',1/w,{weight:['w',w,'The middle aisle has weight w. Each neighbor has weight 1.']}],
   ['400 − @burn','Retained draws',400-c.burn,{burn:['b',c.burn,'How many visits at the start we leave out of the count.']}]],
  builder:[
   ['1 - @p','Idle share of the first gate',1-p,{p:['p',p,'Activation chance']}],
   ['@p \u00d7 @different','Mass moving at gate one',p*Number(maps[gates?.[0][0]]?.[c.initial]!==c.initial),{p:['p',p,'Activation chance'],different:['d',Number(maps[gates?.[0][0]]?.[c.initial]!==c.initial),'One if the first gate changes the input']}],
   ['@p \u00d7 @second','Both first gates activate',p*(gates?.[1]?.[1]||0),{p:['p',p,'First activation chance'],second:['q',gates?.[1]?.[1]||0,'Second activation chance, zero if absent']}],
   ['@support / 4','Fraction of reachable labels',support/4,{support:['s',support,'Number of final states with positive exact probability']}]],
  energy:[
   ['(@start^2 - 1)^2 + 0.2(3@start - @start^3)','Starting valley cost',(c.start**2-1)**2+.2*(3*c.start-c.start**3),{start:['x',c.start,'Starting position']}],
   ['exp(-1 / @temperature)','Chance of accepting a unit increase',Math.exp(-1/temperature),{temperature:['T',temperature,'Raise T to make an uphill move easier to accept.']}],
   ['@temperature / @iterations','Final cooling temperature',temperature/c.iterations,{temperature:['T',temperature,'The starting value of T sets how easily the search can move uphill at first.'],iterations:['N',c.iterations,'Steps in this run']}],
   ['2 \u00d7 @broken - 4','Initial ring energy',2*broken-4,{broken:['b',broken,'Count each neighboring pair with opposite signs once.']}],
   ['-(@broken + @diagonal)','Initial partition cost',-broken-diagonal,{broken:['b',broken,'Crossing ring edges'],diagonal:['d',diagonal,'Diagonal crosses if signs one and three differ']}]],
  budget:[
   ['@p \u00d7 (1 - @p)','Single vote variance',prob*(1-prob),{p:['p',prob,'Deadline divided by 100 minutes']}],
   ['sqrt(@p \u00d7 (1 - @p) / @n)','SE of an independent estimate',Math.sqrt(prob*(1-prob)/c.n),{p:['p',prob,'Model probability'],n:['n',c.n,'Number of trips used to estimate the on-time share once.']}],
   ['@deadline \u00d7 @n / 100','Boundary in slice units',deadline*c.n/100,{deadline:['d',deadline,'Deadline in minutes'],n:['n',c.n,'How many equal slices divide the time range. Each slice is called a stratum.']}],
   ['floor(@budget / @n)','Complete batches',Math.floor(c.budget/c.n),{budget:['B',c.budget,'Total draws available'],n:['n',c.n,'Draws per batch']}]],
  playground:[
   ['@gain − @index','Change at the edited position',c.gain-c.index,{gain:['g',c.gain,'New entry'],index:['i',c.index,'Original entry equals the index in this array']}],
   ['16 × @p','Expected passes per row',16*c.p,{p:['p',c.p,'Threshold for uniform draws']}],
   ['3 × @x × @x − 2','Exact derivative',3*c.x*c.x-2,{x:['x',c.x,'Position for slope']}],
   ['@trace + @compile + @first','Setup and first execution (ms)',stat('Trace ms')+stat('Compile ms')+stat('First call ms'),{trace:['t',ms('Trace ms'),'Trace and lower in ms'],compile:['c',ms('Compile ms'),'Compile in ms'],first:['f',ms('First call ms'),'First synchronized call in ms']}],
   ['max |First − Replay| = @error','Largest replay gap',stat('Replay max error'),{error:['e',ms('Replay max error'),'Largest absolute difference across identical-key draws']}]]
 }
 return rules[id][t]
}
function Experiment({id,t,data,request}:any){
 const row=workshops[id][t],native=id==='playground',lesson=jaxIds[t],spec=native&&data?.lessons[lesson]
 const fields:any=native?spec?.fields||{}:id==='sampling'?t===0?{wait:[.1,0,.95,.05]}:t===3?{burn:[50,0,350,1],wait:[.6,0,.95,.05]}:{weight:[4,1,20,1]}:
 id==='builder'?{}:id==='energy'?{...(t<3?{start:[1.2,-1.5,1.5,.1]}:{}),...(t?{temperature:[1,.05,5,.05]}:{}),iterations:[80,10,300,10],trials:[20,1,100,1]}:
 {deadline:[37,1,99,1],...(t?{n:[1000,200,10000,t===2?25:200]}:{}),...(t===3?{budget:[30000,10000,100000,1000]}:{})}
 const initial:any=native?spec?.defaults||{}:{seed:42,...Object.fromEntries(Object.entries(fields).map(([k,a])=>[k,a[0]])),...(id==='builder'?{initial:2,gates:[[['PNOT',1]],[['PSWAP',.5]],[['PSWAP',1],['PNOT',1]],[['PNOT',.4],['PCNOT',.6]]][t]}:{}),...(id==='energy'&&t>=3?{bits:5}:{})}
 const [c,set]=useState(initial),[focus,select]=useState(''),[answer,type]=useState(''),[frame,seek]=useState(1),[playing,play]=useState(false)
 const [old,pin]=useState<any>(),[server,receive]=useState<any>(),[error,fail]=useState(''),[pairs,save]=useShelf(id+'-'+t)
 const guided=useGuide().guided
 const change=(k,v)=>{set({...c,[k]:v});play(false);seek(1)}
 const active=engines[id]
 const out=useMemo(()=>active?.(t,c,randomStream(c.seed)),[c])
 const [nativeA,hold]=useState<Outcome>()
 useEffect(()=>{
  if(!native||!old)return
  let live=true
  if(server&&JSON.stringify(server.config)===JSON.stringify(old)){hold(nativeChart(server));return}
  hold(undefined)
  request('runs',{lesson,config:old}).then(r=>{if(live)hold(nativeChart(r))}).catch(()=>{if(live)fail('JAX comparison unavailable')})
  return ()=>{live=false}
 },[old])
 const prior=useMemo(()=>old&&active?.(t,old,randomStream(old.seed)),[old])
 const previous=native?(old&&nativeA):prior
 useEffect(()=>{
  if(!native||!spec)return
  let live=true
  receive(null);fail('')
  const timer=setTimeout(()=>request('runs',{lesson,config:c}).then(r=>{if(live)receive(r)}).catch(e=>{if(live)fail('JAX execution unavailable. '+e.message)}),500)
  return ()=>{live=false;clearTimeout(timer)}
 },[c])
 useEffect(()=>{
  if(!playing)return
  const timer=setInterval(()=>seek(f=>Math.min(1,f+.01)),50)
  return ()=>clearInterval(timer)
 },[playing])
 useEffect(()=>{if(frame>=1)play(false)},[frame])
 if(native&&!spec)return <p>Connect to Django for JAX activities.</p>
 const result=server&&JSON.stringify(server.config)===JSON.stringify(c)?server:null
 const output:Outcome=native&&result?nativeChart(result):out
 const [formula,label,value,terms]=equation(id,t,c,output)
 const baseline=old&&equation(id,t,old,previous)[2]
 const direction=baseline<value?'higher':'lower'
 const changed=old&&Number.isFinite(baseline)&&Number.isFinite(value)&&baseline!==value
 const modify=gates=>change('gates',gates)
 const [task,meets,hint]=investigate(id,t,c,old,output)
 const reasoning=native&&meets&&previous&&output?nativeCase(t,c,output):null
 const reasonKey=JSON.stringify([old,c])
 const justified=reasoning&&answer===reasonKey+reasoning.correct
 return <>
 {native&&t===0&&<details><summary>Explore shapes and indexing before editing the list</summary><ArrayBench/></details>}
 <div className="vl-panel workshop">
 <small>{native?result?.backend||'JAX requested':id==='builder'?'Browser analytical model + sampled paths · no native Torx execution':'Browser CPU simulation · no physical hardware'}</small>
 {id==='builder'&&<p>{data?.torx?'Torx package '+data.torx+' · test native gates in the ': 'Native Torx package unavailable · '}<a href="#/gates_lab">circuit lesson</a></p>}
 {output?<><div className={focus?'spot':''}><Chart out={output} frame={frame}/></div>
 <button onClick={()=>{if(frame===1)seek(0);play(!playing)}}>{playing?'Pause':'Run playback'}</button>
 <input aria-label="Playback" type="range" min="0" max="1" step=".01" value={frame} onChange={e=>{play(false);seek(+e.target.value)}}/>
 {native&&t===0&&<p>Python [1, 2] * 2 → [1, 2, 1, 2]. JAX jnp.array([1, 2]) * 2 → [2, 4]. The chart compares the original array with a functional update.</p>}
 {native?<p>{result.charts[0].guide}</p>:<p>{id==='sampling'?'Compare the sampled shares with the target. Long flat stretches mean many draws repeat the same state.':id==='builder'?'Follow each color from gate zero (input) to the last gate. Shared destinations combine probability.':id==='energy'?'Lower is better. Compare the lowest point reached with the exact minimum, even if the last step moves uphill.':'Zero means an exact match. Compare how far errors spread above and below zero across trials.'}</p>}
 {id==='budget'&&<p>Standard error (SE) measures typical sampling spread. Over repeated independent batches, roughly 95% of intervals constructed this way cover the fixed model probability. Browser timings may round to zero.</p>}
 {previous&&<details open><summary>Pinned A · current chart is B</summary><Chart out={previous} frame={frame}/></details>}
 <details><summary>Inspect code</summary><pre>{native?result.code:experimentSource(id)}</pre></details></>:<p role="status">{error||'Waiting for native results…'}</p>}
 </div>
 <div className="vl-stack">
 {output&&<Equation {...{formula,live:formula,result:label+' ≈ '+rounded(value),terms,focus,select}}/>}
 <div className="vl-panel">
 {Object.entries(fields).map(([k,a]:any)=><label key={k} className={focus===k?'spot':''}>{names[k]||k} · {c[k]}
 <input type="range" min={a[1]} max={k==='seed'?9999:a[2]} step={a[3]} value={c[k]} onChange={e=>change(k,+e.target.value)}/></label>)}
 {c.bits!=null&&<div>Ring {t===4?' + edge 1–3':''} {Array.from({length:4},(_,j)=><button key={j} onClick={()=>change('bits',c.bits^(1<<j))}>{j+1} · {c.bits&(1<<j)?'+':'−'}</button>)}</div>}
 {c.gates&&<>
 {t===0&&<button onClick={()=>{pin(initial);set({...initial,gates:[['PNOT',.5]]})}}>Compare certain vs random flip</button>}
 <label>Input<select value={c.initial} onChange={e=>change('initial',+e.target.value)}>{['00','01','10','11'].map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label>
 <p>{c.initial.toString(2).padStart(2,'0')} → {c.gates.map(([g])=>g).join(' → ')}</p>
 {c.gates.map(([g,p],i)=><div key={i} className={!i&&focus==='p'?'spot':''}>
 <select aria-label={'Gate '+(i+1)} value={g} onChange={e=>modify(c.gates.map((a,j)=>i===j?[e.target.value,p]:a))}>{Object.keys(maps).map(k=><option key={k}>{k}</option>)}</select>
 <button disabled={!i} onClick={()=>{const a=c.gates.slice();a.splice(i-1,0,...a.splice(i,1));modify(a)}}>↑</button>
 <button disabled={c.gates.length===1} onClick={()=>modify(c.gates.filter((_,j)=>j!==i))}>Remove</button>
 <label>Activation {p}<input type="range" min="0" max="1" step=".01" value={p} onChange={e=>modify(c.gates.map((a,j)=>i===j?[g,+e.target.value]:a))}/></label></div>)}
 <button disabled={c.gates.length>=8} onClick={()=>modify([...c.gates,['PNOT',.5]])}>Add gate</button></>}
 {c.seed!=null&&<button onClick={()=>change('seed',Math.floor(Math.random()*10000))}>Resample · {c.seed}</button>}
 {native&&<button onClick={()=>set({...c})}>Run JAX again</button>}
 <button onClick={()=>{set(initial);pin(null);play(false);seek(1)}}>Reset</button>
 <button disabled={!output} onClick={()=>pin(c)}>Pin A</button>
 {old&&<><p>{c.seed==null?'Compare the output for each input.':old.seed===c.seed?'Matched seeds · replay the same stream.':'Different seeds · expect sampling variation.'}</p>
 {Object.keys(c).filter(k=>JSON.stringify(old[k])!==JSON.stringify(c[k])).map(k=><p key={k}><mark>{k}</mark> {JSON.stringify(old[k])} → {JSON.stringify(c[k])}</p>)}
 {native&&output&&previous&&<RunChange a={previous} b={output} {...{lesson,old,current:c}}/>}
 <p>A · {JSON.stringify(old)}</p><button onClick={()=>save([old,c])}>Save comparison</button><button onClick={()=>set(old)}>Restore A</button></>}
 {pairs.map(({name,value})=><button key={name} onClick={()=>{pin(value[0]);set(value[1])}}>Open {name}</button>)}
 </div>
 {guided&&<div className="vl-panel" aria-label="Activity objective">
 {id==='sampling'&&t===0?<><p>Pin A, then change {Object.keys(terms)[0]} to make {label} {answer||'move in your chosen direction'}. Compare the two model values.</p>
 {['higher','lower'].map(goal=><button key={goal} aria-pressed={answer===goal} onClick={()=>type(goal)}>Aim {goal}</button>)}
 {old&&<p>A = {rounded(baseline)} &rarr; B = {rounded(value)}</p>}
 <Goal task={'Compare '+label} ok={!!output&&!!previous&&changed&&answer===direction} why={!old?'Pin a starting model.':!changed?'Change the highlighted equation input.':answer!==direction?'The value moved '+direction+'. Check how the input enters the equation.':row[3]} hints={[row[2],row[6]]}/></>:<>
 <p>{row[0]}{output&&" · "+label+" "+rounded(value)}</p>
 {reasoning&&<><p>{reasoning.prompt}</p>{reasoning.options.map((option,k)=><button key={option} aria-pressed={answer===reasonKey+k} onClick={()=>type(reasonKey+k)}>{option}</button>)}</>}
 <Goal key={task} task={task} ok={!!output&&!!previous&&meets&&(!native||!!justified)}
 why={reasoning?(justified?reasoning.explanation:answer.startsWith(reasonKey)?'Follow the same inputs through the calculation. '+reasoning.explanation:'The model meets the constraints. Explain your prediction to finish.'):meets?row[3]:hint} hints={[row[2],hint]}/></>}
 </div>}
 </div></>
}
export function Workshop({id,data,request}){
 const items=useMemo(()=>Object.fromEntries(workshops[id].map(([label],t)=>[label,()=> <Experiment {...{id,t,data,request}}/>])),[id,data])
 return <Activities title={modules.find(m=>m[1]===id)![2]} items={items}/>
}

function experimentSource(id:string){
 const start=source.indexOf(id==='builder'?'export const maps':'export function '+id)
 const end=source.indexOf('export function ',start+16)
 return source.slice(0,source.indexOf('export function sampling'))+source.slice(start,id==='budget'?undefined:id==='builder'?source.indexOf('export function energy'):end)
}
function nativeChart(result):Outcome{
 const [plot]=result.charts
 return {x:plot.x,axis:plot.title,lines:plot.series,stats:result.stats}
}
function Landscape({out,frame}){
 const paths:number[][]=out.paths,step=Math.floor(frame*(paths[0].length-1))
 const discrete=Object.keys(out.stats).some(k=>k.endsWith('bits'))
 if(discrete){
  const bits=paths[0][step]
  return <p>Step {step} · vertices 1 to 4 · {[0,1,2,3].map(j=>bits&(1<<j)?'+':'−').join('　')}</p>
 }
 const y=x=>145-13*((x*x-1)**2+.2*(3*x-x**3))
 return <><p>Position x → energy · step {step}</p>
 <svg viewBox="0 0 440 180" role="img" aria-label="Double valley and current positions">
 <polyline fill="none" stroke="#aad3f3" strokeWidth="2" points={Array.from({length:201},(_,i)=>(20+2*i)+','+y(i/50-2)).join(' ')}/>
 {[-2,-1,0,1,2].map(x=><text key={x} x={220+100*x} y={172} fill="white" textAnchor="middle">{x}</text>)}
 {paths.map((path,i)=><circle key={i} cx={220+100*path[step]} cy={y(path[step])} r="6" fill={colors[i]}/>)}
 </svg></>
}
