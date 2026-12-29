import assert from 'node:assert/strict'
import {build} from 'esbuild'
const {outputFiles}=await build({entryPoints:['equipment.ts'],bundle:true,write:false,format:'esm'})
const {system,baseline:m,trials,chain,thermal,policies,occupancy,draw,sum,moveObservation,calibratedForecast}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'))
const near=(x,y,t=1e-10)=>assert.ok(Math.abs(x-y)<t,x+' vs '+y)
const s=system(m)
const moved=moveObservation(m.counts,0,3)
assert.deepEqual(moved,[49,20,10,21])
assert.equal(sum(moved),sum(m.counts))
assert.deepEqual(moveObservation([1,2,3,4],0,3),[1,2,3,4])
near(calibratedForecast(s,s.grid.mass),system({...m,source:'grid'}).final[3])
;[.504,.216,.126,.154].forEach((v,k)=>near(s.prior[k],v))
near(s.posterior[3],.154*.85/(.28*.85+.72*.1))
const independent=system({...m,shock:0})
near(independent.posterior[1]+independent.posterior[3],.3)
const neutral=system({...m,hit:10})
neutral.posterior.forEach((v,i)=>near(v,s.prior[i]))
const silence=system({...m,signal:'quiet'})
const alarmRate=.28*.85+.72*.1
s.prior.forEach((v,i)=>near(alarmRate*s.posterior[i]+(1-alarmRate)*silence.posterior[i],v))
// Enumerate every path ending in 11 at day two, independently of the matrix update.
let outage=0
for(let i=0;i<4;i++)for(let j=0;j<4;j++)outage+=s.posterior[i]*s.rows[i][j]*s.rows[j][3]
near(outage,s.final[3])
near(s.rows[3][3],.1+.9*.6**2)
near(draw([.5,.5],.5).state,1)
for(const source of ['grid','table','rates'])for(const signal of ['alarm','quiet','none']){
 const r=system({...m,source,signal,days:10})
 for(const p of [...r.rows,...r.history,r.grid.mass])near(sum(p),1)
 near(r.history[1][3],r.posterior.reduce((a,v,k)=>a+v*r.rows[k][3],0))
}
const run=trials({...m,n:5000},s)
assert.deepEqual(run,trials({...m,n:5000},s))
near(run.estimate,s.final[3],.025)
assert.ok(run.low<run.estimate&&run.estimate<run.high)
for(const p of [s.posterior,s.grid.mass]){
 const w=thermal(p,1)
 p.forEach((x,k)=>near(w.mass[k],x))
 for(const method of ['MH','Gibbs','Fresh']){
 const path=chain(p,method,71,0,2000)
 for(const x of path){
 if(method==='MH'){
 near(x.probability,Math.min(1,p[x.candidate]/p[x.from]))
 assert.equal(x.current,x.u<x.probability?x.candidate:x.from)
 }else{
 near(x.probability,p[x.current]/sum(x.allowed.map(i=>p[i])))
 assert.ok(x.u>=x.lo&&x.u<x.lo+x.probability)
 }
 }
 near(sum(occupancy(path,100,p.length)),1)
 }
}
const opts=policies(m)
near(opts[2].cost,45+50*s.final[3])
assert.deepEqual(opts.map(o=>o.ok),[false,true,true,true])
const cheapest=model=>policies(model).filter(o=>o.ok).sort((a,b)=>a.cost-b.cost)[0].name
assert.equal(cheapest(m),'Spare')
assert.equal(cheapest({...m,damage:50}),'Crew')
assert.equal(cheapest({...m,shock:0}),'Base')
console.log('Pair oracles passed',s.final,opts.map(v=>[v.name,v.cost,v.ok]))
