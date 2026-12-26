import {useEffect,useState} from 'react'
import {Equation,useGuide,Activities,Goal,horizontal} from './Lab'
import {range,stats,symmetric,binomial,density,area,fmt,clamp} from './simulation'

const cyan='#54defc', green='#53e4b1', gold='#ffbf56', blue='#85aaff'
export function Probability(){
 return <Activities title="Probability distributions" items={{'Galton board':Board,'Build a distribution':Build,'Match curves':Normal}}/>
}
const rows=10
function Board(){
 const [p,setP]=useState(.5),[counts,set]=useState(()=>range(11).map(()=>0))
 const [pending,queue]=useState(0),[balls,show]=useState<number[][]>([]),[k,pick]=useState(5)
 const n=stats(counts).sum, theory=binomial(rows,p), peak=Math.max(...theory,...counts.map(c=>c/(n||1)))
 const [focus,select]=useState('p')
 const [picked,mark]=useState(false)
 function inspect(i:number){pick(i);mark(true);select('count')}
 useEffect(()=>{
   if(!pending)return
   const paths=range(Math.min(20,pending)).map(()=>{
     let rights=0
     return [0,...range(rows).map(()=>rights+=Number(Math.random()<p))]
   })
   let step=0
   const timer=setInterval(()=>{
     if(step<=rows){show(paths.map((path,i)=>[300+44*(path[step]-step/2)+(i%5-2)*3,30+26*step-3*Math.floor(i/5)]));step++;return}
     clearInterval(timer)
     set(old=>{const next=old.slice();for(const path of paths)next[path[rows]]++;return next})
     show([]);queue(left=>left-paths.length)
   },75)
   return ()=>clearInterval(timer)
 },[pending,p])
 function reset(){mark(false);queue(0);show([]);set(range(11).map(()=>0))}
 const observed=n?counts.reduce((a,c,i)=>a+c*i,0)/n:0
 return <>
  <div className="vl-panel">
   <div className="row">{[1,20,200].map(size=><button key={size} disabled={!!pending} className={size===20&&!n?"cue":""} onClick={()=>{select("N");queue(size)}}>Drop {size}</button>)}<button onClick={reset}>Reset</button></div>
   <svg viewBox="0 0 600 510" aria-label="Galton board and relative frequency histogram">
    {range(rows).map(i=><g key={i}>{range(i+1).map(j=><circle key={j} cx={300+44*(j-i/2)} cy={38+26*i} r="4" fill={focus==='rows'?gold:blue}/>)}</g>)}
    <path d="M278 56L300 30L322 56" fill="none" stroke={focus==='p'?gold:cyan} strokeWidth="3"/>
    {balls.map(([x,y],i)=><circle className="fall" key={i} cx={x} cy={y} r="5" fill={green}/>)}
    {counts.map((c,i)=>{
      const h=130*c/(n||1)/peak,t=460-130*theory[i]/peak
      return <g key={i} transform={`translate(${80+44*i} 0)`} tabIndex={0} role="button" aria-label={'Bin '+i} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')inspect(i)}} onClick={()=>inspect(i)} style={{cursor:'pointer'}}>
        <rect x="-21" y="300" width="42" height="160" fill={k===i?'#254661':'#132438'} stroke="#355069"/>
        <rect x="-16" y={460-h} width="32" height={h} fill={i===k?gold:cyan}/>
        <path d={`M-19 ${t}h38`} stroke={green} strokeWidth="4"/>
        <text y="320" fill="white" textAnchor="middle">{c}</text><text y="484" textAnchor="middle" fill={i===k?gold:'white'}>{i}</text>
      </g>
    })}
    <path d={`M${80+440*p} 290v174`} stroke={gold} strokeDasharray="5 4" strokeWidth={['E','times','equals'].includes(focus)?4:2}/>
   </svg>
   <div className="row"><b>▮ Observed</b><span style={{color:green}}>━ Binomial</span><span style={{color:gold}}>┊ Expected bin</span></div>
   <label>Right {Math.round(p*100)}% · Left {Math.round(100-p*100)}%
    <input className={focus==="p"?"cue":""} type="range" min="0" max="100" step="5" value={Math.round(p*100)} onChange={e=>{reset();select("p");setP(+e.target.value/100)}}/></label>
   Changing the bias starts a fresh sample.
  </div>
  <div className="vl-stack">
   <Equation focus={focus} select={select} terms={{
    E:['E[X]',fmt(rows*p),'Expected bin number, marked by the gold line. A long run tends toward this average even if it falls between bins.',gold],
    rows:['r',10,'Ten rows give each ball ten independent chances to go right.'],
    p:['p',p,'Probability of going right at one peg. Increasing it moves the predicted center toward higher bins.',green],
    times:['×','×','Add the same right-turn probability once per row.'],
    count:['n_k',counts[k],`The subscript k selects bin ${k}. These balls made exactly ${k} right turns.`,gold],
    N:['N',n,'Count all landed balls. More landings usually stabilize the observed proportions.'],
    divide:['/','/','Divide the selected count by all landings so different batch sizes can be compared.']
   }} formula={['count','N','divide'].includes(focus)?'fₖ = @count @divide @N':'@E = @rows @times @p'}
    live={['count','N','divide'].includes(focus)?'f('+k+') = @count @divide @N':'E[X] = @rows @times @p'}
    result={['count','N','divide'].includes(focus)?n?`Bin ${k} · ${fmt(counts[k]/n*100)}% observed`:'Waiting for the first landing':`Expected bin = ${fmt(10*p)}`}
    observe={`${n} landed · ${pending} pending. ${n?'Average bin '+fmt(observed)+' versus expected '+fmt(10*p)+'.':'Drop a batch to see the blue bars.'} Bin ${k} has a ${fmt(100*theory[k])}% chance per ball.`}/>
   <div className="row"><button onClick={()=>select('E')}>Expected center</button><button onClick={()=>select('count')}>Observed share</button></div>
   <details><summary>Why does a bell shape appear?</summary>Counting right turns gives a binomial distribution. More balls reveal its shape. With many rows and enough expected turns both ways, a normal bell curve approximates that shape.</details>
   <Goal task="Find a most likely bin after at least 20 landings" ok={picked&&n>=20&&Math.max(...theory)-theory[k]<1e-9}
    why={!picked?'Tap the bin with the highest green mark.':n<20?'Drop 20 to compare a sample with the model.':theory[k]>=Math.max(...theory)-1e-9?'This bin has the highest theoretical chance.':'A tall observed bar can be a sampling fluctuation.'}
    hints={['Look near the expected bin.','Compare the green marks, not the counts.','At 50% right, drop 20 and select bin 5.']}/>
  </div>
 </>
}
const puzzles=[
 ['Reach mean 10','Balance the points around 10.','Six points need a total of 60.','Move 6 to 12.'],
 ['Increase spread at fixed mean','Move the outer points apart.','Offset every increase with an equal decrease.','Move 8 to 6 and 12 to 14.'],
 ['Match A’s mean with a different variance','Compare the two rows of points.','Keep the same sum with six points.','Move 8 and 12 both to 10.'],
 ['Build a symmetric histogram','Imagine folding the stacks together.','Pair equal counts at equal distances.','Move 6 to 8.'],
 ['Remove the outlier','Find the most isolated point.','Look for the largest squared distance.','Select 20 and remove it.']
]
const reference=[8,9,10,10,11,12]
const presets=[[6,8,9,10,10,11],reference,reference,[6,9,10,10,11,12],[8,9,10,10,11,12,20]]
function Build(){
 const [task,choose]=useState(0),[xs,set]=useState(presets[0]),[i,pick]=useState(0)
 const s=stats(xs),a=stats(presets[task]),d=xs[i]-s.mean
 const [focus,select]=useState('mean')
 const [spread,show]=useState(false)
 const {guided}=useGuide()
 const X=(v:number)=>30+27*v
 function reset(t:number){choose(t);show(t!==0);select(t?"distance":"mean");set(presets[t]);pick(0)}
 function move(j:number,x:number){pick(j);select(spread?"distance":"point");set(old=>old.map((v,k)=>j===k?clamp(Math.round(x),0,20):v))}
 const same=s.mean===10
 const ok=[same,same&&s.variance>a.variance+1e-9,same&&Math.abs(s.variance-a.variance)>1e-9,xs.length>=3&&symmetric(xs),xs.length===6&&xs.slice().sort((a,b)=>a-b).join()===reference.join()][task]
 const why=[`Total ${s.sum} min. ${same?"The mean is 10 minutes.":"Move points "+(s.sum<10*s.n?"right":"left")+" by "+Math.abs(10*s.n-s.sum)+" minutes in total."}`,same?s.variance>a.variance?'Larger squared distances lifted variance while the mean stayed at 10.':'Move two outer points equally far apart.':'Balance both sides to keep 10.',same?s.variance!==a.variance?'The equal totals hide different amounts of spread.':'Move two points inward by equal amounts.':'A balances at 10.',ok?'Every point has a mirror partner.':xs.length<3?'Use at least three points.':'Some heights differ across the midpoint.',ok?'Removing 20 pulls the mean and spread down.':'Keep the original cluster intact.'][task]
 const all=['sum','N','divide','variance'].includes(focus)
 return <>
  <div className="vl-panel">
   <div className="row"><b>Delivery minutes · drag a dot or tap its destination</b><button onClick={()=>reset(task)}>Reset</button></div>
   <svg style={{touchAction:"none"}} viewBox="0 0 600 405">
    {range(21).map(v=><g key={v} onClick={()=>move(i,v)}>
     <rect x={X(v)-13.5} width="27" height="405" fill={v%2?'#122539':'transparent'}/>
     <text x={X(v)} y="390" textAnchor="middle" fill="white">{v}</text>
    </g>)}
    {task===2&&reference.map((v,j)=><circle key={j} cx={X(v)} cy={j===3?28:52} r="10" fill={blue}/>)}
    <path d={`M${X(s.mean)} 74V365`} stroke={gold} strokeWidth={focus==='mean'?6:2}/>
    <text x={X(s.mean)} y="70" fill={gold} textAnchor="middle">μ {fmt(s.mean)}</text>
    {['distance','square','variance','sd','root'].includes(focus)&&<path d={`M${X(s.mean)} 95H${X(xs[i])}V${348-27*xs.slice(0,i).filter(v=>v===xs[i]).length}`} stroke={gold} strokeWidth="4" fill="none"/>}
    {xs.map((v,j)=><g key={j} onClick={()=>{pick(j);select("point")}} {...horizontal(x=>move(j,(x-30)/27))}><circle cx={X(v)} cy={348-27*xs.slice(0,j).filter(t=>t===v).length} r="13" fill="transparent" stroke="transparent" vectorEffect="non-scaling-stroke" strokeWidth="20"/><circle cx={X(v)} cy={348-27*xs.slice(0,j).filter(t=>t===v).length} r="13"
      fill={i===j?gold:all?green:cyan} strokeWidth={focus==='point'&&i===j?4:1} stroke="#102033"/></g>)}
   </svg>
   <label>Selected delivery<select value={i} onChange={e=>{pick(+e.target.value);select('point')}}>{xs.map((v,j)=><option key={j} value={j}>#{j+1} · {v} min</option>)}</select></label>
   <div className="row"><button disabled={xs[i]===0} onClick={()=>move(i,xs[i]-1)}>−1</button>Point {i+1} · {xs[i]}<button disabled={xs[i]===20} onClick={()=>move(i,xs[i]+1)}>+1</button>
    <button disabled={xs.length===1} onClick={()=>{select("N");set(xs.filter((_,j)=>i!==j));pick(0)}}>Remove</button>
    <button disabled={xs.length===9} onClick={()=>{select("N");pick(xs.length);set([...xs,10])}}>Add</button></div>
   <p>{task===2?'Blue A':'Start'} · Mean {fmt(a.mean)} · Variance {fmt(a.variance)}</p>
   <b>Now · N {s.n} · Mean {fmt(s.mean)} · Variance {fmt(s.variance)} · SD {fmt(s.sd)}</b>
  </div>
  <div className="vl-stack">
   {guided&&<select aria-label="Data challenge" value={task} onChange={e=>reset(+e.target.value)}>{puzzles.map(([t],j)=><option key={t} value={j}>{t}</option>)}</select>}
   <Equation focus={focus} select={select} terms={{
    mean:['\\mu',fmt(s.mean),'Mean delivery time at the gold line. Moving one dot by a minute changes this by 1/N minute.',gold],
    point:['x_i',xs[i],`Dot ${i+1} is the selected delivery in minutes. The subscript i identifies it among the ${s.n} observations.`,gold],
    distance:['(x_i-\\mu)','('+xs[i]+' − '+fmt(s.mean)+')',`The horizontal gap from the mean is ${fmt(d)} min. Its sign tells which side the delivery is on.`,gold],
    sum:['\\sum','Σ','Add one contribution for every dot, including repeated times.'],
    square:['{}^2','²','Multiply each gap by itself. This prevents early and late deliveries from canceling.'],
    N:['N',s.n,'The number of deliveries. Adding a point changes how much each one counts.'],
    variance:['\\sigma^2',fmt(s.variance),'Population variance averages squared gaps in minutes squared. Larger gaps contribute much more.',green],
    divide:['/','/','Divide the total equally among all deliveries to get an average.']
   }} formula={spread?'@variance = @sum @distance@square @divide @N':'@mean = @sum @point @divide @N'}
    live={spread?'σ² ≈ ('+xs.map((v,j)=>j===i?'@distance@square':'('+v+' − '+fmt(s.mean)+')²').join(' + ')+') @divide @N':'μ = ('+xs.map((v,j)=>j===i?'@point':v).join(' + ')+') @divide @N'}
    result={spread?`σ² ≈ ${fmt(s.squares)} / ${s.n} ≈ ${fmt(s.variance)} min²`:`μ = ${s.sum} / ${s.n} ≈ ${fmt(s.mean)} min`}
    observe={spread?`Point ${i+1} contributes ${fmt(d*d)} min² to the sum. Standard deviation σ = √variance ≈ ${fmt(s.sd)} min.`:`Point ${i+1} contributes ${xs[i]} / ${s.n} ≈ ${fmt(xs[i]/s.n)} min to the mean. Average changed by ${fmt(s.mean-a.mean)} min from the start.`}/>
   <div className="row"><button onClick={()=>{show(false);select('mean')}}>Mean</button><button onClick={()=>{show(true);select('distance')}}>Spread</button></div>
   <Goal key={task} task={puzzles[task][0]} ok={ok} why={why} hints={puzzles[task].slice(1)}/>
   <details><summary>Population or sample?</summary>These dots are the whole population. To estimate variance from an independent sample, divide the squared gaps by N − 1 instead (N ≥ 2).</details>
  </div>
 </>
}
const matches=[
 ['1 · Match average timing','Keep the shape fixed and move the peak.','Compare the two mean values on the time axis.','Move the gold point to +2 minutes.'],
 ['2 · Match consistency','Keep the average fixed.','A larger standard deviation makes the curve wider.','Move the green point right until σ is 1.5 minutes.'],
 ['3 · Match both couriers','Align the centers before comparing widths.','The green point sits one standard deviation right of the mean.','Set the mean to 2 and the standard deviation to 1.5.'],
 ['4 · Arrive within one minute','Count deliveries up to a minute early or late.','The promised time is zero. Set equal distances on either side.','Set the blue boundary to −1 and the violet boundary to +1.'],
 ['5 · Find the central 68%','Center the interval on the mean.','Extend one standard deviation each way.','Subtract and add 1.5 to the mean of 2.']
]
function Normal(){
 const {guided}=useGuide()
 const [m,mean]=useState(-2),[s,spread]=useState(1),[task,choose]=useState(0)
 const [edit,editField]=useState({name:'',text:''})
 const [lo,left]=useState(-3),[hi,right]=useState(3)
 const [focus,select]=useState('mean')
 const tm=2,ts=task===0?1:1.5,region=task>=3,shade=region||!guided
 const canMean=!guided||task===0||task===2,canWidth=!guided||task===1||task===2
 const timing=(n:number)=>n===0?'on time':Math.abs(n)+' min '+(n<0?'early':'late')
 const chance=fmt(100*area(lo,hi,m,s))
 const violet='#c49aff'
 const X=(x:number)=>300+25*x,Y=(x:number,u=m,v=s)=>350-360*density(x,u,v)
 function path(a:number,b:number,u=m,v=s){return range(241).map(i=>{const x=a+(b-a)*i/240;return (i?'L':'M')+X(x)+' '+Y(x,u,v)}).join('')}
 const ok=region?task===3?lo===-1&&hi===1:lo===m-s&&hi===m+s:m===tm&&s===ts
 function reset(t:number){
  editField({name:'',text:''});choose(t);mean(t===1||t>=3?2:-2);spread(t>=3?1.5:1);left(-3);right(3);select(t===1?'width':t>=3?'a':'mean')
 }
 const snap=(x:number)=>Math.round((x-300)/12.5)/2
 const fields:[string,number,number,number,(v:number)=>void,boolean,string,string][]=[
  ['Mean',m,-4,4,mean,canMean,'mean',gold],['Std. deviation',s,.5,3,spread,canWidth,'width',green],
  ['From',lo,-10,hi-.5,left,shade,'a',blue],['To',hi,lo+.5,10,right,shade,'b',violet]]
 function update(i:number,v:number){
  const [,,min,max,set,enabled,id]=fields[i]
  if(enabled){select(id);set(clamp(Math.round(v*2)/2,min,max))}
 }
 const delta=m-(task===1||region?2:-2)
 const feedback=region?`The shaded window covers ${chance}% of deliveries. The height is density, the concentration per minute. The area across the window gives its probability.`:
  `Average ${timing(m)}. ${delta?'The center moved '+Math.abs(delta)+' min '+(delta>0?'right':'left')+'.':'The center has stayed fixed.'} ${s===1?'Spread is unchanged at 1 min.':s>1?'A wider curve means less consistent times.':'A narrower curve means more consistent times.'}`
 const why=region?ok?'Both edges enclose the requested times.':task===3?'Move each edge toward one minute from zero.':'Measure from the average delivery time, not zero.':
  (m===tm?'Average matches. ':`Target ${timing(tm)}. Move gold ${Math.abs(tm-m)} min ${tm>m?'right':'left'}. `)+
  (s===ts?'Spread matches.':`You are ${s<ts?'more':'less'} consistent. Move green ${s<ts?'right':'left'} by ${Math.abs(ts-s)} min.`)
 return <>
  <div className="vl-panel"><div className="row"><b>{shade?'Measure a delivery window':'Minutes from promised delivery'}</b><button onClick={()=>reset(task)}>Reset</button></div>
   <svg style={{touchAction:"none"}} viewBox="0 0 600 430">
    <text x="18" y="28" fill="white">Density · concentration per minute</text>
    {range(11).map(i=><g key={i}><path d={`M${50+50*i} 45v305`} stroke={i===5?'#8098af':'#253c51'}/><text x={50+50*i} y="394" fill="white" textAnchor="middle">{2*i-10}</text></g>)}
    <text x="300" y="420" textAnchor="middle" fill="white">Early ← Minutes from promise → Late</text>
    {shade&&<path d={path(lo,hi)+`L${X(hi)} 350H${X(lo)}Z`} fill={focus==='P'?gold:green} opacity=".45"/>}
    {!region&&<path d={path(-11,11,tm,ts)} stroke={blue} strokeWidth="4" strokeDasharray="8 5" fill="none"/>}
    <path d={path(-11,11)} stroke={cyan} strokeWidth="3" fill="none"/>
    <path d="M25 350H575" stroke="white"/>
    <path d={`M${X(m)} 350V${Y(m)}M${X(m)} ${Y(m+s)}H${X(m+s)}`} stroke={gold} fill="none" strokeDasharray="4 4"/>
    {fields.map(([,v,,, ,enabled,id,color],i)=>{
     if(i>1&&!shade)return null
     const x=i===1?m+s:v,y=i>1?363:Y(x)
     return <g key={id} opacity={enabled?1:.45} {...(enabled?horizontal(px=>update(i,snap(px)-(i===1?m:0))):{})}>
      {i>1&&<path d={`M${X(v)} 350V${Y(v)}`} stroke={color} strokeWidth={id===focus?5:2}/>}
      <circle cx={X(x)} cy={y} stroke="transparent" strokeWidth="30" vectorEffect="non-scaling-stroke" r={focus===id?16:12} fill={color}/>
      {i>1&&<text x={X(v)} y="369" textAnchor="middle">{id}</text>}
     </g>
    })}
   </svg>
   {!region&&<div style={{color:blue}}>┄ Target · Average {timing(tm)} · Standard deviation {ts} min</div>}
   <div className="lab-fields">{fields.map(([name,v,min,max,,enabled,id,color],i)=>enabled&&<label key={id} style={{color}}>{name} (min)<input className={focus===id?'cue':''} type="number" min={min} max={max} step=".5" value={edit.name===name?edit.text:v}
     onFocus={()=>select(id)} onBlur={()=>editField({name:'',text:''})}
     onChange={e=>{const text=e.target.value;editField({name,text});if(text)update(i,+text)}}/></label>)}</div>
  </div>
  <div className="vl-stack">
   <select aria-label="Curve challenge" value={task} onChange={e=>reset(+e.target.value)}>{matches.map(([t],i)=><option key={t} value={i}>{t}</option>)}</select>
   <Equation focus={focus} select={select} terms={{
    mean:['\\mu',m,'Mean in minutes. Move the gold center right for later deliveries without changing the spread.',gold],
    width:['\\sigma',s,'Standard deviation in minutes. The green handle sits this far from the mean. Increase it to make delivery times more variable.',green],
    square:['{}^2','²','Squaring the standard deviation gives variance in minutes squared.'],
    X:['X','X','One delivery’s offset from the promise in minutes. Negative values are early.'],
    model:['\\sim \\mathcal N','∼ N','The timing follows a normal bell curve. Its two inputs are mean and variance.'],
    a:['a',lo,'Earliest included minute. Move blue left to include more early deliveries.',blue],
    b:['b',hi,'Latest included minute. Move violet right to include more late deliveries.',violet],
    P:['P','P','Probability is the total shaded area between the two edges. Each ≤ includes the endpoint.']
   }} formula={region?'@P(@a ≤ @X ≤ @b)':'@X @model(@mean, @width@square)'}
    live={region?'@P(@a ≤ @X ≤ @b)':'@X @model(@mean, @width@square)'}
    result={region?`≈ ${chance}% within the window · μ = ${m}, σ = ${s} min`:`Mean ${m} min · variance ${fmt(s*s)} min²`} observe={feedback}/>
   <Goal key={task} task={matches[task][0]} ok={ok} why={why} hints={matches[task].slice(1)}/>
   {guided&&task<4&&<button onClick={()=>reset(task+1)}>Next exercise · {matches[task+1][0]}</button>}
   {shade&&<details><summary>How do we measure area?</summary>
    The integral ∫ adds tiny strips. Each has height f(x), the density at minute x, and width dx. Here the limits are {lo} and {hi} minutes.
    <div>∫ from {lo} to {hi} of f(x) dx ≈ {chance}%</div></details>}
  </div>
 </>
}
