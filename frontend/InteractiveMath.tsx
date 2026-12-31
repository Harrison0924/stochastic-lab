import {useDraft,useScope} from './Screen'
import React,{useEffect,useId,useMemo,useRef,useState} from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import {notation,Term,Model} from './notation'
import './learning.css'

export function MathSymbolTooltip({term,c,id}:{term:Term,c:any,id:string}){
 const key=term.control
 const value=key==='gates'?c.gates[0][1]:key?c[key]:null
 return <div role="tooltip" id={id} className="definition">
  <small>{term.kind}</small><strong>{term.name}</strong>
  <div>{term.description}</div>
  {key&&<div className="linked">↳ {key==='gates'?'First switch probability':key==='matrix'?'Transition weights':['apple','orange'].some(word=>term.name.includes(word))?term.name.split(' · ')[0]:key}{typeof value==='number'?' = '+value:''}</div>}
 </div>
}
export function EquationValueSubstitution({model}:{model:Model}){
 return <div className="substitution" aria-live="polite"><small>{model.label}</small><div>{model.value}</div></div>
}
export function MathWalkthrough({model,children}:{model:Model,children?:React.ReactNode}){
 return <details className="walk"><summary>Walk through the math</summary>
 <ol>{model.steps.map((step,i)=><li key={i}>{step}</li>)}</ol>{children}</details>
}

// Only authored @identifiers are expanded. KaTeX owns the full expression,
// including fraction layout, scripts, spacing and accessible MathML.
function typeset(source:string,terms:Model['terms']){
 const tex=source.split(/(@[A-Za-z]+)/).map(part=>{
   if(!part.startsWith('@'))return part
   const key=part.slice(1),symbol=terms[key]
   if(!symbol)throw Error('Unknown equation term '+key)
   return '\\htmlData{symbol='+key+'}{'+symbol.tex+'}'
 }).join('')
 return katex.renderToString(tex,{displayMode:true,strict:'ignore',
  trust:ctx=>ctx.command==='\\htmlData'})
}

