import {referenceReport} from './ReferenceTrace'
import {rounded,type Outcome} from './trials'

type Task={prompt:string,options:[string,string],correct:0|1,explanation:string}
export function nativeCase(t:number,c:Record<string,number>,out:Outcome):Task{
 const s=out.stats
 if(t===0)return {
  prompt:'The six numbers add to 15. You replace one number. Which calculation gives the new total?',
  options:['15 + '+c.gain+' because we put the new number at the end','15 − '+c.index+' + ('+c.gain+') because one entry is replaced'],correct:1,
  explanation:'Position '+c.index+' originally held '+c.index+'. Its replacement changes the total to '+rounded(15-c.index+c.gain)+'. The length stays six.'}
 if(t===1)return {
  prompt:'Next time, give each method its own random numbers. If their counts differ, what can we conclude?',
  options:['The two sets of numbers alone could explain the gap','A difference always means vmap made a mistake'],correct:0,
  explanation:'This comparison uses identical inputs. A maximum gap of '+rounded(Number(s['Maximum gap']))+' compares corresponding rows. If we change both the numbers and the method, we cannot tell which caused a gap.'}
 if(t===2)return {
  prompt:'The automatic slope is '+rounded(Number(s['Automatic slope']))+'. Which small move should lower the function?',
  options:['Decrease x because the slope is negative','Increase x because the slope is negative'],correct:1,
  explanation:'A small positive change multiplied by a negative slope gives a negative change in height. Changing the difference step alone does not move x.'}
 if(t===3){
  const repeat=Number(s['Repeat median ms']),setup=Number(s['Trace ms'])+Number(s['Compile ms'])+Number(s['First call ms'])
  return {prompt:'You need ten runs with the same table size. No program has been built yet. Which times should you add?',
   options:['Count the steps to record and build the program, one first run and nine repeat runs','Multiply the typical repeat time by ten and skip setup'],correct:0,
   explanation:'Estimated total ≈ '+rounded(setup)+' + 9 × '+rounded(repeat)+' = '+rounded(setup+9*repeat)+' ms. Timings can vary. A new input shape may require a separate build.'}
 }
 return {prompt:'You want a second sensor error that is independent of the first. Which random key should you use?',
  options:['Reuse the first key','Split the starting key and use a different key for each sensor'],correct:1,
  explanation:'The replay gap is '+rounded(Number(s['Replay max error']))+'. Reusing the same key, shape and distribution duplicates the draws. Even if the readings have little correlation, they could still be linked in other ways.'}
}

export function RunChange({a,b,lesson,old,current}){
 const report=referenceReport({lesson,config:current,stats:b.stats})
 const before=referenceReport({lesson,config:old,stats:a.stats})
 if(!before||!report)return null
 const changed=Object.keys(current).filter(k=>current[k]!==old[k])
 if(!changed.length)return null
 return <div aria-live="polite">
 <p><strong>{before[1]} → {report[1]}</strong></p>
 {changed.length>1&&<p>Several settings changed. Restore A and vary one if you want to isolate its effect.</p>}
 <p>{report[2]} {report[3]} {report[4]}</p></div>
}
