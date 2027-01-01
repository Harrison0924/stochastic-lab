import {Elementary} from './Elementary'
import {Dashboard} from './Dashboard'
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {saveCursor} from './shelf'
import {modules,guides} from './course'
import {concepts,Help} from './MathLens'

const Open=createContext(()=>{})
type Step=[string,string]
export function Steps({position,previous,next}:{position:string,previous?:Step,next?:Step}){
 const open=useContext(Open)
 return <footer className="steps">
  {previous&&<Link to={previous[0]}>← Previous · {previous[1]}</Link>}
  <div>{position}<br/><button onClick={open}>Return to curriculum</button></div>
  {next&&<Link to={next[0]}>Next · {next[1]} →</Link>}
 </footer>
}

function read(key:string){
 try{return localStorage.getItem(key)}catch{return null}
}
const normalize=(value:string)=>value.toLowerCase().replace(/s\b/g,'').replace(/\s+/g,' ').trim()
export function Navigation({immersive=false,data,id,progress,theme,children,definitions}:{immersive?:boolean,definitions:Record<string,string>,data:any,id:string,progress:any,theme:()=>void,children:ReactNode}){
 const route=useLocation()
 const dialog=useRef<HTMLDialogElement>(null)
 const glossary=useRef<HTMLDialogElement>(null)
 const menu=useRef<HTMLButtonElement>(null)
 const list=useRef<HTMLElement>(null)
 const [narrow,resize]=useState(()=>matchMedia('(max-width:1080px)').matches)
 const mobile=immersive||narrow
 const [hidden,collapse]=useState(['journey','equipment','applied-project','explore','weather'].includes(id))
 const [opened,show]=useState(false)
 const [search,filter]=useState('')
 const [q,setQ]=useState('')
 const [resume,setResume]=useState(()=>read('stochastic:resume'))
 const [focus,concentrate]=useState(false)
 const [status,notify]=useState('')
 const [recent,remember]=useState(()=>read('academy:last'))
 useEffect(()=>{
  function load(){setResume(read('stochastic:resume'));refresh(v=>v+1);notify('Synced');remember(read('academy:last'))}
  function fail(){notify('Sync unavailable')}
  const solved=(e:CustomEvent)=>{if(data.sync)saveCursor('academy:last',e.detail)}
  window.addEventListener('activity-solved',solved)
  window.addEventListener('academy-loaded',load)
  window.addEventListener('academy-error',fail)
  return ()=>{window.removeEventListener('activity-solved',solved);window.removeEventListener('academy-loaded',load);window.removeEventListener('academy-error',fail)}
 },[])
 const [,refresh]=useState(0)
 const keys=Object.keys(data.lessons)
 const sections=[...new Set<string>(keys.map(k=>data.lessons[k].section))]
 const entries=keys.flatMap((k,i)=>{
  const spec=data.lessons[k], section=spec.section
  const item={key:k,title:spec.text[0] as string,section,label:String(i+1).padStart(2,'0'),done:!!(progress[k]&1),words:[k,spec.concept,spec.example,spec.reading,spec.task,spec.engineName].join(' ')}
  const lab=modules.find(m=>m[0]===k)
  const group=[item]
  if(lab){
   const activities=guides[lab[1]]
   const solved=activities.filter((_,j)=>read('lab-goal:'+lab[1]+'-activity-'+j)).length
   group.push({key:lab[1]+'-lab',title:lab[2],section,label:'Lab '+solved+'/'+activities.length,done:solved===activities.length,words:'laboratory '+activities.flat().join(' ')})
  }
  if(k==='atmosphere'&&data.archive.space)group.push({key:'space',title:data.archive.space.text[0],section,label:'Optional',done:!!(progress.space&1),words:data.archive.space.concept})
  return group
 })
 const current=entries.find(e=>e.key===id)
 const last=entries.find(e=>'/'+e.key===resume?.split('?')[0])
 const [expanded,set]=useState<Record<string,boolean>>({})
 function close(){
  dialog.current?.close()
  show(false)
  filter('')
 }
 function open(){
  if(mobile){dialog.current?.showModal();show(true)}
  else {collapse(false); requestAnimationFrame(()=>list.current?.querySelector('input')?.focus())}
 }
 useEffect(()=>{
  const media=matchMedia('(max-width:1080px)')
  const change=()=>{close();resize(media.matches)}
  const saved=()=>{refresh(n=>n+1);remember(read('academy:last'))}
  media.addEventListener('change',change)
  window.addEventListener('lab-progress',saved)
  return ()=>{media.removeEventListener('change',change);window.removeEventListener('lab-progress',saved)}
 },[])
 useEffect(()=>{
  close()
  if(!immersive)window.scrollTo(0,0)
  if(!focus)collapse(['journey','equipment','applied-project','explore','weather'].includes(id))
  if(!current)return
  set(old=>({...old,[current.section]:true}))
  if(route.pathname!=='/'){
   const step=new URLSearchParams(route.search).get('stage')
   const path=immersive?route.pathname+(['understand','visualize','calculate','compare','apply'].includes(step)?'?stage='+step:''):route.search.includes('view=reference')?route.pathname:route.pathname+route.search
   try{localStorage.setItem('stochastic:resume',path)}catch{}
   setResume(path)
   if(data.sync){
    const timer=setTimeout(()=>saveCursor('stochastic:resume',path),400)
    return ()=>clearTimeout(timer)
   }
  }
 },[route.key,route.pathname,route.search,id])
 useEffect(()=>{
  if(!opened)return
  const old=document.documentElement.style.overflow
  document.documentElement.style.overflow='hidden'
  return ()=>{document.documentElement.style.overflow=old}
 },[opened])
 useEffect(()=>{
  const nav=list.current
  const active=nav?.querySelector<HTMLElement>('[aria-current]')
  if(nav&&active&&active.offsetHeight){
   const y=active.getBoundingClientRect().top-nav.getBoundingClientRect().top
   if(y<110||y+active.offsetHeight>nav.clientHeight)nav.scrollTop+=y-nav.clientHeight/2
  }
 },[id,opened,hidden,mobile,current?.section])
 const term=normalize(search)
 function link(e:typeof entries[number]){
  return <Link key={e.key} to={'/'+e.key} onClick={close} aria-current={id===e.key?'page':undefined} className={id===e.key?'active':''}>
   <small>{e.done&&<span aria-label="Completed">✓ </span>}{e.label}</small>
   <span>{e.title}{progress[e.key]&2?' ★':''}</span>
  </Link>
 }
 const matches=entries.filter(e=>normalize([e.section,e.title,e.words].join(' ')).includes(term))
 const curriculum=<nav ref={list} id="curriculum" aria-label="Academy curriculum">
  <Link to="/sandbox">Simulation sandbox</Link>
  <div className="nav-top">
   {immersive&&<div className="s53-menu">{["learn","explore","investigate","notebook","reference","challenge"].map(p=><Link key={p} onClick={close} to={"/"+p}>{p==="challenge"?"Practice":p[0].toUpperCase()+p.slice(1)}</Link>)}</div>}
   <div className="row"><strong>Curriculum</strong>{mobile&&<button onClick={close}>Close</button>}</div>
   <Link to="/reference" onClick={close}>Learning dashboard</Link>
   <input type="search" placeholder="Search curriculum" aria-label="Search curriculum" value={search} onChange={e=>{filter(e.target.value);list.current?.scrollTo(0,0)}}/>
  </div>
  {term?<><p role="status">{matches.length} results</p>{matches.map(link)}</>:<>
   {last&&resume&&<Link title={data.sync?"Synced study location":"Saved on this browser"} className="resume" to={resume} onClick={close}>Continue learning · {last.title}{resume.includes('activity=')?' · Activity '+new URLSearchParams(resume.split('?')[1]).get('activity'):''}</Link>}
   <details><summary>Study record</summary><small>{status||(data.sync?'Connecting':'Lab achievements on this browser')}</small>
    {recent&&<Link to={recent} onClick={close}>Last completed activity {recent}</Link>}
    <strong>Bookmarks</strong>{entries.filter(e=>progress[e.key]&2).map(link)}
   </details>
   {sections.map(title=>{
    const group=entries.filter(e=>e.section===title)
    const lessons=group.filter(e=>/^\d/.test(e.label))
    return <div className="chapter" key={title}>
     <button aria-expanded={!!expanded[title]} onClick={()=>set({...expanded,[title]:!expanded[title]})}>
      <span aria-hidden>{expanded[title]?'▾':'▸'}</span>{title}<small>{lessons.filter(e=>e.done).length}/{lessons.length}</small>
     </button>
     {expanded[title]&&group.map(link)}
    </div>
   })}
  </>}
 </nav>
 return <Open.Provider value={open}>
  <header>
   <button ref={menu} aria-label="Toggle curriculum" aria-controls="curriculum" aria-expanded={mobile?opened:!hidden} onClick={()=>mobile?open():collapse(!hidden)}>☰</button>
   <strong><Link to="/" aria-label="Learning dashboard"><span>∿</span>Stochastic Lab</Link></strong>
   {!immersive&&<button aria-pressed={focus} onClick={()=>{concentrate(!focus);collapse(!focus)}}>{focus?'Exit focus':'Focus'}</button>}
   <Elementary topic={new URLSearchParams(route.search).get("chapter")||id}/>
   <button onClick={()=>glossary.current?.showModal()}>Glossary</button>
   <button aria-label="Dark mode" aria-pressed={!!progress.dark} onClick={theme}>{progress.dark?'☀':'☾'}</button>
  </header>
 <div className="destinations" role="navigation" aria-label="Learning modes">
   {['Learn','Explore','Investigate','Notebook','Reference'].map((label,n)=>{
    const path=['/','/explore','/investigate','/notebook','/reference'][n]
    const active=n===0?id==='journey':n===4?!['journey','equipment','applied-project','explore','weather'].includes(id):route.pathname===path||(['equipment','weather'].includes(id)&&n===2)
    return <Link key={label} aria-current={active?'page':undefined} to={path}>{label}</Link>
   })}
  </div>
  <dialog aria-label="Glossary" ref={glossary}><button onClick={()=>glossary.current?.close()}>Close</button><input aria-label="Search glossary" placeholder="Search glossary" value={q} onChange={e=>setQ(e.target.value)}/>
  <details open={!!q}><summary>Interactive prerequisites</summary>
   {concepts.filter(t=>t.toLowerCase().includes(q.trim().toLowerCase())).map(t=><Help key={t} start={t}/>)}
  </details>
  {Object.entries(definitions).filter(x=>x.join(' ').toLowerCase().includes(q.toLowerCase())).map(([k,v])=><p key={k}><b>{k}</b>　{v}</p>)}</dialog>
  <div className={'shell'+(focus?' focused':'')+(mobile||hidden?' wide':'')}>
   {mobile?<dialog className="drawer" aria-label="Curriculum" ref={dialog} onClose={()=>{show(false);filter('');menu.current?.focus({preventScroll:true})}} onClick={e=>{if(e.target===e.currentTarget)close()}}>{curriculum}</dialog>:!hidden&&curriculum}
   {id==='home'?<Dashboard {...{entries,sections,progress,last,resume}} status={status||(data.sync?'Connecting':'Local lab records')}/>:children}
  </div>
 </Open.Provider>
}
