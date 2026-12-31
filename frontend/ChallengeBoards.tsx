import {useRef,useState} from 'react'
import {Stack} from './VisualMath'
import {indices,coords,tensor,reduce} from './arrayModel'
import {api} from './client'
import {builder,randomStream} from './trials'

type Choices={kind:'pick',curve?:'cube',labels:string[],shapes?:number[][],matrix?:number[][],legend?:string,animate?:boolean,plots?:number[][],diagram?:string[],native?:{source:number,q:number},jax?:number}
type Cells={kind:'grid'|'flow',cells:(string|number)[],columns:number,heads?:string[],rowNames?:string[],shape?:number[],tensor?:boolean,offsets?:number[],reduceAxis?:number,legend?:string,density?:boolean,rates?:number[],fraction?:boolean}
type Product={kind:'product',left:number[][],right:number[][]}
type Strip={kind:'align',tiles:number[],matrix:number[][],target:number[]}
type Editor={kind:'adjust',labels:string[],min:number,max:number,view:string,points?:number[][],fixed?:number[],matrix?:number[][],legend?:string,diagram?:string[],unit?:string,transition?:boolean,source?:number}
export type Board=(Choices|Cells|Product|Strip|Editor)&{initial:number[]}
type Props={b:Board,a:number[],change:(x:number[])=>void,marks:number[],solved:boolean,hints:number,cue?:number[]}
const replace=(a:number[],i:number,n:number)=>a.map((v,k)=>k===i?n:v)
const columns=(n:number)=>({gridTemplateColumns:'repeat('+n+',minmax(0,1fr))'})

function Matrix({rows,sum=false}:{rows:number[][],sum?:boolean}){
 return <div className="cq-matrix" style={columns(rows[0].length+Number(sum))}>
 {rows.map((row,i)=>[...row.map((v,k)=><span key={k} className={sum?'cq-pulse':''} style={{animationDelay:150*k+'ms'}}>{v}</span>),
 sum&&<b key="total" className="cq-pulse" style={{animationDelay:'500ms'}}>→ {row.reduce((x,y)=>x+y,0)}</b>])}</div>
}

function ArrowPath({values}:{values:string[]}){
 return <div className="cq-path">{values.map((x,k)=><span key={k}>{k>0&&<i aria-hidden>→</i>}<b>{x}</b></span>)}</div>
}

