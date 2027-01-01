export type Evidence={
 objective:string,solved:boolean,first:boolean|null,firstAided:boolean,review:boolean,due:boolean,last:string,independent:boolean,
 assisted:boolean,tries:number,hints:number,round:number,hintTotal:number,misses:number,revision:number,passes:number,clean:number,
 patterns:Record<string,number>,recentError:string,coached:boolean,coachedTotal:number,helpedRounds:number,lastClean:string,transfer:boolean,interval:number
}
export type SetInfo={title:string,id:string,chapter:string,lesson:string,items:Evidence[],skill:string,topic:string,base:string}
export type Catalog={sets:SetInfo[],completed:string[]}
export type Entry={set:string,slot:number}
export const modes=['Mixed practice','Continue learning','Review difficulties','Foundations','Recent work','Challenge yourself']
const prerequisites:Record<string,string[]>={
 axes:[],alignment:['axes'],groups:['axes'],products:['axes'],slope:['products'],
 mass:['groups'],population:['mass'],flow:['population'],sampling:['mass'],repeat:['sampling','population'],
 factors:['repeat'],program:['alignment','groups'],gates:['flow'],decision:['mass']
}
export function profile(book:Catalog){
 return book.sets.filter(s=>s.base===s.id).map(base=>{
  const tasks=book.sets.filter(s=>s.skill===base.skill).flatMap(s=>s.items)
  const attempted=tasks.filter(t=>t.first!==null),clean=tasks.filter(t=>t.clean>0)
  const transfer=clean.filter(t=>t.transfer).length
  const dated=clean.map(t=>t.lastClean).sort().at(-1)
  const errors=new Map<string,number>()
  tasks.forEach(t=>Object.entries(t.patterns).forEach(([k,n])=>errors.set(k,(errors.get(k)||0)+n)))
  const recent=tasks.filter(t=>t.review).sort((a,b)=>b.last.localeCompare(a.last))[0]
  const assisted=tasks.reduce((n,t)=>n+t.helpedRounds,0)
  return {skill:base.skill,topic:base.topic,exposed:book.completed.includes(base.chapter)||tasks.some(t=>!!t.last),
   tried:attempted.length,first:attempted.filter(t=>t.first&&!t.firstAided).length,clean:clean.length,
   assisted,transfer,last:dated,distinct:tasks.length,review:!!recent,
   hints:tasks.reduce((n,t)=>n+t.hintTotal,0),misses:tasks.reduce((n,t)=>n+t.misses,0),
   guided:tasks.some(t=>t.coachedTotal||t.hintTotal),
   patterns:[...errors].sort((a,b)=>b[1]-a[1])}
 })
}

export function pathway(book:Catalog,mode:number,minutes:number){
 const topics=profile(book)
 const ready=(k:string)=>topics.some(t=>t.skill===k&&t.clean>=1)
 const candidates=book.sets.flatMap((s,i)=>s.items.flatMap((q,slot)=>{
  const learned=book.completed.includes(s.chapter), foundation=s.chapter==='foundations'
  const started=!!q.last, weak=q.review, resume=!q.solved&&(started||q.round>0)
  const previous=topics.find(t=>t.skill===s.skill)
  const missing=(prerequisites[s.skill]||[]).find(p=>!ready(p))
  const intro=topics.find(t=>t.skill===missing)
  const needed=book.sets.some(t=>t.items.some(x=>x.review)&&(prerequisites[t.skill]||[]).includes(s.skill))
  const contrast=previous?.review&&!started&&(!q.transfer||previous.clean>0)
  const available=learned||foundation||previous?.exposed||started||needed
  if(!available)return []
  const allowed=[resume||q.due||!started,!q.solved,weak||contrast||needed,foundation,started||learned,q.transfer&&(!missing||learned||started)][mode]
  if(!allowed)return []
  if(q.solved&&!q.due&&mode!==2&&mode!==4&&mode!==5)return []
  if(mode===2&&!weak&&!contrast&&!(needed&&!started))return []
  const rank=resume?0:mode===2&&weak?1:q.due&&weak?1:needed&&!started&&!q.transfer?2:contrast?3:q.due?4:weak?5:
   missing&&!learned?10:!started&&learned?6:!started?7:9
  const reason=resume?'Resume your unfinished attempt.':q.due?'Due after '+q.interval+(q.interval===1?' day.':' days.'):
   weak?'Revisit '+(q.recentError&&q.recentError!==q.objective.toLowerCase()?q.recentError:q.coached||q.assisted?'without the previous help':'after a retry')+'.':
   needed&&!started?'This earlier idea can help with a task you found hard.':
   contrast?'Try a different task in the same skill.':
   mode===5?'Try a familiar idea in a new situation.':learned?'Build on a completed chapter.':
   intro?'A related skill to review is '+intro.topic.toLowerCase()+'.':'Start by finding the parts of the model.'
  return [{set:s.id,slot,skill:s.skill,q,rank,reason,i}]
 }))
 candidates.sort((a,b)=>mode===4?b.q.last.localeCompare(a.q.last)||a.rank-b.rank:
  a.rank-b.rank||Number(a.q.transfer)-Number(b.q.transfer)||a.q.last.localeCompare(b.q.last)||a.i-b.i||a.slot-b.slot)
 const seen=new Set<string>(),chosen=new Set<string>()
 const result:typeof candidates=[]
 for(const repeat of [false,true])for(const row of candidates){
  if(result.length>=Math.min(9,Math.max(1,Math.round(minutes*3/5))))return result
  if(chosen.has(row.set)||!repeat&&seen.has(row.skill))continue
  seen.add(row.skill);chosen.add(row.set);result.push(row)
 }
 return result
}
