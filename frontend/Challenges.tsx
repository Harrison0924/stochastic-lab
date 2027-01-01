import {Elementary} from './Elementary'
import {useEffect,useState,useRef} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {api} from './client'
import {ChallengeBoard,Board,NativeComparison} from './ChallengeBoards'
import './challenges.css'
import './readingPlot.css'

import {Catalog,Entry,Evidence,SetInfo,modes,pathway,profile} from './pathways'
import {Repair} from './Repair'
type Problem=Evidence&{prompt:string,board:Board,answer:number[]|null,tips:string[],feedback:string,marks:number[],worked?:string,
 solution?:number[],variant:number,difficulty:string,cue?:number[]}
const coaching:Record<string,[string,string]>={
 'condition reversed':['conditioning','Start with the clue you already know. Which cards can stay?'],
 'missing false alarms':['inference','Compare all bells with bells on storm days.'],
 'quiet cases included':['inference','Check which days actually rang the bell.'],
 'false alarms in numerator':['inference','Look for days with both events.'],
 'repeats omitted':['chains','Watch the trail after a move fails.'],
 'zero-based upper limit':['arrays','Check the last place when counting starts at zero.'],
 'reversed dimensions':['arrays','Read the shelf address in order.'],
 'axis removed versus axis retained':['reduce','Which labels survive the sum?'],
 'leading instead of trailing match':['broadcast','Match the box positions from the right.'],
 'positive height versus falling slope':['tangent','Separate where you are from which way you are going.'],
 'opposite point with unchanged loss':['decisions','Compare distances from the bottom.'],
 'zero spread':['moments','Check the gaps from the average.'],
 'two negative deviations':['covariance','Compare two values below their averages.'],
 'total mass':['distributions','Count every marble before working out each share.'],
 'incomplete transition row':['processes','Account for everyone who stays and everyone who leaves.']
}
const label=(q:Evidence)=>q.independent?'Independent':q.assisted?'With help':q.solved?'After retry':q.review?'Needs review':'To try'
const toSet=(id:string)=>'/challenge?set='+id
const home=(id:string)=>'/learn?chapter='+id
const same=(a:number[],b:number[])=>!!b&&a.length===b.length&&a.every((n,i)=>n===b[i])
const entry=(q:Entry)=>q.set+'-'+q.slot

function CatalogView({book}:{book:Catalog}){
 const [mode,choose]=useState(0),[minutes,set]=useState(5)
 const requested=new URLSearchParams(useLocation().search).get('skill')
 const [skill,filter]=useState(book.sets.some(x=>x.skill===requested)?requested:'')
 const today=pathway(book,mode,minutes)
 return <><Link to="/learn">← Learn</Link><h1>Visual practice</h1>
 <div className="cq-row"><label>Path <select aria-label="Path" value={mode} onChange={e=>choose(+e.target.value)}>{modes.map((m,i)=><option key={i} value={i}>{m}</option>)}</select></label>
 <div className="cq-strip">{[5,10,15].map(n=><button key={n} aria-pressed={minutes===n} onClick={()=>set(n)}>{n} min</button>)}</div></div>
 {today.length?<section className="cq-daily"><div><b>Today’s practice · {today.length} tasks</b>
 {today.map(x=><p key={entry(x)}>{x.q.objective} <small>· {x.reason}</small></p>)}</div>
 <Link className="cq-main" to={'/challenge?mix='+today.map(entry).join(',')}>Start practice</Link></section>:
 <p>No tasks due on this path. Choose any set below.</p>}
 <details><summary>Your evidence by skill</summary>
 <p>We count each different task once, even if you replay it. These counts help choose practice. They cannot tell us how much you will remember later.</p>
 {profile(book).map(t=><div key={t.skill} className="cq-result"><div><b>{t.topic}</b> · {t.review?'Review recommended':t.clean&&t.transfer?'Transfer demonstrated':t.clean?'Independent application':t.assisted?'Assisted application':t.guided?'Guided practice':t.tried?'Attempted':t.exposed?'Chapter completed':'New'}
 <p>{t.first}/{t.tried} first checks unaided · {t.clean}/{t.distinct} distinct independent · {t.transfer} transfer</p>
 <small>{t.misses} errors · {t.hints} hints · {t.assisted} assisted rounds {t.last&&'· last independent '+t.last}</small>
 {t.patterns.length>0&&<p>Past difficulties · {t.patterns.map(([n,c])=>n+' × '+c).join(' · ')}</p>}</div></div>)}</details>
 <details><summary>How review works</summary><p>Mixed practice starts with unfinished work and due tasks. It favors prerequisites and different examples of difficult skills. Time is an estimate of three tasks per five minutes. After help, review is due the next UTC day. Independent checks on distinct dates space reviews by 3, 7 and then 14 days. You can always select a set.</p></details>
 <div className="cq-row"><h2>Choose a set</h2><label>Topic <select aria-label="Topic" value={skill} onChange={e=>filter(e.target.value)}>
 <option value="">All topics</option>{book.sets.filter(s=>s.id===s.base).map(s=><option key={s.skill} value={s.skill}>{s.topic}</option>)}</select></label></div>
 <div className="cq-list">{book.sets.filter(s=>!skill||s.skill===skill).map(s=><Link key={s.id} to={toSet(s.id)}>
 <b>{s.title}</b><span>{s.items.filter(q=>q.solved).length}/{s.items.length} complete · {s.items.filter(q=>q.independent).length} independent</span>
 <small>{s.items.some(q=>q.review)?'Review recommended':s.items.some(q=>q.due)?'Due for another look':s.items.every(q=>q.independent)?'Independent this round':s.items.at(-1).objective}</small>
 {s.items.at(-1).tries>0&&<small>Transfer · {label(s.items.at(-1))}</small>}</Link>)}</div></>
}