function Tiles({b,a,change,marks,solved,cue}:Props&{b:Strip}){
 const [tile,select]=useState(0),[drag,setDrag]=useState<number[]>()
 const start=useRef<number[]>([])
 function drop(i:number,n:number){
  if(solved||!n)return
  const old=a[i]
  change(a.map((x,k)=>k===i?n:x===n?old:x))
  select(0)
 }
 return <>
 <p>Drag a correction into a slot, or tap a correction and then a slot.</p>
 <div className="cq-strip">{b.tiles.map(n=><button key={n} className="cq-tile" aria-pressed={tile===n}
  onPointerDown={e=>{start.current=[e.clientX,e.clientY];e.currentTarget.setPointerCapture(e.pointerId)}}
  onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)&&Math.hypot(e.clientX-start.current[0],e.clientY-start.current[1])>6)setDrag([n,e.clientX,e.clientY])}}
  onPointerCancel={()=>setDrag(undefined)}
  onPointerUp={e=>{
   const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-slot]')
   if(slot)drop(Number(slot.dataset.slot),n)
   setDrag(undefined)
  }}
  onClick={e=>{if(e.detail===0||!document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-slot]'))select(n)}}>+{n}</button>)}</div>
 {drag&&<span aria-hidden className="cq-ghost" style={{left:drag[1],top:drag[2]}}>+{drag[0]}</span>}
 <div className="cq-matrix" style={columns(3)}>
 {b.target.map((x,k)=><small key={k} className={!solved&&cue?.includes(k)?'cq-cue':''}>Target {x}</small>)}
 {a.map((x,k)=><button data-slot={k} aria-label={'Offset slot '+k+(x?' plus '+x:' empty')} className={marks.includes(k)?'cq-warn':''} key={k} onClick={()=>tile?drop(k,tile):select(x)}>{x?'+'+x:'＋ ?'}</button>)}
 {b.matrix.flat().map((x,k)=><span key={k}>{x}{solved?' + '+a[k%3]+' = '+(x+a[k%3]):''}</span>)}</div>
 </>
}

function Plane({b,a,change}:Props&{b:Editor}){
 const {view,fixed=[0,0]}=b
 const [x,y]=a
 const [u,v]=view==='bowl'?fixed:[0,0]
 const scale=view==='bowl'?6:5
 const project=(x:number)=>140+126*x/scale
 const hue='#c07823'
 const accent='var(--accent)'
 const line=(a:number,b:number,c:number,d:number,color:string)=><line x1={project(a)} y1={project(-b)} x2={project(c)} y2={project(-d)} strokeWidth={color===hue?7:3} stroke={color}/>
 const point=(x:number,y:number,fill:string)=><circle cx={project(x)} cy={project(-y)} r={6} fill={fill} stroke="var(--paper)" strokeWidth="2"/>
 function move(e:React.PointerEvent<SVGSVGElement>){
  const box=e.currentTarget.getBoundingClientRect()
  const value=(v:number)=>Math.round((v*280-140)*scale/126)
  const limit=(v:number)=>Math.min(b.max,Math.max(b.min,v))
  const h=value((e.clientX-box.left)/box.width),k=-value((e.clientY-box.top)/box.height)
  if(view==='tangent')change([limit(h)])
  else if(view==='line')change(h===0?[x,limit(k)]:[limit(Math.round((k-y)/h)),y])
  else change([limit(h-u),limit(k-v)])
 }
 return <svg className="cq-plane" viewBox="0 0 280 280" role="img" aria-label={view==='line'?'Fit points '+b.points.map(p=>'('+p.join(',')+')').join(' and '):view==='tangent'?'Parabola with contact at '+x+', '+x*x:'Coordinate grid. Amber reference '+fixed.join(', ')+'. Teal arrow components '+a.join(', ')}
  onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);move(e)}}
  onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))move(e)}}>
 {indices(2*scale+1).map(i=><path key={i} d={'M'+project(i-scale)+' 14V266M14 '+project(i-scale)+'H266'} fill="none" stroke={i===scale?'currentColor':'var(--line)'}/>)}
 {[-4,-2,2,4].map(n=><g key={n} fill="currentColor" fontSize={10}><text x={project(n)} y={153}>{n}</text><text x={124} y={project(-n)}>{n}</text></g>)}
 {view==='line'?<>
 {line(-5,y-5*x,5,y+5*x,accent)}
 {b.points.map(([h,k],i)=><g key={i}>{point(h,k,hue)}</g>)}{point(0,y,accent)}
 </>:view==='tangent'?<>
 <polyline fill="none" stroke={hue} strokeWidth={3} points={indices(101).map(i=>{const k=i/20-2.5;return project(k)+','+project(-k*k)}).join(' ')}/>
 {line(-5,-10*x-x*x,5,10*x-x*x,accent)}{point(x,x*x,accent)}
 </>:<>
 {view==='bowl'?<>{[1,Math.sqrt(5),3.5,5].map(r=><circle key={r} cx={140} cy={140} r={r*126/scale} fill="none" stroke={hue} strokeDasharray="4 4"/>)}{point(u,v,hue)}</>:<>{line(0,0,fixed[0],fixed[1],hue)}{point(fixed[0],fixed[1],hue)}</>}
 {line(u,v,u+x,v+y,accent)}{point(u+x,v+y,accent)}
 </>}
 </svg>
}

