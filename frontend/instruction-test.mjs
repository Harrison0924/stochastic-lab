// Verify the numbers in learner-facing steps, including changes to evidence.
import assert from 'node:assert/strict'
import {build} from 'esbuild'

const {outputFiles}=await build({entryPoints:['notation.ts'],bundle:true,write:false,format:'esm'})
const {notation,fmt}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'))
for(const p of [.1,.5,.9]){
 for(const alert of [0,1]){
  for(const repeats of [1,2,8]){
   const m=notation('bayes',{p,alert,repeats,hit:.8,false:.1},null)
   const a=(alert ? .8 : .2)**repeats, b=(alert ? .1 : .9)**repeats
   const odds=p/(1-p)*a/b
   const percent=fmt(100*odds/(1+odds))+'%'
   assert.ok(m.value.endsWith(percent))
   assert.ok(m.terms.a.description.includes('a = '+fmt(a)+'.'))
   assert.ok(m.terms.b.description.includes('b = '+fmt(b)+'.'))
   assert.ok(m.steps[2].includes('≈ '+fmt(p*a)+'.'))
   assert.ok(m.steps[2].includes('≈ '+fmt((1-p)*b)+'.'))
   assert.ok(m.steps[3].includes(percent))
   assert.ok(!m.steps.join('').includes('NaN'))
  }
 }
}
for(const J of [-1,0,1]){
 const m=notation('gibbs',{J},null)
 const percent=fmt(100*Math.exp(J)/(Math.exp(J)+Math.exp(-J)))+'%'
 assert.ok(m.value.endsWith(percent))
 assert.ok(m.steps[2].includes(percent))
}
const m=notation('markov',{start:1,matrix:[[8,3,4],[1,5,2],[1,2,4]]},null)
assert.equal(m.value,'Day 1 = [0.3, 0.5, 0.2]')
assert.match(m.steps[0],/starts in B/)
const sim=notation('mc',{days:1,n:100,threshold:1},{stats:{'Final exceedance':.2}})
assert.ok(sim.value.endsWith('0.04'))
for(const engine of ['NumPy','Torx']){
 const m=notation('gradient',{theta:0,p:.4,risk:2,engine},null)
 assert.ok(m.steps[2].includes(engine))
 assert.equal(m.steps[2].includes('Torx'),engine==='Torx')
 assert.ok(m.steps.at(-1).includes('-0.05'))
 assert.ok(m.steps.at(-1).includes('Raising'))
}
for (const p of [.01,.25,.4,.99]) {
 const die=notation('dice',{p},null)
 const q=(100-Math.round(p*100))/500
 assert.equal(die.value,'q = (1 − '+p+') ÷ 5 = '+fmt(q))
 assert.ok(die.steps[1].includes('= '+fmt(q*100)+'%'))
 assert.ok(die.steps[2].endsWith('= 100%.'))
}
for (const engine of ['NumPy','Torx']) {
 const gate=notation('gates_lab',{engine,gates:[['PCNOT',.2]]},null)
 assert.ok(gate.steps[0].includes('0.25'))
 assert.ok(gate.steps[1].includes('≈ 4.'))
 assert.ok(gate.steps.at(-1).includes(engine))
 assert.ok(gate.steps.at(-1).includes('only for control 1'))
 const mix=notation('mixture',{engine,p:.5,shift:3},null)
 assert.ok(mix.steps[0].includes(engine))
 assert.ok(mix.steps[1].includes('[0, 0.9, -0.6]'))
 assert.ok(mix.steps[2].includes('0.3 units'))
 const cloud=notation('gaussian',{engine,rho:.5,scale:1,angle:45,shift:1,noise:.2},null)
 // The weights have equal magnitude and opposite signs at 45 degrees.
 assert.ok(cloud.steps[2].includes('√(0.5 + 0.5 + (-0.5) + 0.04) ≈ '+fmt(Math.sqrt(.54))))
 assert.equal(cloud.steps[3].includes('Torx'),engine==='Torx')
}
console.log('Dice, Bayesian updates, Gibbs, Markov, standard error, gradients, switch odds, mixture and Gaussian steps passed')
