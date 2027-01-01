import {useElementary} from './Elementary'
import {useDraft,useScope,useStage,GuideScreens} from './Screen'
import {useState} from 'react'
import {indices} from './arrayModel'
import {backward,bowl,evaluate,Formula,operators,radius,thermalBowl} from './graphMath'
import {Lens,usePrior} from './MathLens'
import {Options,Play,NumberLine,fmtCell as f} from './VisualMath'

const display=(x:number)=>!Number.isFinite(x)?'undefined':Math.abs(x)>1e5||Math.abs(x)<.0001&&x!==0?x.toExponential(3):f(x)
const title=(i:number)=>i<2?['x','y'][i]:'v'+(i-1)
function formula(node:Formula,python=false){
 const {op,left,right}=node,a=title(left),b=title(right)
 if(op==='square')return a+(python?'**2':'²')
 if(op==='exp'||op==='ln')return (python?op==='ln'?'jnp.log':'jnp.exp':op)+'('+a+')'
 return a+' '+(python?op==='×'?'*':op==='−'?'-':op:op)+' '+b
}
function Reverse({values,nodes,focus}){
 const [step,seek]=useState(0)
 const trace=backward(values,nodes)
 const {from,incoming,edges,gradients}=trace[step]
 return <details><summary>Walk backward from the result</summary>
 <p>Forward → calculate values. Backward ← ask how sensitive the final answer is to each value. Start with 1 because changing the output itself by one unit changes it by one.</p>
 <Play at={step} total={trace.length} seek={k=>{seek(k);focus(trace[k].from)}}/>
 <p><b>{title(from)} = {formula(nodes[from-2])}</b> sends sensitivity {display(incoming)} back along each input. Multiply by the local slope, then add any earlier contribution.</p>
 {edges.map(({to,factor,before,after},j)=><button key={j} onClick={()=>focus(to)}>{title(to)} ← {title(from)} · {display(before)} + ({display(incoming)}) × ({display(factor)}) = {display(after)}</button>)}
 <p aria-live="polite">{step===trace.length-1?'Final':'Accumulated so far'} · ∂output/∂x = {display(gradients[0])}, ∂output/∂y = {display(gradients[1])}.</p>
 <p>Use the same input twice in a product. Two paths contribute to one slope. Dropping either would give the wrong derivative.</p>
 </details>
}
export function GradientBench({initial=0}:{initial?:number}={}){
 const [x,setX]=useDraft('GradientBench.x',1),[y,setY]=useDraft('GradientBench.y',1),[temp,heat]=useDraft('GradientBench.temp',1)
 const [nodes,store]=useDraft<Formula[]>('GradientBench.nodes',bowl),[i,focus]=useDraft('GradientBench.i',4),[view,change]=useDraft('GradientBench.view',initial)
 const values=evaluate(x,y,nodes)
 const chosen=values[i],node=nodes[i-2],last=values.at(-1)
 const point=thermalBowl(x,y,temp)
 const old=usePrior({x,y,temp,nodes})
 const prev=old&&evaluate(old.x,old.y,old.nodes).at(-1)
 const previousPoint=old&&thermalBowl(old.x,old.y,old.temp)
 useElementary(view===2?'autodiff':view===1?'energy':'decisions',view===2?
  'At ('+x+', '+y+'), '+title(i)+' holds '+display(chosen.v)+'. Its slopes for x and y are '+display(chosen.dx)+' and '+display(chosen.dy)+'. Follow each path, multiplying slopes along it. Add paths where they meet. Final value '+(prev?display(prev.v)+' → ':'')+display(last.v)+'.':
  (old?'From ('+old.x+', '+old.y+') to ('+x+', '+y+'). ':'')+'Height = ('+x+')² + ('+y+')² ≈ '+display(point.energy)+'. '+(view===1?'At temperature '+temp+', density is '+display(point.density)+'. Heating spreads the chance over more places. The lowest spot stays at zero.':'Hold y still and the slope along x is '+display(2*x)+'. Hold x still and the slope along y is '+display(2*y)+'. A small step against these slopes helps when you are away from zero.'))
 const convert=(v:number)=>165+v*47
 function pick(e:React.PointerEvent<SVGSVGElement>){
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse())
  const snap=(v:number)=>Math.min(3,Math.max(-3,Math.round((v-165)/4.7)/10))
  setX(snap(p.x));setY(-snap(p.y))
 }
 const contour=(<svg className="vm-plane" viewBox="0 0 330 330" role="img" aria-label="Equal-energy circles, selected location and direction of steepest increase" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);pick(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))pick(e)}}>
 {indices(48).reverse().map(j=>{
 const r=(j+1)/10
 return <circle key={j} cx="165" cy="165" r={47*r} fill="none" stroke="var(--accent)" strokeWidth={view?4.8:j%5===4?1:0} strokeOpacity={view?Math.exp(-r*r/temp):.4}/>
 })}
 <path d="M0 165H330 M165 0V330" stroke="currentColor"/>
 <text fill="currentColor" x="312" y="159">x</text><text fill="currentColor" x="173" y="14">y</text>
 <circle cx="165" cy="165" r={47*radius(x,y)} fill="none" stroke="var(--gold)" strokeWidth={2}/>
 <g transform={'translate('+convert(x)+' '+convert(-y)+') rotate('+(-Math.atan2(y,x)*180/Math.PI)+')'}>
 {radius(x,y)>0&&<path d="M0 0H21 M15 -5L21 0L15 5" fill="none" stroke="currentColor" strokeWidth={3}/>}
 <circle r={6} fill="var(--gold)" stroke="currentColor"/></g></svg>)
 const scope=useScope(),stage=useStage()
 if(scope&&stage!==1){
  const graph=view===2
  const figure=<div className="s53-figure">
   {graph?<div className="s53-graph">{values.map(({v},j)=><button key={j} aria-pressed={i===j} onClick={()=>focus(j)}>{j>1?formula(nodes[j-2])+' → ':''}{title(j)} = {display(v)}</button>)}</div>:contour}
   <p>{graph?'Read each expression from its inputs to the value on the right.':('x = '+x+' across · y = '+y+' up. '+(radius(x,y)?'The arrow points uphill, perpendicular to the gold circle of equal loss.':'At the center both slopes are zero.'))}</p>
   <NumberLine label="Horizontal miss x" min={-3} max={3} value={x} set={setX}/>
   <NumberLine label="Vertical miss y" min={-3} max={3} value={y} set={setY}/>
  </div>
  return <GuideScreens data={{figure,
   title:graph?'How does each input affect the output?':'Which way does error grow fastest?',
   intro:'Move a little to the right and check how fast the result changes. Now move up instead. Together these two slopes form a pair called the gradient.',
   why:'Loss is the cost we want to lower. On a smooth hill, a nonzero gradient points uphill. A small enough step the other way lowers the cost.',
   entries:[['Inputs',x+', '+y],['Result',display(graph?last.v:point.energy)],['Gradient',graph?display(last.dx)+', '+display(last.dy):f(2*x)+', '+f(2*y)]],
   values:graph?values.map(v=>display(v.v)):[x,y,f(x*x),f(y*y)],columns:2,
   steps:graph?[...nodes.map((n,k)=>title(k+2)+' = '+formula(n)+' ≈ '+display(values[k+2].v)),'Multiply the slopes along each path, then add the contributions for each input. Final gradient ('+display(last.dx)+', '+display(last.dy)+').']:
    ['Square each miss · '+f(x*x)+' and '+f(y*y),'Energy = '+f(point.energy),'Hold y fixed · 2x = '+f(2*x),'Hold x fixed · 2y = '+f(2*y),...(view===1?['Density at T = '+temp+' is '+display(point.density)]:[])],
   impact:'A slope measured while holding the other input still is a partial derivative. If both slopes are zero, check the costs nearby. A flat spot could be a peak.',
   task:{question:'A different loss has gradient (2, −1). Which small move is steepest downhill?',choices:['Right and down (2, −1)','Left and up (−2, 1)','Along (1, 2)'],answer:1,why:'Reverse both signs. The uphill direction (2, −1) becomes (−2, 1). A small step in that direction gives the steepest drop.',hint:'An increasing x raises loss. Increasing y lowers it.'}
  }}/>
 }
 function edit(index:number,node:Formula){
  store(nodes.map((v,k)=>k===index?node:v));focus(index+2)
 }
 return <section className="vm"><h3>What if two inputs can move?</h3>
 <p>A measuring head misses its target by x units horizontally and y vertically. Give large misses extra weight by squaring each distance. Which direction makes the error grow fastest?</p>
 <Options label="Two variables" items={['Contour map','Probability density','Edit calculation']} current={view} onPick={change}/>
 <div className="vm-split"><div>
 {view!==2?contour:
 <>
 <p>Build a computation from earlier values. Each row consumes its inputs and produces one scalar, shape (). Edit a row or add a new operation.</p>
 <div className="vm-play">{values.map(({v},j)=><button key={j} aria-pressed={i===j} onClick={()=>focus(j)}>{title(j)} = {j>1?formula(nodes[j-2])+' = ':''}{display(v)}</button>)}</div>
 {node&&<div className="vm-play"><select aria-label="Operator" value={node.op} onChange={e=>edit(i-2,{...node,op:e.target.value as Formula['op']})}>{operators.map(op=><option key={op}>{op}</option>)}</select>
 {(['left','right'] as const).map(side=>side==='right'&&operators.indexOf(node.op)>2?null:<select key={side} aria-label={side+' input'} value={node[side]} onChange={e=>edit(i-2,{...node,[side]:+e.target.value})}>{indices(i).map(j=><option key={j} value={j}>{title(j)}</option>)}</select>)}</div>}
 <Play at={i} total={values.length} seek={focus}/>
 <button disabled={nodes.length>=12} onClick={()=>{store([...nodes,{left:values.length-1,right:0,op:'+'}]);focus(values.length)}}>Append operation</button>
 <button disabled={nodes.length===1} onClick={()=>{store(nodes.slice(0,-1));focus(values.length-2)}}>Remove last</button>
 <button onClick={()=>{store(bowl);focus(4)}}>Restore squared distance</button>
 </>}
 <NumberLine label="Horizontal x" min={-3} max={3} value={x} set={setX}/>
 <NumberLine label="Vertical y" min={-3} max={3} value={y} set={setY}/>
 </div><div className="vm-side">
 {view!==2?<>
 <h3>Equal errors form circles</h3>
 <p className="vm-result">E = ({x})² + ({y})² = {f(point.energy)}</p>
 <p>Drag around the gold circle. Different pairs can have the same total. Crossing circles changes the total. The map always uses squared distance, even if you edit the separate calculation.</p>
 <Lens label="Local slopes" value={'('+f(2*x)+', '+f(2*y)+')'} shape={[2]} help="Gradient">
 Freeze y. The horizontal slope is 2x = {f(2*x)}. Freeze x instead. The vertical slope is 2y = {f(2*y)}. Together they form the gradient ({f(2*x)}, {f(2*y)}).
 {old&&(x!==old.x||y!==old.y)&&<p role="status">({old.x}, {old.y}) → ({x}, {y}). The squared contributions changed by {f(x*x-old.x*old.x)} and {f(y*y-old.y*old.y)}. Total error {f(previousPoint.energy)} → {f(point.energy)}. The target stays at zero.</p>}
 </Lens>
 <p>{radius(x,y)?'The short arrow shows its direction, perpendicular to the circle. The opposite direction reduces error for a sufficiently small step.':'At the center the gradient vanishes. Moving away in any direction increases the squared distance.'}</p>
 {view===1&&<>
 <Options label="Temperature" current={[.5,1,2].indexOf(temp)} items={['T = 0.5','T = 1','T = 2']} onPick={v=>heat([.5,1,2][v])}/>
 <p>Assume a continuous model over the whole plane with weight exp(−E/T). Dividing by the total integral πT gives density per square unit. T controls spread.</p>
 <p className="vm-result">p(x,y) ≈ {display(point.density)}</p>
 {old&&old.temp!==temp&&<p>Temperature {old.temp} → {temp} leaves E fixed. Density here changes from {display(previousPoint.density)} to {display(point.density)}. Both the weight and its divisor depend on T. Total probability stays one.</p>}
 <p>Shading compares density with the peak at this T. Heating spreads probability without moving the minimum. One exact point has zero area.</p></>}
 </>:<>
 <h3>Trace the derivative</h3>
 <Lens label={title(i)} value={display(chosen.v)} shape={[]} help="Gradient">
 Horizontal slope {display(chosen.dx)}, vertical slope {display(chosen.dy)}.
 {node&&<p>{formula(node)} uses {display(values[node.left].v)}{operators.indexOf(node.op)<3?' and '+display(values[node.right].v):''}. Later steps only depend on this value if they use its output.</p>}
 {prev&&<p>Final value {display(prev.v)} → {display(last.v)}. Slopes ({display(prev.dx)}, {display(prev.dy)}) → ({display(last.dx)}, {display(last.dy)}).</p>}
 </Lens>
 {node&&<p>{node.op==='square'?'Multiply each incoming slope by twice the input, '+display(2*values[node.left].v)+'.':node.op==='×'?'Each input slope is scaled by the other input. Add both contributions.':node.op==='ln'?'Divide each incoming slope by the positive input.':node.op==='exp'?'Multiply each incoming slope by the exponential output.':'Apply the same addition or subtraction to the incoming slopes.'}</p>}
 <p className="vm-result">Final gradient ({display(last.dx)}, {display(last.dy)})</p>
 {values.every(v=>[v.dx,v.dy,v.v].every(Number.isFinite))&&<Reverse key={JSON.stringify(nodes)} {...{values,nodes,focus}}/>}
 {values.some(v=>![v.dx,v.dy,v.v].every(Number.isFinite))?<p role="alert">Check for nonpositive logarithms or numerical overflow. Reduce the input or undo the last operation.</p>:
 <details><summary>Compare with JAX automatic differentiation</summary><pre>{'import jax, jax.numpy as jnp\ndef cost(x, y):\n'+nodes.map((n,k)=>'    '+title(k+2)+' = '+formula(n,true)).join('\n')+'\n    return '+title(values.length-1)+'\nprint(jax.grad(cost, (0,1))('+x.toFixed(1)+', '+y.toFixed(1)+'))'}</pre>
 <p>Browser arithmetic carries both slopes forward. JAX grad accumulates contributions backward. Small rounding differences are possible.</p></details>}
 </>}
 </div></div></section>
}
