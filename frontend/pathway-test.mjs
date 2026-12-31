import {build} from 'esbuild'
import assert from 'node:assert/strict'
const {outputFiles}=await build({entryPoints:['pathways.ts'],bundle:true,write:false,format:'esm'})
const {profile,pathway}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'))
const blank={first:null,clean:0,last:'',round:0,patterns:{},helpedRounds:0,hintTotal:0,misses:0}
const book={completed:[],sets:['axes','groups','alignment','products','slope','mass','population','sampling','repeat','flow','program'].map((skill,i)=>({
 chapter:i<5?'foundations':skill,id:skill,skill,base:skill,topic:skill,items:[{...blank},{...blank,transfer:true}]}))}
assert.equal(pathway(book,0,5).length,3)
assert(pathway(book,0,15).every(x=>x.i<5))
book.completed=book.sets.map(s=>s.chapter)
for(const n of [5,10,15])assert.equal(new Set(pathway(book,0,n).map(x=>x.skill)).size,3*n/5)
const q=book.sets[6].items[1]
Object.assign(q,{last:'2026-08-18',first:false,misses:2,patterns:{reversed:2},review:true})
assert.equal(pathway(book,2,5)[0].q,q)
assert.equal(pathway(book,4,5)[0].q,q)
assert(pathway(book,2,5).some(x=>x.skill==='mass'))
Object.assign(q,{clean:10,review:false,solved:true})
assert.equal(profile(book)[6].transfer,1)
assert.equal(profile(book)[6].clean,1)
assert(!pathway(book,0,15).some(x=>x.q===q))
q.due=true
assert.equal(pathway(book,0,5)[0].q,q)
assert(pathway(book,5,15).every(x=>x.q.transfer))
console.log('Practice selection, spacing, breadth and transfer passed')
