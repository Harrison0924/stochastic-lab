import {randomStream,maps} from './trials'

// Coordinates are in displayed order. In a directed model table i ends in child i.
export type Variable={name:string,states:string[]}
export type Table={scope:number[],values:number[]}
export type Model={version:1,kind:'bayes'|'factor',vars:Variable[],tables:Table[],given:number[],seed:number}
export type Gate={name:keyof typeof maps,wire:number,p:number}
export type Circuit={version:1,kind:'circuit',initial:number,gates:Gate[],seed:number}
export type Experiment=Model|Circuit
export const range=(n:number)=>Array.from({length:n},(_,i)=>i)
export const sum=(a:number[])=>a.reduce((x,y)=>x+y,0)
export const product=(a:number[])=>a.reduce((x,y)=>x*y,1)
export const fmt=(x:number)=>Number.isFinite(x)?String(+x.toPrecision(5)):'—'
export const pc=(x:number)=>Number.isFinite(x)?fmt(100*x)+'%':'—'
const normalized=(w:number[])=>{const z=sum(w);return w.map(x=>x/z)}
export const variable=(name:string,states=['No','Yes']):Variable=>({name,states})
export const table=(scope:number[],values:number[]):Table=>({scope,values})
const base=(vars:Variable[],tables:Table[],kind:Model['kind']='bayes'):Model=>({
 version:1,kind,vars,tables,given:vars.map(()=>-1),seed:42
})
const sensor=base([variable('Fault'),variable('Alarm')],[table([0],[.8,.2]),table([0,1],[.9,.1,.2,.8])])
const pumps=base(['Heat','A down','B down'].map(n=>variable(n)),[
 table([0],[.8,.2]),table([0,1],[.95,.05,.45,.55]),table([0,2],[.9,.1,.4,.6])])
const rain=base(['Rain','Cloud','Wind','Low pressure'].map(n=>variable(n)),[
 table([0],[.7,.3]),table([0,1],[.8,.2,.1,.9]),table([0,2],[.75,.25,.55,.45]),table([0,3],[.9,.1,.3,.7])])
const pair=base([variable('A down'),variable('B down')],[table([0,1],[6,1,1,2])],'factor')
const chain=base([...pair.vars,variable('C down')],[...pair.tables,table([1,2],[4,1,1,4])],'factor')
export const examples:Record<string,Experiment>={
 'One sensor':sensor,'Shared heat':pumps,'Rain clues':rain,'Two pumps':pair,'Three pumps':chain,
 'Feedback loop':{...chain,tables:[...chain.tables,table([2,0],[6,1,1,6])]},
 'Start blank':base([variable('Event')],[table([0],[.5,.5])]),
 'Bit circuit':{version:1,kind:'circuit',initial:0,gates:[{name:'PNOT',wire:0,p:.4},{name:'PCNOT',wire:0,p:.75}],seed:42}
}
export function configs(m:Model,scope=range(m.vars.length)){
 return scope.reduce((rows,i)=>rows.flatMap(r=>m.vars[i].states.map((_,j)=>[...r,j])),[[]] as number[][])
}
export function offset(m:Model,scope:number[],x:number[]){
 return scope.reduce((i,v)=>i*m.vars[v].states.length+x[v],0)
}
export function circular(m:Model){
 if(m.kind==='factor')return false
 function visit(i:number,path:number[]):boolean{
  return path.includes(i)||m.tables[i].scope.slice(0,-1).some(p=>visit(p,[...path,i]))
 }
 return m.vars.some((_,i)=>visit(i,[]))
}
export function flat(m:Model,scope:number[]){
 const n=m.kind==='bayes'?m.vars[scope.at(-1)].states.length:1
 return table(scope,configs(m,scope).map(()=>1/n))
}
export function infer(m:Model){
 const rows=configs(m).map(x=>{
  const terms=m.tables.map(f=>f.values[offset(m,f.scope,x)])
  const w=product(terms),ok=x.every((v,i)=>m.given[i]===-1||v===m.given[i])
  return {x,terms,w,ok,keep:ok?w:0}
 })
 const z=sum(rows.map(r=>r.w)),e=sum(rows.map(r=>r.keep))
 const before=normalized(rows.map(r=>r.w)),after=normalized(rows.map(r=>r.keep))
 const marginal=(p:number[],i:number)=>m.vars[i].states.map((_,j)=>sum(rows.map((r,k)=>r.x[i]===j?p[k]:0)))
 return {rows,z,e,before,after,marginal}
}

export function comparePair(m:Model,left:number,right:number){
 const r=infer(m)
 if(!r.e||left===right||m.given[left]!==-1||m.given[right]!==-1)return
 const a=r.marginal(r.after,left),b=r.marginal(r.after,right)
 const cells=a.flatMap((x,i)=>b.map((y,j)=>{
  const joint=sum(r.rows.map((t,k)=>t.x[left]===i&&t.x[right]===j?r.after[k]:0))
  return {i,j,joint,independent:x*y,x,y}
 }))
 return {cells,match:cells.every(c=>Math.abs(c.joint-c.independent)<1e-10)}
}

