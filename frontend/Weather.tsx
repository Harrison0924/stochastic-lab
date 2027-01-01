import {useEffect,useMemo,useState} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {api} from './client'
import {Edit,Options,fmtCell as f} from './VisualMath'
import {Help} from './MathLens'
import {initial,Weather as Config,days,variables,units,wet,humid,low,relationship,evidence,sensorLaw,amounts,ensemble,features,predict,train,X,Y,assess,challengeP} from './weatherModel'
import './explore.css'
import './weather.css'

const titles=['Read a station record','Find a pattern','Test a noisy sensor','Update a rain forecast','Simulate possible days','Fit a prediction rule','Verify the calculation','Make the call']
const goals=[
 'Which measurements from one morning belong together?',
 'Do humid mornings tend to bring more rain? Pair readings from the same day.',
 'Could an imprecise reading change which days count as similar?',
 'What does the pressure reading add after you know the humidity?',
 'How much rain might actually fall? Compare one simulated day with many possible days. The whole group is called an ensemble.',
 'Can a smooth rule avoid the abrupt jump at the humidity cutoff?',
 'Does the computer get the same slope as the calculation by hand?',
 'Would you buy a cover for tomorrow’s outdoor stock?']
const pct=(x:number)=>f(100*x)+'%'
const list=(x:number[])=>'['+x.map(f).join(', ')+']'
type Props={c:Config,patch:(delta:Partial<Config>)=>void}
const jump=(stage:number)=>'/weather?stage='+stage

