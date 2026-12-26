import {useState} from 'react'
import {Activities,Goal,Equation,useGuide,horizontal} from './Lab'
import {range,clamp} from './simulation'
import {posterior,pct} from './inference'
import './inference.css'

export function Bayes(){
 return <Activities title="Bayesian inference" items={{'Factory investigation':Factory,'Update your beliefs':Forecast,'Visual puzzles':Puzzles}}/>
}
const notes={
 B:'Prior P(B) uses all 1,000 bulbs. Before inspection, 200 come from B.',
 A:'Prior P(A) is A’s production share. Count all 800 bulbs in A.',
 DB:'Likelihood P(D | B) starts inside B. Of 200 bulbs from B, 20 fail inspection (10%).',
 DA:'Given factory A, look only at its 800 bulbs. The 16 faults give a 2% likelihood.',
 D:'Evidence D means the bulb failed. Both factories contribute to its probability, 36 out of 1,000.',
 BD:'Posterior P(B | D) starts with the 36 failures. Of those, 20 came from B. Read the bar as “given”.'
}
function Factory(){
 const [sorted,sort]=useState([false,false]),[joined,join]=useState(false),[choice,answer]=useState('')
 const [focus,setFocus]=useState('A')
 const {guided}=useGuide()
 const both=sorted.every(Boolean)
 const show=joined&&choice==='B'
 const theory=show||!guided
 function reset(){sort([false,false]);join(false);answer('');setFocus('A')}
 const groupB=['B','DB','BD','part','b'].includes(focus)
 const factoryTerms={
  A:['P(A)','0.80',notes.A,'#54defc'],B:['P(B)','0.20',notes.B,'#53e4b1'],
  DB:['P(D|B)','0.10',notes.DB],DA:['P(D|A)','0.02',notes.DA],BD:['P(B|D)','55.6%',notes.BD,'#53e4b1'],D:['P(D)','0.036',notes.D,'#ffbf56'],
  n:['N',1000,'All bulbs before inspection. Multiply a factory’s share by this count to find its output.'],
  part:['N_B',200,'B supplies 200 bulbs. Count only the failures within those 200 for its defect rate.','#53e4b1'],
  other:['N_A',800,'A supplies 800 bulbs. Its larger production makes even a small defect rate matter.'],
  a:['D_A',16,'Failures from A. Multiply its production by its failure rate.'],
  b:['D_B',20,'Failures from B. A smaller output can still contribute more defects.','#53e4b1']
 } satisfies import('./Lab').Symbols
 const inspect=(id:string)=>setFocus(id)
 const selected=({part:'B',other:'A',a:'DA',b:'DB',n:'all'} as Record<string,string>)[focus]||focus
 return <>
  <div className="vl-panel">
   <div className="row"><b>1,000 bulbs · expected counts</b><button onClick={reset}>Reset</button></div>
   <p>Inspect each factory. Separate the amber faults from working bulbs, then pool the faults.</p>
   <svg viewBox="0 0 540 512" aria-label="Expected production and grouped faulty bulbs">
    <defs><path id="bulb" d="M-2 2a4 4 0 1 1 4 0v2h-4ZM-2 5h4v1h-4Z"/></defs>
    {['A','B'].map((name,j)=>{
     const n=j?200:800,bad=j?20:16,y=j?325:52,color=j?'#53e4b1':'#54defc'
     const population=selected===name||selected==='D'+name||selected==='all'
     return <g key={name} onClick={()=>setFocus(name)} style={{cursor:'pointer'}}>
      <path d={`M22 ${y-16}v-21l13 7v-7l13 7v-12h7v26Z`} fill={color}/>
      <text x="65" y={y-17} fill={color}>Factory {name} · {n} bulbs · {j?10:2}% defective</text>
      <rect x="12" y={y-10} width="516" height={n/40*11.5+8} rx="6" fill={population?'#244059':'#142537'} stroke={population?color:'none'}/>
      {range(n).map(i=>{
       const fault=i>=n-bad,k=i-n+bad,out=fault&&sorted[j]
       const active=selected==='D'||selected==='BD'?fault:population
       const x=out?(joined?46+(k+j*16)*12.8:40+j*245+k*11.5):22+i%40*12.7
       const top=out?454:y+Math.floor(i/40)*11.5
       return <use key={i} href="#bulb" style={{transform:`translate(${x}px,${top}px)`}} className="bulb"
        fill={fault?(focus==='BD'&&j?color:'#ffbd56'):color} opacity={!active?.23:focus==='BD'&&!j?.45:1}
        onClick={e=>{e.stopPropagation();setFocus(fault?(joined&&j?'BD':'D'+name):name)}}/>
      })}
     </g>
    })}
    <rect x="14" y="423" width="512" height="78" rx="9" fill="none" stroke={joined?'#ffbd56':'#47627b'}/>
    {sorted.map((s,j)=>s&&<text key={j} x={45+245*j} y="487" fill="white">{j?'B · 20 faults':'A · 16 faults'}</text>)}
   </svg>
   <div className="row">{['A','B'].map((name,j)=><button key={name} className={guided&&!sorted[j]&&(j===0||sorted[0])?"cue":""} onClick={()=>{sort(sorted.map((v,i)=>i===j||v));setFocus('D'+name)}}>{sorted[j]?(j?'B · 180 working':'A · 784 working'):'Separate '+name}</button>)}
    <button className={both&&!joined?"cue":""} disabled={!both} onClick={()=>{join(true);setFocus('D')}}>Pool faults</button></div>
  </div>
  <div className="vl-stack">
   <Equation focus={focus} select={inspect} terms={factoryTerms}
    formula={theory?'@BD = (@DB × @B) / @D':joined?'Failures = @a + @b':!sorted.some(Boolean)?'Output = @n × '+(groupB?'@B':'@A'):groupB?'Faults = @part × @DB':'Faults = @other × @DA'}
    live={theory?'P(B|D) = (@DB × @B) / ((@DA × @A) + (@DB × @B))':joined?'Failures = @a + @b':!sorted.some(Boolean)?'Output = @n × '+(groupB?'@B':'@A'):groupB?'Faults = @part × @DB':'Faults = @other × @DA'}
    result={theory?'20 / (16 + 20) ≈ 55.6%':joined?'36 possible returns':!sorted.some(Boolean)?(groupB?'200 bulbs from B':'800 bulbs from A'):groupB?'20 faults from B':'16 faults from A'}
    observe={theory?'Both calculations restrict the draw to failed bulbs. Multiplying numerator and denominator by 1,000 converts the probabilities to counts.':joined?'Choose the source with the larger share of this smaller group.':both?'Pool both sets to change the reference group from production to failures.':sorted.some(Boolean)?'Now separate the other factory’s bulbs.':'A supplies 800 and B supplies 200. Inspect the failure rates next.'}/>

   <div className="vl-panel">
    <b>{joined?'Draw one of the 36 faults at random':'Inspect production'}</b>
    <p>{joined?'Which factory is more likely to be its source?':'Tap a factory or bulb to highlight its group. These are model counts, not a random sample.'}</p>
    <div className="row">{['A','B'].map(name=><button key={name} aria-pressed={joined?choice===name:selected===name} onClick={()=>{if(joined)answer(name);setFocus(joined&&name==='B'?'BD':name)}}>Factory {name}</button>)}</div>
    {choice==='A'&&<p>A makes more bulbs but contributes only 16 of the 36 failures. Compare the two amber groups.</p>}
   </div>
   {theory&&<div className="vl-panel"><b>Bayes’ theorem · read | as “given”</b>
    <p>P(D) = P(D|A)P(A) + P(D|B)P(B)<br/>0.02 × 0.80 + 0.10 × 0.20 = 0.036</p>
    <p>Switching what you know changes the group you divide by. A fault given B uses 20/200. B given a fault uses 20/36.</p>
   </div>}
   <Goal task="Trace a defective bulb" ok={show} why={show?'B’s higher failure rate outweighs its smaller output.':joined?'Count the faults from each source.':'Inspect and pool both batches first.'}
    hints={['Only failed bulbs can be drawn.','Compare 800 × 2% with 200 × 10%.','Select B after pooling. It contributes 20 versus 16.']}/>
  </div>
 </>
}

