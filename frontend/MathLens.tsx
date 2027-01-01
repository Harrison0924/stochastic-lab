import {Elementary} from './Elementary'
import {ReactNode,useRef,useState} from 'react'
import {tensor,indices,coords,shapeText} from './arrayModel'
import {Grid,Edit,Options,slot,fmtCell as f} from './VisualMath'
import {moments} from './foundationMath'
import './mathLens.css'

const dictionary={
 Scalar:['One number without an address inside it.','A single calibration constant can correct many measurements.'],
 Vector:['An ordered list. The position tells you what the value measures.','Keep the sensor order fixed when you pair values with corrections.'],
 Matrix:['A table with rows and columns. Use two positions to find a cell.','Compare several sensors at several times.'],
 Tensor:['In array programming, a collection indexed along one or more directions, or a single scalar. Here we stack two tables.','A new layer can hold another day without mixing readings.'],
 Dimension:['An array dimension is one direction of indexing. The number of dimensions is the array rank.','A sensor list gains a dimension when you repeat it at several times. Matrix rank in linear algebra is a different idea.'],
 Axis:['One direction in which you can vary a position while holding the others fixed.','Follow time down a column to summarize a single sensor.'],
 Shape:['An ordered list of the sizes of the axes.','Two tables can have the same number of entries but different arrangements. Check shape before aligning them.'],
 Index:['A position along an axis. Our arrays start counting at zero.','A position tells you where a value was recorded, even when the same value occurs twice.'],
 Function:['A rule giving one output for each allowed input.','Separate a fixed booking fee from a variable delivery charge.'],
 Weight:['A multiplier telling you how much one input contributes.','A price weights a quantity in dollars. A probability weights a possible cost in an expected bill.'],
 'Dot product':['Match entries by position, multiply each pair, then add the products.','Two lists become one bill. For directions, opposing contributions can cancel.'],
 Probability:['A share of the possible outcomes, measured from zero to one.','Use a proportion to compare logs of different sizes.'],
 Distribution:['A rule assigning probability to possible outcomes. Together the probabilities cover all possibilities.','Two routes can have the same average delay and different chances of being late.'],
 'Expected value':['Average the outcomes using their probabilities as weights.','Plan for the long-run cost even if no individual trip has that exact cost.'],
 Variance:['The average squared distance from the mean. Squaring keeps opposite errors from canceling.','Allow a larger buffer when a delivery time varies more.'],
 Covariance:['Average the products of two deviations from their own means.','Positive values mean high readings tend to occur together. Changing units changes the size of the covariance.'],
 Correlation:['Covariance divided by both standard deviations. It measures linear association on a scale from −1 to 1.','Two pumps can fail together because of power loss. A correlation cannot tell you which pump caused the other to fail.'],
 Likelihood:['Hold the report fixed and ask how often each proposed state produces it.','Check whether a sensor distinguishes failures from normal days before trusting an alarm.'],
 'Conditional probability':['First restrict the population to the condition. Then find the fraction in that group that satisfies the event.','The chance of failure among alarms is different from the alarm rate among failures.'],
 Gradient:['Collect the slopes for changing one input at a time. In equally scaled coordinates the gradient points toward the steepest increase.','Change the input that matters most locally. For a large move, check the slopes again.']
} as const
export type Concept=keyof typeof dictionary
export const concepts=Object.keys(dictionary) as Concept[]

// Keep the preceding mathematical inputs even as the learner inspects different cells.
export function usePrior<T>(value:T):T|undefined{
 const key=JSON.stringify(value)
 const [history,remember]=useState<{key:string,current:T,prior?:T}>({key,current:value})
 if(key!==history.key)remember({key,current:value,prior:history.current})
 return history.prior
}

export function Help({start}:{start:Concept}){
 const ref=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null)
 const [term,choose]=useState<Concept>()
 function open(){
  window.dispatchEvent(new Event('lab-open-help'))
  choose(start)
  ref.current.showModal()
 }
 return <><button ref={trigger} className="lens-help" onClick={open}>Explain {start.toLowerCase()}</button>
 <dialog ref={ref} className="lens-dialog" aria-label="Prerequisite example" onClose={()=>{choose(undefined);trigger.current?.focus({preventScroll:true})}}>
 {term&&<><div className="lens-head"><select aria-label="Explore another term" value={term} onChange={e=>choose(e.target.value as Concept)}>
 {concepts.map(x=><option key={x}>{x}</option>)}</select><button onClick={()=>ref.current.close()}>Return to work</button></div>
 <div className="lens-body vm" key={term}><small>Independent example · your inputs stay in place</small>
 <Elementary topic={term}/><h2>{term}</h2><p>{dictionary[term][0]}</p>
 <Mini term={term}/><p className="lens-use">{dictionary[term][1]}</p></div></>}
 </dialog></>
}

export function Lens({label,value,unit,shape,help,children}:{label:string,value:ReactNode,unit?:string,shape?:number[],help:Concept,children:ReactNode}){
 return <div className="math-lens"><div className="lens-head"><strong>{label} · {value}{unit?' '+unit:''}</strong>
 {shape&&<code>shape {shapeText(shape)}</code>}<Help start={help}/></div>
 <div className="lens-copy">{children}</div></div>
}

