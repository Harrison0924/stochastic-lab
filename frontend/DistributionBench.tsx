import {useElementary} from './Elementary'
import {useDraft,useScope,useStage,GuideScreens} from './Screen'
import {indices,tensor} from './arrayModel'
import {moments,jointTable,Node} from './foundationMath'
import {ChangeNote,Edit,Options,Grid,Play,fmtCell as f} from './VisualMath'
import {Lens,Help,usePrior} from './MathLens'
import {median,networkChange} from './foundationFeedback'
const pct=(v:number)=>f(100*v)+'%'

export function DistributionBench({density=false}:{density?:boolean}){
 const [history,save]=useDraft('DistributionBench.history',[[2,6,2]]),[i,select]=useDraft('DistributionBench.i',0),[mode,view]=useDraft('DistributionBench.mode',+density)
 const [width,set]=useDraft('DistributionBench.width',1),[guess,answer]=useDraft('DistributionBench.guess',-1)
 const counts=history.at(-1)!,{mean,variance,n,mass,contributions,spread}=moments(counts)
 const before=history.at(-2),old=before&&moments(before)
 const lastWidth=usePrior(width)
 const values=mode===0?mass:mode===1?mass.map(v=>v/width):mode===2?contributions:spread
 useElementary(['distributions','uniform','moments','moments'][mode],[
  before&&'Counts changed from '+before.join(', ')+' to '+counts.join(', ')+'.',
  counts[i]+' of '+n+' in group '+i+' gives '+pct(mass[i])+'.',
  mode===1?'Width '+(lastWidth?lastWidth+' → ':'')+width+' hours. Height is share ÷ width ≈ '+f(values[i])+' per hour. Stretching a bar keeps its area.':
  'Each group gets its share of the vote. Average '+(old?f(old.mean)+' → ':'')+f(mean)+' hours. Average squared distance from it (variance) '+(old?f(old.variance)+' → ':'')+f(variance)+' h². Shares still add to 100%.'
 ].join(' '))
 const unit=mode===1?' / hour':mode===2?' h':mode===3?' h²':''
 const change=(next:number[])=>save([...history.slice(-15),next])
 const scope=useScope(),stage=useStage()
 if(scope&&stage!==1){
  const label=['Mass','Density','Mean contribution','Variance contribution'][mode]
  const pick=<div className="s53-bars">{values.map((v,j)=><button key={j} onClick={()=>select(j)} aria-pressed={i===j}>
   <span>{mode===1?f(j-width/2)+'–'+f(j+width/2):j} h</span><i style={{width:(100*v/(mode===1?4:mode===2?2:1))+'%'}}/>{f(v)}{unit}</button>)}</div>
  return <GuideScreens data={{
   title:mode===1?'What gives a delay interval its probability?':'How much delay hides behind an average?',
   intro:'Sort '+n+' trips by delay. A taller bar can mean more trips or a larger contribution. Read its units before comparing.',
   why:mode===1?'Area gives the share of trips in an interval. A narrower interval needs a taller bar to hold the same share.':'The mean budgets time per trip. Variance measures how much individual trips stray from that budget.',
   values:values.map((v,j)=>j+' · '+f(v)+unit),entries:[['Counts',counts.join(' / ')],[label+' '+i,f(values[i])+unit],...(mode===1?[['Bin width',width+' h']]:[['Mean',f(mean)+' h'],['Variance',f(variance)+' h²']]) as [string,string][]],
   example:pick,board:<><small>{label} · pick a bar</small>{pick}</>,
   steps:['Total trips = '+counts.join(' + ')+' = '+n,'Group '+i+' holds '+counts[i]+' / '+n+' = '+pct(mass[i]),
    ...[[],['Height = '+f(mass[i])+' ÷ '+width+' ≈ '+f(values[i])+' per hour','Area = height × width = '+pct(mass[i])],
    [i+' × '+f(mass[i])+' ≈ '+f(values[i])+' h',contributions.map(v=>f(v)).join(' + ')+' ≈ '+f(mean)+' hours'],
    ['Mean ≈ '+f(mean)+' h',f(mass[i])+' × ('+i+' − '+f(mean)+')² ≈ '+f(spread[i])+' h²',spread.map(v=>f(v)).join(' + ')+' ≈ '+f(variance)+' h²']][mode]],
   impact:mode===1?'Check area before comparing the heights of bins with different widths.':'Move trips from the middle to both extremes in equal numbers. The mean stays fixed but the squared distances grow.',
   task:{question:'Two schedules average one hour of delay. Which one gives more predictable arrival times?',choices:['Half on time, half two hours late','Every trip one hour late','Both are equally predictable'],answer:1,why:'Every delay equals the mean, so the variance is zero.',hint:'Compare each trip’s distance from one hour, even when the average is unchanged.'}
  }}/>
 }
 return <section className="vm"><h3>How much delay hides behind an average?</h3>
 <p>Move one trip from the center to an end. How will the mean delay change?</p>
 <Options label="Distribution view" items={['Mass','Density','Mean','Variance']} current={mode} onPick={view}/>
 <div className="vm-split"><div>
 <div className="vm-mass">{values.map((v,j)=><button key={j} aria-pressed={i===j} onClick={()=>select(j)}>
 <b>{mode?f(v)+unit:pct(v)}</b>
 <span><i style={{height:100*v/(mode===1?4:mode===2?2:1)+'%',width:mode===1?100*width+'%':'10px'}}/></span>
 {mode===1?'['+(j-width/2)+', '+(j+width/2)+')':j+' h'}<small>{counts[j]} records</small>
 </button>)}</div>
 {mode===1&&<Options label="Bin width" items={['1 hour','½ hour','¼ hour']} current={[1,.5,.25].indexOf(width)} onPick={v=>set([1,.5,.25][v])}/>}
 <Edit label={'Count at '+i+' h'} min={counts[i]===n?1:0} max={30} value={counts[i]} change={v=>change(counts.map((x,k)=>k===i?v:x))}/>
 <div className="vm-play">Move one to {indices(3).map(j=><button key={j} disabled={i===j||!counts[i]||counts[j]>=30} onClick={()=>change(counts.map((x,k)=>x+Number(k===j)-Number(k===i)))}>{j} h</button>)}</div>
 <button onClick={()=>change([2,6,2])}>Central log</button><button onClick={()=>change([5,0,5])}>Split log</button>
 <button onClick={()=>change([7,1,2])}>Skewed log</button>
 <button disabled={!old} onClick={()=>save(history.slice(0,-1))}>Undo log</button>
 <div className="compare-math"><div><strong>Mean · {f(mean)} h</strong>Share all {counts[1]+2*counts[2]} hours equally between {n} trips.</div>
 <div><strong>Median · {median(counts)} h</strong>Order by time and read {n%2?'the middle trip':'the average of the two middle trips'}.</div></div>
 <p>Try the skewed log. A few late arrivals can raise the mean while most trips have no delay.</p>
 </div><div className="vm-side"><h3>{['Share of records','Probability is area','Balance point','Squared distance'][mode]}</h3>
 <div className="vm-equation">{values.map((x,j)=><button key={j} aria-pressed={i===j} onClick={()=>select(j)}>{['p','density','x p','d² p'][mode]}[{j}] = {f(x)}</button>)}</div>
 <p className="vm-result">{[counts[i]+' / '+n+' = '+pct(mass[i]),f(values[i])+' × '+width+' ≈ '+pct(mass[i]),i+' × '+f(mass[i])+' ≈ '+f(values[i])+' h','('+i+' − '+f(mean)+')² × '+f(mass[i])+' ≈ '+f(values[i])+' h²'][mode]}</p>
 <Lens label={'Delay '+i+' h · '+['mass','height','mean contribution','variance contribution'][mode]} value={f(values[i])} unit={unit} help={(['Distribution','Probability','Expected value','Variance'] as const)[mode]}>
 {mode<2?'The point has probability '+pct(mass[i])+' in the discrete model. Spreading it over '+width+' h gives height '+f(mass[i]/width)+' per hour. The interval keeps the same probability.':
 'All contributions · '+values.map(f).join(' + ')+' ≈ '+f(mode===2?mean:variance)+unit+'. Moving one observation also moves the mean, so every deviation can change.'}
 </Lens>
 {mode===1&&lastWidth&&<p role="status">At the current counts, width {lastWidth} → {width} h gives height {f(mass[i]/lastWidth)} → {f(mass[i]/width)} per hour. Area stays {pct(mass[i])}. Compare the shaded areas on this fixed height scale of 0 to 4.</p>}
 <p>{['Divide each count by the total. The three shares sum to one. Adding a new record changes the denominator for every share.','Here we assume each recorded delay represents a uniform interval around its value, including early arrivals below zero. Narrower intervals need taller rectangles for the same mass. A height above one is possible. One exact point has zero area.','Multiply each delay by its probability. Adding these contributions gives the long-run mean. It can be a delay nobody experienced.','Measure each delay from the mean. Squaring stops opposite signs canceling. Multiply by the probability before adding. This is population variance for the discrete law.'][mode]}</p>
 <p>Discrete mean {f(mean)} h · variance {f(variance)} h²</p>
 {mode!==1&&<p>Standard deviation √{f(variance)} ≈ {f(Math.sqrt(variance))} h. For a deadline of {i} h, include every delay up to and including it. F({i}) = {mass.slice(0,i+1).map(pct).join(' + ')} = {pct(mass.slice(0,i+1).reduce((a,b)=>a+b))}. Select a different delay to move the cutoff. The distribution stays fixed.</p>}
 {mode===1&&<p>The continuous model adds within-bin variance width² / 12, giving {f(variance+width**2/12)} h². The bin centers and probabilities stay fixed.</p>}
 {old&&<p role="status">{before.join(' / ')} → {counts.join(' / ')} records. Mean {f(old.mean)} → {f(mean)} h. Variance {f(old.variance)} → {f(variance)} h². {n===old.n?'The total stayed fixed.':'All shares use the new total.'}</p>}
 <div className="compare-math">{[[2,6,2],[5,0,5]].map((log,j)=>{
 const r=moments(log)
 return <div key={j}><strong>{j?'Split':'Central'} · mean {r.mean} h</strong>Variance {r.variance} h²
 <div className="lens-bars">{r.mass.map((p,k)=><div key={k}>{k} h · {pct(p)}<i style={{width:100*p+'%'}}/></div>)}</div></div>
 })}</div>
 <p>Which equal-mean log has more deliveries later than one hour?</p>
 <Options label="Tail choice" current={guess} items={['Central','Split']} onPick={answer}/>
 {guess>=0&&<p>{guess?'Yes. ':'Check the two-hour group. '}The split log puts 5 of 10 at two hours. The central log puts 2 of 10 there.</p>}
 </div></div></section>
}

