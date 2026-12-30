import {referenceReport} from './ReferenceTrace'
import {rounded,type Outcome} from './trials'

type Task={prompt:string,options:[string,string],correct:0|1,explanation:string}
export function nativeCase(t:number,c:Record<string,number>,out:Outcome):Task{
 const s=out.stats
 if(t===0)return {
  prompt:'The unedited array totals 15. Which calculation gives the new total?',
  options:['15 + '+c.gain+' because the new number is appended','15 − '+c.index+' + ('+c.gain+') because one entry is replaced'],correct:1,
  explanation:'Position '+c.index+' originally held '+c.index+'. Its replacement changes the total to '+rounded(15-c.index+c.gain)+'. The length stays six.'}
 if(t===1)return {
  prompt:'Suppose the two methods use different independent random rows next time. What would a nonzero gap mean?',
  options:['Sampling differences alone could create it','A nonzero gap always proves vmap is wrong'],correct:0,
  explanation:'This comparison uses identical inputs. A maximum gap of '+rounded(Number(s['Maximum gap']))+' compares corresponding rows. Fresh inputs would mix sampling variability with implementation differences.'}
 if(t===2)return {
  prompt:'The automatic slope is '+rounded(Number(s['Automatic slope']))+'. Which small move should lower the function?',
  options:['Decrease x because the slope is negative','Increase x because the slope is negative'],correct:1,
  explanation:'A small positive change multiplied by a negative slope gives a negative change in height. Changing the difference step alone does not move x.'}
 if(t===3){
  const repeat=Number(s['Repeat median ms']),setup=Number(s['Trace ms'])+Number(s['Compile ms'])+Number(s['First call ms'])
  return {prompt:'Budget ten evaluations of this same shape, starting with an empty cache. Which estimate uses the timing breakdown correctly?',
   options:['Pay trace, compilation and first call once, then nine warm calls','Multiply the warm median by ten and ignore setup'],correct:0,
   explanation:'Estimated total ≈ '+rounded(setup)+' + 9 × '+rounded(repeat)+' = '+rounded(setup+9*repeat)+' ms. Timings can vary. A new input shape may require a separate build.'}
 }
 return {prompt:'Which stream should supply a second independent sensor error?',
  options:['Replay the same subkey','Use another split subkey'],correct:1,
  explanation:'The replay gap is '+rounded(Number(s['Replay max error']))+'. Reusing the same key, shape and distribution duplicates the draws. A low measured correlation by itself cannot establish independence.'}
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
