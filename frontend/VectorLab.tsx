import {useState} from 'react'
import {Activities,Equation,useGuide,Hints,saveGoal,hasGoal} from './Lab'
import {measure,challenge,modes,type Vec} from './vectorMath'
import './vector.css'
import {Lens} from './MathLens'

const notes={
  ax:'Horizontal travel of a in blocks. Left of the origin counts as negative.',
  ay:'Vertical travel of a in blocks. A downward walk gives a negative y component.',
  bx:'How far b reaches along x. Multiply this by the horizontal travel of a.',
  by:'Vertical blocks traveled by b. Opposite vertical directions make the y product negative.',
  a:'The length of a from origin to tip. Its square is the sum of its squared components.',
  b:'The length of b. Doubling it at the same angle doubles the dot product.',
  angle:'θ is the smaller turn between arrows. At 90°, cos θ = 0, so perpendicular vectors give zero.',
  cos:'Cosine gives the signed fraction of a along b. It ranges from −1 (opposite) to 1 (aligned).',
  dot:'The dot product measures alignment scaled by both lengths. Multiply the signed projection of a by the length of b.'
}
type Focus=string
const fmt=(v:number)=>String(+v.toFixed(3))
const colors=['#54defc','#53e4b1'], gold='#ffbf56'
const initial:Vec[]=[[4,1],[1,3]]
const ticks=Array.from({length:11},(_,i)=>i-5)
const point=([x,y]:Vec)=>[40*x,-40*y]

function Plane({vectors,focus,move,pick}:{vectors:Vec[],focus:Focus,move:(i:number,v:Vec)=>void,pick:(i:number)=>void}){
  const {turn,angle,projection}=measure(vectors[0],vectors[1])
  const [ax,ay]=point(vectors[0])
  const [px,py]=point(projection??[0,0])
  const radius=(v:Vec)=>point(v).map(t=>t*34/Math.hypot(...point(v)))
  const arc=focus==='angle'||focus==='cos'
  const shadow=focus==='dot'||focus==='cos'
  function drag(e:React.PointerEvent<SVGCircleElement>,i:number){
    const svg=e.currentTarget.ownerSVGElement!
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
    const snap=(n:number)=>Math.max(-5,Math.min(5,Math.round(n/40)))
    move(i,[snap(p.x),snap(-p.y)])
  }
  return <svg style={{touchAction:"none"}} viewBox="-256 -256 512 512" aria-label="Coordinate plane with draggable vector tips">
    {ticks.map(t=><g key={t} stroke={t?'#22384e':'#64829b'}>
      <path d={`M-220 ${40*t}h440 M${40*t} -220v440`}/>
      {t!==0&&<g stroke="none" fill="#90a8bc" fontSize="12" textAnchor="middle">
        <text x={40*t} y="17">{t}</text><text x="-14" y={-40*t+4}>{t}</text>
      </g>}
    </g>)}
    <g fill="#adc4d9"><text x="230" y="5">x</text><text y="-230">y</text></g>
    {projection&&<g stroke={shadow?gold:'#729fff'}>
      <path d={`M${ax} ${ay}L${px} ${py} L0 0`} strokeDasharray="5 4" fill="none" strokeWidth="2"/>
      <path d={`M0 0L${px} ${py}`} strokeWidth={shadow?16:11} opacity=".48"/>
      <circle cx={px} cy={py} r="6" fill="#729fff"/>
    </g>}
    {angle!==null&&<path d={`M0 0 L${radius(vectors[0])} A34 34 0 0 ${turn<0?1:0} ${radius(vectors[1])}Z`}
      fill={gold} fillOpacity={arc?.42:.13} stroke={gold} strokeWidth={arc?3:1}/>}
    {vectors.map((v,i)=>{
      const [x,y]=point(v), name=i?'b':'a', color=colors[i]
      return <g key={name}>
        {['x','y'].map((axis,j)=>{
          const active=focus===name+axis
          return <path key={axis} d={j?`M${x} 0V${y}`:`M0 0H${x}`} stroke={active?gold:color}
            strokeWidth={active?10:2} strokeDasharray={active?'':'4 4'} opacity={active?.85:.65}/>
        })}
        <g transform={`rotate(${Math.atan2(y,x)*180/Math.PI})`}>
          <path d={`M0 0H${Math.hypot(x,y)}`} stroke={focus===name?gold:color} strokeWidth={focus===name?7:3}/>
          {(x!==0||y!==0)&&<path d={`M${Math.hypot(x,y)} 0l-17 -7v14Z`} fill={color}/>}
        </g>
        <circle cx={x} cy={y} r="12" stroke={color} fill={color} fillOpacity=".17"/>
        <text x={x+15} y={y+(i?22:-13)} fill={color} fontWeight="bold" fontSize="19">{name}</text>
        <circle aria-label={'Drag '+name} cx={x} cy={y} r="21" stroke="transparent" strokeWidth="28" vectorEffect="non-scaling-stroke" fill="transparent" style={{touchAction:'none',cursor:'grab'}}
          onPointerDown={e=>{pick(i);e.currentTarget.setPointerCapture(e.pointerId)}}
          onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))drag(e,i)}}/>
      </g>
    })}
  </svg>
}

