import React,{useEffect,useRef,useState} from 'react'
import {ideas,findIdea,rules,walks} from './elementaryLibrary'
import './elementary.css'

type Example={key:string,live?:React.ReactNode,reading?:string}
export function useElementary(key:string,live?:React.ReactNode,reading?:string){
 useEffect(()=>{
  const send=(e:Event)=>{const ctx=(e as CustomEvent).detail;if(reading)ctx.reading=reading;else if(!ctx.live&&key)Object.assign(ctx,{key,live})}
  window.addEventListener('elementary-context',send)
  return ()=>window.removeEventListener('elementary-context',send)
 },[key,live,reading])
}
const alias:Record<string,string>={'probability-lab':'distributions','bayes-lab':'inference','markov-lab':'markov','monte-lab':'mc','jax-lab':'compute',tensor:'arrays',scalar:'arrays',vector:'vectors',matrix:'matrices',dimension:'arrays',shape:'arrays',index:'arrays',axis:'arrays',axes:'arrays',function:'functions',probability:'rain',distribution:'dice','expected value':'moments',variance:'moments','conditional probability':'conditional',likelihood:'bayes','dot product':'vectors',weight:'factors',explore:'arrays','applied-project':'capstone',journey:'foundations',home:'functions'}
const pct=(n:number)=>+(100*n).toFixed(2)+'%'
function Toy({topic}:{topic:string}){
 const [i,pick]=useState(0)
 const [box,select]=useState(2)
 const [path,set]=useState('A')
 const button=(name:string,k:number)=><button type="button" key={k} aria-pressed={k===i} onClick={()=>pick(k)}>{name}</button>
 const strip=(n:number,total:number)=><div className="tiny-strip" aria-label={n+' of '+total}>{Array.from({length:total},(_,k)=><i key={k} data-on={k<n}/>)}</div>
 if(topic==='foundations'||topic==='exponential'||topic==='compute'){
  const n=i+1
  return <>{[1,2,3].map((x,k)=>button(String(x),k))}<output>{topic==='foundations'?n+' bags × $2 + $1 = $'+(2*n+1):topic==='compute'?n+' → double → '+2*n:'Double '+n+' times → '+2**n+' leaves'}</output>{strip(topic==='exponential'?2**n:2*n,8)}</>
 }
 if(topic==='vectors'||topic==='matrices'||topic==='transform'){
  const v=topic==='vectors'?[[2,3],[4,1]]:topic==='matrices'?[[2,3],[4,1]]:[[2,0],[0,1]]
  const x=topic==='matrices'?1:2,y=topic==='matrices'?2:1
  return <>{v.map(([a,b],k)=>button(topic==='vectors'?['Apples','Pears'][k]:'Row '+k,k))}
  {topic==='matrices'&&<table><thead><tr><th>Store</th><th>1 apple</th><th>2 pears</th></tr></thead><tbody>{v.map(([a,b],k)=><tr key={k}><th>{k}</th><td data-on={i===k}>{a} × 1</td><td data-on={i===k}>{b} × 2</td></tr>)}</tbody></table>}
  <output>{topic==='vectors'?v[i][0]+' × $'+v[i][1]+' → $'+v[i][0]*v[i][1]:v[i][0]+' × '+x+' + '+v[i][1]+' × '+y+' → '+(v[i][0]*x+v[i][1]*y)}</output></>
 }
 if(topic==='moments'||topic==='covariance'){
  const a=topic==='moments'?[[2,2],[0,4]]:[[1,2],[3,6]]
  return <>{a.map((v,k)=>button((topic==='moments'?'Game ':'Day ')+(k+1),k))}{a[i].map((v,k)=><div key={k}>{v}{strip(v,6)}</div>)}<output>{topic==='moments'?'Same average 2. Gap from 2 is '+2*i:'Drinks above · snacks below'}</output></>
 }
 if(topic==='conditioning')return <>{button('All cards',0)}{button('Only red',1)}<output>Red ★　Red ● {i?'':'　Blue ★　Blue ●'}</output>{i?'1 star in 2':'2 stars in 4'}</>
 if(topic==='uniform')return <>{button('3 minutes',0)}{button('6 minutes',1)}{strip(i?6:3,10)}<output>Covered area · {i?60:30}%</output></>
 if(topic==='simulation'){
  const trips=[false,false,true,false,false,false,false,true,false,false]
  const count=[1,3,10,40][i]
  const late=trips.slice(0,count).filter(Boolean).length
  return <>{[1,3,10,40].map((n,k)=>button(n===1?'1 trip':n+' trips',k))}
  <p>First ten trips · ● late · ○ on time</p>
  {trips.slice(0,count).map((v,j)=><span key={j}>{v?'● ':'○ '}</span>)}
  <output>{count<=10?'So far '+late+' / '+count+' late. ': 'Imagine four batches of ten. '}Typical error at a true rate of 20% · {pct(Math.sqrt(.16/count))}</output></>
 }
 if(topic==='mixing'||topic==='gibbs'||topic==='energy'){
  const n=topic==='energy'?4:3
  if(topic==='mixing')return <>{button('Sticky',0)}{button('Alternating',1)}<output>{i?'A B A B A B · zero matches':'A A A B B B · four matches'}</output>Both paths have three visits to A. Neither proves independent draws.</>
  return <>{button(topic==='energy'?'Low cost':'A on',0)}{button(topic==='energy'?'High cost':'A off',1)}{strip(i?1:n,n+1)}<output>{topic==='energy'?'Chance of selection':'Chance B is on with 3 tickets for matching'} · {i?1:n}/{n+1}</output></>
 }
 if(topic==='autodiff'||topic==='network')return <>{button('First step',0)}{button('Next step',1)}<output>{topic==='autodiff'?(i?'6 → square → 36 · slope 12':'3 → double → 6 · slope 2'):(i?'10 leaks → 8 wet floors among them':'100 homes → 10 leaks')}</output></>
 if(topic==='broadcast'||topic==='reduce'){
  const sum=topic==='reduce',cols=sum?2:3
  return <><div>{Array.from({length:cols},(_,k)=>button(sum?['Red','Green'][k]:'+'+(k+1)*10,k))}</div>
  <table><tbody>{[0,1].map(r=><tr key={r}>{Array.from({length:cols},(_,k)=>{
   const x=r*cols+k+1
   return <td key={k} data-on={i===k}>{sum?x:x+' + '+10*(k+1)+' = '+(x+10*(k+1))}</td>
  })}</tr>)}</tbody></table><output>{sum?(i+1)+' + '+(i+3)+' = '+(4+2*i):'Both rows use +'+(i+1)*10+' in column '+i+' (counting from 0).'}</output></>
 }
 if(topic==='inference')return <>{button('All days',0)}{button('Bell days',1)}{strip(2,i?4:10)}<output>Filled circles are storms. {i?'2 of 4 bells → 50%':'2 of 10 days → 20%'}</output></>
 if(topic==='chains')return <><p>Walk · {path.split('').join(' → ')}</p>
 {[.4,.9].map(n=><button key={n} onClick={()=>set((path+(path.endsWith('B')?'A':n<2/3?'B':'A')).slice(-9))}>Try draw {n}</button>)}
 <button onClick={()=>set('A')}>Restart</button><output>{path.endsWith('AA')?'Rejected. Write A again. ':''}{path.endsWith('A')?'Next proposal B. Accept draws below 2/3.':'Next proposal A. Always accept.'}</output></>
 if(topic==='factors'){
 const weights=i?[3,1,2,6]:[3,1,1,3]
 return <>{button('Match rule',0)}{button('Also double first-on pairs',1)}
 <p>Light A → [match rule] → Light B</p>
 <small>Message to B · off gets {weights[0]} + {weights[2]}, on gets {weights[1]} + {weights[3]} tickets. Add over both choices for A.</small>
 {weights.map((w,k)=><div key={k}>{['00','01','10','11'][k]}　{'●'.repeat(w)}　{w}/{8+i*4}</div>)}
 <output>Chance first is on = {(weights[2]+weights[3])} ÷ {8+i*4}</output></>
 }
 if(topic==='distributions')return <>{strip(i+2,5)}{button('Two red',0)}{button('Three red',1)}<output>Filled = red. {i+2} ÷ 5 = {pct((i+2)/5)}</output></>
 if(topic==='arrays')return <>{button('Shelf 0',0)}{button('Shelf 1',1)}
 <table><tbody>{[0,1].map(r=><tr key={r}>{[0,1,2].map(c=>{
 const place=r*3+c
 return <td key={c} data-on={box===place}><button aria-pressed={box===place} onClick={()=>select(place)}>{6*i+place}</button></td>
 })}</tr>)}</tbody></table><output>A[{i}, {Math.floor(box/3)}, {box%3}] = {6*i+box}. Shelf, row, place. Moving to the other shelf shifts the label by six.</output></>
 if(topic==='circuits')return <>{button('Start',0)}{button('Flip first',1)}{button('Copy',2)}<output>{['00 · 100%', '00 · 70%　10 · 30%','00 · 70%　11 · 30%'][i]}</output></>
 if(topic==='processes')return <>{button('Start',0)}{button('One step',1)}{strip(i*3,10)}<output>Expected across · {i*3}　Here · {10-i*3}</output></>
 if(topic==='decisions'||topic==='tangent'){
 const x=[3,1.5,.75][i]
 return <><svg viewBox="0 0 250 110" width="100%" style={{maxHeight:135}} role="img" aria-label={'Height '+x*x+' above the bottom at zero. Slope '+2*x}>
 <path d="M12 94H238 M125 94V6" fill="none" stroke="currentColor"/>
 <path d="M20 13 Q125 175 230 13" fill="none" stroke="var(--accent)" strokeWidth="3"/>
 <circle cx={125+35*x} cy={94-9*x*x} r="6" fill="currentColor"/>
 <text x="117" y="108" fill="currentColor">0</text><text x="229" y="108" fill="currentColor">x</text>
 <text x="69" y="14" fill="currentColor">height</text>
 </svg><br/>{[3,1.5,.75].map((v,k)=>button('x = '+v,k))}<output>Height {x*x}　Slope {2*x}</output><progress value={x*x} max="9" aria-label="Height"/></>
 }
 return null
}

