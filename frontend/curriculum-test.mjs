import {build} from 'esbuild'
import assert from 'node:assert/strict'
const {outputFiles}=await build({entryPoints:['curriculum.ts'],bundle:true,write:false,format:'esm'})
const {chapters,ids}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'))
assert.deepEqual(chapters.map(u=>u.id),ids)
assert.equal(new Set(ids).size,12)
for(const [i,u] of chapters.entries()){
 assert.ok(u.requires.every(id=>ids.slice(0,i).includes(id)))
 assert.equal(new Set(u.transferHints).size,2)
 assert.ok(u.transferHints.every(line=>line.length>15&&!u.transfer.includes(line)))
 assert.ok(u.refs.length&&u.transfer[1]!==u.transfer[2])
 assert.equal(u.transfer[3],[1,0,1,0,1,1,0,1,0,1,0,1][i])
}
console.log('Curriculum graph and transfer keys passed')
const exercise=await build({entryPoints:['explorationMath.ts'],bundle:true,write:false,format:'esm'})
const {update,predictWeather,weights,flip,conditionalMessage}=await import('data:text/javascript;base64,'+Buffer.from(exercise.outputFiles[0].text).toString('base64'))
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10)
near(update(.2,.8,.1).p,2/3)
near(update(.2,.5,.5).p,.2)
assert.ok(update(.2,.2,.8).p<.2)
assert.match(conditionalMessage(3),/hit rate/)
for(let mask=0;mask<16;mask++)assert.equal(!conditionalMessage(mask),mask===5)
near(predictWeather(1),13/30)
near(predictWeather(2),19/60)
near(predictWeather(50),.2)
for(const t of [.2,1,10])near(weights([0,2,2,0],t).reduce((a,b)=>a+b),1)
near(flip(flip(0,.2),.2),.32)
console.log('Evidence, forecast, energy and kernels passed')

const goals=await build({entryPoints:['investigations.ts'],bundle:true,write:false,format:'esm'})
const {investigate}=await import('data:text/javascript;base64,'+Buffer.from(goals.outputFiles[0].text).toString('base64'))
const trials=await build({entryPoints:['trials.ts'],bundle:true,write:false,format:'esm'})
const engines=await import('data:text/javascript;base64,'+Buffer.from(trials.outputFiles[0].text).toString('base64'))
function goal(id,t,change,stats={}){
 const old={initial:2,gates:[['PNOT',1]],n:1000,deadline:37,budget:30000,bits:t===4?10:5,start:1.2,weight:4,temperature:1,iterations:80,trials:20,burn:50,wait:.6,seed:42,gain:4,p:.3,x:1,size:1024}
 const c={...old,...change}
 const result=engines[id]?.(t,c,engines.randomStream(42))||{stats}
 const [label,ok]=investigate(id,t,c,old,result)
 assert.ok(ok,label)
 assert.equal(investigate(id,t,old,old,result)[1],false,label)
}
goal('sampling',1,{weight:9})
goal('sampling',2,{weight:2})
goal('sampling',3,{wait:.2})
goal('builder',0,{gates:[['PNOT',.5]]})
goal('builder',1,{gates:[['PSWAP',1]]})
goal('builder',2,{gates:[['PNOT',1],['PSWAP',1]]})
goal('builder',3,{gates:[['PNOT',.5],['PSWAP',1],['PNOT',.5]]})
goal('energy',0,{start:-1})
goal('energy',1,{trials:30,temperature:2})
goal('energy',2,{temperature:2})
goal('energy',3,{bits:0})
goal('energy',4,{bits:5})
goal('budget',0,{deadline:50})
goal('budget',1,{n:4000})
goal('budget',2,{n:1025,deadline:40})
goal('budget',3,{n:1200})
goal('playground',0,{gain:-1},{'Selected value':-1})
goal('playground',1,{p:.6},{'Maximum gap':0})
goal('playground',2,{x:0},{'Automatic slope':-2,'Manual slope':-2})
goal('playground',3,{size:512},{'First call ms':1,'Compile ms':1,'Repeat median ms':1})
goal('playground',4,{seed:22},{'Replay max error':0})
console.log('Model-specific objective fixtures passed')

const {repeatTrace, rightBitStep}=await import('data:text/javascript;base64,'+Buffer.from(exercise.outputFiles[0].text).toString('base64'))
for(const first of [0,3]){
 const rows=repeatTrace(first)
 assert.deepEqual(rows.map(t=>t.next),[first,first,first,first^1,first])
 assert.deepEqual(rows.filter(t=>t.state!==t.next).map(t=>t.next),[first^1,first])
 for(const gibbs of [true,false]){
  const out=rightBitStep(first,.25,gibbs),back=rightBitStep(first^1,.79,gibbs)
  near(.8*out.probability,.2*back.probability)
  assert.equal(out.next,first)
  assert.equal(back.next,first)
 }
}
console.log('Conditional flow, repeated states and jump-only bias passed')
