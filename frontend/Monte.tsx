import {useEffect,useRef,useState} from 'react'
import {Activities,Goal,Equation,useGuide} from './Lab'
import {randomStream,sampleCircle,budgetGoal,range,fmt,clamp,type Trial} from './simulation'

export function Monte(){
 return <Activities title="Monte Carlo simulation" items={{'Estimate π':Circle,'Sampling budget':Budget,'Delivery times':Delivery}}/>
}
function NumberBox({label,value,set,min=0,max=999999}:{label:string,value:number,set:(v:number)=>void,min?:number,max?:number}){
 return <label>{label}<input type="number" min={min} max={max} value={value}
  onChange={e=>{if(e.target.value)set(clamp(Math.round(+e.target.value),min,max))}}/></label>
}
function Estimate({n,hits,focus,select,observe}:{n:number,hits:number,focus:string,select:(s:string)=>void,observe:string}){
 return <Equation focus={focus} select={select} terms={{
  pi:['\\pi','π','The circle has radius one. Its area π is the reference line on the plot.'],
  approx:['≈','≈','A finite fraction estimates the true area ratio. Another trial can change the answer.'],
  four:['4',4,'The square is two units wide and two high. Its area is four square units.'],
  times:['×','×','Multiply the observed fraction by the area of the whole square to estimate the area inside.'],
  inside:['N_{in}',hits,'The subscript in restricts the count to teal hits within one radius of the center.','#53e4b1'],
  divide:['/','/','Dividing by all throws gives the observed share inside.'],
  N:['N',n,'Total throws include blue misses. A miss increases this denominator without increasing the hit count.']
 }} formula="@pi @approx @four @times @inside @divide @N" live={n?'π @approx @four @times @inside @divide @N':'Waiting for the first throw'}
 result={n?`π ≈ ${fmt(4*hits/n)} · absolute error ${fmt(Math.abs(4*hits/n-Math.PI))}`:'No estimate at zero samples'} observe={observe}/>
}
function Circle(){
 const canvas=useRef<HTMLCanvasElement>(null)
 const [seed,change]=useState(42),random=useRef(randomStream(seed))
 const [running,run]=useState(false)
 const [data,update]=useState({hits:0,n:0,trace:[] as number[],previous:0,added:0})
 const {hits,n,trace}=data,estimate=n?4*hits/n:0
 const [focus,select]=useState('inside')
 function reset(next:number){
  run(false);change(next);random.current=randomStream(next)
  update({hits:0,n:0,trace:[],previous:0,added:0})
  const c=canvas.current!.getContext('2d')!
  c.clearRect(0,0,500,500);c.strokeStyle='#70e5ef';c.lineWidth=2
  c.beginPath();c.arc(250,250,249,0,2*Math.PI);c.stroke()
 }
 useEffect(()=>reset(42),[])
 function add(size:number){
  const c=canvas.current!.getContext('2d')!
  const batch=range(size).map(()=>sampleCircle(random.current,1,(x,y,hit)=>{
   c.fillStyle=hit?'#53e4b1':'#85aaff';c.fillRect(249+x*250,249+y*250,3,3)
  }))
  update(old=>{
   let {hits,n}=old
   const trace=old.trace.slice()
   for(const hit of batch){
    hits+=hit;n++
    if(n<=100||n%Math.pow(10,Math.floor(Math.log10(n))-1)===0)trace.push(n,4*hits/n)
   }
   return {hits,n,trace,previous:old.n?4*old.hits/old.n:0,added:size}
  })
 }
 useEffect(()=>{
  if(!running)return
  const id=setInterval(()=>add(100),100)
  return ()=>clearInterval(id)
 },[running])
 const point=(count:number,v:number)=>20+458*Math.log(count)/Math.log(Math.max(2,n))+','+(150-v*34)
 return <>
  <div className="vl-panel">
   <div className="row">{[1,100,1000].map(size=><button key={size} className={size===1&&!n?"cue":""} onClick={()=>{select("N");add(size)}}>+{size}</button>)}<button onClick={()=>run(!running)}>{running?'Pause':n?'Resume':'Run'}</button></div>
   <canvas width="500" height="500" ref={canvas} className={['four','times','N'].includes(focus)?'lit':''} aria-label="Uniform points in a square with an inscribed unit circle"/>
   <div className="row"><b className={focus==='inside'?'lit':''} style={{color:'#53e4b1'}}>● Inside {hits}</b><span style={{color:'#85aaff'}}>● Outside {n-hits}</span><span>Total {n}</span></div>
   <div className="lab-fields"><NumberBox label="Seed · change resets" value={seed} set={reset}/><button onClick={()=>reset(seed)}>Reset trial</button></div>
  </div>
  <div className="vl-stack">
   <Estimate {...{n,hits,focus,select}} observe={n?`Inside ${fmt(100*hits/n)}%. ${n===data.added?'This first batch sets the estimate.':`After ${data.added} more throws the estimate ${estimate===data.previous?'stayed fixed':estimate>data.previous?'rose':'fell'} from ${fmt(data.previous)} because the hit share ${estimate===data.previous?'was unchanged':estimate>data.previous?'grew':'shrank'}.`}`:'Add a point to count its location. Hits raise the fraction and misses lower it unless it is already at the limit.'}/>
   <div className="vl-panel">
    <b>Estimate by sample count · log scale</b>
    <svg viewBox="0 0 500 185">
     <path d="M20 14V150H478" stroke="#607595" fill="none"/>
     <path d={`M20 ${150-Math.PI*34}h458`} stroke="#ffbf56" strokeDasharray="6 4" strokeWidth={focus==='pi'?4:2}/>
     {n>0&&<polyline points={range(trace.length/2).map(i=>point(trace[2*i],trace[2*i+1])).concat(point(n,estimate)).join(' ')} stroke="#54defc" fill="none" strokeWidth="2"/>}
     <g fill="white"><text y="19">4</text><text y="150">0</text><text x="20" y="175">1</text><text x="480" y="175" textAnchor="end">{Math.max(n,2)}</text><text x="454" y="34" fill="#ffbf56">π</text></g>
    </svg>
   </div>
   <Goal task="Collect at least 1,000 throws and pause" ok={n>=1000&&!running} why="Watch the error move both ways. More samples reduce typical uncertainty, not every individual error." hints={['Look at the total count.','Each batch adds to your current run.','Use +1000 once with automatic sampling off.']}/>
  </div>
 </>
}
const plans=[
 ['Compare two sample sizes','Change the size and seed.','Reserve enough for a second trial.','Try 50 then 1,000.'],
 ['Run three small trials of equal size (≤100)','Keep the size fixed.','Use a fresh seed per run.','Run 50 three times with automatic seed changes.'],
 ['Compare two equal-size trials','Keep the sample count fixed.','Different seeds give separate streams.','Run 250 twice with different seeds.'],
 ['Replay seed 42 twice with 250 throws','A seed recreates the same sequence.','Enter the original seed again.','Use 42 and 250, run, then set 42 again and run.'],
 ['Spend 1,800–2,000 on at least three distinct seeds','Divide the budget into trials.','Repeated seeds duplicate work.','Use three trials of 600 with fresh seeds.']
]
function Budget(){
 const [focus,select]=useState('N')
 const {guided}=useGuide()
 const [task,choose]=useState(0),[rows,set]=useState<Trial[]>([]),[seed,change]=useState(42),[n,size]=useState(50)
 const latest=rows[0],previous=rows[1]
 const unique=new Set(rows.map(r=>r.seed)).size
 const replays=rows.filter(r=>r.seed===42&&r.n===250).length
 const spent=rows.reduce((a,r)=>a+r.n,0),ok=budgetGoal(rows,task)
 const mixed=new Set(rows.map(r=>r.n)).size>1
 const instruction=ok?[
  'You varied sample size with fresh seeds. Compare the absolute errors across the rows.',
  'Small batches magnify each hit. Compare how far apart the estimates landed.',
  'The work stayed constant, so differences come from the random draws.',
  'Both runs used the same sequence. Check that their hit counts agree.',
  'You spent the budget across independent trials, allowing a comparison of their errors.'
 ][task]:task!==3&&unique!==rows.length?'A seed was reused. Reset and keep automatic seed changes for independent trials.':
 (task===1||task===2)&&mixed?'The sizes differ. Reset and hold the throw count fixed to isolate random variation.':
 task===1&&latest?.n>100?'Reset and choose at most 100 throws to make each hit matter more.':
 spent===2000?'The budget is exhausted. Reset and reserve enough throws for every comparison.':[
  latest?'Choose a size different from '+latest.n+' and use a fresh seed.':'Start with a small trial to leave room for a larger one.',
  'Run '+(3-rows.length)+' more batches of '+(latest?.n||'up to 100')+' throws.',
  'Use '+(latest?.n||'the same number of')+' throws per trial, changing only the seed.',
  replays+' matching runs. Set seed 42 and 250 throws before each replay.',
  'Use at least three seeds. You need '+Math.max(0,1800-spent)+' more throws to reach the spending goal.'
 ][task]
 function reset(t:number){choose(t);set([]);change(42);size(50)}
 function trial(){
  select("inside")
  set([{seed,n,hits:sampleCircle(randomStream(seed),n)},...rows]);change((seed+1)%1000000)
 }
 return <>
  <div className="vl-panel">
   <div className="row"><b>{2000-spent} throws left</b><button onClick={()=>reset(task)}>Reset budget</button></div>
   <div className="lab-fields"><NumberBox label="Throws" min={1} max={2000} value={n} set={v=>{select("N");size(v)}}/><NumberBox label="Next seed" value={seed} set={change}/></div>
   <button className="vl-check" disabled={spent+n>2000} onClick={trial}>Run trial · advance seed</button>
   {spent+n>2000&&<p>Choose a smaller trial or reset the budget.</p>}
   <svg viewBox="0 0 500 155">
    <text x="12" y="22" fill="white">Estimates · newest 20</text>
    <path d={`M${20+115*Math.PI} 28v95`} stroke="#ffbf56"/>
    {rows.slice(0,20).map((r,i)=><circle key={i} cx={20+460*r.hits/r.n} cy={38+i*4} r="4" fill="#54defc"/>)}
    <g fill="white"><text x="15" y="145">0</text><text x="378" y="145">π</text><text x="470" y="145">4</text></g>
   </svg>
   <div className="lab-scroll"><table><thead><tr><th>Seed</th><th>Throws</th><th>Hits</th><th>π estimate</th><th>Error</th></tr></thead>
    <tbody>{rows.map((r,i)=><tr key={i}><td>{r.seed}</td><td className={!i&&focus==="N"?"lit":""}>{r.n}</td><td className={!i&&focus==="inside"?"lit":""}>{r.hits}</td><td>{fmt(4*r.hits/r.n)}</td><td>{fmt(Math.abs(4*r.hits/r.n-Math.PI))}</td></tr>)}</tbody></table></div>
  </div>
  <div className="vl-stack">
   <Estimate n={latest?.n||0} hits={latest?.hits||0} focus={focus} select={select} observe={latest?`Latest seed ${latest.seed}. ${previous?`Previous estimate ${fmt(4*previous.hits/previous.n)} from ${previous.n} throws. ${previous.seed===latest.seed?'Reusing a seed repeats the same starting points.':'Fresh seeds show sampling variation.'}`:'Change the seed for an independent comparison.'}`:`A trial of ${n} costs ${n} throws and leaves ${2000-n}.`}/>
   {guided&&<select aria-label="Budget challenge" value={task} onChange={e=>reset(+e.target.value)}>{plans.map(([t],i)=><option key={t} value={i}>{t}</option>)}</select>}
   <Goal key={task} task={plans[task][0]} ok={ok} why={`${spent} throws spent. ${instruction}`} hints={plans[task].slice(1)}/>
   <div className="vl-panel"><b>What does a throw cost?</b><p>Each point needs two random coordinates and a distance check. In 10 throws a single hit changes the estimate by 0.4. In 1,000 it changes it by 0.004.</p>
   Typical error shrinks with the square root of sample size. Four times the work roughly halves typical error. Compare repeated runs, even when a small trial happens to land closer.</div>
  </div>
 </>
}
function Delivery(){
 const [min,start]=useState(20),[max,end]=useState(60),[deadline,limit]=useState(45)
 const [runs,set]=useState<{n:number,hits:number,bins:number[]}[]>([])
 const [focus,select]=useState('deadline')
 function simulate(n:number){
  select('hits')
  const bins=range(20).map(()=>0)
  let hits=0
  for(let i=0;i<n;i++){
   const u=Math.random()
   bins[Math.floor(u*20)]++
   if(min+(max-min)*u<=deadline)hits++
  }
  set([{n,hits,bins},...runs.slice(0,9)])
 }
 const last=runs[0],x=20+460*(deadline-min)/(max-min)
 return <>
  <div className="vl-panel">
   <b>Uniform delivery times · minutes</b>
   <div className="lab-fields">
    <NumberBox label="Earliest" value={min} max={max-1} set={v=>{start(v);limit(Math.max(v,deadline));set([])}}/>
    <NumberBox label="Latest" value={max} min={min+1} max={180} set={v=>{end(v);limit(Math.min(v,deadline));set([])}}/>
    <NumberBox label="Deadline" min={min} max={max} value={deadline} set={v=>{select('deadline');limit(v);set([])}}/>
    <button onClick={()=>set([])}>Reset trials</button>
   </div>
   <div className="row">{[10,100,1000].map(n=><button key={n} className={n===10&&!last?"cue":""} onClick={()=>simulate(n)}>Simulate {n}</button>)}</div>
   <svg viewBox="0 0 500 265">
    <defs><clipPath id="on-time"><rect width={x} height="230"/></clipPath></defs>
    {last?.bins.map((b,i)=>{
      const h=180*b/Math.max(...last.bins)
      return <g key={i}><rect x={20+23*i} y={220-h} width="21" height={h} fill="#85aaff"/>
      <rect x={20+23*i} y={220-h} width="21" height={h} clipPath="url(#on-time)" fill={focus==='hits'?'#ffbf56':'#53e4b1'}/></g>
    })}
    <path d={`M${x} 30V225`} stroke="#ffbf56" strokeWidth={focus==='deadline'?5:2}/>
    <g fill="white"><text x={x} y="24" textAnchor="middle">{deadline}</text><text x="20" y="249">{min}</text><text x="480" y="249" textAnchor="end">{max}</text></g>
   </svg>
   Equal-length intervals are equally likely. The window covers {fmt(100*(deadline-min)/(max-min))}% of the time range. Changes clear previous trials.
  </div>
  <div className="vl-stack">
   <Equation focus={focus} select={select} terms={{
    chance:['\\hat P','P̂','The hat denotes an estimate from journeys we simulated.'],
    time:['T','T','Journey duration in minutes. Taller bars contain more trips in that time interval.'],
    by:['≤','≤','Include every arrival no later than the deadline.'],
    deadline:['d',deadline,'The gold line is the deadline in minutes. Moving it right admits more journeys.','#ffbf56'],
    hits:['N_{on}',last?.hits??0,'The subscript on counts only trips ending by the deadline. Teal marks the time window.','#53e4b1'],
    divide:['/','/','Divide successful trips by all trips to estimate the on-time chance.'],
    N:['N',last?.n??0,'Batch size. Comparing sizes helps distinguish luck from a reliable estimate.']
   }} formula="@chance(@time @by @deadline) = @hits @divide @N" live={last?'P̂(T ≤ @deadline) = @hits @divide @N':'Window = @deadline − '+min+' min'}
    result={last?`On time ≈ ${fmt(100*last.hits/last.n)}%`:'Simulate journeys to estimate the share.'}
    observe={`Model chance = (${deadline} − ${min}) / (${max} − ${min}) ≈ ${fmt(100*(deadline-min)/(max-min))}%. ${last?`This batch differs by ${fmt(100*Math.abs(last.hits/last.n-(deadline-min)/(max-min)))} percentage points.`:''}`}/>
   <div className="vl-panel"><b>Recent trials · newest first</b>
    {runs.map((r,i)=><div key={i} className="row"><span>{r.hits} of {r.n} on time</span><b>{fmt(100*r.hits/r.n)}%</b></div>)}
   </div>
   <Goal task="Compare two sample sizes in the same window" ok={new Set(runs.map(r=>r.n)).size>=2}
    why="Keep the delivery model fixed to isolate sampling variation." hints={['Choose a deadline between the endpoints.','Run one small and one large batch.','Simulate 10 and then 1,000 without editing the times.']}/>
  </div>
 </>
}
