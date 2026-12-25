import {LabLinks,LabEntry} from './Lab'
import {dotProduct} from './Pairs'
import {trace} from './live'
import {explain} from './symbols'
import React from 'react'
import {Link} from 'react-router-dom'
import {Model,Term,fmt} from './notation'
import './academy.css'

const controls:Record<string,string>={
 g:'gain',x:'x',y:'y',p:'p',θ:'theta',β:'beta',η:'rate',ρ:'rho',σ:'noise',b:'bias',t:'duration',m:'steps',L:'limit',N:'n',J:'J',r:'repeats',h:'rate'
}
// Only bind a symbol when it denotes an editable parameter in this lesson.
const bindings:Record<string,Record<string,string>>={
 filtering:{m:''},arrays:{i:'index'},boltzmann:{h:'h'},direction:{L:''},convergence:{N:''},dial:{b:'back'},scan:{a:'gain'},landscape:{t:'tilt'},
 reaction:{r:'up'},policy:{r:'risk',σ:''},atmosphere:{a:'enter',b:'leave'},
 factors:{g:'',x:''},denoise:{h:'hit'},convolution:{m:''},trees:{g:''},
 losses:{q:'theta'},keys:{k:'seed'},matrices:{},broadcast:{b:''},contrast:{b:''}
}
// Quantities that depend on several settings highlight the whole group.
const related:Record<string,Record<string,string[]>>={
 matrices:{A:['a','b','c','d']},transform:{A:['a','b','c','d']},
 affine:{A:['a','b','c','d'],Δ:['noise','spread']},
 eigen:{K:['p'],λ:['p']},conditional:{A:['p'],B:['hit','false']},
 kernels:{K:['false','hit'],v:['p']},rates:{Q:['up','down']},
 broadcast:{b:['gain','bias']},batches:{I:['p']},execution:{G:['p'],v:['initial']},
 scan:{ε:['noise']},pmode:{ε:['noise']},trees:{w:['gain']},
 denoise:{l:['p']},filtering:{K:['noise','spread']},contrast:{a:['p']},
 boltzmann:{E:['J','h']},atmosphere:{q:['prior','hit','false','alert']}
}
const signs:Record<string,string>={'=':'Equal values on both sides','+':'Add the contributions','-':'Subtract or reverse the sign','/':'Divide the left quantity by the right','≈':'Approximately equal'}
const display:Record<string,string>={'∇':'\\nabla','Σ':'\\sum','∫':'\\int','θ':'\\theta','β':'\\beta','η':'\\eta','ρ':'\\rho','σ':'\\sigma','λ':'\\lambda','ε':'\\varepsilon','Δ':'\\Delta','∣':'\\mid','≈':'\\approx','√':'\\surd',"'":'\\prime',exp:'\\exp',ln:'\\ln',sin:'\\sin',split:'\\mathrm{split}',min:'\\min',SE:'\\mathrm{SE}'}
const spoken:Record<string,string>={'∇':'Nabla','Σ':'Capital sigma','∫':'Integral','θ':'Theta','β':'Beta','η':'Eta','ρ':'Rho','σ':'Sigma','λ':'Lambda','ε':'Epsilon','Δ':'Delta','∣':'Given',"'":'Prime'}


export function academyMath(id:string,c:any,r:any,spec:any):Model{
 const terms:Record<string,Term>={}, identifiers=new Map<string,string>()
 const tokens=spec.text[2].match(/split|exp|min|sin|ln|SE|[0-9]+|./gu)
 const tex=tokens.map((sym:string,i:number)=>{
   if(' _{}^'.includes(sym))return sym
   const key=identifiers.get(sym)??'term'+String.fromCharCode(65+Math.floor(i/26))+String.fromCharCode(65+i%26)
   identifiers.set(sym,key)
   const name=spec.symbols[sym]||signs[sym]||({'(':'Open group',')':'Close group',',':'Separator'}[sym]??(sym==='2'&&tokens[i-1]==='^'?'Squared':'Number '+sym))
   const k=bindings[id]?.[sym]??controls[sym]
   const input=k&&Object.hasOwn(c,k)&&!signs[sym]&&spec.symbols[sym]&&!['Σ','∫','∇'].includes(sym)
   terms[key]={tex:display[sym]||sym,name:(spoken[sym]||sym)+' · '+name,description:explain(id,sym,name,tokens[i-1],c),kind:input?(['losses','keys'].includes(id)&&['q','k'].includes(sym)?'Derived input':'Input'):signs[sym]||'(),'.includes(sym)?'Operation':spec.symbols[sym]?'Notation':'Constant',control:input?k:undefined}
   const group=related[id]?.[sym]??(id==='factors'&&['f','g'].includes(sym)?
    (sym==='g'&&c.depth===1?[]:[(sym==='f')===Boolean(c.order)?'bias':'gain']):[])
   if(group.length){
     terms[key].related=group
     terms[key].description+=' '+group.map(k=>k+' = '+c[k]).join(' · ')
   }
   return (tokens[i-1]==='_'||tokens[i-1]==='^'||sym==="'")?(sym==="'"?'^':'')+'{@'+key+'}':'@'+key
 }).join('')
 const steps=trace(id,c,r)
 const model={tex,terms,label:'Live calculation · '+(c.seed!=null?'model and run':'current settings'),value:steps.at(-1),steps}
 return id==='vectors'?dotProduct(model,c):model
}