function History({c,patch}:Props){
 const {row,field,other}=c,r=days[row],unit=units[field]
 const {u,v,products,covariance,correlation}=relationship(field,other)
 const delta=r[field]-u.mean
 const select=(label:string,value:number,set:(k:number)=>void)=><label>{label} <select value={value} onChange={e=>set(+e.target.value)}>{variables.map((name,i)=><option key={name} value={i}>{name}</option>)}</select></label>
 return <div className="vm-split"><div>
 <div className="vm-play">{select('Measure',field,field=>patch({field}))}
 {c.stage===2&&select('Pair with',other,other=>patch({other}))}</div>
 <p>Choose a day. A diamond marks recorded rain. The number is the selected measurement in {unit}.</p>
 <div className="wx-calendar">{days.map((d,i)=><button key={i} onClick={()=>patch({row:i})} aria-pressed={row===i} aria-label={'Day '+(i+1)+' '+d[field]+unit+(wet(d)?' rain':' dry')}>
 <small>{i+1} {wet(d)?'◆':''}</small><strong>{d[field]}</strong></button>)}</div>
 <p>Day {row+1} · {variables[field]} {r[field]} {unit}. {variables[other]} {r[other]} {units[other]}.</p>
 {c.stage===2&&<svg viewBox="0 0 340 205" className="series" role="img" aria-label={variables[other]+' against '+variables[field]+', selected day highlighted'}>
 <path d="M40 23V170H326" stroke="currentColor" fill="none"/>
 <text x="40" y="16">{variables[other]} ({units[other]}) ↑</text>
 <text x="320" y="196" textAnchor="end">{variables[field]} ({unit}) →</text>
 <path d="M185 25V170M40 95H326" stroke="currentColor" opacity=".4" strokeDasharray="3 3"/>
 {days.map((d,i)=><circle key={i} cx={185+54*(d[field]-u.mean)/u.sd} cy={95-27*(d[other]-v.mean)/v.sd} r={i===row?7:4} fill={i===row?'var(--gold)':'var(--accent)'} onClick={()=>patch({row:i})}/>)}</svg>}
 </div><div className="vm-side">{c.stage===1?<><h3>One number, then a row</h3>
 <p>One temperature is a single number, or scalar. Each day gives us five numbers in a fixed order. This list is a vector. Check the units before you compare readings.</p>
 {variables.map((name,i)=><button key={i} aria-pressed={i===field} onClick={()=>patch({field:i})}>{name} · {r[i]} {units[i]}</button>)}
 <p className="vm-result">D[{row}, {field}] = {r[field]} {unit}</p>
 <p>Stack the days into a table, called a matrix. Our table D has 24 rows and 5 columns. Day 1 uses index 0 because the code counts from zero. Split it into four blocks of six days and the shape becomes (4, 6, 5). The same value now lives at [{Math.floor(row/6)}, {row%6}, {field}].</p>
 <Help start="Tensor"/> <Link to="/explore?tool=arrays">Explore shapes →</Link></>:<>
 <h3>Compare distances from average</h3>
 <p>Mean μ = {u.sum} / 24 ≈ {f(u.mean)} {unit}. Day {row+1} differs by {r[field]} − {f(u.mean)} ≈ {f(delta)} {unit}.</p>
 <p>A reading 2 above average and one 2 below would add to zero. Square each gap so both count toward the spread. Population variance = {f(u.squares)} / 24 ≈ {f(u.variance)} ({unit})². Standard deviation σ ≈ {f(u.sd)} {unit}.</p>
 <p className="vm-result">z = (x − μ) / σ ≈ {f(delta/u.sd)}</p>
 <p>This reading is {f(Math.abs(delta/u.sd))} standard deviations {delta>=0?'above':'below'} average. Dashed lines cross at the two means.</p>
 <p>Pair its difference with the other reading’s difference. Today contributes {f(delta)} × {f(r[other]-v.mean)} ≈ {f(products[row])}. Average all 24 products for covariance {f(covariance)} {unit}·{units[other]}.</p>
 <p>Divide by both standard deviations for correlation {f(correlation)}. {field===other?'Identical columns agree perfectly. Try another column.':'Look for points that follow a straight line. Both readings could respond to a third cause.'}</p>
 <Help start="Correlation"/></>}</div></div>
}
function Sensors({c,patch}:Props){
 const {h,pressure,tolerance}=c
 return <><Edit label="Humidity (%)" min={55} max={90} value={h} change={h=>patch({h})}/>
 <Edit label="Pressure (hPa)" min={990} max={1020} value={pressure} change={pressure=>patch({pressure})}/>
 {c.stage===3&&<Edit label="Uncertainty (points)" min={0} max={5} value={tolerance} change={tolerance=>patch({tolerance})}/>}</>
}
function Evidence({c,patch}:Props){
 const {h,pressure,tolerance}=c
 const {options,probs,average:prob}=sensorLaw(h,pressure,tolerance,2)
 const [a,b]=evidence(h>=70,pressure<1005)
 const [inspect,choose]=useState(0)
 const selected=Math.min(inspect,options.length-1)
 const model=c.signals===1?a:b
 return <div className="vm-split"><div>
 <Sensors {...{c,patch}}/>
 <p>In this example, humidity of 70% or more counts as high. Pressure below 1005 hPa counts as low. We keep all the original readings.</p>
 {c.stage===3?<div className="wx-calendar">{options.map((v,i)=><button key={v} aria-pressed={selected===i} onClick={()=>choose(i)}>{v}%<small>{pct(probs[i])}</small></button>)}</div>:
 <><Options label="Readings available" items={['No readings','Humidity','Add pressure']} current={c.signals} onPick={signals=>patch({signals})}/>
 <div className="wx-calendar">{days.map((d,i)=>{
 const included=!c.signals||model.accepted.includes(d)
 return <button key={i} data-match={included} aria-pressed={c.row===i} onClick={()=>patch({row:i})}>{wet(d)?'Wet':'Dry'}<small>{i+1}</small></button>})}</div>
 <p>Day {c.row+1} · {days[c.row][1]}% humidity · {days[c.row][2]} hPa · {days[c.row][4]} mm. Outlined days match all selected readings.</p></>}
 </div><div className="vm-side">
 {c.stage===3?<><h3>Average over possible true readings</h3>
 <p>Assume the true humidity is equally likely to be any of these {options.length} whole percentages. Pressure is treated as exact. Each tile shows humidity over the rain fraction among historical days in the same two groups.</p>
 <p>For {options[selected]}% the matching days give {pct(probs[selected])} rain. Give each tile weight 1/{options.length}.</p>
 <p className="vm-result">Mean rain chance ≈ {pct(prob)}</p>
 <p>{probs[0]===probs.at(-1)?'All possible readings select the same group. Move the sensor near 70%.':'The uncertainty straddles a boundary. One reported percentage hides two different forecasts.'} Next, update using the reported reading. In the simulation choose “Sample possible readings” with both signals to recover this average.</p>
 <button onClick={()=>patch({h:70,tolerance:2})}>Test the threshold</button></>:
 <><h3>Keep the right comparison group</h3>
 {[a.prior,a.p,b.p].slice(0,c.signals+1).map((p,i)=><div className="wx-bar" key={i}><span>{['History','Humidity','Both'][i]}</span><i style={{width:100*p+'%'}}/>{pct(p)}</div>)}
 {c.signals===0?<p>8 of 24 days were wet. Start at 8/24. Predict which group will shrink when you use the first reading.</p>:
 <><p>Before this reading, {model.rain} of {model.group.length} days were wet. Of those wet days {model.hits} match. This is the likelihood of the reading given rain, {pct(model.hit)}. Among dry days the matching fraction is {pct(model.falseRate)}.</p>
 <p>Weighted wet share = {f(model.prior)} × {f(model.hit)} ≈ {f(model.prior*model.hit)}. Add the dry share {f((1-model.prior)*model.falseRate)} to get the evidence probability {f(model.evidence)}.</p>
 <p className="vm-result">P(rain | readings) = {model.hits}/{model.accepted.length} ≈ {pct(model.p)}</p>
 <p>Divide the wet share by the evidence probability. {c.signals===2?'The second likelihood comes from humidity matches only. Multiplying the two separate likelihoods from the full history would assume conditional independence.':'The new probability becomes the starting belief for pressure.'} Small groups make this estimate fragile.</p>
 {model.hit===model.p&&<p>Why the same fraction twice? There are {model.rain} wet days before filtering and {model.accepted.length} matching days after filtering. These denominators happen to be equal. Set pressure to 1011 hPa and compare again.</p>}</>}
 <Help start="Likelihood"/></>}
 </div></div>
}

