import assert from 'node:assert/strict'
import {build} from 'esbuild'
const compiled=await build({entryPoints:['stationModel.ts'],bundle:true,write:false,format:'esm'})
const {prior,posterior,forecast,model,batch,feedback,initial}=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputFiles[0].text).toString('base64'))
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-10)
close(prior,.2)
close(posterior,16/24)
close(forecast(posterior),13/30)
const c={...initial,route:1,days:2,seen:3,groups:5,reason:1,n:1600}
close(model(1,c,1).onTime,.9)
close(model(2,c,1).onTime,2/3)
close(model(3,c,1).p,19/60)
close(model(4,c,1).success,(1-19/120)*.96*.9)
assert.ok(feedback(3,{...c,days:1}))
assert.ok(feedback(2,{...c,groups:1}))
assert.ok(feedback(4,{...c,n:100}))
for(const route of [1,2])assert.equal(feedback(4,{...c,route}),'')
const rate=days=>Array.from({length:40},(_,seed)=>batch({...c,days},seed).filter(x=>x.ok).length).reduce((a,b)=>a+b)/64000
assert.ok(Math.abs(rate(2)-model(4,c,1).success)<.01)
assert.ok(rate(1)<rate(5))
console.log('Station model passed')

const ext=await build({entryPoints:['advanced.ts'],bundle:true,write:false,format:'esm'})
const {distribution,inference,sample,diagnostics,correlationByLag,proposals,descent,coast}=await import('data:text/javascript;base64,'+Buffer.from(ext.outputFiles[0].text).toString('base64'))
for(const size of [2,9]){
 const cells=distribution(c,size)
 close(cells.reduce((s,v)=>s+v.w,0),1)
 for(const method of [0,1,2]){
  const {trace}=sample(c,size,method)
  assert.equal(trace.length,1200)
  for(const x of trace){
   if(method===2){
    close(x.chance,Math.min(1,cells[x.to].w/cells[x.from].w))
    assert.equal(x.state,x.u<x.chance?x.to:x.from)
   }else{
    assert.ok(x.u>=x.low&&x.u<x.low+x.chance)
    assert.equal(x.state,x.to)
   }
  }
  if(method===2)assert.ok(trace.some(x=>x.from!==x.to&&x.from===x.state))
  const d=diagnostics(trace.map(x=>cells[x.state].up))
  if(size===2)assert.ok(Math.abs(d.mean-cells.reduce((s,v)=>s+v.w*v.up,0))<.015)
 }
}
for(const uptime of [90,96])for(const deadline of [7,8])for(const budget of [1000,10000]){
 const plan={...c,uptime,deadline,budget}
 const options=proposals(plan)
 assert.equal(options.length,180)
 const valid=options.filter(v=>v.feasible)
 assert.ok(valid.filter(o=>o.min<=valid[0].min+10).length>=2)
 for(const o of valid){
  assert.ok(o.safe>=.9&&o.budget<=budget)
  for(const start of [0,1])assert.ok(o.loss(descent(o,start).at(-1))-o.min<.05)
 }
 assert.ok(inference(plan).sd>0)
}
const voyage={signal:1,sail:1,trials:1000}
close(coast(voyage).rough,.12/3+.7*2/3)
assert.equal(coast({...voyage,strategy:0}).run(1),coast({...voyage,strategy:1}).run(1))
console.log('Inference, optimization and capstone passed')

// Alternating observations have opposite signs on odd lags.
const alternating=correlationByLag([0,1,0,1])
assert.deepEqual(alternating,[-.75,.5,-.25])
close(diagnostics([0,1,0,1]).rho,alternating[0])
assert.equal(diagnostics([.1,.1,.1]).rho,null)
assert.deepEqual(correlationByLag([1]),[])
assert.deepEqual(correlationByLag([4,3,2,1],2),[.25,-.3])
