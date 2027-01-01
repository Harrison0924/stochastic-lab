import {useElementary} from './Elementary'
import {Frame,Walk,useDraft,readDraft,writeDraft,useStage} from './Screen'
import {trace} from './live'
import {notation} from './notation'
import {analogies} from './analogies'
const practiceSets={
 keys:'programs',batches:'compute',compiled:'compute',scan:'compute',trees:'programs',execution:'compute',benchmark:'compute',
 dial:'circuits',pmode:'circuits',pnot:'wires',pswap:'wires',pcnot:'wires',reset:'circuits',copy:'circuits',jump:'processes',shift:'circuits',
 diffusion:'processes',reaction:'simulation',denoise:'inference',convolution:'products',affine:'maps',mixture:'weights',hybrid:'circuits',
 integration:'simulation',policy:'decisions',
 arrays:'arrays',broadcast:'broadcast',vectors:'vectors',matrices:'products',transform:'maps',eigen:'linear',
 functions:'rules',exponential:'rules',logits:'rules',direction:'gradients',tangent:'derivatives',landscape:'calculus',
 conditional:'conditioning',bayes:'inference',station:'signals',filtering:'inference',gaussian:'pairs',
 moments:'spread',rain:'weights',uniform:'distributions',dice:'distributions',
 markov:'processes',rates:'forecasts',kernels:'processes',convergence:'simulation',mc:'samples',
 gibbs:'chains',metropolis:'traces',block:'chains',langevin:'chains',ising:'energy',boltzmann:'energy',contrast:'potentials',
 gates_lab:'wires',pbit:'circuits',factors:'circuits',losses:'plans',optimize:'decisions',estimators:'simulation',
 gradient:'gradients',maxcut:'decisions',autodiff:'programs',atmosphere:'capstone',space:'capstone'
}
import {Steps} from './Navigation'
import {Study,MorePractice,Comparison,presets} from './Study'
import {useShelf} from './shelf'
import {LabEntry} from './Lab'
import {ArrayBench,NativeBroadcast} from './ArrayBench'
import {PointTrace,ReferenceTrace,hasPointLesson} from './ReferenceTrace'
import {ProductsBench} from './ProductsBench'
import {Curve,Transform} from './CoordinateLab'
import {GradientBench} from './GradientBench'
import {DistributionBench,NetworkBench} from './DistributionBench'
import {modules,guides} from './course'
import {Circuit} from './Circuit'
import {AxisGuide} from './AxisGuide'
import {MatrixExplorer} from './Pairs'
import {Practice, FunctionPlot, Products, controlLabel} from './Tutor'
import React,{useState as state,useEffect} from 'react'
import {Link} from 'react-router-dom'
import {ResponsiveContainer,ComposedChart,Area,Bar,Cell,ReferenceLine,ReferenceArea,Line,Scatter,XAxis,YAxis,CartesianGrid,Tooltip,Legend} from 'recharts'
import {InteractiveEquation} from './InteractiveMath'
import {ChartExplanation,MatrixNote} from './ChartExplanation'
import {Diagram,Tutorial} from './Teaching'