export function Elementary({topic,assist,disabled=false}:{topic:string,assist?:()=>Promise<boolean>,disabled?:boolean}){
 const ref=useRef<HTMLDialogElement>(null)
 const [shown,setShown]=useState(false)
 const [origin,save]=useState<Example>({key:topic})
 const [step,walk]=useState(-1)
 const [idx,choose]=useState(0),[level,go]=useState(0)
 const [routes,title,idea,scene,math,why,python]=ideas[idx]
 async function open(){
  if(assist&&!(await assist()))return
  const ctx:Example={key:topic.toLowerCase()}
  if(!assist&&ref.current?.closest("header,.ms-header"))window.dispatchEvent(new CustomEvent('elementary-context',{detail:ctx}))
  ctx.live??=ctx.reading
  if(ctx.key==='weather')ctx.key=['weather','arrays','covariance','distributions','bayes','mc','decisions','compute','inference'][Number(new URLSearchParams(location.hash.split('?')[1]).get('stage')||1)]||'weather'
  ctx.key=alias[ctx.key]||ctx.key
  const next=findIdea(ctx.key)
  walk(-1);save(ctx);choose(next<0?0:next);go(0)
  setShown(true)
 }
 useEffect(()=>{if(shown)ref.current?.showModal()},[shown])
 const active=findIdea(origin.key)===idx
 const key=routes.split(' ')[0],formal=rules[key]
 const [tryIt,check,answer]=walks[key]
 const caption=[idea,scene,tryIt,why,formal,step===5&&active&&origin.live?'Now follow the same idea in your work.':math,check][step]
 const next=(n:number)=>{walk(n);ref.current?.scrollTo(0,0)}
 return <><button type="button" className="tiny-open" disabled={disabled} onClick={open}>Explain it like I'm 7</button>
 <dialog className="tiny-dialog" aria-label="Simple example" ref={ref} onClose={()=>setShown(false)}>{shown&&<>
 <div className="tiny-top"><strong>{step===5&&active&&origin.live?'Back to your values':'Separate example'}</strong><button onClick={()=>ref.current.close()}>Return to work</button></div>
 {!assist&&<select aria-label="Choose an idea" value={idx} onChange={e=>{choose(+e.target.value);go(0);next(-1)}}>{ideas.map((row,n)=><option key={n} value={n}>{row[1]}</option>)}</select>}
 <h2>{title}</h2>
 {step<0?<><p>{idea}</p><p>{scene}</p></>:<section aria-live="polite">
 <b>{step+1} / 7 · {['The idea','Picture it','Try it','Why it matters','Read the rule','Work it out','Quick check'][step]}</b>
 <p>{caption}</p></section>}
 <div className="tiny-demo" hidden={step===0||step===5&&active&&!!origin.live}><Toy key={idx} topic={routes.split(' ')[0]}/></div>
 {(step<0||step===5)&&active&&origin.live&&<div className="tiny-live"><b>Your model</b> · {origin.live}</div>}
 {step>=0?<>{step===6&&<details><summary>Check my thinking</summary><p>{answer}</p></details>}
 <div className="tiny-nav"><button onClick={()=>next(step-1)}>Back</button>
 <button onClick={()=>next(-1)}>All levels</button>
 {step<6&&<button onClick={()=>next(step+1)}>Next</button>}</div></>:<>
 <button onClick={()=>next(0)}>Walk me through</button>
 {level===0&&<p>{why}</p>}
 <div>{['Simple','Beginner','Worked','Math','Code'].map((name,k)=><button aria-pressed={level===k} key={name} onClick={()=>go(k)}>{name}</button>)}</div>
 <div aria-live="polite">{level===1&&<p>{tryIt} {why}</p>}
 {level===2&&<p>{math}</p>}
 {level===3&&<p>{formal}</p>}
 {level===4&&<><small>Python example · read only</small><pre>{python}</pre></>}</div>
 </>}
 </>}</dialog></>
}
