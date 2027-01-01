import {useElementary} from './Elementary'
import {useDraft,useScope,useStage,GuideScreens} from './Screen'
import {ReactNode} from 'react'
import {indices,multiply,replace,tensor} from './arrayModel'
import {ChangeNote,Edit,Grid,Options,NumberLine,fmtCell as f,slot} from './VisualMath'
import {Lens,usePrior} from './MathLens'
import {curveChange,curvePoint} from './foundationFeedback'

type Point=[number,number]
const xy=([x,y]:Point)=>[180+x*27,180-y*27]
const poly=(p:Point[])=>p.map(v=>xy(v).join(',')).join(' ')
function Plane({children,name,pick}:{children:ReactNode,name:string,pick:(x:number,y:number)=>void}){
 function move(e:React.PointerEvent<SVGSVGElement>){
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse())
  pick((p.x-180)/27,(180-p.y)/27)
 }
 return <svg viewBox="0 0 360 360" role="img" aria-label={name} className="vm-plane"
 onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);move(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))move(e)}}>
 {indices(13).map(i=><g key={i} stroke="currentColor" opacity={i===6?.55:.11}>
 <path d={'M'+(18+i*27)+' 0v360 M0 '+(18+i*27)+'h360'}/></g>)}
 {[-5,-2,2,5].map(i=><g key={i} fill="currentColor" fontSize={16}><text textAnchor="middle" x={180+i*27} y="197">{i}</text><text textAnchor="end" x="174" y={185-i*27}>{i}</text></g>)}
 <text x="342" y="173" fill="currentColor">x</text><text x="187" y="14" fill="currentColor">y</text>
 {children}</svg>
}
function Marker({at,color,label}:{at:Point,color:string,label:string}){
 const [x,y]=xy(at)
 return <g fill={color}><circle cx={x} cy={y} r={6}/><text x={x>314?x-29:x+9} y={y-6} fontSize="15" fontWeight={700}>{label}</text></g>
}

