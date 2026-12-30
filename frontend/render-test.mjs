import {build} from 'esbuild'
import {existsSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import assert from 'node:assert/strict'
const require = createRequire(import.meta.url)
const hasKatex = existsSync('node_modules/katex')
const bundle = await build({
  stdin: {contents:"export {Lesson} from './ReferenceLesson';export {academyMath} from './Academy';export {notation} from './notation';export {controlLabel} from './Tutor'",resolveDir:process.cwd()}, platform: 'node', packages: 'external',
  bundle: true, write: false, loader: {'.css': 'empty'},
  alias: {'lab-equation': hasKatex ? './math.js' : './plain.js'},
  // Resolve package CSS before esbuild externalizes it as a Node require().
  // Missing stylesheets still fail resolution. Vite handles browser styles.
  plugins: [{
    name: 'resolve-render-styles',
    setup(build) {
      build.onLoad({filter:/trials\.ts$/,namespace:'file'}, args=>args.suffix==='?raw'?{contents:'',loader:'text'}:undefined)
      build.onResolve({filter: /\.css$/}, ({path, resolveDir}) => ({
        path: require.resolve(path, {paths: [resolveDir]})
      }))
    }
  }]
})
const exports={}
new Function('require','module',bundle.outputFiles[0].text)(require,exports)
const api=process.env.LAB_API||'http://127.0.0.1:8000/api/v1/'
const {lessons,archive}=await (await fetch(api+'lessons')).json()
let index=0
const inventory={}
assert.equal(Object.keys(lessons).length,68)
assert.equal(new Set(Object.values(lessons).map(l=>l.section)).size,7)
for(const [id,spec] of Object.entries({...lessons,...archive})){
 const initial=await (await fetch(api+'runs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lesson:id,config:spec.defaults})})).json()
 const {defaults:c,concept,reading,example,task,takeaway,solution}=spec
 const [title,goal,formula,question,hint,answer,advanced]=spec.text
 assert.equal(initial.lesson,id,id)
 assert.deepEqual(initial.config,c,id)
 const model=spec.new?exports.exports.academyMath(id,c,initial,spec):exports.exports.notation(id,c,initial)
 // Compare displayed calculations with their corresponding backend quantity.
 // Some lessons teach one step or one coordinate of a longer path.
 const expected={
    functions:'f(x)',vectors:'Dot product',matrices:'A times v',eigen:'Difference eigenvalue',
    exponential:'Weight',logits:'Probability',tangent:'Derivative',direction:'Gradient',
    integration:'Estimated area',landscape:'Final position',rain:'Expected heads',
    uniform:'Density',moments:'Expected covariance',conditional:'Sensor given source',
    rates:'Final probability',convergence:'Theoretical SE',arrays:'Selected value',
    broadcast:'Row reduction',keys:'Replay max error',autodiff:'Manual slope',
    batches:'Mean fraction',compiled:'Sum of squares',scan:'Scan result',execution:'Exact one',
    pmode:'Expected mean',boltzmann:'Partition sum',reaction:'One-step jump',denoise:'First posterior',
    affine:'First variance',factors:'Output at one',losses:'Cross entropy',estimators:'Exact derivative',
    gradient:'Exact slope',contrast:'Data correlation',benchmark:'NumPy fraction',atmosphere:'Posterior'
 }[id]??(initial.stats['Change probability']!=null?'Change probability':null)
 if(expected){
    const values=[initial.stats[expected]].flat()
    const shown=([model.value,...model.steps].join(' ').match(/[-+]?\d+(?:\.\d+)?(?:e[-+]?\d+)?/g)||[]).map(Number)
    for(const v of values){
      assert.ok(Number.isFinite(v)&&shown.some(x=>Math.abs(v-x)<.00001),id+' · '+expected+' · '+v)
    }
 }
 const terms={}
 const source=model.tex+' '+(model.extra||'')
 const ids=new Set([...source.matchAll(/@([A-Za-z]+)/g)].map(m=>m[1]))
 if(source.includes('frac'))ids.add('fraction')
 if(source.includes('sqrt'))ids.add('radical')
 for(const key of ids){
   const term=model.terms[key]
   assert.ok(term?.description&&term.description!==spec.simple,id+' '+key)
   assert.ok((term.related||[]).every(k=>Object.hasOwn(c,k)),id+' '+key)
   assert.ok(!term.control||Object.hasOwn(c,term.control),id+' '+key)
   assert.ok(!/Number [^0-9]/.test(term.name),id+' '+term.name)
   terms[key]=term
 }
 const descriptions=Object.values(terms).map(t=>t.description)
 assert.equal(new Set(descriptions).size,descriptions.length,id+' duplicate explanation')
 assert.ok([concept,reading,example,task,takeaway,solution,hint,question].every(x=>x?.length>10),id)
 assert.equal(typeof answer,'number')
 assert.ok(!model.steps.some(x=>x.includes(question)||x.includes(solution)),id)
 assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(model)),id)
 const charts=initial.charts.map(p=>({title:p.title,type:p.kind,series:Object.keys(p.series)}))
 inventory[id]={chapter:spec.section,title,concept,reading,example,goal,formula,equation:model.tex,extra:model.extra,terms,controls:spec.fields,defaults:c,steps:model.steps,task,charts,question,hint,answer,solution,takeaway,advanced:spec.new?spec.simple:advanced}
 const html=renderToStaticMarkup(createElement(require('react-router-dom').MemoryRouter,null,createElement(exports.exports.Lesson,{id,spec,index:index++,flags:0,saved:{},initial})))
 assert(html.includes('Run experiment') && html.includes('Predict before') && html.includes('Read the numbers'),id)
 const guides=[...html.matchAll(/data-chart-guide="\d+"><strong>.*?<\/strong>(.*?)<\/p>/g)].map(m=>m[1])
 assert.equal(guides.length,charts.length,id)
 charts.forEach((p,i)=>{p.guide=guides[i];assert.ok(p.guide.length>40,id)})
 inventory[id].labels=[...html.matchAll(/<label>([^<]+)<input type="number"/g)].map(m=>m[1])
 assert.equal(inventory[id].labels.length,Object.keys(spec.fields).length,id)
 assert(!html.includes('NaN'),id)
 assert(!html.includes('Show the full solution'),id)
 assert(!html.includes('Result = '+answer),id)
 if(id==='vectors'){
   for(const [key,control] of Object.entries({appleCount:'x',orangeCount:'y',applePrice:'gain',orangePrice:'w2'}))
     assert.equal(model.terms[key].control,control)
   assert.equal(initial.stats['Dot product'],8)
   assert.equal(exports.exports.academyMath(id,{...c,w2:3},null,spec).value,'s = 6 + (6) = 12')
 }
 if(id==='functions')assert.equal(exports.exports.academyMath(id,{x:3,gain:-1.5,bias:-4},null,spec).value,'f(3) = -8.5')
 assert(html.includes('Walk through the math') && html.includes('data-symbol='),id)
 assert.deepEqual([...html.matchAll(/data-chart-guide="(\d+)"/g)].map(m=>Number(m[1])),
                  initial.charts.map((_,index)=>index),id)
 if(id==='markov'||id==='ising')assert(html.includes('<p class="read-chart">'),id)
 assert(html.includes('<math'),id)
 if(hasKatex){
   assert(html.includes('class="katex-html"') && html.includes('class="katex-mathml"'),id)
   assert(!html.includes('katex-error'),id)
 }
}
if(process.env.WRITE_INVENTORY)writeFileSync('../lesson-inventory.json',JSON.stringify(inventory,null,2)+'\n')
console.log(index,'lessons rendered from localhost')