// Synchronous sum-product on the bipartite graph. Each pass sends a complete
// round of messages from the previous round. Never enumerate the joint here.
export function messages(m:Model,focus:number,rounds:number){
 const n=m.vars.length
 const adjacency=[...m.vars.map((_,i)=>m.tables.flatMap((f,k)=>f.scope.includes(i)?[n+k]:[])),...m.tables.map(t=>t.scope)]
 const visited=new Set<number>()
 function cycle(i:number,parent=-1):boolean{
  if(visited.has(i))return true
  visited.add(i)
  return adjacency[i].some(j=>j!==parent&&cycle(j,i))
 }
 const loop=adjacency.some((_,i)=>!visited.has(i)&&cycle(i))
 const evidence=(i:number,j:number)=>Number(m.given[i]<0||m.given[i]===j)
 let last:Record<string,number[]>={}
 const incoming=(a:number,b:number,x:number)=>product(adjacency[a].filter(c=>c!==b).map(c=>last[[c,a].join()]?.[x]??1))
 const history=range(rounds).map(()=>{
  const next:typeof last={},terms:Record<string,number[][][]>={}
  adjacency.forEach((targets,a)=>targets.forEach(b=>{
   const v=a<n?a:b
   const key=[a,b].join()
   const termsByState=m.vars[v].states.map((_,j)=>{
    if(a<n)return [[evidence(a,j),incoming(a,b,j)]]
    const f=m.tables[a-n]
    return configs(m,f.scope).flatMap((row,k)=>row[f.scope.indexOf(v)]!==j?[]:
     [[f.values[k],...f.scope.flatMap((i,t)=>i===v?[]:[last[[i,a].join()]?.[row[t]]??1])]])
   })
   if(b===focus)terms[key]=termsByState
   next[key]=normalized(termsByState.map(rows=>sum(rows.map(product))))
  }))
  last=next
  return {edges:next,terms,belief:normalized(m.vars[focus].states.map((_,j)=>evidence(focus,j)*incoming(focus,-1,j)))}
 })
 return {loop,history}
}

export function experiment(m:Model,site:boolean,count:number){
 const {rows,after,e}=infer(m)
 if(!e)throw Error('Cannot sample impossible evidence')
 const rng=randomStream(m.seed),hits=rows.map(()=>0),free=m.given.flatMap((j,i)=>j<0?[i]:[])
 let pos=after.findIndex(p=>p>0)
 const trace=[] as {start:number,end:number,i:number,u:number,p:number[]}[]
 // Systematic scan, record every update including repeats. No thinning or burn-in.
 for(let t=0;t<count;t++){
  const start=pos,i=site&&free.length?free[t%free.length]:-1
  const p=i<0?after:normalized(rows.map((r,k)=>r.x.every((s,j)=>j===i||s===rows[start].x[j])?r.keep:0))
  const u=rng()
  let cum=0
  for(let j=0;j<p.length;j++)if(p[j]>0){pos=j;cum+=p[j];if(u<cum)break}
  hits[pos]++
  if(t<12)trace.push({start,end:pos,i,u,p})
 }
 return {trace,empirical:hits.map(x=>x/count)}
}

export const bits=['00','01','10','11']
// Only this simple preparation has the conditional construction used in the lesson.
export function asNetwork(m:Circuit):Model|undefined{
 const [a,b]=m.gates
 if(m.initial!==0||m.gates.length!==2||a.name!=='PNOT'||b.name!=='PCNOT'||a.wire!==0||b.wire!==0)return
 return {...base([variable('Wire 0',['0','1']),variable('Wire 1',['0','1'])],
  [table([0],[1-a.p,a.p]),table([0,1],[1,0,1-b.p,b.p])]),seed:m.seed}
}
export function transition(g:Gate){
 const flip=(i:number)=>maps.PSWAP[i]
 return range(4).map(i=>{
  const dest=g.wire===0?maps[g.name][i]:flip(maps[g.name][flip(i)])
  return range(4).map(j=>Number(j===i)*(1-g.p)+Number(j===dest)*g.p)
 })
}
export function stages(m:Circuit){
 const rng=randomStream(m.seed)
 let exact=range(4).map(i=>Number(i===m.initial)),states=Array(1024).fill(m.initial)
 const history=[exact]
 for(const gate of m.gates){
  const t=transition(gate)
  exact=range(4).map(j=>sum(exact.map((p,i)=>p*t[i][j])))
  history.push(exact)
  states=states.map(i=>{const u=rng();let a=0;return t[i].findIndex(p=>(a+=p)>u)})
 }
 return {history,exact,sample:range(4).map(i=>states.filter(s=>s===i).length/1024)}
}