function Mini({term}:{term:Concept}){
 const [k,pick]=useState(0),[v,set]=useState(term==='Likelihood'||term==='Conditional probability'?8:2),[m,mode]=useState(0)
 const id=['Scalar','Vector','Matrix','Tensor','Dimension','Axis','Shape','Index'].indexOf(term)
 if(id>=0){
  const rank=term==='Axis'?2:id<=3?id:[1,2,3,0][m]
  const t=tensor([[],[3],[2,3],[2,2,3]][rank],rank?undefined:[v])
  const j=Math.min(k,t.data.length-1)
  const axis=term==='Axis'?m%2:0
  const active=rank?indices(t.data.length).filter(i=>coords(t.shape,i).every((x,index)=>index===axis||x===coords(t.shape,j)[index])):[0]
  return <>
  {id>=4&&term!=='Axis'&&<Options label="Compare structures" items={['List','Table','Stack','Single']} current={m} onPick={i=>{mode(i);pick(0)}}/>}
  {term==='Axis'&&<Options label="Vary one axis" items={['Down rows','Across columns']} current={m} onPick={mode}/>}
  <Grid name="X" t={t} selected={j} active={active} pick={pick}/>
  <p>{rank?'X'+slot(t,j)+' = '+t.data[j]+'. '+rank+' '+(rank===1?'axis':'axes')+' with '+t.shape.join(' × ')+' = '+t.data.length+' positions.':'X = '+v+'. Shape () needs zero indices.'}</p>
  {rank===0?<Edit label="Correction" value={v} min={0} max={8} change={set}/>:<p>Move along the shaded direction. Only index {axis} varies. The last position on that axis is {t.shape[axis]-1}.</p>}
  {rank===0&&<p>Reading 5 + correction {v} = {5+v}.</p>}
  </>
 }
 if(term==='Function'||term==='Gradient'){
  const gradient=term==='Gradient'
  return <><Edit label={gradient?'Position x':'Crates x'} value={v} change={set} min={gradient?-3:0} max={5}/>
  <div className="lens-bars">{(gradient?[2*v,2]:[3,2*v]).map((z,i)=><div key={i}>{(gradient?['x slope','y slope']:['Booking','Crates'])[i]} · {z}<i style={{width:Math.abs(z)*9+'%'}}/></div>)}</div>
  <p>{gradient?'E = x² + y² at ('+v+', 1). The two slopes form ∇E = (2x, 2y) = ('+2*v+', 2). Changing x leaves the y slope fixed.':'f(x) = 3 + 2x. Here $3 + $2 × '+v+' = $'+(3+2*v)+'. One more crate always adds $2.'}</p></>
 }
 if(term==='Weight'||term==='Dot product'){
  const pairs=[2*v,3]
  return <><Edit label="First price" min={0} max={8} value={v} change={set}/>
  <Options label="Products" current={k} onPick={pick} items={['2 × '+v+' = '+pairs[0],'1 × 3 = 3']}/>
  <p>[2, 1] · [{v}, 3] = {pairs.join(' + ')} = ${2*v+3}. Selected contribution ${pairs[k]}. A dollar increase in the first price adds $2 because you buy two.</p></>
 }
 if(['Probability','Distribution','Expected value','Variance'].includes(term)){
  const counts=[v,4-2*v,v],s=moments(counts)
  return <><Options label="Delay log" items={['All one hour','Mixed','Only extremes']} current={v} onPick={set}/>
  <Grid name="Days" t={tensor([3],counts)} selected={k} pick={pick}/>
  <p>P(X = {k} h) = {counts[k]}/4 = {s.mass[k]}. Each index is a delay in hours.</p>
  <p>E[X] = {s.contributions.join(' + ')} = 1 h. Var(X) = {s.spread.join(' + ')} = {s.variance} h².</p>
  <p>At {k} h, the squared distance is ({k} − 1)². Weight it by {s.mass[k]} to get {s.spread[k]} h².</p></>
 }
 if(term==='Covariance'||term==='Correlation'){
  const ys=[[-1,1,-1,1],[-1,-1,1,1],[1,1,-1,-1]][m].map(y=>v*y)
  const products=ys.map((y,i)=>i<2?-y:y),cov=products.reduce((a,b)=>a+b)/4
  return <><Options label="Pair readings" items={['Independent','Together','Opposite']} current={m} onPick={mode}/>
  <Edit label="Y scale" min={1} max={4} value={v} change={set}/>
  <Grid name="X then Y" t={tensor([2,4],[-1,-1,1,1,...ys])} active={[k,k+4]} selected={k} pick={i=>pick(i%4)}/>
  <p>Each column is equally likely. Both means are zero. Pair {k} contributes {products[k]}/4 to covariance.</p>
  <p>Cov(X,Y) = ({products.join(' + ')}) / 4 = {cov}. Correlation = {cov} / (1 × {v}) = {cov/v}. Rescale Y to see what survives.</p></>
 }
 const falsePos=v
 return <><Edit label="False alarms in 80 good days" value={v} change={set} min={0} max={80}/>
 <button onClick={()=>set(8)}>Useful sensor</button><button onClick={()=>set(64)}>Equal rates</button>
 <div className="lens-bars">20 failures · 16 alarms<i style={{width:'80%'}}/>80 good days · {falsePos} alarms<i style={{width:1.25*falsePos+'%'}}/></div>
 <p>P(alarm | failure) = 16/20 = 80%. P(alarm | good) = {falsePos}/80 = {1.25*falsePos}%. These are the likelihoods for the observed alarm.</p>
 <p>P(failure | alarm) = 16 / (16 + {falsePos}) ≈ {f(1600/(16+falsePos))}%. Only alarm days belong in this denominator.</p>
 <p>{v===64?'Both groups produce alarms at 80%. The posterior stays at the prior of 20%.':v<64?'An alarm is more likely in a failure. The updated risk exceeds 20%.':'An alarm is now more common on good days. The updated risk falls below 20%.'}</p></>
}
