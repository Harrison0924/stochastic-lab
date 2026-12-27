import {useEffect,useState} from 'react'
import {modules,guides} from './course'

type Pair={name:string,value:any}
const prefix='academy:pair:'
function read(scope:string):Pair[]{
 try{return Object.keys(localStorage).filter(k=>k.startsWith(prefix+scope+'/')).map(k=>JSON.parse(localStorage[k]))}catch{return []}
}
export function useShelf(scope:string){
 const [items,set]=useState(()=>read(scope))
 useEffect(()=>{
  const refresh=()=>set(read(scope))
  window.addEventListener('academy-loaded',refresh)
  return ()=>window.removeEventListener('academy-loaded',refresh)
 },[scope])
 function save(value:any){
  const name=prompt('Comparison name')?.trim().slice(0,50)
  if(!name)return
  try{
   localStorage.setItem(prefix+scope+'/'+crypto.randomUUID(),JSON.stringify({name,value}))
   set(read(scope))
   window.dispatchEvent(new Event('lab-progress'))
  }catch{alert('Unable to save in this browser.')}
 }
 return [items,save] as const
}

export function saveCursor(key:string,value:string){
 return fetch('/api/v1/achievements',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,value})}).then(r=>{
  if(!r.ok)throw Error('save failed')
 }).catch(()=>window.dispatchEvent(new Event('academy-error')))
}
export function syncAcademy(){
 let stopped=false,running=false,pending=false
 const targets=modules.flatMap(([,id])=>guides[id].map((_,i)=>'lab-goal:'+id+'-activity-'+i))
 async function sync(){
  if(running){pending=true;return}
  running=true
  try{
   const entries=Object.keys(localStorage).filter(k=>k.startsWith(prefix)||targets.includes(k))
   const remote=await fetch('/api/v1/achievements',{cache:'no-store'})
   if(!remote.ok)throw Error('sync unavailable')
   const data=await remote.json()
   if(stopped)return
   for(const [k,v] of Object.entries(data)){
    if(k==='stochastic:resume'&&location.hash.length>2)continue
    if(k==='academy:last'||k==='stochastic:resume'||!localStorage.getItem(k))localStorage.setItem(k,String(v))
   }
   for(const key of entries.filter(k=>!data[k])){
    const response=await fetch('/api/v1/achievements',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,value:localStorage[key]})})
    if(!response.ok)throw Error('save failed')
   }
   window.dispatchEvent(new Event('academy-loaded'))
  }catch{window.dispatchEvent(new Event('academy-error'))}
  finally{running=false;if(pending&&!stopped){pending=false;sync()}}
 }
 sync()
 window.addEventListener('lab-progress',sync)
 window.addEventListener('focus',sync)
 return ()=>{stopped=true;window.removeEventListener('lab-progress',sync);window.removeEventListener('focus',sync)}
}