function Adjust(props:Props&{b:Editor}){
 const {a,b,change,marks}=props
 const {view,labels,legend,fixed,matrix,diagram}=b
 const graph=['tangent','line','vector','bowl'].includes(view)
 if(view==='gates')return <><p>{legend}</p><ArrowPath values={['Start '+b.source.toString(2).padStart(2,'0'),...a.map(k=>['PNOT','PSWAP','PCNOT'][k])]}/>
 {a.map((n,i)=><div className="cq-strip" key={i} role="group" aria-label={labels[i]}><b>{labels[i]}</b>
 {['PNOT','PSWAP','PCNOT'].map((name,k)=><button aria-pressed={k===n} key={name} onClick={()=>change(replace(a,i,k))}>{name}</button>)}</div>)}</>
 const edit=(i:number)=><div className="cq-counter" key={i}>
 <span>{labels[i]}</span><div><button aria-label={'Decrease '+labels[i]} disabled={a[i]<=b.min} onClick={()=>change(replace(a,i,a[i]-1))}>−</button>
 <strong className={marks.includes(i)?'cq-warn':''}>{a[i]}{b.unit}</strong>
 <button aria-label={'Increase '+labels[i]} disabled={a[i]>=b.max} onClick={()=>change(replace(a,i,a[i]+1))}>+</button></div></div>
 return <>
 {legend&&<p>{legend}</p>}
 {diagram&&<ArrowPath values={diagram}/>}
 <div className={'cq-editor '+(graph?'cq-geom':'')}>
 {graph&&<Plane {...props}/>}
 {view==='shape'&&<div className="cq-shape" style={columns(a[1])}>{indices(a[0]*a[1]).map(i=><span key={i}>{i+1}</span>)}</div>}
 {view==='stack'&&<><div className="cq-stack">{indices(a[0]).map(k=><div key={k}><small>Day {k+1}</small>
 <div className="cq-shape" style={columns(a[2])}>{indices(a[1]*a[2]).map(i=><span key={i}>{i+1+k*a[1]*a[2]}</span>)}</div></div>)}</div>
 <b aria-live="polite">({a.join(', ')}) · {a[0]*a[1]*a[2]} entries</b></>}
 {view==='correct'&&<div className="cq-corrections">{fixed.map((x,i)=><div key={i} className={marks.includes(i)?'cq-warn':''}><small>{labels[i]}</small>
 <b>{x} {a[i]<0?'−':'+'} {Math.abs(a[i])}</b><span>= {x+a[i]}</span></div>)}</div>}
 {view==='multiply'&&<div className="cq-products">{['A','B'].map((letter,i)=><div key={i}><b>{letter}</b>
 <div className="cq-matrix" style={columns(2)}>{matrix.slice(i*2,i*2+2).flat().map((v,j)=>
 <span key={j} className={props.solved&&(i===0?j<2:j%2===0)?'cq-pulse':''}>{v}</span>)}</div></div>)}</div>}
 {view==='conditional'&&<table className="cq-cpt"><thead><tr><th>Given</th><th>Alarm</th><th>Quiet</th><th>Total</th></tr></thead>
 <tbody>{['Wet','Dry'].map((s,i)=><tr key={s}><th>{s}</th><td>{a[i*2]}/10</td><td>{a[i*2+1]}/10</td><td>{a[i*2]+a[i*2+1]}/10</td></tr>)}</tbody></table>}
 {view==='branches'&&<div className="cq-branches"><b>x = {fixed[0]}</b>
 <svg viewBox="0 0 200 20" aria-hidden="true"><path d="M50 20V10H150V20M100 10V0" stroke="currentColor" fill="none"/></svg>
 <div><span>x²<small>Rate {a[0]}</small></span><span>3x<small>Rate {a[1]}</small></span></div>
 <svg viewBox="0 0 200 20" aria-hidden="true"><path d="M50 0V10H150V0M100 10V20" stroke="currentColor" fill="none"/></svg>
 <b>Sum · rate {a[2]}</b></div>}
 {view==='rebuild'&&<Matrix rows={[a]}/>}
 {view==='parabola'&&<svg viewBox="0 0 300 150" role="img" aria-label={'Parabola with minimum at '+a.join(', ')} style={{maxWidth:'360px',width:'100%'}}>
 <path d="M10 110H290M150 0V145" stroke="currentColor"/>
 <polyline fill="none" stroke="var(--accent)" strokeWidth="3" points={indices(101).map(i=>{const x=i/10-5;return (150+28*x)+','+(110-10*((x-a[0])**2+a[1]))}).join(' ')}/>
 <circle cx={150+28*a[0]} cy={110-10*a[1]} r="5" fill="var(--amber)"/>
 {[-4,-2,0,2,4].map(x=><text key={x} x={150+28*x} y="129" fill="currentColor">{x}</text>)}</svg>}
 {view==='rows'&&<Matrix rows={matrix.map((r,i)=>r.map(v=>v+a[i]))}/>}
 {view==='basis'&&<div className="cq-basis">{b.transition?<><b>From OK · {a[0]+a[1]}/10</b><b>From failed · {a[2]+a[3]}/10</b></>:<><b>Right → ({a[0]}, {a[2]})</b><b>Up → ({a[1]}, {a[3]})</b></>}</div>}
 {view==='mass'&&<div className="cq-mass">{a.map((x,i)=><div key={i}><i style={{height:x/b.max*100+'%'}}/><span>{labels[i]}</span></div>)}</div>}
 <div className={view==='basis'?'cq-basis':''}>{labels.map((_,k)=>edit(k))}
 {view==='vector'&&<p>Fixed [{fixed.join(', ')}] · {fixed[0]} × {a[0]} + {fixed[1]} × {a[1]} = {fixed[0]*a[0]+fixed[1]*a[1]}</p>}
 {view==='line'&&<p>Targets {b.points.map(p=>'('+p.join(', ')+')').join(' and ')}. Tap the vertical axis for height or elsewhere for slope.</p>}
 {view==='tangent'&&<p>Height {a[0]*a[0]} · Move along the curve.</p>}
 {view==='bowl'&&<p>Rings rise outwards. Drag the endpoint or change the components.</p>}
 {view==='mass'&&<p>Allocated {a.reduce((s,v)=>s+v,0)} of {b.max}</p>}
 </div></div></>
}