type Plot={title:string,x:(string|number)[],kind:string,series:Record<string,number[]>}
type Run={lesson:string,config:any,stats:any,charts:Plot[],ms:number,backend:string,code:string}
const seriesNames:Record<string,string>={TargetOne:'Expected ones',TargetZero:'Expected zeros',P05:'5th percentile',P95:'95th percentile',Path1:'Sample path 1',Path2:'Sample path 2',SE:'Standard error',CrossEntropy:'Cross-entropy',KL:'KL divergence',MSE:'Mean squared error',CD:'Restarted',Penalized:'Cost with risk'}
const colors=Array.from({length:6},(_,i)=>'var(--series-'+i+')')
const fmt=(x:any)=>typeof x==='number'?+x.toFixed(4):x
import {api} from './client'
import {AcademyVisual,Plane} from './Academy'
import './academy.css'
function PlotView({p,r,index,active}:{p:Plot,r:Run,index:number,active:string}){
 const [chosen,inspect]=useDraft<number|null>('chart.point/'+index,null)
 const trace=hasPointLesson(r.lesson)
 const point=Math.min(chosen??0,p.x.length-1)
 if(String(p.kind)==='plane')return <section><h3>{p.title}</h3><Plane p={p}/><ChartExplanation r={r} index={index}/></section>
 if(r.lesson==='functions'||r.lesson==='vectors')return <section><h3>{r.lesson==='functions'?'How input changes output':'From pairs to a total'}</h3>{r.lesson==='functions'?<FunctionPlot c={r.config}/>:<Products c={r.config} active={active}/>}<ChartExplanation r={r} index={index}/></section>
 const bell=r.lesson==='gaussian'&&index===0
 const mean=bell?r.config.shift:0, sd=bell?Math.sqrt(r.stats['Expected covariance'][0][0]):0
 const gate=r.lesson==='gates_lab'&&index===0&&['p','theta','sigmoid','log'].includes(active)
 const pair=r.lesson==='ising'&&active==='J'&&index===0
 const rain=r.lesson==='rain'&&index===0&&['E','d','p','X'].includes(active)
 const mark=bell&&['mu','sigma','bias','eps'].includes(active)
 const keys=Object.keys(p.series),data=p.x.map((x,i)=>({x,band:p.series.P05?[p.series.P05[i],p.series.P95[i]]:undefined,...Object.fromEntries(keys.map(k=>[k,p.series[k][i]]))}))
 return <section className={gate||pair||rain||mark?"related-plot":""}><h3>{p.title}</h3><AxisGuide r={r} index={index}/><ResponsiveContainer width="100%" height={272}><ComposedChart data={data} accessibilityLayer margin={{right:20,top:12}}
 onClick={trace?e=>{const j=e?.activeTooltipIndex;if(j!=null&&Number.isInteger(+j)&&+j>=0&&+j<data.length)inspect(+j)}:undefined}>
 <CartesianGrid vertical={false} stroke="var(--plot-grid)" strokeDasharray="4 4"/><XAxis dataKey="x" tickFormatter={fmt} type={bell||p.kind==='scatter'?'number':'category'} domain={['auto','auto']} tickLine={false} minTickGap={24}/><YAxis width={54} tickFormatter={fmt} axisLine={false} tickLine={false}/><Tooltip formatter={fmt} labelFormatter={fmt} cursor={{fill:'var(--wash)',fillOpacity:.45,stroke:'var(--accent)'}} contentStyle={{background:'var(--paper)',borderColor:'var(--line)',borderRadius:8,color:'var(--text)'}}/><Legend/>
 {bell&&<ReferenceArea x1={mean-sd} x2={mean+sd} fill="var(--series-2)" fillOpacity={(active==='sigma'||active==='eps') ? .34 : .09} className={active==='sigma'?'active-sigma':''}/>}
 {bell&&<ReferenceLine x={mean} stroke="var(--series-3)" strokeWidth={active==='mu'||active==='bias'?4:1.5} label="Mean" className={active==='mu'?'active-mean':''}/>}
 {p.series.P05&&<Area dataKey="band" name="Central 90%" fill="var(--series-2)" fillOpacity={.18} stroke="none" isAnimationActive={false}/>}
 {keys.map((k,i)=>{const props={dataKey:k,name:seriesNames[k]??k,fill:colors[i%colors.length],stroke:colors[i%colors.length],isAnimationActive:false};return p.kind==='bar'?<Bar key={k} {...props} radius={[4,4,0,0]}>{(gate||pair||rain)&&p.x.map((x,j)=>{
 const selected=gate?p.series.Theory[j]>0&&j!==r.config.initial:pair?j===0||j===3:j===Math.round(r.config.p*r.config.days)
 return <Cell key={j} fillOpacity={selected?1:.35} strokeWidth={selected?3:1}/>
 })}</Bar>:p.kind==='scatter'?<Scatter key={k} {...props} opacity={.5}/>:<Line key={k} {...props} type={p.kind==='step'?'stepAfter':'linear'} dot={data.length<12} strokeWidth={i<3?2.5:1}/>})}
 {trace&&chosen!==null&&point>=0&&<ReferenceLine x={p.x[point]} stroke="var(--accent)" strokeWidth={3} strokeDasharray="5 3" isFront/>}
 </ComposedChart></ResponsiveContainer>
 <ChartExplanation r={r} index={index}/>
 {trace&&<PointTrace p={p} r={r} index={index} point={point} pick={inspect}/>}</section>
}
function Results({r,active=""}:{r:Run,active?:string}){
 return <><small>{r.backend} · {r.config.n!=null&&r.config.n+' samples · '}{r.config.seed!=null&&'seed '+r.config.seed+' · '} {r.ms.toFixed(2)} ms</small>
 {r.lesson==='broadcast'&&<NativeBroadcast stats={r.stats} config={r.config}/>}
 {r.charts.map((p,i)=><PlotView key={p.title} p={p} index={i} r={r} active={active}/>)}<section><h3>Read the numbers</h3>{r.lesson==='vectors'&&<details><summary>Separate topic · length and shape</summary><p>Shape counts entries. Here there are two. To find the length of the quantity vector, square each entry, add the squares and take the square root. √({fmt(r.config.x**2)} + {fmt(r.config.y**2)}) ≈ {fmt(r.stats.Length)}. This measures distance from zero and does not use prices.</p></details>}{Object.entries(r.stats).filter(([k])=>r.lesson!=='vectors'||k==='Dot product').map(([k,v])=><div className="stat" key={k}>{k}<strong>{Array.isArray(v)&&Array.isArray(v[0])?<table><tbody>{v.map((row,i)=><tr key={i}>{row.map((x,j)=><td key={j} style={{background:'rgba(26,155,139,'+Math.min(.35,Math.abs(x)*.3)+')'}}>{fmt(x)}</td>)}</tr>)}</tbody></table>:Array.isArray(v)?v.map(fmt).join(' · '):fmt(v)}</strong>{Array.isArray(v)&&Array.isArray(v[0])&&<MatrixNote name={k}/>}</div>)}</section></>
}
function download(r:Run,csv=false){
 const rows=['chart,x,series,value',...r.charts.flatMap(p=>Object.entries(p.series).flatMap(([k,a])=>a.map((v,i)=>[JSON.stringify(p.title),p.x[i],k,Array.isArray(v)?'"'+JSON.stringify(v)+'"':v].join(','))))]
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv?rows.join('\n'):JSON.stringify(r,null,2)]));a.download=r.lesson+(csv?'.csv':'.json');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const labels:any={theta:'Decision logit θ',p:'Probability p',n:'Samples',false:'False alarm',hit:'Hit rate',alert:'Alert (0 no, 1 yes)',start:'Initial value',noise:'Noise SD',enter:'Enter active',leave:'Leave active',flare:'Flare if active',rho:'Correlation',burn:'Burn-in',rate:'Learning rate',dt:'Duration',angle:'Rotation °'}
function Timeline({r}:{r:Run}){
 const [i,set]=state(0),[play,toggle]=state(false)
 const p=r.charts[0]
 const base=r.stats["Normalized matrix"],weight=r.config.season*Math.sin(Math.PI*i/14)**2
 useEffect(()=>{if(play){let t=setInterval(()=>set(x=>(x+1)%p.x.length),600);return()=>clearInterval(t)}},[play])
 return <section><h3>Day {i} · state probabilities</h3><svg viewBox="0 0 420 212" role="img" aria-label="Transition graph with widths proportional to probabilities">
 {[[210,38],[68,175],[352,175]].map(([x,y],j,points)=><g key={j}>{points.map(([u,v],k)=>{
 if(k===j)return null
 const w=(1-weight)*base[k][j]+(k===0?weight:0),dx=u-x,dy=v-y,L=Math.hypot(dx,dy)
 return <g key={k} transform={'translate('+x+' '+y+') rotate('+Math.atan2(dy,dx)*180/Math.PI+')'} opacity={w?1:0}><path stroke={colors[j]} strokeWidth={1+7*w} d={'M38 -9 H'+(L-46)}/><path fill={colors[j]} d={'M'+(L-36)+' -9 l-13 -6 v12 Z'}/></g>
 })}<circle cx={x} cy={y} r="35" fill={colors[j]}/><text x={x} y={y-3} fill="var(--paper)" textAnchor="middle">{Object.keys(p.series)[j]}</text><text x={x} y={y+15} fill="var(--paper)" textAnchor="middle">{(100*Object.values(p.series)[j][i]).toFixed(1)}%</text></g>)}</svg><small>Thicker arrows mean more likely moves. Staying in place is omitted.</small><div className="nodes">{Object.entries(p.series).map(([k,v])=><div key={k} style={{background:'rgba(18,160,145,'+(.08+.5*v[i])+')'}}>{k}<br/>{fmt(v[i])}</div>)}</div><button onClick={()=>toggle(!play)}>{play?'Pause':'Play'}</button><button onClick={()=>set((i+1)%p.x.length)}>Step</button><button onClick={()=>{set(0);toggle(false)}}>Rewind</button><p className="read-chart">Each circle shows a share of possible worlds on day {i}. Arrows use the color of the starting state. Play to redistribute each share using the outgoing probabilities. Increase season to divert more mass toward A during the high phase.</p></section>
}
export function Lesson({immersive=false,id,spec,torx,flags,update,saved,refresh,index,initial,total,next,previous}:any){
 const [pairs,storePair]=useShelf(id)
 const before=modules.find(m=>m[3]===id)
 const [title,goal,,,,,deep]=spec.text
 const stage=useStage()
 const board=['arrays','broadcast'].includes(id)?<ArrayBench initial={id==='arrays'?0:1}/>:
 ['matrices','vectors'].includes(id)?<ProductsBench dot={id==='vectors'}/>:
 id==='transform'?<Transform/>:['functions','exponential','tangent'].includes(id)?<Curve initial={id==='functions'?0:id==='exponential'?2:1}/>:
 ['direction','autodiff'].includes(id)?<GradientBench initial={id==='direction'?0:2}/>:
 ['moments','dice','uniform'].includes(id)?<DistributionBench density={id==='uniform'}/>:
 ['conditional','bayes'].includes(id)?<NetworkBench/>:null
 const [chart,select]=state(()=>readDraft('chart/'+id,0))
 useEffect(()=>writeDraft('chart/'+id,chart),[chart,id])
 const [c,set]=state(()=>readDraft('run/'+id,spec.defaults)),[r,result]=state<Run>(initial),[old,pin]=state<Run>(()=>readDraft('runA/'+id,undefined)),[busy,wait]=state(false),[error,fail]=state(''),[copied,copy]=state(false)
 const [focus,highlight]=state(()=>readDraft('term/'+id,{key:'',control:'',related:[] as string[]}))
 const pending=React.useRef<ReturnType<typeof setTimeout>|undefined>(undefined)
 const sequence=React.useRef(0)
 function change(key:string,v:any,live=false){
   sequence.current++
   wait(false)
   const next={...c,[key]:v}
   set(next)
   clearTimeout(pending.current)
   const validEdit=Object.entries(spec.fields).every(([k,a]:any)=>Number.isFinite(next[k])&&next[k]>=a[1]&&next[k]<=a[2]&&(a[3]!==1||Number.isInteger(next[k])))
   const validGates=!next.gates||next.gates.every(([,p])=>p>=.001&&p<=.999)
   const validMatrix=!next.matrix||next.matrix.flat().every(v=>Number.isFinite(v)&&v>=0&&v<=1)&&next.matrix.every((_,j)=>next.matrix.some(row=>row[j]>0))
   if(validEdit&&validGates&&validMatrix&&(live||key!=='engine'))pending.current=setTimeout(()=>run(next),500)
 }
 async function run(config=c){
 clearTimeout(pending.current);const current=++sequence.current
 wait(true);fail('')
 try{const data=await api('runs',{lesson:id,config});if(current===sequence.current){result(data);copy(false)}}catch(e){if(current===sequence.current)fail(String(e))}finally{if(current===sequence.current)wait(false)}
 }
 async function compare(a,b){
  clearTimeout(pending.current)
  const current=++sequence.current
  wait(true);fail('')
  try{
   const first=await api('runs',{lesson:id,config:a})
   if(sequence.current!==current)return
   const second=await api('runs',{lesson:id,config:b})
   if(sequence.current===current){pin(first);result(second);set(b)}
  }catch(e){if(sequence.current===current)fail(String(e))}
  finally{if(sequence.current===current)wait(false)}
 }
 // Only experiments with an actual figure in the introduction run before Visualize.
 const introFigure=['integration','station','diffusion','mixture','factors','maxcut','scan','rain','markov','mc','gibbs','metropolis','gaussian','ising','boltzmann','optimize','convergence'].includes(id)
 const needsRun=!immersive||(!board&&(introFigure||stage>0&&stage<4))
 useEffect(()=>{if(needsRun&&!r&&!busy)run()},[needsRun])
 useEffect(()=>()=>{clearTimeout(pending.current);sequence.current++},[])
 useEffect(()=>{writeDraft('term/'+id,focus)},[focus])
 useEffect(()=>{writeDraft('runA/'+id,old??null)},[old])
 useEffect(()=>{if(r)writeDraft('run/'+id,r.config)},[r])
 const dirty=r&&Object.keys(c).some(k=>JSON.stringify(c[k])!==JSON.stringify(r.config[k]))
 const controls=(<section className="panel"><div className="row"><h3>Experiment</h3><button onClick={()=>{set(spec.defaults);run(spec.defaults)}}>Reset</button></div>
 {id==='factors'&&<div className="row"><button onClick={()=>change('order',1-c.order,true)}>Reverse order</button><button onClick={()=>change('depth',3-c.depth,true)}>{c.depth===2?'Remove second factor':'Add second factor'}</button></div>}
 {c.engine&&<label>Engine <select value={c.engine} onChange={e=>change('engine',e.target.value)}><option>NumPy</option><option disabled={!torx} value="Torx">Torx {torx||'unavailable'}</option></select></label>}
 {c.gates&&<><label>Input bits<select value={c.initial??2} onChange={e=>change("initial",+e.target.value)}>{["00","01","10","11"].map((bits,i)=><option key={bits} value={i}>{bits}</option>)}</select></label><p>Apply gates in order</p>{c.gates.map(([g,p],i)=><div key={i} className={i===0&&focus.control==="gates"?"related-control":""}><select aria-label="Gate" value={g} onChange={e=>change('gates',c.gates.map((x,j)=>i===j?[e.target.value,p]:x))}><option>PNOT</option><option>PSWAP</option><option>PCNOT</option></select><input aria-label="Switch probability" type="number" step=".01" min=".001" max=".999" value={p??''} onChange={e=>change('gates',c.gates.map((x,j)=>i===j?[g,e.target.valueAsNumber]:x))}/><button aria-label="Move gate up" disabled={!i} onClick={()=>{const a=c.gates.slice();a.splice(i-1,0,...a.splice(i,1));change('gates',a)}}>↑</button><button aria-label="Remove gate" disabled={c.gates.length===1} onClick={()=>change('gates',c.gates.filter((_,j)=>i!==j))}>×</button><input aria-label={"Gate "+(i+1)+" switch slider"} type="range" min=".001" max=".999" step=".001" value={Number.isFinite(p)?p:.5} onChange={e=>change("gates",c.gates.map((x,j)=>i===j?[g,e.target.valueAsNumber]:x),true)}/></div>)}<button disabled={c.gates.length>=8} onClick={()=>change('gates',[...c.gates,['PNOT',.5]])}>+ Gate</button> ↓ Readout</>}
 {c.matrix&&<><p className={focus.control==="matrix"?"related-control":""}>From columns → rows<br/>0 A · 1 B · 2 C</p>{c.matrix.map((row,i)=><div key={i}>{row.map((v,j)=><input key={j} aria-label={'To '+i+' from '+j} type="number" min="0" max="1" step=".05" value={v} onChange={e=>{let a=structuredClone(c.matrix);a[i][j]=e.target.valueAsNumber;change('matrix',a)}}/>)}</div>)}</>}
 {Object.entries(spec.fields).map(([k,a]:any)=><div className={focus.control===k||focus.related.includes(k)?"control related":"control"} key={k}><label>{controlLabel(id,k,labels[k]||k)}<input type="number" min={a[1]} max={a[2]} step={a[3]} value={c[k]??''} onChange={e=>change(k,e.target.value===''?null:e.target.valueAsNumber)}/></label>{k!=='seed'&&<input aria-label={(id==='vectors'?controlLabel(id,k,k):k)+' slider'} type="range" min={a[1]} max={a[2]} step={a[3]} value={c[k]??a[0]} onChange={e=>change(k,+e.target.value,true)}/>}</div>)}
 <button className="run-model" disabled={busy} onClick={()=>run()}>{busy?'Computing…':'▶　Run experiment'}</button>
 <ReferenceTrace run={r} pending={dirty||busy||!!error}/>
 {c.seed!=null&&<button disabled={busy} onClick={()=>{let a={...c,seed:Math.floor(Math.random()*1e9)};set(a);run(a)}}>Resample</button>}
 <button disabled={!r||dirty||busy} onClick={async()=>{const name=prompt('Save settings as');if(name)try{await api('scenarios',{name,lesson:id,config:c});refresh()}catch(e){fail(String(e))}}}>Save run</button>
 {Object.entries(saved).filter(([_,v]:any)=>v.lesson===id).map(([name,v]:any)=><div key={name}><button onClick={()=>{const loaded={...spec.defaults,...v.config};set(loaded);run(loaded)}}>↺ {name}</button></div>)}
 </section>)
 const comparison=(<section id="compare"><h3>Compare experiments</h3>
 <p>{immersive?'Pin the current run as A, then change one input to create B.':'Set A in Experiment, pin it, then edit B with the same controls.'}</p>
 <button disabled={dirty||busy} onClick={()=>pin(r)}>Pin for comparison</button>
 {old&&<><button onClick={()=>{set(old.config);run(old.config)}}>Copy A to B</button><button disabled={busy} onClick={()=>compare(old.config,c)}>Run both</button></>}
 {presets[id]&&<button disabled={busy} onClick={()=>{const [,k,a,b]=presets[id];compare({...spec.defaults,[k]:a},{...spec.defaults,[k]:b})}}>{presets[id][0]}</button>}
 {pairs.map(({name,value})=><button key={name} onClick={()=>compare(...value as [any,any])}>Open {name}</button>)}
 {old&&<Comparison a={old} b={r} save={()=>storePair([old.config,r.config])} remove={()=>pin(undefined)}/>}</section>)
 const idx=Math.min(chart,(r?.charts.length||1)-1)
 const live=r&&!dirty&&!busy&&!error
 useElementary(immersive&&board?'':id,live&&!(immersive&&board)?(spec.new?trace(id,c,r):notation(id,c,r).steps).join(' '):undefined)
 const bookmark=<button onClick={()=>update(id,flags^2)}>{flags&2?'★ Saved':'☆ Bookmark'}</button>
 const complete=<button onClick={()=>update(id,flags^1)}>{flags&1?'✓ Completed':'Mark complete'}</button>
 const currentChart=<div className="context-chart"> {live&&idx>=0&&<>{r.charts.length>1&&<select aria-label="Visualization" value={idx} onChange={e=>select(+e.target.value)}>{r.charts.map((p,i)=><option key={i} value={i}>{p.title}</option>)}</select>}
 <PlotView key={idx} p={r.charts[idx]} index={idx} r={r} active={focus.key}/><small>{r.backend} · {r.ms.toFixed(2)} ms</small></>}
 {live&&idx<0&&<Results r={r}/>}</div>
 if(immersive)return <Frame scope={id} title={title} section={spec.section} deck={practiceSets[id]||'compute'}
   tools={<>{bookmark}{stage===4&&complete}</>} reference={'/'+id+'?view=reference'} status={flags&1?'Lesson complete':undefined}>
 {board||<>
 {needsRun&&<>{busy&&<aside role="status">Computing · {spec.engineName}</aside>}{error&&<aside role="alert">{error}</aside>}
 {dirty&&!busy&&<aside>Inputs changed. Run the experiment in Visualize to update the calculation.</aside>}</>}
 {stage===0&&<div className="s53-center s53-two"><div><small>Guiding question</small><h2>{spec.question||goal}</h2><p>{spec.concept}</p>
 <details><summary>Explain another way</summary><p>{analogies[id]||spec.reading}</p></details></div>
 <div>{introFigure&&currentChart}<details open={!introFigure}><summary>Worked example · separate inputs</summary><p>{spec.example}</p></details><p className="s53-note">{spec.takeaway}</p></div></div>}
 {stage===1&&<div className="s53-experiment"><div>
 {currentChart}<p className="s53-note"><strong>Try it　</strong>{spec.task}</p></div>{controls}</div>}
 {stage===2&&(live?<div className="s53-two"><section><InteractiveEquation id={id} spec={spec} c={c} r={r} onSelect={(key,control,related=[])=>{if(key)highlight({key,control,related})}}/>
 <Walk steps={spec.new?trace(id,c,r):notation(id,c,r).steps}/><p>{spec.reading}</p><details><summary>Python · {r.backend}</summary><p>{spec.codeGuide}</p><pre>{r.code}</pre></details></section><section>{currentChart}</section></div>:!busy&&<Link to={'/'+id+'?stage=visualize'}>Check inputs in Visualize</Link>)}
 {stage===3&&<div className="s53-experiment"><div>{live&&<>{comparison}<div className="s53-columns">{old?.charts[idx]&&<div><strong>A · pinned</strong><PlotView p={old.charts[idx]} r={old} index={idx} active=""/></div>}<div style={old?{}:{gridColumn:'1 / -1'}}><strong>B · current</strong>{currentChart}</div></div></>}</div>{controls}</div>}
 {stage===4&&<div className="s53-center"><Practice spec={spec} id={id}/><LabEntry id={id}/></div>}
 </>}
 </Frame>
 return <main><div className="eyebrow">{index<0?'OPTIONAL EXERCISE':'LESSON '+String(index+1).padStart(2,'0')+' / '+total} · {spec.section} · {spec.engineName}</div>
 <div className="row"><h1>{title}</h1><button onClick={()=>update(id,flags^2)}>{flags&2?'★ Saved':'☆ Bookmark'}</button></div>
 <div className="row">{before?<a href={'#/'+before[1]+'-lab?activity='+guides[before[1]].length}>← Previous · {before[2]} lab</a>:previous&&<a href={'#/'+previous.id}>← {previous.text[0]}</a>}<LabEntry id={id}/></div>
 {['matrices','vectors'].includes(id)&&<ProductsBench dot={id==='vectors'}/>}
 {id==='transform'&&<Transform/>}
 {['functions','exponential','tangent'].includes(id)&&<Curve initial={id==='functions'?0:id==='exponential'?2:1}/>}
 {['direction','autodiff','landscape'].includes(id)&&<GradientBench/>}
 {['moments','dice','uniform'].includes(id)&&<DistributionBench density={id==='uniform'}/>}
 {['conditional','bayes'].includes(id)&&<NetworkBench/>}
 {['matrices','vectors','transform','functions','exponential','tangent','direction','autodiff','landscape','moments','dice','uniform','conditional','bayes'].includes(id)&&<>
 <h2>Apply the idea to the reference model</h2>
 <p>The example above has its own inputs. The experiment below uses separate controls and saved comparisons.
 {id==='direction'&&' Here the vertical error counts twice, so the vertical slope changes from 2y to 4y.'}
 {id==='tangent'&&' Here a multiplier scales the input before squaring. Its square scales the slope.'}
 {id==='landscape'&&' Switch from a single bowl to a one-dimensional curve with a tilt. Look for more than one low point.'}
 {['vectors','matrices'].includes(id)&&' The workbench counts positions from zero. The reference below labels the first row or component as 1.'}</p></>}
 {(id==='arrays'||id==='broadcast')&&<>
 <ArrayBench initial={id==='arrays'?0:1}/>
 <h2>Native JAX · another example</h2>
 <p>{id==='broadcast'?'This store example starts at zero and uses three rows and two columns. The two controls below belong to this table. Compare the row sums with the sensor exercise.':'Here the list starts at zero. Inspect a replacement while retaining the original array.'}</p></>}
 <h2>{spec.question}</h2><p className="lead">{spec.concept}</p><Study chart={currentChart} spec={spec} id={id} c={c} r={dirty?null:r}/>
 {['space','atmosphere'].includes(id)&&<aside>Synthetic observations only · No validated forecasts or safety guidance.</aside>}
 <div className="layout"><article>
 <section className="lesson"><h3>Worked example</h3><p>{spec.example}</p>
 <h3 id="calculate">The rule</h3>
 {id==='functions'&&<p>Read f(x) as “the result for input x”. Letters stand for numbers you can change. Writing g and x side by side means g times x. In the taxi example g is the price per mile and b is the starting fee.</p>}
 {id==='vectors'&&<><p>The centered dot in <b>v · w</b> means “take the dot product”. Multiply matching entries, then add the results. A product is the result of multiplying. A weight is the number you multiply by. The letter s stands for the sum, or total.</p>
 <p>In the example, <b>v = [3, 2]</b> lists quantities. <b>w = [2, 1]</b> lists prices in dollars. The small number below a letter is a <b>subscript</b>. It tells you the position. Position 1 is apples. Position 2 is oranges, so <b>w₂ is the price of one orange</b> and v₂ is how many you buy.</p></>}
 {id==='matrices'&&<><p>{spec.reading}</p><MatrixExplorer c={c}/></>}
 {!['functions','vectors','matrices'].includes(id)&&<details className="reader"><summary>Read this rule in words</summary><p>{spec.reading}</p></details>}
 <InteractiveEquation id={id} spec={spec} c={c} r={dirty?null:r} onSelect={(key,control,related=[])=>highlight({key,control,related})}/><details><summary>Why this matters · further reading</summary><p>{goal}</p>{spec.new?<p>{spec.simple}</p>:<Tutorial id={id}/>}</details>
 {spec.task&&<p><b>Try it　</b>{spec.task}{id==='vectors'&&' Negative quantities can represent returns and negative prices can represent credits.'}</p>}
 {id==='atmosphere'&&<details><summary>Model assumptions</summary><p>Start temperature at a normal draw centered on bias in °C, with noise as its standard deviation. The alert observes the starting wet regime once. Hit and false are alert probabilities in wet and dry conditions. Each day, enter and leave control regime changes. Wet conditions lower the temperature and pressure targets and raise humidity. Wind responds to pressure departure. Rain is a separate random event.</p><p>Set hit equal to false to remove the information in the alert. Then vary ρ to correlate the new temperature and humidity shocks. Compare the exact wet chance with simulated frequency. Pin runs at different sample counts to compare their errors and ensemble times.</p></details>}
 { !spec.new&&<details><summary>{id==='space'?'Model assumptions & sensitivity':'More about this calculation'}</summary>{deep}</details>}</section>

 <div id="visual"/>{busy&&<aside role="status">Computing results… The first native run may take longer while it compiles.</aside>}{error&&<aside role="alert">{error}</aside>}
 {r&&<>{dirty&&<aside>Plots show the previous run. Wait for the update or press Run.</aside>}{id==='markov'&&<Timeline key={JSON.stringify(r.config)} r={r}/>}
 {id==='gates_lab'&&<Circuit key={JSON.stringify(r.config)} r={r}/>}{spec.new&&<AcademyVisual r={r}/>}<Diagram r={r} active={focus.key}/><div className={(old?'paired ':'')+(focus.control||focus.related.length?'linked-plots':'')}>{old&&<div><h3>A</h3><Results r={old}/></div>}<div>{old&&<h3>B</h3>}<Results r={r} active={focus.key}/></div></div>
 {comparison}<button onClick={()=>download(r)}>JSON</button><button onClick={()=>download(r,true)}>CSV</button>
 {old&&<details><summary>Pinned run</summary><p>{JSON.stringify(old.config)}</p></details>}
 <details><summary>Python · reproduce this run</summary><p>{spec.codeGuide}</p><button onClick={()=>navigator.clipboard.writeText(r.code).then(()=>copy(true))}>{copied?'Copied':'Copy Python'}</button><pre>{r.code.split(/(#.*|\b(?:def|return|for|if|else|from|import|in|try|except)\b)/g).map((x,i)=>i%2?<em key={i}>{x}</em>:x)}</pre></details></>}
 <div id="apply"/><Link to="/">Return to applied learning &rarr;</Link><details><summary>Optional foundational exercises</summary><Practice spec={spec} id={id}/><MorePractice spec={spec}/></details><section><h3>Recap</h3>{spec.takeaway}<details><summary>References</summary><p>{Object.entries(spec.refs||{}).map(([name,url])=><a key={name} href={String(url)}>{name} · </a>)}</p></details>
 {id==='space'&&<a href="#/atmosphere">Back to the atmospheric capstone</a>}

 {id==='atmosphere'&&<p>Regime selection and sensor conditioning use NumPy. A Torx affine gate could represent a linear Gaussian step. Clipping and event counting need additional logic. <a href="#/space">Optional synthetic TEC exercise</a></p>}<button onClick={()=>update(id,flags^1)}>{flags&1?'✓ Completed':'Mark complete'}</button></section>
 </article><div>{controls}</div></div>
 <Steps position={index<0?'Optional exercise':"Lesson "+(index+1)+" of "+total}
 previous={before?['/'+before[1]+'-lab?activity='+guides[before[1]].length,before[2]+' lab']:previous?['/'+previous.id,previous.text[0]]:id==='space'?['/atmosphere','Capstone']:undefined}
 next={modules.some(m=>m[0]===id)?['/'+modules.find(m=>m[0]===id)![1]+'-lab','Practice in lab']:next?['/'+next.id,(next.id==='space'?'Optional · ':'')+next.text[0]]:undefined}/>
 </main>
}