export function Curriculum({data,id,progress}:any){
 const keys=Object.keys(data.lessons)
 const sections=Array.from(new Set<string>(keys.map(k=>data.lessons[k].section)))
 const count=(ids:string[])=>ids.filter(k=>progress[k]&1).length+'/'+ids.length
 return <nav aria-label="Academy curriculum"><LabLinks/><h4>Curriculum　{count(keys)}</h4>
 {sections.map(title=>{
  const group=keys.filter(k=>data.lessons[k].section===title)
  return <details key={title} open={group.includes(id)||(id==='space'&&group.includes('atmosphere'))}>
   <summary>{title} <small>{count(group)}</small></summary>
   {group.map(k=><React.Fragment key={k}><Link className={id===k?'active':''} aria-current={id===k?'page':undefined} to={'/'+k}><small>{progress[k]&1?'✓':String(keys.indexOf(k)+1).padStart(2,'0')}</small>{data.lessons[k].text[0]}{progress[k]&2?' ★':''}</Link><LabEntry id={k}/></React.Fragment>)}
  </details>
 })}</nav>
}
export function Plane({p}:any){
 const all=Object.values(p.series).flat() as number[][]
 const bound=Math.max(1,...all.flat().map(Math.abs))*1.15
 const scale=115/bound
 const pos=([x,y])=>[180+x*scale,135-y*scale].join(',')
 return <div className="plane"><svg viewBox="0 0 360 270" role="img" aria-label={p.title}>
 <defs><marker id="arrowEnd" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6Z" fill="#d48729"/></marker></defs>
 <path d="M15 135H345M180 10V260" stroke="currentColor" opacity=".35"/>
 <text x="326" y="150" fill="currentColor">x</text><text x="190" y="15" fill="currentColor">y</text>
 {Object.entries(p.series).map(([key,pts]:any,i)=><polyline key={key} points={pts.map(pos).join(' ')} stroke={i?'#d48729':'#16887e'} strokeWidth="2.5" fill="none" markerEnd={key==='Gradient'?'url(#arrowEnd)':undefined}/>)}
 </svg><small>Teal · {Object.keys(p.series)[0]}　 Orange · {Object.keys(p.series)[1]}　 ±{fmt(bound)} units</small></div>
}
export function AcademyVisual({r}:any){
 const c=r.config
 if(r.lesson==='factors'){
  const nodes=['Scale × '+c.gain,'Shift + '+c.bias]
  if(c.order)nodes.reverse()
  return <section><h3>Directed graph · scalar ports</h3><div className="flow">{['Input',...nodes.slice(0,c.depth),'Readout'].map(v=><b key={v}>{v}</b>)}</div><p>Follow arrows from left to right. Depth chooses how many factors run. Order swaps their positions. The output at zero is {fmt(r.stats['Output at zero'])}.</p></section>
 }
 if(r.stats['Transition matrix']&&(c.position!=null||c.initial!=null)){
  const k=r.stats['Transition matrix'],labels=r.charts[0].x,i=c.position??c.initial
  return <section><h3>Transitions from {labels[i]}</h3>{k.map((row,j)=>row[i]>0&&<div className="edge" key={j}><b>{labels[i]} → {labels[j]}</b><progress max={1} value={row[i]}/> {fmt(row[i]*100)}%</div>)}
  <p>Each arrow reads one nonzero entry of input column {i}. Length is transition probability. A return to the same state includes all branches that leave it unchanged.</p></section>
 }
 return null
}
