import assert from 'node:assert/strict'
import {build} from 'esbuild'
const {outputFiles}=await build({entryPoints:['arrayModel.ts'],format:'esm',bundle:true,write:false})
const {tensor,coords,offset,slice,reduce,broadcast,sensor,multiply,operations,replace,nested}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'))
const eq=assert.deepEqual
const {a,b}=sensor()
const y=broadcast(a,b).out
eq(y,tensor([2,3],[11,22,33,14,25,36]))
eq(reduce(y,0,'sum').out,tensor([3],[25,47,69]))
eq(reduce(y,1,'sum').out,tensor([2],[66,75]))
eq(reduce(y,null,'sum').out,tensor([],[141]))
eq(broadcast(a,tensor([2])),null)
eq(broadcast(tensor([2,1]),tensor([3])).out,tensor([2,3],[2,3,4,3,4,5]))
eq(broadcast(a,replace(b,1,25)).out.data,[11,27,33,14,30,36])
eq(b.data,[10,20,30])
eq(multiply(a,tensor([3,2])).out,tensor([2,2],[22,28,49,64]))
assert.throws(()=>multiply(a,a))
assert.throws(()=>offset([2,3],[2,0]))
assert.throws(()=>coords([3],-1))
// A separate NumPy implementation computes all fixture values, including mismatches.
import {execFileSync} from 'node:child_process'
const cases=JSON.parse(execFileSync(process.env.PYTHON||'python',['-c',String.raw`
import numpy as np, json
shapes=[(),(1,),(3,),(1,3),(2,1),(2,3),(2,1,1),(2,2,3),(2,3,1),(3,2,4)]
def pack(x):return [list(x.shape),x.flatten().tolist()]
def array(s):return np.arange(1,1+int(np.prod(s))).reshape(s)
fixtures=[]
for s in shapes:
 x=array(s)
 result=[]
 for t in shapes:
  try: result.append(pack(x+array(t)))
  except ValueError: result.append(None)
 fixtures.append([s,result,[[op,k,keep,pack(getattr(np,op)(x,axis=k,keepdims=keep))] for op in ['sum','mean','min','max'] for k in [None,*range(x.ndim)] for keep in (False,True)],[[k,i,pack(np.take(x,i,axis=k))] for k,n in enumerate(s) for i in range(n)]])
print(json.dumps(fixtures))
`],{encoding:'utf8'}))
for(const [s,sums,reductions,slices] of cases){
 const a=tensor(s)
 eq([JSON.parse(nested(a))].flat(5),a.data)
 a.data.forEach((_,i)=>eq(offset(s,coords(s,i)),i))
 sums.forEach((ref,i)=>{
  const r=broadcast(a,tensor(cases[i][0]))
  eq(r&&r.out,ref?tensor(...ref):null)
 })
 for(const [op,k,keep,ref] of reductions){
  const r=reduce(a,k,op,keep)
  eq(r.out,tensor(...ref))
  eq(r.groups.flat().sort((a,b)=>a-b),a.data.map((_,i)=>i))
 }
 for(const [k,i,ref] of slices)eq(slice(a,k,i).out,tensor(...ref))
}
console.log('Sensor calibration, indexing, matrix products and NumPy broadcasting, slicing and reduction fixtures passed')
async function moduleAt(entry){
 const {outputFiles}=await build({entryPoints:[entry],format:'esm',bundle:true,write:false})
 return import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'))
}
const {moments,jointTable}=await moduleAt('foundationMath.ts')
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-10)
near(moments([2,6,2]).variance,.4)
near(moments([5,0,5]).variance,1)
assert.throws(()=>moments([0,0]))
const graph=[{parents:[],yes:[20]},{parents:[0],yes:[10,60]},{parents:[0],yes:[10,80]}]
const law=jointTable(graph,{2:1})
near(law.denominator,.24)
near(law.posterior[0],16/24)
near(law.posterior[1],.104/.24)
near(law.cov,.08)
near(law.corr,.5)
assert.throws(()=>jointTable([{parents:[1],yes:[1,2]},graph[1]],{}))
assert.throws(()=>jointTable([graph[0],{parents:[],yes:[102]}],{}))
const impossible=jointTable([graph[0],{parents:[],yes:[0]}],{1:1})
eq(impossible.posterior,[null,null])
eq(impossible.corr,null)
const {pumpFeedback}=await moduleAt('pumpFeedback.ts')
const {baseline}=await moduleAt('equipment.ts')
assert.match(pumpFeedback(baseline,{...baseline,a:30}).where,/15.40% → 18.10%/)
eq(pumpFeedback(baseline,{...baseline,a:30,b:20}),undefined)
assert.match(pumpFeedback(baseline,{...baseline,n:5000}).fixed,/20.29%/)
console.log('Joint probability, evidence, moments, invalid networks and contextual comparisons passed')
const {evaluate,bowl,thermalBowl}=await moduleAt('graphMath.ts')
eq(evaluate(-3,1,bowl).at(-1),{v:10,dx:-6,dy:2})
near(thermalBowl(0,0,2).density,1/(2*Math.PI))
for(const op of ['+','−','×','ln','exp','square']){
 const formula=[...bowl,{op,left:4,right:0}]
 const run=(x,y)=>evaluate(x,y,formula).at(-1)
 const v=run(.3,.6),h=1e-5
 assert.ok(Math.abs(v.dx-(run(.3+h,.6).v-run(.3-h,.6).v)/(2*h))<1e-7)
 assert.ok(Math.abs(v.dy-(run(.3,.6+h).v-run(.3,.6-h).v)/(2*h))<1e-7)
}
console.log('Forward derivatives agree with centered differences')

