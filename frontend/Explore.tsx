import {useElementary} from './Elementary'
import {useState} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {ArrayBench} from './ArrayBench'
import {ProductsBench} from './ProductsBench'
import {Transform,Curve} from './CoordinateLab'
import {GradientBench} from './GradientBench'
import {DistributionBench,NetworkBench} from './DistributionBench'
import {Edit,Grid,Options,fmtCell as f} from './VisualMath'
import {Help} from './MathLens'
import {address,coords,indices,nested,permute,replace,reshape,shapeText,tensor} from './arrayModel'
import {matrixFacts,rareBatch} from './exploreModel'
import './explore.css'

function Rearrange(){
 const [a,set]=useState(()=>tensor([2,2,2,3])),[i,pick]=useState(4),[mode,change]=useState(0)
 const x=coords(a.shape,i),station=x[0],day=x[1],start=12*station+6*day
 const axes=[0,1,3,2],swap=permute(a,axes)
 const shape=mode===0?[4,6]:mode===1?swap.out.shape:[4,5]
 const out=mode===0?reshape(a,shape):mode===1?swap.out:null
 const output=mode===0?i:swap.ids.indexOf(i),y=coords(shape,mode===2?0:output)
 const page=(s:number[])=>tensor(s,a.data.slice(start,start+6))
 const displayed=mode===1?tensor([3,2],swap.out.data.slice(start,start+6)):out
 return <section className="vm"><h3>Can we change a table without moving a reading?</h3>
 <p>Two stations, two days, two shifts and three thermometers make 24 readings. Four axes need four indices. Choose a station and day to take a flat page from the stack.</p>
 <Options label="Station" items={['Station 0','Station 1']} current={station} onPick={k=>pick(i%12+12*k)}/>
 <Options label="Day" items={['Day 0','Day 1']} current={day} onPick={k=>pick(i+6*(k-day))}/>
 <Options label="Layout" items={['Reshape (4, 6)','Swap last axes','Try (4, 5)']} current={mode} onPick={change}/>
 <div className="vm-split"><div>
 <Grid t={page([2,3])} name={'A['+station+', '+day+', :, :]'} selected={i-start} pick={j=>pick(start+j)}/>
 <Edit label={'A'+address(x)+' °C'} value={a.data[i]} change={v=>set(replace(a,i,v))}/>
 <p>Full shape {shapeText(a.shape)} · the two colons keep every shift and sensor. Flat position {i} counting from zero.</p>
 </div><div className="vm-side">
 {out?<><Grid t={displayed!} name={mode?'B page':'B'} selected={mode?output-start:output} pick={j=>pick(mode?swap.ids[start+j]:j)}/>
 <p className="vm-result">A{address(x)} → B{address(y)} = {a.data[i]} °C</p>
 <p>{mode?'A sensor now chooses a row and a shift chooses a column. Transposition reorders axes.':'Read in flat order. Each station-day fills one row of six readings. Divide the flat position by 6. The quotient selects the row and the remainder selects the column.'} Output shape {shapeText(shape)}. Neither operation averages temperatures.</p></>:
 <p role="alert">4 × 5 gives only 20 slots. Four readings have nowhere to go. Use 4 × 6 or decide explicitly which observations to discard.</p>}
 </div></div>
 {out&&<details><summary>Run the same indexing with NumPy and JAX</summary><pre>{'import numpy as np\nimport jax.numpy as jnp\nfor xp in (np, jnp):\n    A = xp.array('+nested(a)+')\n    B = A.'+(mode?'transpose(0,1,3,2)':'reshape(4,6)')+'\n    print(B.shape, B'+address(y)+')'}</pre></details>}
 <Help start="Tensor"/></section>
}