function Futures({c,patch,law}:Props&{law:ReturnType<typeof sensorLaw>}){
 const [trial,inspect]=useState(0)
 const {point,average,probs,options}=law
 const mix=c.mix&&c.signals>0
 const p=mix?average:point
 const run=useMemo(()=>ensemble(mix?probs:point,c.n,c.seed),[mix,probs,point,c.n,c.seed])
 const switchAt=useMemo(()=>mix?run.paths.findIndex(row=>(row.u<point)!==Boolean(row.bin)):-1,[mix,point,run])
 const i=Math.min(c.n-1,trial),d=run.paths[i]
 const below=options.filter(v=>v<70).length
 return <div className="vm-split"><div>
 {c.signals>0?<><Options label="Humidity model" current={Number(mix)} items={['Use reported value','Sample possible readings']} onPick={k=>patch({mix:!!k})}/>
 <p>Reported {c.h}% → {pct(point)} rain. With ±{c.tolerance} points → {pct(average)}. <Link to={jump(3)}>Edit sensor range</Link></p>
 {mix&&<p>{below>0&&below<options.length?
  <>{below} of {options.length} readings fall below 70%. The rest reach it. Average rain chance ≈ ({below} × {pct(probs[0])} + {options.length-below} × {pct(probs.at(-1))}) / {options.length} = {pct(average)}.</>:
  'Every reading selects the same group. Changing the sensor within this range leaves the forecast unchanged.'} The two models reuse the same rain and amount draws.</p>}</>:<p>With no evidence the sensor cannot affect the history average.</p>}
 <Options label="Forecast budget" items={['50','200','1,000','10,000']} current={[50,200,1000,10000].indexOf(c.n)} onPick={j=>patch({n:[50,200,1000,10000][j]})}/>
 <Edit label="Seed" value={c.seed} min={0} max={9999} change={seed=>patch({seed})}/>
 <p>Possible rainfall · simulated frequency</p>
 {amounts.map((v,j)=><div className="wx-bar" key={v}><span>{v} mm</span><i style={{width:100*run.counts[j]/c.n+'%'}}/>{run.counts[j]}</div>)}
 <svg className="series" viewBox="0 0 340 140" role="img" aria-label="Running rain frequency and model probability">
 <text x="0" y="16">1</text><text x="0" y="112">0</text><path d={'M22 10V110H330 M22 '+(110-100*p)+'H330'} stroke="currentColor" strokeDasharray="4 3" fill="none"/>
 <polyline stroke="var(--accent)" strokeWidth="2" fill="none" points={run.paths.map((r,j)=>j%Math.ceil(c.n/400)===0||j===c.n-1?22+308*j/(c.n-1)+','+(110-100*r.running):'').join(' ')}/>
 <line x1={22+308*i/(c.n-1)} x2={22+308*i/(c.n-1)} y1="10" y2="110" stroke="var(--gold)"/>
 <text x="22" y="134">1</text><text x="328" y="134" textAnchor="end">{c.n} futures</text></svg>
 <label>Inspect future {i+1}<input type="range" min="0" max={c.n-1} value={i} onChange={e=>inspect(+e.target.value)}/></label>
 {mix&&<>
 {switchAt>=0?<button onClick={()=>inspect(switchAt)}>Find a future that switches</button>:average!==point&&<p>No switch in this batch. Try more trials to look for a rain draw between the thresholds.</p>}
 <p>Sensor draw {f(d.reading)} selects tile {d.tile+1} of {options.length}, or {options[d.tile]}% humidity. This future uses {pct(d.chance)} rain.</p>
 <p aria-live="polite">Same rain draw {f(d.u)} · reported reading {pct(point)} → {d.u<point?'wet':'dry'} · sampled reading {pct(d.chance)} → {d.bin?'wet':'dry'}. {(d.u<point)!==Boolean(d.bin)?'The draw crosses one threshold but stays below the other. Only the sensor assumption changed.':d.chance===point?'Both readings select the same group.':'The thresholds differ, but this draw stays on the same side of both.'}</p>
 </>}
 <p>Rain draw {f(d.u)} {d.bin?'is below':'is at least'} {f(d.chance)}. {d.bin?'Amount draw '+f(d.v)+' selects quarter '+d.bin+' of four.':'Dry. Ignore the amount draw.'} Rainfall {amounts[d.bin]} mm. Running wet share {pct(d.running)}.</p>
 </div><div className="vm-side"><h3>Which uncertainty?</h3>
 <p>Each future starts fresh. The dashed line is the model’s wet chance {pct(p)}. The colored curve is the wet share so far. Change the seed to repeat with a different sequence.</p>
 <p>On wet days assume the four historical amounts remain equally likely regardless of the readings. Average wet amount (2 + 6 + 10 + 14) / 4 = 8 mm.</p>
 <p className="vm-result">Expected rain = {f(p)} × 8 ≈ {f(8*p)} mm</p>
 <p>Simulated rain chance ({c.n} − {run.counts[0]}) / {c.n} = {pct(run.estimate)}. Approximate 95% Wilson interval for this model probability {run.confidence.map(pct).join(' to ')}.</p>
 <p>Sampling error scale √(p(1−p)/n) ≈ {pct(run.se)}. More trials usually narrow the interval. The history and assumptions stay fixed.</p>
 <p>For a single future the sampled 5th and 95th percentiles are {run.interval.join(' and ')} mm. Discrete amounts can give more than 90% coverage. Tomorrow itself stays uncertain.</p>
 </div></div>
}

