import assert from 'node:assert/strict'
import {build} from 'esbuild'
const compiled=await build({entryPoints:['trials.ts'],write:false,format:'esm'})
const {sampling,builder,budget,energy,randomStream}=await import('data:text/javascript;base64,'+Buffer.from(compiled.outputFiles[0].text).toString('base64'))
for(let i=0;i<4;i++){
 const run=()=>sampling(i,{weight:4,burn:60,wait:.3},randomStream(123))
 const r=run()
 assert.deepEqual(r,run())
 for(const bars of r.bars)assert.ok(Math.abs(bars.reduce((a,b)=>a+b)-1)<1e-10)
 if(i===1)assert.deepEqual(r.bars[0],[.4,.1,.1,.4])
 if(i===2)assert.ok(r.stats['Accepted (includes wall stays)']<1)
 if(i===3)assert.equal(r.stats.Kept,340)
}
for(const [gate,dest] of [['PNOT',0],['PSWAP',1],['PCNOT',3]]){
 const r=builder(1,{initial:2,gates:[[gate,.3]]},randomStream(42))
 assert.equal(r.bars[0][dest],.3)
 assert.ok(Math.abs(r.bars[1][dest]-.3)<.05)
}
const flip=builder(3,{initial:2,gates:[['PNOT',.5],['PNOT',.5]]},randomStream(1))
assert.deepEqual(flip.bars[0],[.5,0,.5,0])
for(let i=0;i<5;i++){
 const r=energy(i,{trials:10,bits:5,start:1.2,temperature:1,iterations:100},randomStream(9))
 assert.equal(r.stats['Exact minimum'],i<3?-.4:-4)
 for(const path of Object.values(r.lines))assert.ok(path.every(v=>v>=r.stats['Exact minimum']-1e-10))
}
for(let i=0;i<4;i++){
 const r=budget(i,{deadline:37,n:1000,budget:30000},randomStream(123))
 assert.equal(r.stats['Ordinary 1000 theoretical SE'],.015268)
 if(i===2)assert.ok(r.lines.Stratified.every(v=>v===0))
 if(i===3)assert.equal(r.stats['Ordinary 1000 trials'],30)
}
console.log('Sampling, circuit, optimization and budget checks passed')