function Results({items,back,replay}:{items:(Evidence&Entry)[],back:string,replay:(i:number)=>void}){
 return <><small>SESSION REVIEW</small><h1>{items.every(q=>q.independent)?'Solved independently':'What to revisit'}</h1>
 <p>First check on the original round · {items.filter(q=>q.first).length} of {items.length} correct, {items.filter(q=>q.first&&!q.firstAided).length} without help. Independent now · {items.filter(q=>q.independent).length} of {items.length}.</p>
 {items.map((q,k)=><div className="cq-result" key={entry(q)}><div><b>{q.objective}</b><p>{label(q)} · {q.tries} checks · {q.hints} help steps{q.coached?' · guided pause':''}</p>
 {q.round>0&&<small>Across versions · {q.clean} independent of {q.passes} solves · {q.hintTotal} help steps</small>}</div><button onClick={()=>replay(k)}>Try another version</button></div>)}
 <p>Use a fresh version to revisit assisted answers. New versions cycle through three examples. Some concepts deliberately keep the same example.</p>
 <div className="cq-row"><Link className="cq-main" to={back}>Return to Learn</Link><Link to="/challenge">All practice</Link></div></>
}

function Session({book,deck,queue,update}:{book:Catalog,deck?:SetInfo,queue:Entry[],update:(q:Problem,e:Entry)=>void}){
 const items=queue.map(e=>({...book.sets.find(s=>s.id===e.set).items[e.slot],...e}))
 const pending=items.findIndex(q=>!q.solved)
 const [index,go]=useState(deck?(pending<0?items.length:pending):0)
 const [q,show]=useState<Problem>(),[a,set]=useState<number[]>([]),[past,remember]=useState<number[][]>([])
 const [busy,wait]=useState(false),[error,warn]=useState(''),[fresh,retry]=useState(false)
 const [reviewing,confirm]=useState(false),[coaching,coach]=useState(false)
 const heading=useRef<HTMLHeadingElement>(null)
 const current=items[index],info=book.sets.find(s=>s.id===current?.set)
 const suggestion=q&&!q.solved&&q.tries>0&&!q.coached&&coaching[q.recentError]
 const related=info&&book.sets.find(s=>s.skill===info.skill&&s.id!==info.id&&s.items.some(x=>!x.solved))
 const origin=new URLSearchParams(useLocation().search).get('return')
 const back=origin&&/^\/[a-z_]*\?(?:chapter=[a-z]+&)?stage=(?:understand|visualize|calculate|compare|apply)$/.test(origin)?origin:deck?home(deck.chapter):'/learn'
 function apply(next:Problem,keep=false){
  show(next);update(next,{set:current.set,slot:current.slot})
  if(!keep){set(next.answer||next.board.initial);remember([])}
 }
 async function act(action:'explain'|'coach'|'again'|'check'|'hint',revision=q.revision){
  wait(true);warn('')
  try{
   const value:Problem=await api('challenges',{set:current.set,slot:current.slot,revision,action,answer:action==='check'?a:null})
   apply(value,action!=='again')
   if(action==='coach')coach(true)
   return true
  }catch(e){warn(String(e));return false}
  finally{wait(false)}
 }
 useEffect(()=>{
  if(!current)return
  let active=true
  show(undefined);warn('');confirm(false)
  if(!deck&&current.solved){confirm(true);return}
  if(fresh&&current.solved){act('again',current.revision);return}
  api('challenges?set='+current.set+'&slot='+current.slot).then(result=>{if(active)apply(result)}).catch(e=>{if(active)warn(String(e))})
  return ()=>{active=false}
 },[index])
 useEffect(()=>{if(q||!current){window.scrollTo(0,0);heading.current?.focus({preventScroll:true})}},[index,q?.round])
 function jump(k:number,again=false){show(undefined);retry(again);go(k)}
 function edit(x:number[]){
  if(busy||q.solved||same(x,a))return
  remember(h=>[...h.slice(-49),a]);set(x)
 }
 if(!current)return <Results items={items} back={back} replay={i=>jump(i,true)}/>
 if(coaching&&q)return <Repair skill={info.skill} task={info.id+'-'+current.slot} reason={q.recentError} finish={()=>coach(false)}/>
 const checked=q&&same(a,q.answer)
 const ready=q&&!(q.board.kind==='pick'&&a[0]===-1||q.board.kind==='align'&&a.includes(0))
 const next=deck?items.findIndex(x=>!x.solved):index+1
 return <>
 <div className="cq-row cq-top"><Link to={back}>← Learn</Link><b>{deck?.title||'Mixed practice'}</b><Link to="/challenge">All sets</Link></div>
 <div className="cq-progress" aria-label={'Question '+(index+1)+' of '+items.length}>
 {items.map((x,k)=><i key={k} className={k===index?'now':x.solved?'done':''}/>)}</div>
 {error&&<p role="alert">{error} <button onClick={()=>location.reload()}>Reload saved attempt</button></p>}
 {reviewing&&!q?<><h1>{current.objective}</h1><p>You solved this once. Try another version without opening the previous solution.</p>
 <button className="cq-main" disabled={busy} onClick={()=>act('again',current.revision)}>Start review</button></>:q?<><div className="cq-row"><small>{index+1} / {items.length}　{q.difficulty}　·　{q.objective}</small>
 <small>Version {q.variant+1}</small></div>
 <h1 tabIndex={-1} ref={heading}>{q.prompt}</h1>
 <fieldset disabled={busy||q.solved} className={'cq-stage'+(q.solved?' cq-ok':'')} key={index+'-'+q.round}>
 <ChallengeBoard b={q.board} change={edit} a={a} marks={checked?q.marks:[]} solved={q.solved} hints={q.hints} cue={q.cue}/>
 </fieldset>
 {!q.solved&&<div className="cq-row cq-actions"><div>
 <button disabled={busy||!past.length} onClick={()=>{set(past.at(-1));remember(past.slice(0,-1))}}>Undo</button>
 <button disabled={busy||same(a,q.board.initial)} onClick={()=>edit(q.board.initial)}>Reset</button>
 {suggestion?<small>{suggestion[1]}</small>:q.tries>=2&&!q.coached&&<small>Start with a simpler example.</small>}<Elementary topic={suggestion?suggestion[0]:['reduce','reverse','summaries'].includes(info.id)?'reduce':info.lesson} disabled={busy} assist={async()=>q.coached||!!(await act('explain'))}/><small>Counts as help</small>
 {q.hints<4&&<button disabled={busy} onClick={()=>act('hint')}>{q.hints===3?'Show worked solution':'Hint '+(q.hints+1)+'/3'}</button>}
 </div><button className="cq-main" disabled={busy||!ready||checked} onClick={()=>act('check')}>Check answer</button></div>}
 {!q.solved&&(q.tries>=2||q.hints>=2)&&<p><button disabled={busy} onClick={()=>q.coached?coach(true):act('coach')}>Try a smaller problem</button> · This counts as help. Your work will be here when you return.</p>}
 {q.tips.length>0&&!q.solved&&<ol className="cq-tip" role="status">{q.tips.map(t=><li key={t}>{t}</li>)}</ol>}
 <div aria-live="polite">{checked&&<div className={'cq-note'+(q.solved?' success':'')}>
 <strong>{q.solved?label(q):'Look again'}</strong> · {q.solved?q.worked:q.feedback}
 </div>}</div>
 {q.board.kind==='pick'&&q.board.curve==='cube'&&q.worked&&<figure className="reading-plot">
  <svg role="img" viewBox="0 0 340 154" aria-label="Cubic cost rises through zero despite a horizontal tangent there">
   <path d="M10 77H324 M170 8V144" stroke="currentColor"/>
   <path d="M40 137 C126.6667 17 213.3333 137 300 17" stroke="var(--accent)" fill="none" strokeWidth="3"/>
   <path d="M111 77H229" stroke="var(--plot-gold)" strokeWidth="3" strokeDasharray="6 5"/>
   <text x="181" y="18">cost x³</text><text x="321" y="68">x</text>
   <text x="10" y="116">−1</text><text x="178" y="99">0</text><text x="306" y="28">1</text>
  </svg>
  <figcaption>Read from left to right. The dashed tangent is level at zero, but the curve crosses from negative to positive cost.</figcaption>
 </figure>}
 {q.worked&&<details open={!q.solved} key={String(q.solved)}><summary>{q.solved?'Why this matters':'Worked solution'}</summary><p>{q.solved?q.feedback:q.worked}</p></details>}
 {q.solved&&q.coached&&related&&<Link to={toSet(related.id)}>Try a related set independently · {related.title}</Link>}
 {q.solved&&<NativeComparison b={q.board} a={a}/>}
 {q.solved&&<div className="cq-row"><small>Saved · {q.tries} checks · {q.hints} help steps{q.coached?' · guided pause':''}</small>
 <button className="cq-main" onClick={()=>jump(next<0?items.length:next)}>{next<0||next>=items.length?'Review results':'Next question →'}</button></div>}
 {!q.solved&&(q.tries>1||q.hints>=2)&&<p>Need a refresher? <Link target="_blank" rel="noopener" to={'/'+info.lesson}>Review the prerequisite in a new tab</Link> · Only checked answers and hints are saved.</p>}
 </>:!error&&<p role="status">Opening question…</p>}
 </>
}

