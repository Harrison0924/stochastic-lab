import {useState} from 'react'
import type {Chapter} from './curriculum'
import {api} from './client'

export function standing(id:string,history:string[],proof:string[]){
 const attempts=proof.filter(s=>s.startsWith(id+'/'))
 const passed=[0,1].filter(i=>proof.includes(id+'/'+i+'/pass'))
 const done=history.includes(id+'/applied')
 if(done&&history.includes(id+'/transfer')&&passed.length===2)return 'Mastered'
 if(passed.length)return 'Understood'
 if(attempts.length)return 'Practiced'
 if(done)return 'Completed'
 return history.includes(id+'/visited')?'Viewed':'Ready'
}

type Question={prompt:string,attempt:number,reasons:string[],hint:string}
export function CheckCase({unit,status,proof,remember}:{unit:Chapter,status:string,proof:string[],remember:(v:string[])=>void}){
 const [part,select]=useState(0),[q,load]=useState<Question>()
 const [value,edit]=useState(''),[why,choose]=useState(-1)
 const [error,warn]=useState(''),[result,show]=useState(''),[busy,wait]=useState(false)
 const passed=(k:number)=>proof.includes(unit.id+'/'+k+'/pass')
 async function open(k:number){
  wait(true);warn('');show('');edit('');choose(-1);load(undefined);select(k)
  try{load(await api('practice?chapter='+unit.id+'&part='+k))}
  catch(e){warn(String(e))}
  finally{wait(false)}
 }
 async function check(){
  if(!value.trim()||!Number.isInteger(+value)||why===-1){warn('Enter a whole number and choose a reason.');return}
  wait(true);warn('')
  try{
   const res=await api('practice',{chapter:unit.id,part,attempt:q.attempt,answer:+value,reason:why})
   remember(res.practice);show(res.feedback)
  }catch(e){warn(String(e))}
  finally{wait(false)}
 }
 return <section className="independent">
 <h3>Independent practice · {status}</h3>
 <p>Make a prediction and justify it. Each case requires both parts. After you check an answer, the next attempt uses different numbers.</p>
 <div className="vm-play">{[0,1].map(k=><button key={k} aria-pressed={!!q&&k===part} disabled={busy} onClick={()=>open(k)}>{'Case '+(k+1)}{passed(k)?' · solved':''}</button>)}</div>
 {q&&<fieldset key={q.attempt+'-'+part} disabled={busy||!!result}>
 <legend>{q.prompt}</legend>
 <label>Prediction <input type="number" inputMode="numeric" step="1" value={value} onChange={e=>edit(e.target.value)}/></label>
 <p>Which reasoning supports it?</p>
 {q.reasons.map((reason,k)=><button className="dispatch" key={reason} aria-pressed={why===k} onClick={()=>choose(k)}>{reason}</button>)}
 <details><summary>Get a hint</summary><p>{q.hint}</p></details>
 <button onClick={check}>Check prediction</button>
 </fieldset>}
 {result&&<><p className="vm-result" role="status">{result}</p>
 <button disabled={busy} onClick={()=>open(part)}>Try different numbers</button>
 {passed(0)&&passed(1)&&status!=='Mastered'&&<p>Both cases are solved. Check the chapter task and transfer question in the concept map.</p>}</>}
 {error&&<p role="alert">{error} Select a case above to reload.</p>}
 </section>
}