export function ChallengeBoard(props:Props){
 const {b,a,marks,change,solved}=props
 const [selected,focus]=useState(0)
 const toggle=(i:number)=>{if(!solved){focus(i);change(replace(a,i,1-a[i]))}}
 const cell=(x:string|number,k:number,label:string)=><button key={k} aria-label={label+' · '+x} aria-pressed={!!a[k]}
 className={marks.includes(k)?'cq-warn':solved&&a[k]?'cq-pulse':!solved&&props.cue?.includes(k)?'cq-cue':''} style={{animationDelay:(k%3)*110+'ms'}} onClick={()=>toggle(k)}>{x}</button>
 if(b.kind==='align')return <Tiles {...props} b={b}/>
 if(b.kind==='adjust')return <Adjust {...props} b={b}/>
 if(b.kind==='pick')return <>
 {b.legend&&<p>{b.legend}</p>}
 {b.diagram&&<ArrowPath values={b.diagram}/>}
 {b.matrix&&<Matrix rows={b.matrix} sum={solved&&b.animate}/>}
 <div className={'cq-pick'+(b.shapes?' cq-objects':'')}>{b.labels.map((x,i)=>
 <button key={x} aria-pressed={a[0]===i} className={marks.includes(i)?'cq-warn':''} onClick={()=>change([i])}>
 {b.shapes&&<span className="cq-array">{indices(b.shapes[i].length===3?2:1).map(k=><span key={k} style={columns(b.shapes[i].at(-1)||1)}>{indices(b.shapes[i].length>1?6:b.shapes[i][0]||1).map(n=><i key={n}>{n+1+6*k}</i>)}</span>)}</span>}
 {b.plots&&<span className="cq-hist" aria-label={b.plots[i].join(', ')}>{b.plots[i].map((v,k)=><i key={k} style={{height:v*100+'%'}}/>)}</span>}
 {x}</button>)}</div></>
 if(b.kind==='product')return <div className="cq-product">{[b.left,b.right].map((m,k)=><div key={k}>
 <b>{k?'B':'A'}</b><div className="cq-cells" style={columns(m[0].length)}>{m.flat().map((x,i)=>cell(x,k*6+i,(k?'B':'A')+' ['+coords([m.length,m[0].length],i).join(', ')+']'))}</div></div>)}</div>
 const shape=b.shape||[b.cells.length/b.columns,b.columns]
 const counts=b.fraction?[0,1].map(i=>a.slice(i*4,i*4+4).reduce((sum,v,k)=>sum+v*Number(b.cells[k]),0)):[]
 const rows=shape.at(-2),per=rows*b.columns
 const reduced=solved&&b.reduceAxis!==undefined?reduce(tensor(shape,b.cells.map(Number)),b.reduceAxis,'sum'):null
 return <>
 {b.legend&&<p>{b.legend}</p>}
 {b.fraction&&<><p>Top · faults with alarm　/　Base · all alarms</p>
 <p className="cq-fraction" aria-live="polite">{counts[0]} / {counts[1]} {counts[1]?'≈ '+Number((100*counts[0]/counts[1]).toFixed(2))+'%':'· choose a base'}</p></>}
 {b.density&&<p>Density 0.25 per hour · select the area</p>}
 {b.kind==='flow'&&<div className="cq-flows"><strong>Today</strong><strong>Tomorrow</strong>
 {['OK','Failed'].map((name,k)=><div key={name} style={{display:'contents'}}><b>{name}</b><b>{name}</b></div>)}
 <svg aria-hidden="true" viewBox="0 0 200 100" preserveAspectRatio="none">
 {b.rates.map((v,k)=>{
 const y=k%2?75:25
 return <path key={k} d={'M0 '+(k<2?25:75)+'L196 '+y+' m-10 -5 l10 5 -10 5'} fill="none" stroke={a[k]?'var(--accent)':'currentColor'} opacity={a[k]?1:.28} strokeWidth={a[k]?4:2} onClick={()=>toggle(k)}/>
 })}</svg></div>}
 {b.tensor&&<details><summary>Rotate the stack</summary><div className="vm"><Stack t={tensor(shape,b.cells.map(Number))} selected={selected} axis={0} pick={toggle}/></div></details>}
 <div className="cq-product">{indices(b.cells.length/per).map(layer=><div key={layer}>
 {b.tensor&&<b>Layer {layer}</b>}
 <div className={'cq-cells'+(b.density?' cq-density':'')} style={columns(b.columns+Number(!!b.rowNames||!!b.tensor))}>
 {b.tensor&&<small/>}
 {b.tensor&&indices(b.columns).map(j=><small key={'c'+j}>Col {j}</small>)}
 {b.heads&&b.rowNames&&<small/>}
 {b.heads?.map((name,k)=><small key={name}>{name}{b.offsets&&<b> +{b.offsets[k]}</b>}</small>)}
 {indices(rows).map(r=><div key={r} style={{display:'contents'}}>
 {(b.rowNames||b.tensor)&&<small>{b.rowNames?.[r]??'Row '+r}</small>}
 {indices(b.columns).map(j=>{
 const k=layer*per+r*b.columns+j
 return cell(b.rates?b.cells[k]+' · '+10*b.rates[k]+'%':b.cells[k],k,[b.rowNames?.[r]||'',b.heads?.[j]||'', '['+coords(shape,k).join(', ')+']'].join(' '))
 })}</div>)}
 </div></div>)}</div>
 {reduced&&<p className="cq-pulse">After summing · {reduced.out.data.join(' · ')} · shape ({reduced.out.shape.join(', ')})</p>}
 </>
}