export default function Challenges(){
 const {search}=useLocation(),params=new URLSearchParams(search)
 const [book,store]=useState<Catalog>(),[failed,warn]=useState('')
 useEffect(()=>{let active=true;api('challenges').then(x=>{if(active)store(x)}).catch(e=>warn(String(e)));return()=>{active=false}},[])
 const deck=book?.sets.find(s=>s.id===params.get('set'))
 const mix=(params.get('mix')||'').split(',').slice(0,9)
 const queue=deck?deck.items.map((_,slot)=>({set:deck.id,slot})):mix.flatMap((id,i)=>{
 const [set,k]=id.split('-'),slot=Number(k)
 return mix.indexOf(id)===i&&Number.isInteger(slot)&&book?.sets.find(s=>s.id===set)?.items[slot]?[{set,slot}]:[]
 })
 function update(q:Problem,e:Entry){
  store(b=>({...b,sets:b.sets.map(s=>s.id!==e.set?s:{...s,items:s.items.map((x,k)=>k===e.slot?q:x)})}))
 }
 return <main className="cq">
 {failed?<p role="alert">{failed} <Link to="/learn">Return to Learn</Link></p>:!book?<p>Opening practice…</p>:queue.length?
 <Session key={search} {...{book,deck,queue,update}}/>:<CatalogView book={book}/>}
 </main>
}
