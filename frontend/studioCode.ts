import {Experiment,bits,transition} from './studioMath'

// Only numeric literals and known operators reach the snippets. Labels are display-only.
export function snippet(m:Experiment,language:string,selected:number){
 const py=language==='Python',jax=language==='JAX'
 const lines:string[]=[],hot:number[]=[]
 function put(line:string,active=false){
  if(active)hot.push(lines.length)
  lines.push(line)
 }
 const lit=JSON.stringify
 if(m.kind==='circuit'&&language==='Torx'){
  const one=m.gates.every(g=>g.name==='PNOT'&&g.wire===m.gates[0].wire)
  const w=m.gates[0].wire
  put('import jax, jax.numpy as jnp')
  put('from torx.psc import (DiscretePCircuit, BranchingSimulator, PNOT, PCNOT, PSWAP)')
  put('gates, theta = [], []')
  m.gates.forEach(({name,p,wire},i)=>{
   const arg=name==='PNOT'?String(one?0:wire):name==='PSWAP'?'[0, 1]':lit([wire,1-wire])
   put('gates.append('+name+'('+arg+'))',selected===i)
   put('theta.append(jnp.array([jnp.log('+p+' / (1 - '+p+'))]))',selected===i)
  })
  put('sim = BranchingSimulator(num_samples=1024)')
  put('c = sim.build_circuit(DiscretePCircuit(gates), theta)')
  const b=bits[m.initial].split('').map(Number)
  put('x = jnp.array('+lit(one?[b[w]]:b)+', dtype=jnp.int32)')
  put('y = sim.sample(c, x, jax.random.key('+m.seed+'))')
  put('s = '+(one?(2-w)+' * y[:,0] + '+(b[1-w]*(1+w)):'2 * y[:,0] + y[:,1]'))
  put('print(jnp.bincount(s, length=4) / 1024)')
 }else{
  if(!py)put(jax?'import jax.numpy as xp':'import numpy as xp')
  if(m.kind==='circuit'){
   const input=lit(bits.map((_,i)=>Number(i===m.initial)))
   put('x = '+(py?input:'xp.asarray('+input+')'))
   m.gates.forEach((g,i)=>{
    put('# '+g.name+' · activation '+g.p,selected===i)
    put('T = '+lit(transition(g)),selected===i)
    put(py?'x = [sum(a*b for a,b in zip(x,col)) for col in zip(*T)]':'x = x @ xp.asarray(T)',selected===i)
   })
   put('print(x)')
  }else{
   const sizes=m.vars.map(v=>v.states.length)
   put('from itertools import product')
   put('sizes = '+lit(sizes))
   put('given = '+lit(m.given)+'  # -1 means unknown')
   put('tables = [')
   m.tables.forEach((f,i)=>put('    ('+lit(f.scope)+', '+lit(f.values)+'),',i===selected))
   put(']')
   put('def lookup(scope, values, x):')
   put('    i = 0')
   put('    for j in scope:')
   put('        i = i * sizes[j] + x[j]')
   put('    return values[i]')
   put('rows = []')
   put('for x in product(*map(range, sizes)):')
   put('    keep = all(j in (-1, s) for j,s in zip(given, x))')
   put('    rows.append([float(keep)] + [lookup(*t, x) for t in tables])')
   if(py){put('from math import prod');put('w = [prod(row) for row in rows]')}
   else put('w = xp.prod(xp.asarray(rows), axis=1)')
   put('z = '+(py?'sum(w)':'xp.sum(w)'))
   put('if not z: raise ValueError("Zero compatible weight")')
   put('print('+(py?'[x / z for x in w]':'w / z')+')')
  }
 }
 return {lines,hot}
}