function NativeSlope({x}:{x:number}){
 const [message,set]=useState(''),[busy,wait]=useState(false)
 async function run(){
  wait(true)
  try{
   const r=await api('runs',{lesson:'autodiff',config:{x,delta:.01}})
   const y=r.stats['Function value'],s=r.stats['Automatic slope']
   if(!r.backend.includes('JAX')||y!==x**3-2*x||s!==3*x*x-2)throw Error('Unexpected backend or result.')
   set(r.backend+' · value '+y+' · slope '+s+'. The forward result and the derivative match the two hand calculations.')
  }catch(e){set('JAX comparison unavailable. '+String(e))}
  finally{wait(false)}
 }
 return <div><button disabled={busy} onClick={run}>{busy?'Running…':'Compare with native JAX'}</button><p role="status">{message}</p></div>
}

export function NativeComparison({b,a}:{b:Board,a:number[]}){
 const [samples,show]=useState<number[]>(),[error,warn]=useState(''),[busy,wait]=useState(false)
 if(b.kind==='pick'&&b.jax!==undefined)return <NativeSlope x={b.jax}/>
 const config=b.kind==='pick'&&b.native?{initial:b.native.source,gates:[['PNOT',b.native.q],['PNOT',b.native.q]]}:
  b.kind==='adjust'&&b.view==='gates'?{initial:b.source,gates:a.map(i=>[['PNOT','PSWAP','PCNOT'][i],.5])}:null
 if(!config)return null
 const [exact,browser]=builder(0,config,randomStream(43)).bars
 async function run(){
  wait(true);warn('')
  try{
   const result=await api('runs',{lesson:'gates_lab',config:{...config,n:512,seed:43,engine:'Torx'}})
   const {Theory,Sample}=result.charts[0].series
   if(result.backend!=='Torx'||Theory.length!==4||exact.some((x,i)=>Math.abs(x-Theory[i])>1e-8))throw Error('Circuit order differs from the exact model.')
   show(Sample)
  }catch(e){warn('Torx comparison unavailable. '+String(e))}
  finally{wait(false)}
 }
 return <details><summary>Compare exact probabilities with native Torx</summary>
 <p>Starting at {config.initial.toString(2).padStart(2,'0')}, each gate activates independently with probability {config.gates[0][1]}. {b.kind==='adjust'&&'The both-active branch you built now has probability 1/4.'} Native Torx here simulates on CPU. No physical stochastic hardware is involved.</p>
 <table><thead><tr><th>Bits</th><th>Exact</th><th>Browser<br/>1,000</th>{samples&&<th>Torx<br/>512</th>}</tr></thead>
 <tbody>{exact.map((v,i)=><tr key={i}><th>{i.toString(2).padStart(2,'0')}</th>
 {[v,browser[i],...(samples?[samples[i]]:[])].map((n,k)=><td key={k}>{+(100*n).toFixed(2)}%</td>)}</tr>)}</tbody></table>
 {samples?<p role="status">Torx CPU · seed 43. Finite counts fluctuate. Only the exact model determines your assessment.</p>:<button onClick={run} disabled={busy}>{busy?'Running…':'Run native Torx'}</button>}
 {error&&<p role="alert">{error}</p>}</details>
}