function MatrixLab(){
 const [m,set]=useState(tensor([2,2],[2,1,1,2])),[i,pick]=useState(1)
 const [v,move]=useState([2,1]),[axis,choose]=useState(0),[scale,dilate]=useState(1)
 const {det,inverse,lines}=matrixFacts(m.data),[a,b,c,d]=m.data
 const [x,y]=v,[u,w]=[a*x+b*y,c*x+d*y],norm=Math.hypot(x,y)
 const bound=Math.max(3,...[x,y,u,w].map(Math.abs)),k=120/bound
 const xy=(p:number[])=>'('+p.map(f).join(', ')+')'
 return <section className="vm"><h3>Can we recover the original position?</h3>
 <p>A scanner maps a point v to a reading Mv. Change the matrix so two different points could give the same reading. The grid uses equal units on both axes.</p>
 <div className="vm-split"><div>
 <Grid t={m} name="M" selected={i} pick={pick}/>
 <Edit label={'M'+address(coords([2,2],i))} value={m.data[i]} min={-4} max={4} change={n=>set(replace(m,i,n))}/>
 <Options items={['Identity','Collapse','Stretch','Quarter turn']} label="Maps" current={-1} onPick={j=>set(tensor([2,2],[[1,0,0,1],[1,2,2,4],[2,1,1,2],[0,-1,1,0]][j]))}/>
 <Options items={['x','y']} label="Coordinate" current={axis} onPick={choose}/>
 <Edit label={'Point '+['x','y'][axis]} value={v[axis]} min={-4} max={4} change={n=>move(v.map((t,j)=>j===axis?n:t))}/>
 <p>Row 0 · {a} × {x} + {b} × {y} = {u}<br/>Row 1 · {c} × {x} + {d} × {y} = {w}</p>
 </div><div className="vm-side">
 <svg viewBox="0 0 300 300" className="map-diagram" role="img" aria-label={'Original '+xy(v)+' and mapped position '+xy([u,w])}>
 <g transform="translate(150 150)"><path stroke="currentColor" opacity=".4" d="M-140 0H140 M0 -140V140"/>
 <polygon points={[[0,0],[a,c],[a+b,c+d],[b,d]].map(([j,l])=>j*k+','+(-l*k)).join(' ')} fill="var(--wash)" stroke="var(--accent)"/>
 {lines.map(({u:[r,s]},j)=><line key={j} x1={-140*r} y1={140*s} x2={140*r} y2={-140*s} stroke="currentColor" strokeDasharray="4 5"/>)}
 {[[x,y],[u,w]].map(([r,s],j)=><g key={j} stroke={j?'var(--gold)':'var(--accent)'} strokeWidth={j?3:5}><line x2={k*r} y2={-k*s}/><circle cx={k*r} cy={-k*s} r={j?3:6} fill="var(--paper)"/></g>)}</g></svg>
 <p>Teal v {xy(v)} → amber Mv {xy([u,w])}. Axes run from −{bound} to {bound}. The shaded unit square becomes a parallelogram.</p>
 <p className="vm-result">det M = {a} × {d} − {b} × {c} = {det}</p>
 <p>{inverse?'Area scales by '+Math.abs(det)+(det<0?' and orientation flips.':'.')+' Apply the inverse to undo the map.':'Zero area. A whole direction was lost. No inverse can tell those inputs apart.'}</p>
 {inverse&&<p>M⁻¹ = [{xy(inverse.slice(0,2))}, {xy(inverse.slice(2))}]</p>}
 </div></div>
 <details><summary>Which directions stay on their line?</summary><p>A nonzero vector e is an eigenvector when Me = λe. The number λ scales the arrow. A negative value reverses it. The dashed lines show examples.</p>
 {lines.length?lines.map(l=><p key={l.lambda}>λ ≈ {f(l.lambda)} · e ≈ {xy(l.u)} · Me ≈ {xy(l.u.map(t=>t*l.lambda))}. {l.any&&'Every direction works for this map.'}</p>):<p>A rotation can turn every arrow off its original line. There is no real eigenvector here.</p>}
 <p>To find these scales, solve det(M − λI) = 0. Subtract λ on both diagonal entries. The resulting map must send some nonzero vector to zero.</p></details>
 <details><summary>Length, scaling and the displacement</summary>
 <p>Length √({x*x} + {y*y}) ≈ {f(norm)}. {norm?'Divide both entries by that length for a unit arrow '+xy(v.map(t=>t/norm))+'.':'Zero has no direction to normalize.'}</p>
 <Edit label="Scale" value={scale} min={-3} max={3} change={dilate}/>
 <p>{scale}v = {xy(v.map(t=>scale*t))}. Moving from v to Mv adds the displacement Mv − v = {xy([u-x,w-y])}. Adding it back gives {xy(v)} + {xy([u-x,w-y])} = {xy([u,w])}.</p></details></section>
}