function NativeCheck({model}){
 const [result,show]=useState<any>(),[message,tell]=useState(''),[busy,wait]=useState(false)
 async function run(){
  wait(true);tell('Requesting native JAX. The first run may need compilation.');show(undefined)
  try{
   const r=await api('weather-native',{x:X,y:Y,w:model.w})
   if(Math.abs(r.loss-model.loss)>.00005||model.gradient.some((v,i)=>Math.abs(r.gradient[i]-v)>.00005))throw Error('Disagreement with the browser calculation. Check the model before continuing.')
   show(r);tell('All three slopes and the loss agree within 0.00005.')
  }catch(e){tell(String(e))}
  finally{wait(false)}
 }
 return <div><button disabled={busy} onClick={run}>Check on native CPU</button>
 <p role="status">{message}</p>
 {result&&<><p>{result.engine} · float32 · loss {f(result.loss)} · gradient {list(result.gradient)}</p>
 <p>NumPy · float64 · loss {f(result.reference)} · gradient {list(result.referenceGradient)}</p>
 <p>{result.compileMs===null?'Reused compiled program':'Lower and compile '+f(result.compileMs)+' ms'}. First execution this request {f(result.firstMs)} ms. Median of five further synchronized calls {f(result.repeatedMs)} ms.</p>
 <p>Timing excludes input transfer, imports and network delay. A cached build can reduce compilation cost. For just 24 rows a plain loop may be simpler.</p></>}
 </div>
}