function Bar({value,label,active=false}:{value:number,label:string,active?:boolean}){
 return <div className={active?'lit':''}>{label} · {pct(value)}<div className="belief"><div style={{width:pct(value)}}/></div></div>
}
const indicators:[string,number,number][]=[['Heavy clouds',.8,.2],['West wind',.6,.5],['Dry air',.15,.75]]
function Forecast(){
 const [prior,set]=useState(.3),[index,select]=useState(0)
 const [history,record]=useState<{index:number,value:number,correct:boolean}[]>([])
 const [guess,predict]=useState(''),[estimate,enter]=useState('')
 const current=history.at(-1)?.value??prior
 const [name,wet,dry]=indicators[index],after=posterior(current,wet,dry)!
 const done=history.some(h=>h.index===index)
 const [focus,selectTerm]=useState('prior')
 const {guided}=useGuide()
 const input=done?history.at(-2)?.value??prior:current
 const updated=done?current:after
 const evidence=wet*input+dry*(1-input)
 const reveal=done||!guided||!!estimate&&Math.abs(+estimate-100*after)<=.5
 const dec=(n:number)=>Number(n.toFixed(5))

 function clear(){predict('');enter('')}
 function reset(v:number){set(v);record([]);select(0);clear()}
 const good=guess===(after>current?'Increase':'Decrease')
 const close=estimate!==''&&+estimate>=0&&+estimate<=100&&Math.abs(+estimate-100*after)<=.5
 return <>
  <div className="vl-panel"><div className="row"><b>Rain vs dry · teaching model</b><button onClick={()=>reset(prior)}>Reset</button></div>
   <label>Starting rain chance {pct(prior)}<input type="range" min="5" max="95" step="5" disabled={!!history.length} value={Math.round(prior*100)} onChange={e=>{selectTerm("prior");reset(+e.target.value/100)}}/></label>
   <p>Inspect a clue, predict its effect, then apply it once.</p>
   <div className="row">{indicators.map(([label],i)=><button key={i} disabled={history.some(h=>h.index===i)} aria-pressed={index===i} onClick={()=>{select(i);selectTerm("wet");clear()}}>{label}</button>)}</div>
   <Bar value={wet} label={name+' given rain'} active={focus==='wet'||focus==='total'}/>
   <Bar value={dry} label={name+' given dry'} active={focus==='dry'||focus==='total'}/>
   <b>Rain probability over time</b>
   <Bar value={prior} label="Starting prior" active={history.length===Number(done)&&focus==='prior'}/>
   {history.map((h,i)=><Bar key={i} value={h.value} label={indicators[h.index][0]} active={i===history.length-1-Number(done)&&focus==='prior'||i===history.length-1&&done&&focus==='post'}/>)}
   <p>This toy model assumes clues are independent once rain or dry is known. Real weather indicators can depend on one another. This is a lesson, not a forecast.</p>
  </div>
  <div className="vl-stack">
   <Equation focus={focus} select={selectTerm} terms={{
    prior:['P(R)',dec(input),'Rain share before this clue. Each earlier update becomes the next starting belief.','#ffbf56'],
    wet:['P(E|R)',wet,'Chance of this clue among rainy days. A higher value favors rain when the other likelihood stays fixed.','#53e4b1'],
    dry:['P(E|\\neg R)',dry,'The ¬ means no rain. A clue common on dry days is less convincing evidence of rain.'],
    post:['P(R|E)',reveal?pct(updated):'Rain given the clue','Restrict the group to days showing this clue and find the rainy share.'],
    total:['P(E)',dec(evidence),'Add rainy and dry matches. This total is the denominator because the clue was observed.']
   }} formula="@post = (@wet × @prior) / @total"
    live="P(R|E) ≈ (@wet × @prior) / (@wet × @prior + @dry × (1 − @prior))"
    result={reveal?`${pct(input)} → ${pct(updated)} rain`:`Rainy matches ${pct(input*wet)} · all matches ${pct(evidence)}`}
    observe={reveal?`${name} is more common on ${wet>dry?'rainy':'dry'} days. The rain chance ${wet>dry?'rises':'falls'} by ${pct(Math.abs(updated-input)).replace('%','')} percentage points.`:'The vertical bar means given. Predict which group this clue favors.'}/>
   <div className="vl-panel"><b>{done?'Observation recorded':name+' · predict rain probability'}</b>
    {!done&&!guided&&<button onClick={()=>{record([...history,{index,value:after,correct:false}]);clear()}}>Apply this clue</button>}
    {!done&&guided&&<>
     <div className="row">{['Increase','Decrease'].map(g=><button key={g} aria-pressed={guess===g} onClick={()=>predict(g)}>{g}</button>)}</div>
     {guess&&<><p>{good?'Correct direction.':'Check the direction.'} This clue is more common on {wet>dry?'rainy':'dry'} days.</p>
      <label>Posterior %<input type="number" min="0" max="100" value={estimate} onChange={e=>enter(e.target.value)}/></label>
      <button className="vl-check" disabled={!estimate} onClick={()=>{selectTerm("post");record([...history,{index,value:after,correct:good&&close}]);clear()}}>Apply evidence</button>
      {estimate&&<p>{close?'Within half a percentage point.':'Divide the rainy matches by all matches. You can revise before applying.'}</p>}</>}
    </>}
    {done&&<p>Rain changed from {pct(history.at(-2)?.value??prior)} to {pct(current)}. {history.length<3?'Select another clue.':'All three clues applied.'}</p>}

   </div>
   <Goal task="Apply two clues with accurate predictions" ok={history.filter(h=>h.correct).length>=2}
    why={history.filter(h=>h.correct).length+' correct directions and percentages. Reset to try again.'}
    hints={['Compare how often the clue appears in each group.','Divide rainy matches by the sum of both matching shares.','At 30% rain, heavy clouds give 24 / (24 + 14), about 63%.']}/>
  </div>
 </>
}
const tasks=['Find B’s share of faults','Separate prior and likelihood','Predict the direction','Find the fault rate given B','Investigate a rare source','Build a target posterior']
function Puzzles(){
 const [focus,select]=useState('B')
 const [checked,check]=useState(false)
 const {guided}=useGuide()
 const [task,choose]=useState(0),[variant,change]=useState(()=>Math.floor(Math.random()*3))
 const [answer,enter]=useState(''),[second,extra]=useState(''),[made,move]=useState(5)
 const rare=task===4,build=task===5
 const b=rare?10:build?200:100*(variant+1),a=1000-b
 const A=build?10:rare?99:a/100*(task===2&&variant===1?12:2)
 const B=build?made:rare?7+variant:b/10
 const target=(variant+1)/(variant+2),share=B/(A+B)
 const direction=B/b>A/a?'Increase':'Decrease'
 const match=(s:string,x:number)=>s!==''&&Math.abs(+s-100*x)<=.050001
 const ok=[match(answer,share),match(answer,b/1000)&&match(second,B/b),answer===direction,match(answer,B/b),match(answer,share),Math.abs(share-target)<1e-8][task]
 function reset(t:number){check(false);choose(t);change((variant+1+Math.floor(Math.random()*2))%3);enter('');extra('');move(5)}
 const formula=['@post = @B / (@A + @B)','@prior = @out / @all · @like = @B / @out','@like = @B / @out','@like = @B / @out','@post = @B / (@A + @B)','@post = @B / (@A + @B)'][task]
 const revealed=checked&&ok||build||!guided
 const questions=['Of all faulty bulbs, what percent came from B?','Enter B’s production share, then the failure rate inside B.','Does learning that the bulb failed increase or decrease the chance it came from B?','A bulb is from B. What percent of that group fails?','B rarely supplies a bulb but most of its bulbs fail. What percent of all faults came from B?',`Drag B’s fault count until B supplies ${pct(target)} of faults.`]
 const solution=[pct(share),pct(b/1000)+' and '+pct(B/b),direction,pct(B/b),pct(share),10*(variant+1)+' B faults'][task]
 const reason=['The pool contains '+(A+B)+' faults.','The two denominators are 1,000 and '+b+'.','Compare the two failure rates.','The known group has '+b+' bulbs.','A contributes 99 faults despite a much lower failure rate.','Each added fault also enlarges the pool.'][task]
 return <>
  <div className="vl-panel"><b>Expected groups · 1,000 bulbs</b>
   <Bar label={'A · '+a+' bulbs, '+A+' faults'} value={A/a} active={focus==='A'||focus==='all'}/>
   <Bar label={'B · '+b+' bulbs, '+B+' faults'} value={B/b} active={['B','out','like','prior','all'].includes(focus)}/>
   <p>Each amber dot is one expected fault. No random draws.</p>
   <svg viewBox="0 0 500 300" style={{touchAction:'none'}}>
    {[A,B].map((n,j)=><g key={j}>
     <text x="20" y={30+j*125} fill="white">{j?'B':'A'} · {n}</text>
     {range(n).map(i=><circle key={i} cx={25+i%30*15} cy={50+Math.floor(i/30)*17+j*125} r="6" fill={(focus==="A"&&!j||focus==="B"&&j)?"#53e4b1":"#ffbf56"}/>)}
    </g>)}
    {build&&<g><path d="M25 254H465" stroke="#53e4b1" strokeWidth="4"/><circle cx={25+made*11} cy="254" r="16" stroke="transparent" vectorEffect="non-scaling-stroke" strokeWidth="30" fill="#53e4b1" {...horizontal(x=>{select("B");move(clamp(Math.round((x-25)/11),0,40))})}/></g>}
   </svg>
   {build&&<><label>Faults in B<input type="range" min="0" max="40" className={focus==='B'?'cue':''} value={made} onChange={e=>{select('B');move(+e.target.value)}}/></label><Bar value={share} label="B’s share of faults"/></>}
  </div>
  <div className="vl-stack">
   <Equation focus={focus} select={select} terms={{
    B:['D_B',B,'Number of faulty bulbs from B. The subscript names their source.','#53e4b1'],
    A:['D_A',A,'Faults contributed by A. More A faults reduce B’s share of returns.'],
    out:['N_B',b,'All production from B, including working bulbs. Use this group when B is known.'],
    all:['N',1000,'Before inspection, the draw can come from either factory.'],
    prior:['P(B)',revealed?pct(b/1000):'Prior','The production share of B before seeing a fault.'],
    post:['P(B|D)',revealed?pct(share):'B given a fault','Among faults, count the ones supplied by B.'],
    like:['P(D|B)',revealed?pct(B/b):'Fault given B','Compare the number of B faults with its whole output.']
   }} formula={formula} live={formula.replace('@post','P(B|D)').replace('@prior','P(B)').replace('@like','P(D|B)')}
    result={revealed?build?pct(share):solution:task===2?`Compare with A’s rate of ${pct(A/a)}`:`Pool · ${A+B} faults`}
    observe={checked&&!ok?'Try again. '+reason:revealed?(ok?'Correct. ':build?'Adjust the count. ':'')+reason:'The group after the vertical bar tells you which total to divide by.'}/>
   <div className="vl-panel"><select aria-label="Bayesian puzzle" value={task} onChange={e=>reset(+e.target.value)}>{tasks.map((t,i)=><option key={t} value={i}>{t}</option>)}</select>
    <p>{questions[task]}</p>
    {task===2?['Increase','Decrease'].map(t=><button key={t} aria-pressed={answer===t} onClick={()=>{check(false);enter(t)}}>{t}</button>):!build&&<label>{task===1?'Prior %':'Answer %'}<input type="number" step=".1" value={answer} onChange={e=>{check(false);enter(e.target.value)}}/></label>}
    {task===1&&<label>Likelihood %<input type="number" value={second} onChange={e=>{check(false);extra(e.target.value)}}/></label>}
    <p>Round percentages to one decimal place.</p>{!build&&<button disabled={!answer||task===1&&!second} onClick={()=>check(true)}>Check calculation</button>}<button onClick={()=>reset(task)}>New example</button>
   </div>
   <Goal key={task+'-'+variant} task={tasks[task]} ok={revealed&&ok} why={reason}
    hints={['Decide which group you already know about.',task===2?'A higher failure rate in B makes B more likely after a failure.':build?'For equal shares, match A’s fault count. For two thirds, double it.':task===1||task===3?'Divide B faults by B production for the likelihood.':'Divide B faults by all faults.',reason+' Use '+solution+'.']}/>
  </div>
 </>
}