function Sampling(){
 const [q,set]=useState(0),[n,budget]=useState(100),[seed,change]=useState(37),[j,inspect]=useState(0)
 const p=.02,proposal=[.02,.1,.5][q],{rows,hits,ordinary,se,directSE}=rareBatch(seed,n,p,proposal)
 const end=rows.at(-1)!,row=rows[j],pct=(v:number)=>f(v*100)+'%'
 return <section className="vm"><h3>How can we study a rare shutdown?</h3>
 <p>The test model shuts down on 2% of days. We know the answer here so we can check the method. In a larger system we might know each path’s weight but be unable to sum all failure paths.</p>
 <Options label="Simulation proposal" items={['Ordinary 2%','Stress 10%','Stress 50%']} current={q} onPick={set}/>
 <Options label="Days" items={['100','1,000','10,000']} current={[100,1000,10000].indexOf(n)} onPick={k=>{budget([100,1000,10000][k]);inspect(0)}}/>
 <Edit label="Seed" min={0} max={999} value={seed} change={change}/>
 <div className="vm-split"><div><svg className="series" viewBox="0 0 340 198" role="img" aria-label="Running estimates compared with two percent">
 <text x="2" y="15">10%</text><text x="6" y="173">0%</text><path d="M36 12V170H333 M36 138.4H333" fill="none" stroke="currentColor" strokeDasharray="3 3"/>
 {(['ordinary','estimate'] as const).map((name,z)=><polyline key={name} stroke={z?'var(--accent)':'var(--gold)'} strokeWidth="2" fill="none" points={rows.map((r,i)=>i%Math.ceil(n/600)===0||i===n-1?(36+i/(n-1)*297)+','+(170-Math.min(.1,r[name])*1580):'').join(' ')}/>)}
 <line x1={36+297*j/(n-1)} x2={36+297*j/(n-1)} y1="12" y2="170" stroke="currentColor"/>
 <text x="36" y="192">1</text><text x="328" y="192" textAnchor="end">{n} trials</text></svg>
 <p>Amber ordinary {pct(end.ordinary)} · teal weighted {pct(end.estimate)}. Dashed target 2%. Values above 10% clip at the top. Curves coincide at the ordinary setting.</p>
 <label>Inspect trial {j+1}<input type="range" min={0} max={n-1} value={j} onChange={e=>inspect(+e.target.value)}/></label>
 <p>Uniform draw {f(row.u)} {row.u<proposal?'falls below':'meets or exceeds'} {proposal}. Contribution {row.u<proposal?f(p/proposal):0}. Weighted average through this trial {pct(row.estimate)}.</p></div>
 <div className="vm-side"><h3>Reweight the oversampled days</h3>
 <p>{ordinary} ordinary shutdowns. Under stress, {hits} of {n} days fail. The raw rate {pct(hits/n)} estimates the artificial rate. Give each failure its original probability divided by its new probability. A success contributes zero to this event.</p>
 <p className="vm-result">({hits} × {p} / {proposal}) / {n} = {f(end.estimate)}</p>
 <p>Across independent batches, standard error falls from {pct(directSE)} to {pct(se)} with this proposal, or stays equal for ordinary sampling. The two curves share each uniform draw for comparison. A single batch can still be farther from the target.</p>
 <details><summary>Why the weight works</summary><p>With proposal probability q, the expected contribution is q × p/q + (1 − q) × 0 = p. Its variance is p²(1/q − 1). Divide by n and take a square root for the standard error. Every failure path needs a positive chance of being sampled. Bad weights can increase variance.</p></details>
 <Link to="/laboratory?view=3">Inspect full histories and intervals →</Link></div></div>
 <p>Here a trial starts fresh. A Markov chain instead draws from its current state. Correlated draws need a different uncertainty calculation.</p>
 <Link to="/laboratory?view=2">Transitions</Link> · <Link to="/laboratory?view=4">Dependent sampling and MCMC</Link></section>
}

const tools=['arrays','linear','calculus','probability','evidence','sampling','graph']
const titles=['Arrays and tensors','Linear algebra','Calculus','Probability','Bayesian inference','Monte Carlo','Computation graph']
const lessons=['arrays','matrices','tangent','moments','bayes','convergence','autodiff']
const modes=[['Objects and operations','Rearrange four axes'],['Map a point','Multiply matrices','Dot product','Transform a grid'],['Slopes and limits','Gradients'],['Probability mass','Density'],['Network'],['Sampling'],['Computation graph']]
export default function Explore(){
 const t=Math.max(0,tools.indexOf(new URLSearchParams(useLocation().search).get('tool')||'arrays'))
 const [tabs,set]=useState(tools.map(()=>0)),j=tabs[t]
 useElementary([['arrays','arrays'],['transform','matrices','vectors','transform'],['tangent','direction'],['distributions','uniform'],['network'],['simulation'],['autodiff']][t][j])
 const panel=[
 [<ArrayBench/>,<Rearrange/>],[<MatrixLab/>,<ProductsBench/>,<ProductsBench dot/>,<Transform/>],
 [<Curve/>,<GradientBench/>],[<DistributionBench/>,<DistributionBench density/>],[<NetworkBench/>],[<Sampling/>],[<GradientBench initial={2}/>]
 ][t][j]
 return <main className="journey studio">
 <div className="toolrail"><label>Explore <select value={t} aria-label="Mathematical laboratory" onChange={e=>location.hash='/explore?tool='+tools[+e.target.value]}>{titles.map((title,k)=><option key={title} value={k}>{title}</option>)}</select></label>
 <Link to={'/'+lessons[t]}>Worked reference →</Link></div>
 {modes[t].length>1&&<Options items={modes[t]} label="Investigation" current={j} onPick={k=>set(tabs.map((n,i)=>i===t?k:n))}/>}
 <div key={t+'-'+j}>{panel}</div>
 {(t!==0||j!==0)&&<Link className="challengeJump" to={'/challenge?set='+['arrays','linear','calculus','distributions','inference','simulation','compute'][t]}>Test your understanding →</Link>}
 <Link to="/models">Build a probability model</Link> · <Link to="/laboratory">Equipment study</Link> · <Link to="/sandbox">Original simulation sandbox</Link>
 </main>
}
