import React,{useState} from 'react'
import {analogies} from './analogies'
import {Practice} from './Tutor'
import {trace} from './live'
import {notation} from './notation'

const prerequisites={
 matrices:['vectors','Matching entries and adding products'],transform:['matrices','Applying a matrix'],eigen:['matrices','Repeated matrix products'],
 logits:['exponential','Undoing exponentials with logs'],direction:['tangent','Reading a slope'],landscape:['tangent','Slopes at turning points'],
 moments:['uniform','Probability over an interval'],bayes:['conditional','Choosing the right group'],station:['bayes','Updating a prior'],
 markov:['kernels','Moving probability between states'],rates:['markov','Transitions between states'],mc:['convergence','Sampling error'],
 gibbs:['conditional','Conditioning on a neighbor'],metropolis:['gibbs','Dependent samples'],
 autodiff:['tangent','The chain rule'],batches:['arrays','Array shapes'],compiled:['batches','Repeated calculations'],
 execution:['keys','Random streams'],pbit:['rain','Binary outcomes'],gates_lab:['kernels','Probability flow'],
 ising:['gibbs','Interacting choices'],boltzmann:['exponential','Converting costs to weights'],gaussian:['moments','Spread and covariance'],
 filtering:['bayes','Updating after a reading'],langevin:['direction','Moving down a slope'],block:['gibbs','Conditional redraws'],
 losses:['exponential','Natural logarithms'],optimize:['landscape','Local minima'],estimators:['mc','Sampling estimates'],
 gradient:['autodiff','Calculating slopes'],contrast:['ising','Spin energy'],maxcut:['ising','Signs and edges'],
 benchmark:['compiled','Setup versus repeated calls'],atmosphere:['markov','Weather transitions']
}
export function Study({spec,id,c,r}:any){
 const prior=prerequisites[id]
 const [stage,learn]=useState('understand')
 const [mode,set]=useState('Everyday analogy')
 const [question,,solution]=spec.transfer
 const modes={
  'Everyday analogy':analogies[id]||spec.example,
  'Visual explanation':<>{spec.task}<p>{r?.charts[0]?.guide||spec.takeaway}</p><a href="#visual" onClick={jump}>Explore the visual</a></>,
  'Step-by-step arithmetic':<ol>{(mode!=='Step-by-step arithmetic'?[]:!r?['Waiting for valid inputs and the latest run.']:spec.new?trace(id,c,r):notation(id,c,r).steps).map((s,i)=><li key={i}>{s}</li>)}</ol>,
  'Mathematical explanation':spec.reading
 }
 function jump(e){
  e.preventDefault()
  const next=e.currentTarget.hash.slice(1)
  learn(next)
  const target=document.getElementById(next)
  if(next==='understand')target?.setAttribute('open','')
  requestAnimationFrame(()=>target?.scrollIntoView({block:'start'}))
 }
 return <>
 <div className="stages" data-stage={stage}>{['Understand','Visualize','Calculate','Compare','Apply'].map((label,i)=><a key={label} href={'#'+['understand','visual','calculate','compare','apply'][i]} onClick={jump}>{i+1} {label}</a>)}</div>
 {prior&&<a className="lab-entry" href={'#/'+prior[0]}>Review prerequisite · {prior[1]}</a>}
 <details id="understand"><summary>Explain another way</summary>
 {Object.keys(modes).map(x=><button key={x} className={mode===x?'active':''} aria-pressed={mode===x} onClick={()=>set(x)}>{x}</button>)}
 <div aria-live="polite">{modes[mode]}</div></details>
 <details><summary>Worked example 2 · {question}</summary>{solution}</details>
 </>
}
export function MorePractice({spec}:any){
 const [open,toggle]=useState(false)
 const [q,a,s,t,b,h]=spec.transfer
 return <details onToggle={e=>toggle(e.currentTarget.open)}><summary>Apply · two more challenges</summary>
 {open&&[[q,a,s,spec.reading],[t,b,h,s]].map(([question,answer,solution,hint],i)=><Practice key={i} spec={{text:[,,,question,hint,Number(answer.replace('−','-'))],solution}}/>)}
 <h3>Watch for this distinction</h3>{s} {spec.takeaway}</details>
}
export const presets={
 gaussian:['Same center, different spread','noise',0.2,1],
 conditional:['Independent events vs a predictive clue','hit',.2,.8],
 moments:['Independent vs correlated Gaussian draws · association alone cannot establish cause','rho',0,.8],
 bayes:['Prior vs posterior · an uninformative alert leaves the prior unchanged','hit',.2,.8],
 mc:['Small vs large samples · compare typical error across trials','n',200,10000],
 landscape:['Two starting basins · check the lower minimum','x',1,-1],
 pnot:['Almost deterministic vs uncertain flip','p',.99,.5]
}
function interpret(a,b){
 const x=a.config,y=b.config
 switch(a.lesson){
  case 'conditional':return 'Compare joint probability with the independent product. The events are independent exactly when hit and false alarm rates match here.'
  case 'bayes':return 'Prior '+y.p+' becomes '+Number(b.stats.Posterior).toFixed(4)+' in B. Evidence shifts belief toward the explanation that better predicts the observed alert status.'
  case 'moments':return 'Shared variation changes expected covariance from '+rounded(x.rho*x.noise)+' to '+rounded(y.rho*y.noise)+'. Correlation alone cannot establish cause.'
  case 'gaussian':return 'Compare the shaded widths. The curve represents density. Probability is area over an interval, so a taller peak need not mean a larger total.'
  case 'landscape':return 'Compare final cost with the best grid cost. Stopping on a flat slope can leave a cheaper valley unexplored.'
  case 'pnot':return 'Only the active branch flips the bit. Use the browser circuit builder to try exactly 0 or 1.'
  case 'functions':return 'The input contribution changes by '+rounded(y.gain*y.x-x.gain*x.x)+' and the fixed part by '+rounded(y.bias-x.bias)+'. Add both changes to find the output difference.'
  default:return ''
 }
}
const rounded=(x:number)=>+x.toPrecision(5)
export function Comparison({a,b,remove,save}:any){
 const changes=Object.keys(a.config).filter(k=>JSON.stringify(a.config[k])!==JSON.stringify(b.config[k]))
 return <section><h3>Experiment A → B</h3>
 {changes.map(k=><p key={k}><mark>{k}</mark> {JSON.stringify(a.config[k])} → {JSON.stringify(b.config[k])}</p>)}
 <p>{a.config.seed==null?'No seed control.':a.config.seed===b.config.seed?'Fixed seed. Shared randomness can help isolate effects.':'Different seeds. Sampling variation can change the result.'} {changes.length>1?'Several inputs differ. Isolate one before attributing a change.':changes.length===0?'Same settings. Timing may vary.':''}</p>
 {Object.entries(a.stats).map(([k,v])=>typeof v==='number'&&typeof b.stats[k]==='number'&&<div className="stat" key={k}>{k} <b>{+v.toPrecision(5)} → {+b.stats[k].toPrecision(5)} (Δ {+(b.stats[k]-v).toPrecision(4)})</b></div>)}
 <p>Δ means B minus A. {interpret(a,b)} {a.config.n!==b.config.n&&'With independent draws, four times the sample size typically halves standard error. One estimate may still get worse.'}</p>
 <button onClick={save}>Save comparison</button><button onClick={remove}>Remove</button></section>
}