const network=():Node[]=>[{name:'A down',parents:[],yes:[20]},{name:'B down',parents:[0],yes:[10,60]},{name:'Alarm',parents:[0],yes:[10,80]}]
export function NetworkBench(){
 const [history,save]=useDraft('DistributionBench.history',[network()]),[k,focus]=useDraft('DistributionBench.k',2),[given,observe]=useDraft<Record<number,number>>('DistributionBench.given',{2:1})
 const [index,pick]=useDraft('DistributionBench.index',5),[cell,inspect]=useDraft('DistributionBench.cell',3)
 const nodes=history.at(-1)!,node=nodes[k]
 const {rows,prior,posterior,denominator,pair,cov,corr}=jointTable(nodes,given)
 const previous=usePrior({nodes,given})
 const hint=previous&&networkChange(previous,{nodes,given})
 useElementary('network',[hint?.what,hint?.where,hint?.why,hint?.fixed,'B starts at '+pct(prior[1])+'. Keep the '+pct(denominator)+' that match your clues.',denominator?'In that group B fails '+pct(posterior[1])+' of the time.':'No matching cases. We cannot divide by zero.'].join(' '))
 const row=rows[index]
 const parentIndex=node.parents.reduce((idx,p)=>idx*2+row.state[p],0)
 const target=row.keep&&row.state[1]===1
 const both=pair[3],independent=prior[0]*prior[1]
 function commit(list:Node[]){save([...history.slice(-12),list])}
 function update(next:Node){commit(nodes.map((v,i)=>k===i?next:v))}
 function toggle(parent:number){
  const parents=node.parents.includes(parent)?node.parents.filter(i=>i!==parent):[...node.parents,parent].sort((a,b)=>a-b)
  const yes=indices(2**parents.length).map(i=>{
   const values=i.toString(2).padStart(parents.length,'0')
   const old=node.parents.reduce((acc,p)=>acc*2+(parents.includes(p)?+values[parents.indexOf(p)]:0),0)
   return node.yes[old]
  })
  update({...node,parents,yes})
 }
 const bit=(v:number)=>v===1?'yes':'no'
 const undo=()=>{const prev=history.at(-2)!;save(history.slice(0,-1));focus(Math.min(k,prev.length-1));pick(0);if(prev.length!==nodes.length)observe({2:1})}
 const scope=useScope(),stage=useStage()
 if(scope&&stage!==1){
  const matching=rows.filter(v=>v.keep),bothDown=matching.filter(v=>v.state[1])
  const total=(list:typeof rows)=>list.reduce((s,v)=>s+v.p,0)
  const observations=Object.entries(given).map(([j,v])=>nodes[j].name+' '+bit(v)).join(', ')||'None'
  const table=<><small>{nodes.map(v=>v.name).join(' · ')} (1 = yes)</small><div className="s53-cases">{rows.map((v,j)=>
   <button key={j} aria-pressed={index===j} onClick={()=>pick(j)} data-keep={v.keep}>{v.state.join('')} · {pct(v.p)}{v.keep?' ✓':''}</button>)}</div>
   <p>✓ Matches evidence · {observations}</p></>
  return <GuideScreens data={{
   title:'Can an alarm on A tell us about B?',intro:'Two pumps may share a problem. Each button shows one way the day could go. Keep the cases that match what you saw. Within that group, how likely is pump B to fail?',
   why:'An alarm can change the risk estimate for another pump when the two failures are related. It does not prove that one caused the other.',
   entries:[['Evidence',observations],['B before',pct(prior[1])],['Matching share',pct(denominator)],['B given evidence',denominator?pct(posterior[1]):'Undefined']],
   values:rows.map(v=>v.state.join('')+' · '+pct(v.p)+(v.keep?' ✓':'')),columns:2,board:<>{table}<p>Failure risk for B · {pct(prior[1])} before → {denominator?pct(posterior[1]):'undefined'} after</p></>,example:table,
   plot:{kind:'bars',label:'B failure risk',unit:'%',x:'Evidence',values:[prior[1]*100,...(denominator?[posterior[1]*100]:[])],labels:['Before','After'],range:[0,100],note:denominator?'The second bar keeps only matching histories.':'No evidence matches. The conditional share is undefined.'},
   steps:[row.state.join('')+' · '+row.factors.map(v=>f(v)).join(' × ')+' ≈ '+pct(row.p),
   row.keep?'Keep this history in the denominator.'+(row.state[1]?' B failed, so include it in the numerator too.':' B worked, so exclude it from the numerator.'):'Exclude this history from both totals.',
   'P(evidence) = sum of '+matching.length+' matching weights ≈ '+pct(denominator),
   'P(B and evidence) = sum of '+bothDown.length+' matching B failures ≈ '+pct(total(bothDown)),
   denominator?'P(B | evidence) ≈ '+pct(total(bothDown))+' / '+pct(denominator)+' ≈ '+pct(posterior[1]):'The model gives what you saw zero chance. We cannot divide by zero to update the risk.'],
   impact:denominator?'Risk for B goes from '+pct(prior[1])+' to '+pct(posterior[1])+'. Divide each matching chance by the total chance of what you saw. This gives the updated shares. The original model stays fixed.':'Change the observation or check the probability table.',
   task:{question:'An alarm sounds. Which histories should a technician use as the denominator to estimate failure risk?',choices:['Only alarms with a failure','Every history','All alarms, including false alarms'],answer:2,why:'Divide by all alarms, including false alarms. Put only the alarms with a failure on top.',hint:'The denominator is the group you divide by. You know an alarm sounded. Do you know yet whether a pump failed?'}
  }}/>
 }
 return <section className="vm"><h3>Can an A alarm tell us about B?</h3>
 <p>Select a pump or alarm. Each row shows its probability before → after evidence. A 1 means failure or alarm.</p>
 <div className="vm-split"><div>
 {nodes.map((n,i)=><button key={i} className="vm-node" aria-pressed={k===i} onClick={()=>focus(i)}>
 {n.parents.length?n.parents.map(p=>nodes[p].name).join(' + ')+' → ':''}{n.name}
 <b>{pct(prior[i])} → {denominator?pct(posterior[i]):'undefined'}</b></button>)}

 <h4>Observation · {node.name}</h4>
 <Options label="Observation" items={['Unknown','No','Yes']} current={(given[k]??-1)+1} onPick={v=>{const x={...given};if(v)x[k]=v-1;else delete x[k];observe(x)}}/>

 <ChangeNote value={previous&&networkChange(previous,{nodes,given})}/>
 <details open={scope?undefined:true}><summary>Links and conditional rates</summary>
 <small>Each row shows input links, then prior → after evidence. Arrows encode a conditional model. They do not establish causation.</small>
 {nodes.length<5&&<button onClick={()=>{commit([...nodes,{name:'Test '+(nodes.length-2),parents:[],yes:[50]}]);focus(nodes.length);pick(0)}}>Add binary test</button>}
 <button disabled={history.length===1} onClick={undo}>Undo graph</button>
 <button onClick={()=>{commit(network());observe({2:1});focus(2);pick(5)}}>Reset network</button>
 <h4>Parents of {node.name}</h4>
 {indices(k).map(i=><button key={i} aria-pressed={node.parents.includes(i)} onClick={()=>toggle(i)}>{nodes[i].name}</button>)}
 <p>Only earlier variables can point here, so no path can loop back. A new link copies the old rates until you edit them. Removing it keeps the “no” branch.</p>
 {node.yes.map((v,j)=><div key={j} className={parentIndex===j?'lens-rate':''}><Edit label={node.name+' %'+(node.parents.length?' if '+node.parents.map((p,m)=>nodes[p].name+' '+bit(+j.toString(2).padStart(node.parents.length,'0')[m])).join(', '):'')} value={v} min={0} max={100}
 change={x=>{
 update({...node,yes:node.yes.map((z,i)=>j===i?x:z)})
 pick(rows.findIndex(r=>r.state[k]===1&&node.parents.reduce((n,p)=>n*2+r.state[p],0)===j))
 }}/></div>)}
 </details>
 </div><div className="vm-side">
 <h3>Which histories count?</h3>
 <p>Evidence · {Object.entries(given).map(([id,v])=>nodes[id].name+' '+bit(v)).join(', ')||'none'}. Read digits in node order. Gold underlines mark histories matching every observation.</p>
 <div className="vm-equation">{rows.map((v,i)=><button key={i} data-kept={v.keep} aria-pressed={index===i} onClick={()=>pick(i)}>{v.state.join('')} · {pct(v.p)}</button>)}</div>
 <p>{row.state.join('')} · {row.factors.map(f).join(' × ')} ≈ {pct(row.p)}. {row.keep?'Included in':'Outside'} the evidence total.</p>
 <div className="vm-equation">{nodes.map((v,j)=><button key={j} aria-pressed={j===k} onClick={()=>focus(j)}>{v.name} {bit(row.state[j])} · {pct(row.factors[j])}</button>)}</div>
 <Lens label={node.name+' · '+bit(row.state[k])} value={pct(row.factors[k])} help="Likelihood">
 {row.state[k]?'Use the indicated yes rate.':'Use 100% − '+node.yes[parentIndex]+'% from the highlighted row.'} Multiply one factor per variable. {target?'This history contributes to both numerator and denominator.':row.keep?'This history contributes only to the denominator.':'This history matches neither total.'}
 </Lens>
 <Play at={index} total={rows.length} seek={pick}/>
 {denominator?<><p className="vm-result">P(B down | evidence) = {pct(denominator*posterior[1])} / {pct(denominator)} ≈ {pct(posterior[1])}</p>
 <div className="compare-math"><div><strong>Prior · {pct(prior[1])}</strong>All B failures before filtering.</div>
 <div><strong>Posterior · {pct(posterior[1])}</strong>B failures among matching histories.</div></div>
 <p>{Math.abs(posterior[1]-prior[1])<1e-10?'This evidence leaves B’s probability unchanged. Compare the rates of a report in the two groups.':'The retained histories have a '+(posterior[1]>prior[1]?'higher':'lower')+' fraction of B failures than the whole population.'}
 {given[1]!==undefined?' B itself was observed. Its value is known.':nodes[1].parents.includes(0)?' An A observation can change the mix of B rates through their link.':' With no A → B link their priors are independent. A report influenced by both can still connect them after filtering.'}</p>
 <Help start="Conditional probability"/></>:<p role="alert">This combination has zero probability. Conditional probabilities are undefined. Remove an observation or revisit the rates.</p>}
 <details><summary>Measure dependence before evidence</summary>
 <p>Rows show A. Columns show B. These four probabilities sum over all sensor readings.</p>
 <Grid t={tensor([2,2],pair)} name="Joint" selected={cell} pick={inspect}/>
 <div className="compare-math"><div><strong>Independent · {pct(independent)}</strong>{pct(prior[0])} × {pct(prior[1])}</div>
 <div><strong>Actual 11 · {pct(both)}</strong>Same individual failure rates. Difference {f(100*cov)} percentage points.</div></div>
 <Lens label="Covariance" value={f(cov)} help="Covariance">
 Even when joint failures exceed the independent prediction, a power outage could explain both. Predicting B after seeing A fail and predicting B after deliberately disabling A are different questions.
 </Lens>
 <Help start="Correlation"/>
 <p>Selected contribution to covariance · ({Math.floor(cell/2)} − {f(prior[0])}) × ({cell%2} − {f(prior[1])}) × {f(pair[cell])}.</p>
 <p>Covariance averages the product of both deviations. For these two indicators it is P(11) − P(A)P(B) = {f(cov)}. Same-direction deviations add, opposite ones subtract.</p>
 <p>Divide by both standard deviations to remove the scale. Correlation is {corr===null?'undefined because one state never varies':f(corr)}. Zero covariance implies independence for two binary indicators. This need not hold for general variables.</p>
 </details></div></div></section>
}
