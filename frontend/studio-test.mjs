import {build} from 'esbuild'
import assert from 'node:assert/strict'
const {outputFiles}=await build({stdin:{contents:"export * from './studioMath';export * from './studioCode'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {infer,asNetwork,circular,examples,experiment,messages,stages,transition,snippet,comparePair}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'))
const close=(a,b,tol=1e-10)=>{assert.equal(a.length,b.length);a.forEach((x,i)=>assert.ok(Math.abs(x-b[i])<tol,JSON.stringify({a,b})))}
const m={...examples['One sensor'],given:[-1,1]}
close(infer(m).after,[0,1/3,0,2/3])
assert(circular({...m,tables:[{scope:[1,0],values:[.5,.5,.5,.5]},m.tables[1]]}))
assert(!circular(m))
const chain=examples['Three pumps']
const heat=examples['Shared heat'],pair=comparePair(heat,1,2)
assert(!pair.match)
close([pair.cells[3].joint,pair.cells[3].independent],[.07,.03])
for(const h of [0,1])assert(comparePair({...heat,given:[h,-1,-1]},1,2).match)
assert(!comparePair(heat,0,0))
const triangle={...chain,tables:[...chain.tables,{scope:[0,2],values:[8,1,1,8]}]}
assert(messages(triangle,0,12).loop)
const t={...chain,vars:[{name:'A',states:['a','b','c']},...chain.vars.slice(1)],tables:[{scope:[1,0],values:[1,2,3,4,5,6]},chain.tables[1]]}
const independent={...chain,tables:[]}
const cases=[m,t,independent,...Object.values(examples).filter(x=>x.kind!=='circuit'&&x!==examples['Feedback loop'])]
for(const x of cases){
 for(const g of [-1,0,1]){
  const y={...x,given:[...x.given.slice(0,-1),g]}
  const r=infer(y)
  close([r.after.reduce((a,b)=>a+b)],[1])
  if(x.kind==='bayes')close([r.z],[1])
  x.vars.forEach((_,i)=>{
   const z=messages(y,i,12)
   assert(!z.loop)
   close(z.history.at(-1).belief,r.marginal(r.after,i))
  })
 }
}
const impossible={...m,tables:[m.tables[0],{scope:[0,1],values:[1,0,1,0]}]}
assert.equal(infer(impossible).e,0)
assert.throws(()=>experiment(impossible,true,50))
for(const gibbs of [true,false]){
 const a=experiment(chain,gibbs,5000)
 assert.deepEqual(a,experiment(chain,gibbs,5000))
 close(a.empirical,infer(chain).after,.05)
 for(const step of a.trace){
  const rows=infer(chain).rows
  const w=rows.map(r=>r.x.every((s,i)=>!gibbs||i===step.i||rows[step.start].x[i]===s)?r.w:0)
  close(step.p,w.map(x=>x/w.reduce((a,b)=>a+b)))
 }
}
const c=examples['Bit circuit']
for(const p of [.01,.25,.7,.99])for(const q of [.1,.3,.5,.9]){
 const y={...c,gates:[{...c.gates[0],p},{...c.gates[1],p:q}]}
 close(infer(asNetwork(y)).before,stages(y).exact)
}
assert(!asNetwork({...c,initial:1}))
const loop=examples['Feedback loop']
assert(messages(loop,0,12).loop)
assert(Math.abs(messages(loop,0,12).history.at(-1).belief[0]-infer(loop).marginal(infer(loop).after,0)[0])>.001)
close(stages(c).exact,[.6,0,.1,.3])
for(const name of ['PSWAP','PNOT','PCNOT'])for(const wire of [0,1]){
 const gate={name,wire,p:.25}
 transition(gate).forEach((row,i)=>{
  const b=[i>>1,i&1]
  if(name==='PSWAP')b.reverse()
  else if(name==='PNOT')b[wire]^=1
  else b[1-wire]^=b[wire]
  close(row,[0,1,2,3].map(j=>.75*(i===j)+.25*(2*b[0]+b[1]===j)))
 })
}
if(process.argv.includes('--snippets')){
 const tasks=[m,chain,t,c,{...c,initial:2,gates:[{name:'PNOT',wire:1,p:.6}]}].flatMap(model=>
  ['Python','NumPy','JAX',...(model.kind==='circuit'?['Torx']:[])].map(lang=>({
    lang,expected:model.kind==='circuit'?stages(model).exact:infer(model).after,code:snippet(model,lang,0).lines.join('\n')})))
 console.log(JSON.stringify(tasks))
}else console.log('Exact enumeration, trees, cycles, Gibbs, IID sampling and both wire orientations passed')