function Training({c,patch}:Props){
 const trace=train(c.rate,c.steps),model=trace.at(-1)!,next=train(c.rate,Math.min(60,c.steps+1)).at(-1)!
 const [j,pick]=useState(1)
 const i=c.row,r=X[i],hat=model.predictions[i],s=model.gradient[j]
 const max=Math.max(1,...trace.map(v=>v.loss))
 const terms=r.map((v,k)=>v*model.w[k])
 const input=features(c.h,c.pressure)
 const lines='X = '+JSON.stringify(X)+'\ny = '+JSON.stringify(Y)+'\nw = '+JSON.stringify(model.w)
 return <div className="vm-split"><div>
 <h3>{c.stage===6?'Train on the same 24 days':'One function, many rows'}</h3>
 <p>Each row carries a constant 1, standardized humidity and standardized pressure. Multiply by three weights and add. Convert the score z to a chance with 1/(1 + exp(−z)). The initial weights are zero so every day starts at 50%.</p>
 <Options label="Weight" items={['Starting score','Humidity','Pressure']} current={j} onPick={pick}/>
 <label>Training day {i+1}<input type="range" value={i} min={0} max={23} onChange={e=>patch({row:+e.target.value})}/></label>
 <p>Input {list(r)} · weights {list(model.w)}</p>
 <p className="vm-result">z ≈ {terms.map(f).join(' + ')} = {f(terms.reduce((a,b)=>a+b))} → p ≈ {pct(hat)}</p>
 <p>Observed y = {Y[i]} ({wet(days[i])?'rain':'dry'}). Log loss charges −ln(probability assigned to what happened) ≈ −ln({f(Y[i]?hat:1-hat)}) ≈ {f(model.losses[i])}. A confident mistake costs more.</p>
 <p>For this weight the loss slope on day {i+1} is (p − y) × input ≈ {f(hat-Y[i])} × {f(r[j])} ≈ {f(model.errors[i]*r[j])}. Average all 24 contributions for {f(s)}.</p>
 <details><summary>Why this slope?</summary><p>Write the day's loss as ln(1 + exp(z)) − yz. Differentiating the first part gives exp(z)/(1 + exp(z)) = p. The second gives −y. The score changes by the corresponding input per unit of weight. Multiply these two slopes by the chain rule.</p></details>
 </div><div className="vm-side">
 <p>Step {c.steps} · mean loss {f(model.loss)} · gradient {list(model.gradient)}</p>
 {c.stage===6?<><svg className="series" viewBox="0 0 320 157" role="img" aria-label="Training loss at each update">
 <text x="0" y="14">{f(max)}</text><text x="0" y="126">0</text>
 <path d="M48 10V125H307" fill="none" stroke="currentColor"/>
 <polyline points={trace.map((v,k)=>[48+k*259/Math.max(c.steps,1),125-115*v.loss/max].join(',')).join(' ')} fill="none" strokeWidth={3} stroke="var(--accent)"/>
 <circle cx={c.steps?307:48} cy={125-115*model.loss/max} r={4} fill="var(--gold)"/>
 <text x="48" y="150">Start</text><text x="307" y="150" textAnchor="end">Step {c.steps}</text></svg>
 <Options label="Learning rate" items={['Slow · 0.1','Steady · 1','Large · 12']} current={[.1,1,12].indexOf(c.rate)} onPick={k=>patch({rate:[.1,1,12][k]})}/>
 <p>Changing rate replays all steps from zero. Subtract rate × slope from each weight at once. {c.steps<60&&<>Next selected weight ≈ {f(model.w[j])} − {c.rate} × ({f(s)}) ≈ {f(next.w[j])}.</>}</p>
 <div className="vm-play"><button disabled={c.steps>=60} onClick={()=>patch({steps:c.steps+1})}>Take one step</button><button disabled={c.steps>=60} onClick={()=>patch({steps:Math.min(60,c.steps+10)})}>Advance ten</button><button onClick={()=>patch({steps:0})}>Reset training</button></div>
 <p>{trace.some((v,k)=>k&&v.loss>trace[k-1].loss+1e-8)?'Loss increased on at least one step. A long stride can overshoot. Compare the same step count at rate 1.':'Small changes in loss can signal a flatter region. Try a large rate at the same step count.'}</p></>:
 <><p>Browser arithmetic above. X is (24, 3), w is (3,). One dot product per row produces 24 scores. The mean reduces 24 losses to a scalar. Differentiate it to recover three slopes.</p>
 <NativeCheck key={model.w.join(',')} model={model}/>
 <details><summary>Reproduce with Python, NumPy and JAX</summary>
 <pre>{lines+'\n\n'+`import math
import numpy as np
import jax
import jax.numpy as jnp
def one(row, target):
    z = sum(a*b for a,b in zip(row,w))
    return math.log1p(math.exp(z)) - target*z
print(sum(map(one, X, y))/len(y))
z = np.array(X) @ w
print(np.mean(np.logaddexp(0, z) - y*z))

def loss(w, X, y):
    def one_jax(row, target):
        z = jnp.dot(row, w)
        return jnp.logaddexp(0., z) - target*z
    return jax.vmap(one_jax)(X, y).mean()
evaluate = jax.jit(jax.value_and_grad(loss))
print(evaluate(*map(jnp.asarray, (w,X,y))))`}</pre>
 <p>vmap applies a single row rule to a batch. value_and_grad returns loss and slopes in one call. jit can reuse the same program for new values with compatible shapes and types. This deterministic loss needs no random key.</p></details>
 <Link to="/learn?chapter=compute">Random keys, updates and batching →</Link></>}
 <p>Forecast at {c.h}%, {c.pressure} hPa · smooth model {pct(predict(input,model.w))} vs historical two-reading group {pct(evidence(c.h>=70,c.pressure<1005)[1].p)}. Lower training loss alone cannot establish better future predictions.</p>
 </div></div>
}

