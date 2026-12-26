import {useRef,useState} from 'react'
import {Activities,Goal,Equation,useGuide} from './Lab'
import {range,randomStream,clamp} from './simulation'
import {step,stationary,valid,nextState,pct,type Weather} from './inference'
import './inference.css'

export function Markov(){
 return <Activities title="Markov chains" items={{'Weather paths':Paths,'Transition matrix':Matrix,'Long run':LongRun,'Challenges':Challenges}}/>
}
const names=['Sunny → Sunny','Sunny → Rainy','Rainy → Sunny','Rainy → Rainy']
const colors=['#ffbf56','#54defc']
const base=[80,20,40,60]
const model=(v:number[]):Weather=>[v[0]/100,v[2]/100]
const isValid=(v:number[])=>valid(v.map(x=>x/100))
const paths=['M92 125C-48 -13 269 -13 165 125','M198 145Q300 61 402 145','M402 199Q300 282 198 199','M438 125C331 -13 650 -13 508 125']
const labels=[[126,42],[300,95],[300,245],[474,42]]
function Diagram({cells,active,pick,sun,tokens,flows=false}:{cells:number[],active:number,pick:(i:number)=>void,sun:number,tokens?:boolean[],flows?:boolean}){
 return <svg viewBox="0 0 600 300" aria-label="Weather transitions">
  <defs><marker id="rain-tip" orient="auto" markerWidth="5" markerHeight="5" refX="4.5" refY="2.5"><path d="M0 0L5 2.5L0 5Z" fill="#98d4ed"/></marker></defs>
  {[126,474].map((x,j)=><g key={j}>
   <circle cx={x} cy="172" r="71" fill="#14293d" stroke={colors[j]} strokeWidth="3"/>
   <text x={x} y={tokens?91:166} textAnchor="middle" fill={colors[j]} fontSize="22">{j?'Rainy':'Sunny'}</text>
   <text x={x} y={tokens?276:196} fill="white" textAnchor="middle">{pct(j?1-sun:sun)}</text>
  </g>)}
  {paths.map((d,i)=>{
   const [x,y]=labels[i],color=active===i?'#ffbf56':'#85b3db'
   const flow=(i<2?sun:1-sun)*cells[i]/100
   return <g key={i} role="button" aria-label={names[i]} aria-pressed={active===i} tabIndex={0} style={{cursor:'pointer'}}
    onClick={()=>pick(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(i)}}}>
    <path d={d} stroke="transparent" vectorEffect="non-scaling-stroke" strokeWidth="36" fill="none"/>
    <path d={d} stroke={color} strokeWidth={active===i?5:3} markerEnd="url(#rain-tip)" fill="none"/>
    {flows&&flow>0&&<circle className="moving-flow" r={3+8*Math.sqrt(flow)} fill={colors[i%2]}><animateMotion dur="2s" repeatCount="indefinite" path={d}/></circle>}
    <rect x={x-42} y={y-20} width="84" height="38" rx="9" fill="#0c1929" stroke={color}/>
    <text x={x} y={y+7} fill={color} fontSize="22" textAnchor="middle">{cells[i]}%</text>
   </g>
  })}
  {tokens?.map((v,i)=><circle key={i} className="token" style={{transform:`translate(${(v?126:474)+9*(i%10-4.5)}px,${172+9*(Math.floor(i/10)-4.5)}px)`}} r="3.7" fill={colors[v?0:1]}/>)}
 </svg>
}
function useModel(initial=base){
 const [cells,set]=useState(initial),[active,pick]=useState(0)
 function edit(i:number,value:number,pair=true){
  pick(i)
  set(old=>old.map((v,j)=>j===i?value:pair&&j===(i^1)?100-value:v))
 }
 const control=<label>{names[active]} · {cells[active]}%
  <input type="range" min="0" max="100" value={cells[active]} onChange={e=>edit(active,+e.target.value)}/></label>
 return {cells,set,active,pick,edit,control}
}
function Flow({cells,active,pick,p,observe,hide=false,matrix=true}:{cells:number[],active:number,pick:(i:number)=>void,p:number,observe:string,hide?:boolean,matrix?:boolean}){
 const [part,inspect]=useState('')
 const q=step(p,model(cells))
 const dec=(x:number)=>Number(x.toFixed(5))
 const validRows=isValid(cells)
 const terms:import('./Lab').Symbols={
  S:['s_t',dec(p),'Sunny share at day t. Increasing it puts more weight on the first row.',colors[0]],
  R:['r_t',dec(1-p),'Rainy share at day t. The two starting shares must total one.',colors[1]],
  next:['p(t+1)','Tomorrow','The next row lists the two destination shares, sunny first.'],
  current:['p(t)','Today','The row of expected shares before the move. t counts days.'],
  P:['P','P','Each row gives a starting state, each column a destination. Multiplication sums incoming flows.']
 }
 cells.forEach((v,i)=>{terms['c'+i]=[matrix?'P_{'+(i<2?'S':'R')+(i%2?'R':'S')+'}':names[i].split(' → ').map(t=>t[0]).join('\\to '),v/100,
  names[i]+'. Read the first letter as today, the second as tomorrow. This arrow carries '+pct(v/100*(i<2?p:1-p))+' of the whole group.',colors[i%2]]})
 const sum='S: @S × @c0 + @R × @c2\nR: @S × @c1 + @R × @c3'
 return <Equation terms={terms} focus={part||'c'+active} select={id=>{if(/^c[0-3]$/.test(id)){pick(+id[1]);inspect('')}else inspect(id)}}
  formula={!validRows?'S: @c0 + @c1 = 1\nR: @c2 + @c3 = 1':matrix?'@next = @current @P':sum}
  live={validRows?sum:'S: @c0 + @c1\nR: @c2 + @c3'}
  result={!validRows?'Row totals '+dec((cells[0]+cells[1])/100)+' and '+dec((cells[2]+cells[3])/100):hide?'Add each destination’s two contributions.':`Tomorrow ≈ [${dec(q)}, ${dec(1-q)}] · ${pct(q)} sunny`}
  observe={observe}/>
}
function Timeline({many}:{many:boolean}){
 const {cells,set,active,pick,control}=useModel()
 const {guided}=useGuide()
 const [initial,start]=useState(many?50:100),[seed,change]=useState(42)
 const random=useRef(randomStream(42))
 const create=(v:number)=>range(many?100:1).map(i=>i<v/100*(many?100:1))
 const [tokens,place]=useState(()=>create(initial)),[expected,expect]=useState(initial/100)
 const [day,time]=useState(0),[history,log]=useState([initial]),[last,compare]=useState<number[]>([])
 const w=model(cells),steady=stationary(w),actual=tokens.filter(Boolean).length/tokens.length
 function reset(v=initial,s=seed,keep=false){
  if(!keep)compare([])
  random.current=randomStream(s);change(s);start(v);time(0);log([v]);place(create(v));expect(v/100)
 }
 function advance(n:number){
  let current=tokens,p=expected
  const next=[]
  for(let i=0;i<n;i++){
   current=current.map(t=>nextState(t,w,random.current))
   p=step(p,w);next.push(current.filter(Boolean).length/current.length*100)
  }
  place(current);expect(p);time(day+n);log(history.concat(next).slice(-50))
 }
 function strip(xs:number[]){
  return <div className="weather-strip">{xs.map((v,i)=><span key={i} title={pct(v/100)+' sunny'} style={{background:`linear-gradient(to top,#ffbf56 ${v}%,#54defc ${v}%)`}}/>)}</div>
 }
 return <>
  <div className="vl-panel">
   <div className="row"><b>Day {day} · {many?'100 independent tokens':tokens[0]?'Sunny':'Rainy'}</b><button onClick={()=>reset()}>Replay seed</button></div>
   <Diagram cells={cells} active={active} pick={pick} sun={actual} tokens={many?tokens:undefined}/>
   <div className="row">{[1,10,50].map(n=><button key={n} onClick={()=>advance(n)}>+{n} day{n===1?'':'s'}</button>)}</div>
   <p>Latest 50 states · amber sunny, cyan rainy</p>{strip(history)}
   {last.length>0&&<>Previous run{strip(last)}</>}
   <button disabled={!day} onClick={()=>{compare(history);reset(initial,seed+1,true)}}>Keep path and try next seed</button>
   <p>Tap an arrow, then change its chance below. The other exit adjusts so every day has an outcome. Edits restart the path.</p>
   <div className="cue" onChangeCapture={()=>reset()}>{control}</div>
   <button onClick={()=>{set(base);reset()}}>Restore example</button>
  </div>
  <div className="vl-stack">
   <Flow key={active} {...{cells,active,pick}} p={expected} matrix={many} observe={`Day ${day} · ${pct(actual)} sunny observed, ${pct(expected)} expected. ${many?`The sample is ${Math.abs(Math.round((actual-expected)*1000)/10)} percentage points from the model.`:`This path is ${tokens[0]?'sunny':'rainy'}. One draw can differ from the more likely outcome.`}`}/>
   <div className="vl-panel"><b>Day zero</b>
    {many?<label>Sunny {initial}%<input type="range" min="0" max="100" value={initial} onChange={e=>reset(+e.target.value)}/></label>:
     <div className="row">{['Sunny','Rainy'].map((s,i)=><button key={s} aria-pressed={initial===100-i*100} onClick={()=>reset(100-i*100)}>{s}</button>)}</div>}
    <label>Seed<input type="number" min="0" max="999999" value={seed} onChange={e=>reset(initial,clamp(Math.round(+e.target.value),0,999999))}/></label>
    <p>Observed sunny {pct(actual)} · rainy {pct(1-actual)}</p>
    <b>Expected sunny {pct(expected)} · rainy {pct(1-expected)}</b>
    <p>Each state has two exits, including staying put. Their probabilities add to 100%. In this model only today’s state determines tomorrow’s chances. The expected shares describe many possible paths.</p>
    {many&&(!guided||day>=5)&&<><b>{steady===null?'Every starting mix is stationary.':`Stationary · ${pct(steady)} sunny / ${pct(1-steady)} rainy`}</b>
     <p>A stationary mix stays unchanged after one step because the two crossing flows balance. A finite sample still fluctuates. Two absorbing states preserve every mix. Certain switching can alternate forever.</p></>}
   </div>
   {many?<Goal task="Bring expected sun within 1 point of two thirds" ok={day>=5&&Math.abs(expected-2/3)<.01&&cells.every((v,i)=>v===base[i])}
     why="Use the example matrix for at least five days. Compare the model with the moving sample." hints={['Watch the expected share.','At balance, 20% of sunny equals 40% of rainy.','Restore the example and advance 10 days.']}/>:
    <Goal task="Compare two simulated paths" ok={last.length>=11&&day>=10} why="Same transition chances can yield different sequences. Compare at least ten days each." hints={['Keep the model unchanged.','A new seed supplies a new sequence of draws.','Advance ten days, keep the path, then run ten more.']}/>}
  </div>
 </>
}
function Paths(){return <Timeline many={false}/>}
function LongRun(){return <Timeline many/>}
const challenges=[
 ['Repair the invalid matrix','Check each current state separately.','Each row must sum to 1.','Set Sunny → Rainy to 0.2 and Rainy → Rainy to 0.6.'],
 ['Match the diagram','Trace arrows from each state.','The destination picks the column.','Enter 0.8 and 0.4 in the Sunny column.'],
 ['Predict tomorrow’s sunny share','Start with 50% in each state.','Add half of each Sunny-column entry.','Enter 60% for the example.'],
 ['Raise stationary sun above 75%','Make sunny spells last longer.','At balance the flow into sun equals the flow out.','Use 90% sun retention and 40% return.'],
 ['Find the stationary sunny share','Look for equal crossing flows.','Sunny share × 0.2 equals rainy share × 0.4.','Enter 66.7%.'],
 ['Beat the reference system','Reference returns to sun 40% of the time.','Hold sunny retention at 80% and increase the return rate.','Set Rainy → Sunny to 60%.'],
 ['Make Sunny absorbing','Prevent every exit to rain from sun.','The two sunny-row entries still sum to one.','Set Sunny → Sunny to 100%.']
]
function Editor({practice}:{practice:boolean}){
 const [task,choose]=useState(practice?0:-1),[guess,enter]=useState('')
 const {cells,set,active,pick,edit,control}=useModel(practice?[80,40,40,30]:base)
 const [start,initial]=useState(50)
 const [drag,ghost]=useState<{x:number,y:number,v:number}|null>(null)
 const [previous,remember]=useState<number|null>(null)
 const repair=task===0,match=task===1,fixed=task===2||task===4
 const ok=isValid(cells),p=start/100,w=model(cells),q=step(p,w),steady=stationary(w)
 const target=match?base:cells
 const same=cells.every((v,i)=>v===base[i])
 const close=(v:number)=>guess!==''&&Math.abs(+guess-100*v)<=.050001
 const solved=ok&&[true,same,close(q),steady!==null&&steady>.75&&cells.every(v=>v>0),close(2/3),cells[0]===80&&cells[2]>40&&cells[2]<100,cells[0]===100][task]
 function reset(t:number){
  remember(null);choose(t);pick(0);enter('');initial(50)
  set(t===0?[80,40,40,30]:t===1?[50,50,50,50]:t===5?[80,20,20,80]:base)
 }
 function apply(i:number,v:number){if(!fixed){remember(ok?q:null);edit(i,v,!repair)}}
 const recommendation=!ok?'Change '+(cells[0]+cells[1]!==100?'the Sunny row':'the Rainy row')+' until its entries add to 1.':
  task===1&&!same?'Check '+names[cells.findIndex((v,i)=>v!==base[i])]+'. Match its arrow label.':
  task===3&&!solved?'Reduce exits from sun or increase returns. Keep every arrow above zero.':
  task===5&&!solved?'Keep the first row fixed and raise Rainy → Sunny above 40% but below 100%.':
  task===6&&!solved?'Look at the arrow from Sunny to Rainy. It still allows an exit.':''
 const rows=[cells[0]+cells[1],cells[2]+cells[3]]
 const feedback=[
  'Row totals are '+rows.map(v=>v/100).join(' and ')+'. Each needs exactly 1.',
  cells.filter((v,i)=>v===base[i]).length+' of 4 arrows match. Read from origin to destination.',
  'Each group contributes its starting share times its chance of ending sunny.',
  'Keep all four exits positive and compare the crossing flows.',
  'A stationary share gives the same share tomorrow.',
  'Keep Sunny → Sunny at 80%. Beat the reference’s 66.7% long-run sun with both rainy exits positive.',
  'After entering Sunny, the chance of returning to Rainy must be zero.'
 ]
 return <>
  <div className="vl-panel">
   <div className="row"><b>{match?'Target diagram':ok?'Probability flows':'Draft · simulation disabled'}</b><button onClick={()=>reset(task)}>Reset</button></div>
   <Diagram cells={target} active={active} pick={pick} sun={p} flows={ok}/>
   <p>Tap an arrow or matrix cell. Rows are today, columns tomorrow.</p>
   <div className="flow-table">
    <table aria-label="Transition matrix"><thead><tr><th>P</th><th>Sunny</th><th>Rainy</th></tr></thead>
     <tbody>{['Sunny','Rainy'].map((name,j)=><tr key={j}><th>{name}</th>{[2*j,2*j+1].map(i=><td key={i}>
      <button data-cell={i} aria-label={'Cell '+names[i]} aria-pressed={active===i} onClick={()=>pick(i)}>{(cells[i]/100).toFixed(2)}</button>
     </td>)}</tr>)}</tbody>
    </table>
   </div>
   {!fixed&&<>
    <p>Drag a value into a cell, or select the cell and tap a value.</p>
    <div className="row">{[0,20,40,60,80,100].map(v=><button key={v} style={{touchAction:'none',cursor:'grab'}}
      onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)}
      onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))ghost({x:e.clientX,y:e.clientY,v})}}
      onPointerCancel={()=>ghost(null)}
      onPointerUp={e=>{
       ghost(null)
       const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-cell]')
       if(cell)apply(Number(cell.dataset.cell),v)
      }}
      onClick={()=>apply(active,v)}>{v/100}</button>)}</div>
    {drag&&<span style={{position:'fixed',left:drag.x,top:drag.y,pointerEvents:'none',background:'#ffbf56',padding:8,color:'#08121f'}}>{drag.v/100}</span>}
    <label>{names[active]} · {cells[active]}%<input type="range" value={cells[active]} onChange={e=>apply(active,+e.target.value)}/></label>
    <p>{repair?'Repair both rows independently.':'The other exit adjusts to preserve the row total.'}</p>
   </>}
  </div>
  <div className="vl-stack">
   <Flow key={active} {...{cells,active,pick,p}} hide={task===2&&!solved}
    observe={!ok?'Fix the rows before using these as probabilities.':match&&!same?'The arrows show the target. The calculation uses your entries.':previous!==null?`Sunny tomorrow changed from ${pct(previous)} to ${pct(q)}. The opposite exit compensates for the change.`:`Today [${pct(p)}, ${pct(1-p)}]. S means sunny and R rainy. Add flows into each destination.`}/>
   {practice&&<><select aria-label="Chain challenge" value={task} onChange={e=>reset(+e.target.value)}>{challenges.map(([t],i)=><option key={t} value={i}>{t}</option>)}</select>
    {fixed&&<label>Sunny %<input type="number" step=".1" value={guess} min="0" max="100" onChange={e=>enter(e.target.value)}/></label>}
    <Goal key={task} task={challenges[task][0]} ok={solved} why={feedback[task]+" "+recommendation} hints={challenges[task].slice(1)}/></>}
   <div className="vl-panel">
    <b>{names[active]} · {cells[active]/100}</b>
    <p>From {active<2?'Sunny':'Rainy'}, {cells[active]}% go to {active%2?'Rainy':'Sunny'} in one day.</p>
    {!practice&&<label>Sunny today {start}%<input type="range" value={start} onChange={e=>{remember(q);initial(+e.target.value)}}/></label>}
    {[3,5].includes(task)&&<p>Long-run sun · {steady===null?'depends on start':pct(steady)}. Balance returns from rain against exits from sun.</p>}
    {task===4&&guess!==''&&+guess>=0&&+guess<=100&&<p>With {guess}% sunny now, tomorrow would have {pct(step(+guess/100,w))} sunny. Look for an unchanged share.</p>}
   </div>
   {!practice&&<Goal task="Build a model giving 70% sunny tomorrow" ok={Math.abs(q-.7)<1e-8}
    why="Combine both sources of sun, including rainy days that turn sunny." hints={['Begin with half the days sunny.','The two sunny-column probabilities must average 0.7.','Keep 0.8 and change Rainy → Sunny to 0.6.']}/>}
  </div>
 </>
}
function Matrix(){return <Editor practice={false}/>}
function Challenges(){const {guided}=useGuide();return <Editor key={String(guided)} practice={guided}/>}