const {curveChange,curvePoint,median,networkChange}=await moduleAt('foundationFeedback.ts')
for(const [counts,result] of [[[0,2,0],1],[[1,0,1],1],[[7,1,2],0],[[0,1,2],2],[[1,1,0],.5]])eq(median(counts),result)
const linear={type:0,g:2,x:-1,h:.5},quadratic={...linear,type:1}
near(curvePoint(linear).sec,2)
near(curvePoint(quadratic).sec,-1.5)
near(curvePoint(quadratic).rate,-2)
near(curvePoint({...quadratic,x:1}).y,curvePoint(quadratic).y)
assert.match(curveChange(linear,{...linear,g:3}).where,/Output -1 → -2/)
assert.match(curveChange(quadratic,{...quadratic,h:.1}).where,/-1.5 → -1.9/)
const original={nodes:graph.map((node,i)=>({...node,name:['A','B','Report'][i]})),given:{2:1}}
const calibrated=structuredClone(original)
calibrated.nodes[2].yes[1]=81
const effect=networkChange(original,calibrated)
assert.match(effect.what,/Report given A yes · 80% → 81%/)
assert.match(effect.where,/43.3333% → 43.4711%/)
assert.match(networkChange(original,{...original,given:{2:0}}).fixed,/joint probabilities/)
assert.match(networkChange(original,{...calibrated,given:{}}).what,/two network configurations/)
console.log('Medians, signed slopes, sensor edits, observation changes and multi-input comparison checks passed')

const {reshape,permute}=await moduleAt('arrayModel.ts')
const {matrixFacts,rareBatch}=await moduleAt('exploreModel.ts')
const {backward}=await moduleAt('graphMath.ts')
const four=tensor([2,2,2,3])
const swapped=permute(four,[0,1,3,2])
eq(swapped.out.shape,[2,2,3,2])
eq(swapped.out.data.slice(0,6),[1,4,2,5,3,6])
eq(permute(swapped.out,[0,1,3,2]).out,four)
eq(reshape(four,[4,6]).data,four.data)
assert.throws(()=>reshape(four,[4,5]))
assert.throws(()=>permute(four,[0,0,1,2]))
for(const m of [[2,1,1,2],[1,2,2,4],[1,0,0,1],[0,-1,1,0],[-2,4,1,0],[1,2,0,1]]){
 const {lines,inverse,det}=matrixFacts(m),[a,b,c,d]=m
 if(inverse)assert(Math.abs(inverse[0]*a+inverse[1]*c-1)<1e-10)
 else eq(det,0)
 for(const {lambda,u:[x,y]} of lines){
  assert(Math.abs(a*x+b*y-lambda*x)<1e-10)
  assert(Math.abs(c*x+d*y-lambda*y)<1e-10)
 }
}
const shared=[{left:0,right:0,op:'×'},{left:2,right:1,op:'×'},{left:3,right:2,op:'+'}]
const oracle=JSON.parse(execFileSync(process.env.PYTHON||'python',['-c',`import jax, json, numpy as np
print(json.dumps([np.arange(1,25).reshape(2,2,2,3).transpose(0,1,3,2).flatten().tolist(),list(map(float,jax.grad(lambda x,y:x*x*y+x*x,(0,1))(2.,-3.)))]))`]))
eq(swapped.out.data,oracle[0])
for(const nodes of [bowl,shared,[{op:'exp',left:0,right:1},{op:'ln',left:2,right:1},{op:'−',left:3,right:1}]]){
 const v=evaluate(2,-3,nodes),g=backward(v,nodes).at(-1).gradients.slice(0,2)
 eq(g,[v.at(-1).dx,v.at(-1).dy])
 if(nodes===shared)eq(g,oracle[1])
}
const trials=Array.from({length:200},(_,k)=>rareBatch(k,1000,.02,.5))
assert(Math.abs(trials.reduce((s,r)=>s+r.rows.at(-1).estimate,0)/200-.02)<.0003)
assert(trials[0].se<trials[0].directSE)
eq(rareBatch(0,1000,.02,.5),trials[0])
console.log('NumPy permutation, eigenvectors, inverse, weighted sampling and JAX reverse derivatives passed')