export function Transform(){
 const start=tensor([2,2],[1,1,0,1])
 const [history,save]=useDraft('CoordinateLab.history',[start]),[cell,select]=useDraft('CoordinateLab.cell',1),[p,move]=useDraft<Point>('CoordinateLab.p',[1,2])
 const m=history.at(-1)!
 const transform=([x,y]:Point):Point=>multiply(m,tensor([2,1],[x,y])).out.data as Point
 const q=transform(p)
 const previousPoint=usePrior(p)
 const set=(x:number,y:number)=>move([x,y].map(v=>Math.max(-2,Math.min(2,Math.round(v)))) as Point)
 const basis=cell%2,output=Math.floor(cell/2)
 useElementary('transform','Start at ('+p.join(', ')+'). Row '+output+' controls the new '+['x','y'][output]+' position. '+m.data[output*2]+' × '+p[0]+' + '+m.data[output*2+1]+' × '+p[1]+' = '+q[output]+'. Changing just this row leaves the other position alone.')
 const columns:Point[]=[[m.data[0],m.data[2]],[m.data[1],m.data[3]]]
 const change=(v:number)=>save([...history.slice(-19),replace(m,cell,v)])
 const old=history.at(-2)
 const scope=useScope(),stage=useStage()
 const drawing=(<Plane name="Original grid, mapped grid and images of unit vectors" pick={set}>
 {indices(7).flatMap(k=>[0,1].map(axis=><polyline key={axis+7*k} points={poly((axis?[[k-3,-3],[k-3,3]]:[[-3,k-3],[3,k-3]]).map(x=>transform(x as Point)))} stroke="var(--accent)" opacity=".33" strokeWidth="1.4"/>))}
 {columns.map((v,i)=><g key={i}><polyline points={poly([[0,0],v])} stroke={basis===i?'var(--gold)':'var(--accent)'} strokeWidth="4"/><Marker at={v} color={basis===i?'var(--gold)':'var(--accent)'} label={i?'v':'u'}/></g>)}
 <Marker at={p} color="currentColor" label="P"/><Marker at={q} color="var(--accent)" label="MP"/>
 </Plane>)
 const figure=<div className="s53-figure">{drawing}<p>Move the original point P. The two colored steps u and v are the matrix columns. The image MP = {p[0]}u + {p[1]}v is ({q.join(', ')}). {q.some(v=>Math.abs(v)>6)&&'MP lies beyond this grid.'}</p>
 <Edit label="Point x" value={p[0]} min={-2} max={2} change={v=>set(v,p[1])}/>
 <Edit label="Point y" value={p[1]} min={-2} max={2} change={v=>set(p[0],v)}/></div>
 if(scope&&stage!==1)return <GuideScreens data={{figure,
  title:'Where does a point land?',intro:'Take one step right on the original grid. The first column shows where that step lands. The second does the same for a step up. Combine the two to move any point.',
  why:'A matrix is this table of steps. Applying the same table to every corner can stretch or turn a drawing.',entries:[['Point',p.join(', ')],['Image',q.join(', ')]],values:m.data,columns:2,
  steps:['Input ('+p.join(', ')+')',...q.map((z,i)=>m.data[2*i]+' × '+p[0]+' + '+m.data[2*i+1]+' × '+p[1]+' = '+z),'Destination ('+q.join(', ')+')'],
  impact:'Each row controls one output coordinate. The other coordinate is unaffected by that row.',
  task:{question:'Which input isolates the second column of the map?',choices:['(1, 0)','(0, 1)','(1, 1)'],answer:1,why:'Zero times the first column plus one times the second gives the second.',hint:'Here “isolate” means to use just one column. The first input multiplies the first column. What would make its contribution zero?'}
 }}/>
 return <section className="vm"><h3>Where does a unit step land?</h3>
 <p>Move P across a map. The first column gives the new rightward step u. The second gives the new upward step v. Predict which step will change before editing a column.</p>
 <div className="vm-split"><div>
 {drawing}
 <Edit label="Point x" value={p[0]} min={-2} max={2} change={x=>set(x,p[1])}/>
 <Edit label="Point y" value={p[1]} min={-2} max={2} change={y=>set(p[0],y)}/>
 </div><div className="vm-side">
 <Grid name="M" t={m} selected={cell} active={[basis,basis+2]} pick={select}/>
 <Edit label={'M'+slot(m,cell)} value={m.data[cell]} min={-2} max={2} change={change}/>
 <button onClick={()=>save([...history,start])}>Reset map</button>
 <button disabled={!old} onClick={()=>save(history.slice(0,-1))}>Undo map</button>
 <Lens label={'M'+slot(m,cell)} value={m.data[cell]} shape={m.shape} help="Matrix">
 Amber marks column {basis}. This entry contributes {m.data[cell]} × {p[basis]} = {m.data[cell]*p[basis]} to {output?'y′':'x′'}. Editing it leaves {output?'x′':'y′'} fixed.
 </Lens>
 <div className="vm-equation">{q.map((v,k)=><button key={k} aria-pressed={k===output} onClick={()=>select(2*k+basis)}>{k?'y′':'x′'} = {m.data[2*k]} × {p[0]} + {m.data[2*k+1]} × {p[1]} = {v}</button>)}</div>
 <p>MP = {p[0]}u + {p[1]}v. Changing column {basis} moves the result in proportion to {basis?'y':'x'} = {p[basis]}. Set that coordinate to zero to isolate the other column.</p>
 {old&&<p>Previous map at the same point · ({multiply(old,tensor([2,1],p)).out.data.join(', ')}) → ({q.join(', ')}).</p>}
 {previousPoint&&<p>At this map, moving P from ({previousPoint.join(', ')}) to ({p.join(', ')}) moves its image by ({transform([p[0]-previousPoint[0],p[1]-previousPoint[1]]).join(', ')}). The basis steps stay fixed.</p>}
 {q.some(x=>Math.abs(x)>6)&&<p>The image is outside the displayed grid.</p>}
 <p>{m.data[0]*m.data[3]===m.data[1]*m.data[2]?'The two steps lie on one line or vanish. The map loses at least one direction.':'The two directions remain independent. Try making the columns identical.'}</p>
 </div></div></section>
}

