import {Link} from 'react-router-dom'
import {modules,guides} from './course'

function comparisons(){
 const items:{key:string,name:string,to:string}[]=[]
 try{
  for(const key of Object.keys(localStorage)){
   const match=/^academy:pair:([a-z_]+)(?:-(\d))?\//.exec(key)
   if(!match)continue
   const [,id,activity]=match
   const to=activity?'/'+id+'-lab?activity='+(Number(activity)+1):'/'+id
   items.push({key,name:JSON.parse(localStorage[key]).name,to})
  }
 }catch{}
 return items
}

export function Dashboard({entries,sections,progress,last,resume,status}){
 const lessons=entries.filter(e=>/^\d/.test(e.label))
 const complete=lessons.filter(e=>e.done).length
 const next=lessons.find(e=>!e.done)
 const saved=entries.filter(e=>progress[e.key]&2)
 const pairs=comparisons()
 function track(label,done,total,to){
  return <Link className="track" key={label} to={to}><span>{label}</span><b>{done}/{total}</b>
    <progress aria-label={label} max={total} value={done}/></Link>
 }
 return <main className="dashboard">
  <div className="eyebrow">STOCHASTIC LAB · {status}</div>
  <h1>Mathematical Reference</h1><Link to="/">Resume station missions &rarr;</Link>
  <section className="overview">
   <h2>{complete} of {lessons.length} lessons complete</h2>
   <progress aria-label="Curriculum" value={complete} max={lessons.length}/>
   <div className="row">
    <Link className="continue" to={last?resume:'/'+(next||lessons[0]).key}>Continue learning · {(last||next||lessons[0]).title}</Link>
    {next?<Link to={'/'+next.key}>Recommended next · {next.title}</Link>:<b>All chapters complete</b>}
   </div>
  </section>
  <div className="records">
   <section><h2>Chapters</h2>{sections.map(section=>{
    const group=lessons.filter(e=>e.section===section)
    return track(section,group.filter(e=>e.done).length,group.length,'/'+(group.find(e=>!e.done)||group[0]).key)
   })}</section>
   <section><h2>Lab activities</h2>{modules.slice().sort((a,b)=>entries.findIndex(e=>e.key===a[0])-entries.findIndex(e=>e.key===b[0])).map(([,id,title])=>{
    const done=guides[id].map((_,i)=>{try{return !!localStorage.getItem('lab-goal:'+id+'-activity-'+i)}catch{return false}})
    return track(title,done.filter(Boolean).length,done.length,'/'+id+'-lab?activity='+(Math.max(0,done.indexOf(false))+1))
   })}</section>
   <section><h2>Bookmarks</h2>{saved.length?saved.map(e=><Link key={e.key} to={'/'+e.key}>{e.title}</Link>):'Bookmark a lesson to keep it here.'}</section>
   <section><h2>Saved comparisons</h2>{pairs.length?<><small>Visit the experiment and choose Open beside the saved name.</small>{pairs.map(p=><Link key={p.key} to={p.to}>{p.name} · {entries.find(e=>'/'+e.key===p.to.split('?')[0])?.title}</Link>)}</>:'Pin a run and save a comparison to revisit it here.'}</section>
  </div>
 </main>
}
