import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const {outputFiles}=await build({entryPoints:['elementaryLibrary.ts'],bundle:true,write:false,format:'esm'})
const {ideas,findIdea,rules,walks}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'))
const python=process.env.PYTHON||'python'
const ids=JSON.parse(execFileSync(python,['-c','import django, os; os.environ["DJANGO_SETTINGS_MODULE"]="settings"; django.setup(); import json, catalog, practice; print(json.dumps(list(catalog.lessons)+list(catalog.archive)+list(practice.CHAPTERS)))'],{cwd:'../backend'}))
for(const id of ids)assert.ok(findIdea(id)>=0,id)
const routes=new Set()
for(const [keys,...fields] of ideas){
 assert.equal(walks[keys.split(' ')[0]].filter(Boolean).length,3)
 assert.ok(rules[keys.split(' ')[0]])
 for(const key of keys.split(' ')){
  assert.ok(!routes.has(key),key)
  routes.add(key)
 }
 assert.ok(fields.every(Boolean))
}
const expected=['7','[[ 6  7  8] [ 9 10 11]] 8','[[11 22 33] [14 25 36]]','[4 6]','10','[8 6]','[4 1]','8 3.0','9 6','1.5 2.25','0.4','0.30000000000000004','2.0 4.0','[[1. 2.] [2. 4.]]','0.5 0.5','0.2 0.5','3.0 7.0',null,'0.6666666666666666','0.75','4','0.8','[2 4 6]','24.0','0.08000000000000002','[0.375, 0.125, 0.125, 0.375]',"{'00': 0.7, '11': 0.3}"]
// Only execute the checked-in authored snippets in this local developer test.
const program=ideas.map(row=>row[6]+'\nprint("___")').join('\n')
const results=execFileSync(python,['-c',program],{encoding:'utf8'}).split('___').slice(0,-1)
assert.equal(results.length,expected.length)
results.forEach((v,i)=>expected[i]===null?assert.ok(+v>=0&&+v<=1):assert.equal(v.trim().replaceAll(/\s+/g,' '),expected[i].replaceAll(/\s+/g,' '),ideas[i][1]))
console.log(ids.length,'lesson and chapter mappings checked,',results.length,'examples executed')
