import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const {outputFiles}=await build({entryPoints:['weatherModel.ts'],bundle:true,write:false,format:'esm'})
const {days,relationship,evidence,ensemble,X,Y,train,lossAt,assess}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'))
const eq=assert.deepEqual
const near=(a,b,t=1e-9)=>assert(Math.abs(a-b)<t,a+' vs '+b)
eq(days.length,24)
eq(evidence(true,true).map(e=>[e.hits,e.accepted.length]),[[6,10],[5,6]])
eq(evidence(true,false)[1].p,.25)
for(const h of [false,true])for(const l of [false,true]){
 const [a,b]=evidence(h,l)
 eq(b.prior,a.p)
 for(const v of [a,b])near(v.p,v.prior*v.hit/(v.prior*v.hit+(1-v.prior)*v.falseRate))
}
const profile=relationship(1,4)
const learned=train(1,10).at(-1)
const ref=JSON.parse(execFileSync(process.env.PYTHON||'python',['-c',`import numpy as np,json,jax,jax.numpy as j
d=np.array(${JSON.stringify(days)})
x=np.column_stack([np.ones(24),(d[:,1:3]-d[:,1:3].mean(0))/d[:,1:3].std(0)])
y=j.array(d[:,4]>0,dtype=j.float32)
def loss(w):
    z=j.array(x)@w
    return (j.logaddexp(0,z)-y*z).mean()
w=j.zeros(3)
for _ in range(10): w-=jax.grad(loss)(w)
print(json.dumps([np.var(d[:,1]),np.cov(d[:,1],d[:,4],ddof=0)[0,1],np.corrcoef(d[:,1],d[:,4])[0,1],w.tolist(),float(loss(w))]))`]))
near(profile.u.variance,ref[0]);near(profile.covariance,ref[1]);near(profile.correlation,ref[2])
learned.w.forEach((v,i)=>near(v,ref[3][i],1e-5));near(learned.loss,ref[4],1e-5)
assert(learned.loss<Math.log(2))
for(const j of [0,1,2]){
 const w=s=>learned.w.map((v,i)=>v+(i===j?s:0))
 near((lossAt(w(.00001)).loss-lossAt(w(-.00001)).loss)/.00002,learned.gradient[j],1e-7)
}
assert.throws(()=>train(2,100000))
assert.throws(()=>ensemble(1.1,40,2))
for(const p of [0,1,.25,5/6]){
 const batch=ensemble(p,1000,65)
 eq(batch.paths.slice(0,50),ensemble(p,50,65).paths)
 eq(batch.counts.reduce((a,b)=>a+b),1000)
 near(batch.paths.at(-1).running,batch.estimate)
 assert(batch.confidence[0]<=batch.estimate+1e-12&&batch.confidence[1]>=batch.estimate-1e-12)
}
const mse=n=>Array.from({length:100},(_,k)=>(ensemble(.25,n,k).estimate-.25)**2).reduce((a,b)=>a+b)/100
assert(mse(1000)<mse(50)/5)
eq(assess(25,1,0,2),'')
for(const answer of [[60,1,0,2],[25,0,0,2],[25,1,1,2],[25,1,0,0]])assert(assess(...answer))
console.log('Rainfall groups, conditional Bayes, NumPy moments, JAX training, finite differences, ensemble error and decision passed')