function Expression({source,model,c,onSelect}:any){
 const root=useRef<HTMLDivElement>(null)
 const scope=useScope()
 const [remembered,remember]=useDraft('symbol/'+source,'')
 const [active,set]=useState(''),tip=useId()
 const [symbols,collect]=useState<string[]>([])
 const pinned=useRef<HTMLElement|null>(null)
 const markup=useMemo(()=>({__html:typeset(source,model.terms)}),[source,model.terms])
 function show(target:HTMLElement|null){
  const key=target?.dataset.symbol||''
  root.current?.querySelectorAll('[data-symbol]').forEach(el=>{
   const same=key!==''&&el.getAttribute('data-symbol')===key
   el.classList.toggle('exploring',same)
   if(el===target) el.setAttribute('aria-describedby',tip)
   else el.removeAttribute('aria-describedby')
  })
  if(scope&&key)remember(key)
  set(key)
  onSelect(key,model.terms[key]?.control,model.terms[key]?.related)
 }
 useEffect(()=>{
  const node=root.current!
  node.querySelector('.katex-html')?.removeAttribute('aria-hidden')
  // KaTeX draws these operators as layout elements around child terms.
  if(model.terms.fraction)node.querySelectorAll<HTMLElement>('.katex-html .frac-line').forEach(el=>el.dataset.symbol='fraction')
  if(model.terms.radical)node.querySelectorAll<HTMLElement>('.katex-html .sqrt .hide-tail').forEach(el=>el.dataset.symbol='radical')
  node.querySelectorAll<HTMLElement>('[data-symbol]').forEach(el=>{
    const term=model.terms[el.dataset.symbol!]
    el.tabIndex=0
    el.setAttribute('role','button')
    el.setAttribute('aria-label',term.name)
  })
  collect([...new Set(Array.from(node.querySelectorAll<HTMLElement>('[data-symbol]'),el=>el.dataset.symbol!))])
  if(scope&&remembered){
    const stored=Array.from(node.querySelectorAll<HTMLElement>('[data-symbol]')).find(el=>el.dataset.symbol===remembered)
    if(stored){pinned.current=stored;show(stored)}
  }
  const outside=(e:Event)=>{
   if(!node.contains(e.target as Node)&&pinned.current){pinned.current=null;show(null)}
  }
  document.addEventListener('pointerdown',outside)
  return ()=>document.removeEventListener('pointerdown',outside)
 },[markup])
 const symbol=(e:React.SyntheticEvent)=>(e.target as Element).closest<HTMLElement>('[data-symbol]')
 function toggle(el:HTMLElement|null){
  pinned.current=pinned.current===el?null:el
  show(pinned.current)
 }
 return <div className="expression" ref={root} onKeyDown={e=>{
    if(e.key==='Escape'){remember('');pinned.current=null;show(null)}
    if(['Enter',' '].includes(e.key)&&symbol(e)){e.preventDefault();toggle(symbol(e))}
  }} onFocus={e=>{if(symbol(e)){pinned.current=null;show(symbol(e))}}}
  onBlur={e=>{if(!root.current?.contains(e.relatedTarget as Node)){pinned.current=null;show(null)}}}
  onClick={e=>{if(symbol(e))toggle(symbol(e))}}
  onPointerOver={e=>{if(e.pointerType!=='touch'&&symbol(e))show(symbol(e))}}
  onPointerLeave={e=>{if(e.pointerType!=='touch')show(pinned.current)}}>
  <div className="eq" dangerouslySetInnerHTML={markup}/>
  <select className="symbol-picker" aria-label="Explain an equation symbol" value={active} onChange={e=>{
    const key=e.target.value
    const target=Array.from(root.current!.querySelectorAll<HTMLElement>('[data-symbol]')).find(el=>el.dataset.symbol===key)
    if(!key)remember('')
   pinned.current=target||null
    show(pinned.current)
    target?.scrollIntoView({block:'nearest',inline:'nearest'})
  }}>
   <option value="">Explain a symbol…</option>
   {symbols.map(key=><option value={key} key={key}>{model.terms[key].name}</option>)}
  </select>
  {active&&<MathSymbolTooltip term={model.terms[active]} c={c} id={tip}/>}
 </div>
}
import {academyMath} from './Academy'
export function InteractiveEquation({id,c,r,spec,onSelect}:any){
 const valid=Object.entries(spec.fields).every(([key,a]:any)=>Number.isFinite(c[key])&&c[key]>=a[1]&&c[key]<=a[2]&&(a[3]!==1||Number.isInteger(c[key])))&&
  (!c.gates||c.gates.every(([,p])=>p>=.001&&p<=.999))&&(!c.matrix||c.matrix.flat().every(x=>Number.isFinite(x)&&x>=0&&x<=1)&&c.matrix.every((_,j)=>c.matrix.some(row=>row[j]>0)))
 const model=useMemo(()=>spec.new?academyMath(id,valid?c:spec.defaults,valid?r:null,spec):notation(id,valid?c:spec.defaults,valid?r:null),[id,c,r,valid])
 return <div className="interactive-math">
 <small>Explore the symbols · hover, tap or use Tab</small>
 {id==='functions'&&valid&&<div className="arithmetic">f({c.x}) = ({c.gain} × {c.x}) + ({c.bias})<br/>= {+(c.gain*c.x).toFixed(6)} + ({c.bias})<br/>= {+(c.gain*c.x+c.bias).toFixed(6)}</div>}
 <Expression source={model.tex} model={model} c={c} onSelect={onSelect}/>
 {id==='vectors'&&<details><summary>How to write this for a longer list</summary>
 <p>Σ is the Greek letter sigma. Read it as “add up”. Start at i = 1, multiply the pair at position i and repeat through position n. Here n = 2.</p>
 <Expression source={model.extra} model={model} c={c} onSelect={onSelect}/></details>}
 {id==='gaussian'&&<Expression source={model.extra} model={model} c={c} onSelect={onSelect}/>}
 {valid?<><EquationValueSubstitution model={model}/>
 <MathWalkthrough model={model}>{model.extra&&!['gaussian','vectors'].includes(id)&&<Expression source={model.extra} model={model} c={c} onSelect={onSelect}/>}</MathWalkthrough></>:<aside>Enter values in the allowed ranges to evaluate this equation.</aside>}
 </div>
}