const functions=['Straight line','Bowl','Doubling']
export function Curve({initial=1}:{initial?:number}){
 const [type,model]=useDraft('CoordinateLab.type',initial),[x,move]=useDraft('CoordinateLab.x',1),[h,span]=useDraft('CoordinateLab.h',.5),[g,gain]=useDraft('CoordinateLab.g',2)
 const [guess,predict]=useDraft('CoordinateLab.guess',-1),[term,inspect]=useDraft('CoordinateLab.term',0)
 const inputs={x,g,type,h},old=usePrior(inputs)
 const {fn,y,rate,sec}=curvePoint(inputs)
 const set=(v:number)=>{
  const t=Math.max(-2,Math.min(2,Math.round(v*10)/10))
  if(t!==x){move(t);inspect(0)}
 }
 const graph=(fun:(v:number)=>number)=>poly(indices(281).map(i=>[i/20-7,fun(i/20-7)]))
 const expr=['g × x + 1','x²','2ˣ'][type]
 const scope=useScope(),stage=useStage()
 const hint=old&&curveChange(old,inputs)
 useElementary(['foundations','tangent','exponential'][type],[hint?.what,hint?.where,hint?.why,hint?.fixed,
  expr+' gives height '+Number(y.toFixed(4))+' at x = '+x+(type?'':' with g = '+g)+'. The slope here is '+Number(rate.toFixed(4))+'. It tells you how fast height changes as you move right.'
 ].join(' '))
 const drawing=(<Plane name="Function with tangent and two nearby measurements" pick={set}>
 <polyline fill="none" stroke="var(--accent)" strokeWidth={term===0?4:2} points={graph(fn)}/>
 <polyline fill="none" stroke="var(--gold)" strokeWidth={term===1?4:2} strokeDasharray={type===0?'8 6':undefined} points={graph(z=>y+rate*(z-x))}/>
 {term===2&&<polyline fill="none" stroke="currentColor" strokeWidth="4" points={poly([[x,y],[x+h,fn(x+h)]])}/>}
 <polyline fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" points={poly([[x,y],[x+h,y],[x+h,fn(x+h)],[x,y]])}/>
 <Marker at={[x+h,fn(x+h)]} color="currentColor" label="Q"/>
 <Marker at={[x,y]} color="var(--accent)" label="P"/>
 </Plane>)
 const figure=<div className="s53-figure">{drawing}<p className="s53-rule">{type===0?'y = '+g+'x + 1':expr} · f({x}) ≈ {f(y)} · slope ≈ {f(rate)}</p>
 <NumberLine label="Input x" value={x} min={-2} max={2} set={set}/>
 {type===0&&<Edit label="Multiplier g" min={-2} max={2} value={g} change={v=>{gain(v);inspect(1)}}/>}</div>
 if(scope&&stage!==1)return <GuideScreens data={{figure,
  title:'Height or rate of change?',intro:'Height tells you where you are. Slope tells you how fast the height changes when you move right.',
  why:type===0?'The curve and tangent overlap. Each step right changes y by '+g+'. The line crosses the y-axis at 1.':'The horizontal position is the input. Read the teal curve’s height vertically and the amber tangent’s tilt for its rate of change.',
  entries:[['Rule',expr],['Input',x],['Height',f(y)],['Secant slope',f(sec)],['Local slope',f(rate)]],
  values:[x,x+h].flatMap(z=>['x = '+f(z),'y = '+f(fn(z))]),columns:2,
  board:<><div className="vm-equation">{['Height','Slope'].map((s,i)=><button key={i} aria-pressed={term===i} onClick={()=>inspect(i)}>{s}</button>)}</div>
  <h2>{term===2?'Average slope ≈ '+f(sec):<> {term?'f′':'f'}({x}) ≈ {f(term?rate:y)}</>}</h2><p>Neighbor ({f(x+h)}, {f(fn(x+h))})</p></>,
  steps:[type===0?'f('+x+') = '+g+' × ('+x+') + 1 = '+f(y):'At x = '+x+', '+expr+' gives '+f(y)+'.','Move by '+h+'. The height becomes '+f(fn(x+h))+'.',
   'Average slope ≈ ('+f(fn(x+h))+' − '+f(y)+') / '+h+' ≈ '+f(sec),
   'As the step approaches zero, the derivative is '+['g','2 × '+x,'ln(2) × '+f(y)][type]+' ≈ '+f(rate)+'.'],
  impact:type===0?'Read x horizontally and height y vertically. From P to Q each unit right changes height by g = '+g+'. The slope changes with g, but the line still crosses the vertical axis at 1.':'P marks the height above input x. The amber tangent gives the rate there. Q is '+h+' units to the right. Moving Q alone leaves the tangent at P fixed.',
  task:{question:'Which measurement tells whether this curve rises immediately to the right at a point with nonzero slope?',choices:['The sign of the height','The sign of the derivative'],answer:1,why:'The derivative gives the slope. If it is positive, moving a little to the right raises the height, even below zero.',hint:'A curve can have positive height while falling.'}
 }}/>
 return <section className="vm"><h3>How fast is the output changing?</h3>
 <Options label="Rule" items={functions} current={type} onPick={i=>{model(i);predict(-1)}}/>
 <p>Drag the dot along the teal curve. Does the amber tangent keep the same tilt?</p>
 <div className="vm-split"><div>
 {drawing}
 <NumberLine label="Input x" value={x} min={-2} max={2} set={set}/>
 <Options label="Step length" items={['h = 0.5','h = 0.1','h = 0.01']} current={[.5,.1,.01].indexOf(h)} onPick={i=>{span([.5,.1,.01][i]);inspect(2)}}/>
 </div><div className="vm-side">
 <h3>From a step to a slope</h3>
 <div className="vm-result s53-rule" aria-live="polite">{type===0?<><b>y = {g}x + 1</b> · y = {g} × ({x}) + 1 = {f(y)}</>:<>f(x) = {expr} · f({x}) ≈ {f(y)}</>}</div>
 <p>{type===0?'Each step right changes y by '+g+'. The intercept stays at (0, 1). A fixed fee of 1 plus a rate per unit follows this rule.':'Read x across and y up. The tangent at P has slope '+f(rate)+'. Q is '+h+' input units to its right.'}</p>
 {type===0&&<Edit label="Multiplier g" min={-2} max={2} value={g} change={v=>{gain(v);inspect(1)}}/>}
 <ChangeNote value={old&&curveChange(old,inputs)}/>
 <Options label="Inspect curve" items={['Height f(x)','Slope f′(x)','Step P to Q']} current={term} onPick={inspect}/>
 <Lens label={['Height at P','Tangent at P','Slope from P to Q'][term]} value={f([y,rate,sec][term])} unit={term?'output units per input unit':'output units'} help="Function">
 {['The height answers “how much now?” Read the vertical position of P.','The tilt answers “how fast here?” A small change of 0.01 in x predicts about '+f(.01*rate)+' change in height.','The joining line uses two measurements. Shrink h to see whether this rate approaches the tangent.'][term]}
 </Lens>
 <div className="compare-math"><div><strong>At x = {x}</strong>Height {f(y)} · slope {f(rate)}</div>
 <div><strong>At x = {-x}</strong>Height {f(fn(-x))} · slope {f(curvePoint({...inputs,x:-x}).rate)}</div></div>

 <p>{['Multiply by g, then add the fixed starting value 1. Every step of one input unit adds g to the output.','Squaring means multiplying the input by itself. Opposite inputs give equal heights but opposite slopes.','Each extra input unit doubles the output. The base-two logarithm reverses this rule. log₂('+f(y)+') ≈ '+x+'. A positive output is required.'][type]}</p>
 <p>From P to Q, divide the rise by the horizontal step h. The average slope is ({f(fn(x+h))} − {f(y)}) / {h} ≈ {f(sec)}.</p>
 <p>Shrink h toward zero. The limiting slope is the derivative, the local change in output per unit of input.</p>
 <strong>f′(x) = {['g','2x','ln(2) × 2ˣ'][type]} ≈ {f(rate)}</strong>
 <details><summary>Why this derivative?</summary>
 <p>{['The two starting fees cancel. The difference g × h divided by h gives g.','(x+h)² − x² = 2xh + h². Divide by h to get 2x + h. The final h vanishes in the limit.','Factor out 2ˣ from the difference. The remaining ratio (2ʰ−1)/h approaches ln(2), the natural logarithm of 2.'][type]}</p>
 <p>A gradient collects slopes for several inputs. For cost x² + y² at ({x}, 1), hold one input fixed at a time. The slopes are ({f(2*x)}, 2). A small step opposite this vector reduces cost here.</p>
 </details>
 <p>On a new curve, does a positive height guarantee a positive slope?</p>
 <Options label="Slope prediction" items={['Yes, above zero','No, it can fall']} current={guess} onPick={predict}/>
 {guess>=0&&<p>{guess?'Correct. ':'Compare height with direction. '}On the bowl at x = −1 the height is 1 while the slope is −2.</p>}
 </div></div></section>
}