export function VectorLab(){return <Activities title="Vectors and dot products" items={{'Movement and alignment':Walk}}/>}
function Walk(){
  const {guided,complete}=useGuide()
  const [prior,remember]=useState(initial)
  const before=measure(prior[0],prior[1])
  const [geometry,view]=useState(false)
  const [vectors,set]=useState(initial), [focus,select]=useState<string>('ax')
  const [mode,choose]=useState(0), [target,aim]=useState(6)
  const [version,restart]=useState(0), [checked,check]=useState(false)
  const [[x,y],[u,v]]=vectors, m=measure(vectors[0],vectors[1])
  const result=challenge(mode,target,m)
  const angle=m.angle===null?'undefined':fmt(m.angle)+'°'
  function move(i:number,p:Vec){
    if(p.every((v,j)=>vectors[i][j]===v))return
    remember(vectors)
    const both=p.every((v,j)=>vectors[i][j]!==v)
    select(geometry?'angle':both?'dot':(i?'b':'a')+(p[0]!==vectors[i][0]?'x':'y'))
    set(old=>old.map((q,j)=>i===j?p:q));check(false)
  }
  function pick(i:number){view(true);select(i?'b':'a')}
  function reset(){remember(initial);set(initial);restart(version+1);check(false);select('ax');view(false)}
  const tasks=['Move either tip. Then choose a challenge above.','Make the dot product zero.','Make the dot product positive.','Make the dot product negative.',`Make the dot product exactly ${target}.`,'Build a right angle with two nonzero arrows.']
  const hints=[
    ['','Try turning one arrow sideways to the other.','Point both arrows roughly the same way.','Point the arrows away from each other.','Use a horizontal arrow to eliminate the y term.','Rotate one direction by a quarter turn.'][mode],
    ['','Make the x and y products cancel.','Keep the angle below 90°.','Make the angle greater than 90°.','With a = (2, 0), the product is twice the x component of b.','Turn (x, y) into (−y, x) so the products cancel.'][mode],
    'Set a = (2, 0) and b = ('+[0,0,2,-2,target/2,0][mode]+', 3).'
  ]
  return <>
    <div className="vl-panel">
      <div className="row"><b>Walks a and b · one block per grid step</b><button onClick={reset}>Reset</button></div>
      <Plane vectors={vectors} focus={focus} move={move} pick={pick}/>
      <div className="row">{vectors.map((p,i)=><button key={i} aria-pressed={focus===(i?'b':'a')} onClick={()=>pick(i)}>Inspect {i?'b':'a'} · ({p.join(', ')})</button>)}</div>
      <div className="row">{vectors.map(([a,b],i)=><strong key={i} style={{color:colors[i]}}>{i?'b':'a'} = ({a}, {b})</strong>)}<strong style={{color:gold}}>θ = {angle}</strong></div>
      <div style={{color:'#90b4ff'}}>● Projection of a onto b {m.projection?'= ('+m.projection.map(fmt).join(', ')+')':'undefined for zero b'}</div>
      <div className="lab-fields">{vectors.map((vec,i)=>vec.map((value,j)=>{
        const id=(i?'b':'a')+(j?'y':'x')
        return <label key={id} className={focus===id?'cue':''}>{id} · blocks<input aria-label={id+' blocks'} type="number" min="-5" max="5" value={value} onFocus={()=>{view(false);select(id)}} onChange={e=>{const t=Math.max(-5,Math.min(5,Math.round(+e.target.value)));move(i,j?[vec[0],t]:[t,vec[1]])}}/></label>
      }))}</div>
    </div>
    <div className="vl-stack">
      <Equation focus={focus} select={select} terms={{
        ax:['a_x',x,notes.ax,colors[0]],ay:['a_y',y,notes.ay,colors[0]],bx:['b_x',u,notes.bx,colors[1]],by:['b_y',v,notes.by,colors[1]],
        dot:['a \\cdot b',m.dot,notes.dot,gold],angle:['\\theta',angle,notes.angle,gold],
        a:['|a|',fmt(m.a),notes.a,colors[0]],b:['|b|',fmt(m.b),notes.b,colors[1]],cos:['\\cos','cos',notes.cos],
        times:['×','×','Multiply movements on the same axis. Matching signs add alignment, opposite signs subtract it.'],
        plus:['+','+','Combine horizontal and vertical contributions. Equal opposite products cancel.']
      }} formula={geometry?'@dot = @a @b @cos(@angle)':'@dot = @ax @times @bx @plus @ay @times @by'}
       live={geometry?m.angle===null?'Angle undefined for a zero-length walk':'a · b ≈ @a × @b × @cos(@angle)':'a · b = (@ax @times @bx) @plus (@ay @times @by)'}
       result={geometry?'a · b ≈ '+fmt(m.geometric):`a · b = ${x*u} + (${y*v}) = ${m.dot}`}
       observe={`Horizontal ${prior[0][0]*prior[1][0]} → ${x*u}, vertical ${prior[0][1]*prior[1][1]} → ${y*v}. ${m.angle===null?'A zero-length walk has no heading.':m.dot===0?'At 90° there is no forward component.':m.dot>0?'Positive means some movement along b.':'Negative means some movement against b.'} ${before.dot!==m.dot?'Total changed by '+(m.dot-before.dot)+'.':''}`}/>
      <div className="row"><button aria-pressed={!geometry} onClick={()=>{view(false);select('ax')}}>Components</button><button aria-pressed={geometry} onClick={()=>{view(true);select('angle')}}>Lengths and angle</button></div>
      <Lens label="Dot product" value={m.dot} unit="blocks²" help="Dot product">
       <div className="compare-math"><div><strong>Componentwise</strong>[{x*u}, {y*v}] keeps the two contributions.</div>
       <div><strong>Combined</strong>{x*u} + ({y*v}) = {m.dot} measures overall alignment.</div></div>
       {m.angle===null?'A zero vector has no direction. Zero product alone does not prove a right angle.':'At a right angle the components cancel or both vanish.'}
      </Lens>
      {guided&&<>      <div className="vl-panel">
        <label>Experiment<select value={mode} onChange={e=>{const t=+e.target.value;choose(t);aim(2*(1+Math.floor(Math.random()*5)));reset();if(t===2){const start:Vec[]=[[4,1],[-2,3]];set(start);remember(start)}}}>
          {modes.map((label,i)=><option key={label} value={i}>{i?label:'Explore first'}{hasGoal(label)?' ✓':''}</option>)}
        </select></label>
        <p>{tasks[mode]}</p>
        {mode>0&&<>
          <div className="row"><button className="vl-check" onClick={()=>{check(true);if(result.ok){saveGoal(modes[mode]);complete()}}}>Check answer</button>
          <Hints key={version} steps={hints}/></div>
          {checked&&<p role="status"><b>{result.ok?'Correct.':'Try again.'}</b> {result.reason}</p>}
        </>}
      </div></>}
    </div>
    </>
}