function Challenge({c,patch}:Props){
 const [filter,select]=useState(0),[ran,simulate]=useState(false),[forecast,submit]=useState('')
 const [interpretation,explain]=useState(-1),[decision,choose]=useState(-1),[limit,qualify]=useState(-1)
 const [message,feedback]=useState('')
 const matches=days.filter(d=>filter===0||(humid(d)&&(filter===1||!low(d))))
 const rain=matches.filter(wet).length,model=rain/matches.length
 const result=useMemo(()=>ensemble(model,c.n,c.seed),[model,c.n,c.seed])
 function review(){
  if(filter!==2||!ran){feedback('Use all the evidence and simulate from the resulting group.');return}
  const problem=assess(forecast.trim()?Number(forecast):NaN,interpretation,decision,limit)
  feedback(problem||'Supported. The two readings leave one wet day in four. Expected damage is $10 against a $12 cover. At a rain chance above 30% the cheaper choice would switch. Your small reference group makes that a close decision.')
  if(!problem&&!c.note)patch({note:'75% humidity, 1011 hPa. Rain '+forecast+'%. Expected damage $10. Leave uncovered under expected cost. Only four similar days. Simulation error excludes changes in the weather pattern.'})
 }
 return <div className="vm-split" onChangeCapture={()=>feedback('')}><div><h3>Tomorrow’s market</h3>
 <p>New readings · 75% humidity and 1011 hPa. Treat both as exact for this decision. Use the historical grouping rule. Rain causes $40 damage unless a $12 cover prevents it. Minimize average cost.</p>
 <Options label="Days to use" items={['All days','High humidity','High humidity, normal pressure']} current={filter} onPick={k=>{select(k);simulate(false);feedback('')}}/>
 <p>Matching rainfall in mm · {matches.map(d=>d[4]).join(', ')}.</p>
 <p>Using your step {c.steps} fitted rule instead would give {pct(predict(features(75,1011),train(c.rate,c.steps).at(-1)!.w))}. That is a different model.</p>
 <button onClick={()=>simulate(true)}>Simulate {c.n} market days</button>
 {ran&&<p>{c.n-result.counts[0]} wet outcomes. Approximate 95% interval for the simulation probability {result.confidence.map(pct).join(' to ')}. The exact historical fraction may be different.</p>}
 <label>Historical rain chance (%) <input type="number" min={0} max={100} value={forecast} onChange={e=>submit(e.target.value)}/></label>
 </div><div className="vm-side" onClick={()=>feedback('')}>
 <h3>What can more simulations do?</h3>
 <Options label="Interpretation" items={['Prove tomorrow will be dry','Reduce sampling noise']} current={interpretation} onPick={explain}/>
 <h3>Which decision costs less on average?</h3>
 <Options label="Cover" items={['Leave uncovered','Buy the cover']} current={decision} onPick={choose}/>
 <h3>Which limitation remains?</h3>
 <Options label="Limitation" items={['No random seed','No loss function','Few similar days']} current={limit} onPick={qualify}/>
 <button className="wx-next" onClick={e=>{e.stopPropagation();review()}}>Review forecast</button>
 <p role="status">{message}</p>
 {message.startsWith('Supported')&&<p>Review your forecast notes below. Existing notes are kept. Add your reasoning and save the project.</p>}
 </div></div>
}

export default function Weather(){
 const location=useLocation()
 const stageNumber=Number(new URLSearchParams(location.search).get('stage'))
 const [data,set]=useState(initial),[revision,version]=useState<number>(),[status,tell]=useState('Opening saved work…'),[busy,wait]=useState(false)
 const stage=Number.isInteger(stageNumber)&&stageNumber>=1&&stageNumber<=8?stageNumber:data.stage
 const c={...data,stage}
 function patch(delta:Partial<Config>){set(prev=>({...prev,...delta}));tell('Draft · save before leaving')}
 function load(){
  wait(true)
   return api('weather').then(r=>{set({...initial,...r.config});version(r.revision);tell(r.revision?'Saved version '+r.revision:'New investigation')}).catch(()=>tell('Sync unavailable. Continue in the browser.')).finally(()=>wait(false))
 }
 useEffect(()=>{load()},[])
 async function save(){
  wait(true)
  try{
   const r=await api('weather',{revision,config:c})
   version(r.revision);set(c);tell('Saved version '+r.revision)
  }catch(e){tell(String(e))}
  finally{wait(false)}
 }
 const law=useMemo(()=>sensorLaw(c.h,c.pressure,c.tolerance,c.signals),[c.h,c.pressure,c.tolerance,c.signals])
 const p=c.mix?law.average:law.point,props={c,patch}
 return <main className="journey studio weather">
 <small>WEATHER INTELLIGENCE LABORATORY　/　SYNTHETIC DATA</small>
 <div className="toolrail"><label>Investigation <select aria-label="Weather investigation" value={stage} onChange={e=>window.location.hash=jump(+e.target.value)}>{titles.map((v,i)=><option key={i} value={i+1}>{i+1} · {v}</option>)}</select></label>
 <span>{stage} / 8 · Educational simulation only</span></div>
 <h1>{goals[stage-1]}</h1>
 <fieldset disabled={busy} className="wx-fields">
 <section className="vm" key={stage}>
 {stage<=2?<History {...props}/>:stage<=4?<Evidence {...props}/>:stage===5?<><p>Using {['all days','humidity alone','humidity and pressure'][c.signals]} · {pct(p)} rain. <Link to={jump(4)}>Change the evidence</Link></p><Futures {...props} law={law}/></>:stage<=7?<Training {...props}/>:<Challenge {...props}/>}
 </section>
 <div className="toolrail">{stage>1?<Link to={jump(stage-1)}>← {titles[stage-2]}</Link>:<Link to="/learn">Back to Learn</Link>}
 {stage<8?<Link className="wx-next" to={jump(stage+1)}>{titles[stage]} →</Link>:<Link to="/notebook">Open notebook →</Link>}</div>
 <details><summary>Forecast notes and assumptions</summary>
 <p>24 synthetic days · {c.h}% humidity · {c.pressure} hPa · {c.signals} readings applied · {c.mix&&c.signals?'sample humidity ±'+c.tolerance+' points · ':''}{pct(p)} rain in the simulation · {c.n} simulations with seed {c.seed} · training rate {c.rate}, step {c.steps}.</p>
 <label>What would change your decision?<textarea rows={3} maxLength={480} value={c.note} onChange={e=>patch({note:e.target.value})}/></label>
 <p>Saving records the current investigation, inputs, training step and notes. The seeded outputs are reconstructed on return. Practice choices are temporary.</p></details>
 <div className="toolrail"><button onClick={save} disabled={revision===undefined}>Save forecast</button><span role="status">{status}</span>
 {(revision===undefined||status.includes('reload'))&&<button onClick={load}>Reload saved forecast</button>}</div>
 </fieldset>
 </main>
}
