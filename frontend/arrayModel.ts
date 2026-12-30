// Dense, nonempty, row-major teaching arrays. An empty shape is a scalar.
export type Tensor={shape:number[],data:number[]}
export const size=(s:number[])=>s.reduce((a,b)=>a*b,1)
export const shapeText=(s:number[])=>'('+s.join(', ')+(s.length===1?',':'')+')'
export const address=(x:number[])=>'['+x.join(', ')+']'
export const axisNames=(s:number[])=>s.length===1?['position']:['layer','row','column'].slice(3-s.length)
export const indices=(n:number)=>Array.from({length:n},(_,i)=>i)
export function reshape(t:Tensor,shape:number[]){
 if(size(shape)!==t.data.length)throw RangeError('Reshaping must preserve the number of entries')
 return tensor(shape,t.data.slice())
}
export function permute(t:Tensor,axes:number[]){
 if(axes.length!==t.shape.length||!t.shape.every((_,k)=>axes.includes(k)))throw RangeError('Use each axis once')
 const shape=axes.map(k=>t.shape[k])
 const ids=indices(t.data.length).map(i=>{
  const x=coords(shape,i)
  return offset(t.shape,t.shape.map((_,k)=>x[axes.indexOf(k)]))
 })
 return {out:tensor(shape,ids.map(i=>t.data[i])),ids}
}
export function tensor(shape:number[],data?:number[]):Tensor{
 if(shape.some(x=>!Number.isInteger(x)||x<1)||data&&data.length!==size(shape))throw RangeError('Invalid shape')
 return {shape,data:data??indices(size(shape)).map(i=>i+1)}
}
export function coords(s:number[],flat:number){
 if(!Number.isInteger(flat)||flat<0||flat>=size(s))throw RangeError('Outside array')
 return s.map((v,k)=>Math.floor(flat/size(s.slice(k+1)))%v)
}
export function offset(s:number[],x:number[]){
 if(s.length!==x.length||x.some((v,i)=>!Number.isInteger(v)||v<0||v>=s[i]))throw RangeError('Invalid index')
 return x.reduce((n,v,i)=>n*s[i]+v,0)
}
export function replace(t:Tensor,i:number,v:number){
 return tensor(t.shape,t.data.map((x,j)=>j===i?v:x))
}
export function slice(t:Tensor,axis:number,index:number){
 const shape=t.shape.filter((_,i)=>i!==axis)
 const ids=indices(t.data.length).filter(i=>coords(t.shape,i)[axis]===index)
 return {out:tensor(shape,ids.map(i=>t.data[i])),ids}
}
export function alignment(a:number[],b:number[]){
 const n=Math.max(a.length,b.length)
 return indices(n).map(i=>{
  const left=a[i+a.length-n],right=b[i+b.length-n]
  return {left,right,valid:(left??1)===1||(right??1)===1||left===right,length:Math.max(left??1,right??1)}
 })
}
export function broadcast(a:Tensor,b:Tensor){
 const axes=alignment(a.shape,b.shape)
 if(axes.some(v=>!v.valid))return null
 const shape=axes.map(v=>v.length)
 const source=(s:number[],x:number[])=>offset(s,s.map((v,i)=>v===1?0:x[i+shape.length-s.length]))
 const pairs=indices(size(shape)).map(k=>{
  const x=coords(shape,k)
  return [source(a.shape,x),source(b.shape,x)]
 })
 return {pairs,out:tensor(shape,pairs.map(([i,j])=>a.data[i]+b.data[j]))}
}
export const operations=['sum','mean','min','max'] as const
export type Op=typeof operations[number]
export function aggregate(values:number[],op:Op){
 if(op==='min')return Math.min(...values)
 if(op==='max')return Math.max(...values)
 return values.reduce((a,b)=>a+b,0)/(op==='mean'?values.length:1)
}
// null means reduce all axes. Keep the input positions for linked visual inspection.
export function reduce(t:Tensor,axis:number|null,op:Op,keep=false){
 if(axis!==null&&(!Number.isInteger(axis)||axis<0||axis>=t.shape.length))throw RangeError('Invalid axis')
 const project=(s:number[],value:number)=>s.flatMap((x,k)=>axis===null||axis===k?(keep?[value]:[]):[x])
 const shape=project(t.shape,1)
 const groups=indices(size(shape)).map(()=>[] as number[])
 t.data.forEach((_,i)=>groups[offset(shape,project(coords(t.shape,i),0))].push(i))
 return {groups,out:tensor(shape,groups.map(ids=>aggregate(ids.map(i=>t.data[i]),op)))}
}
export function multiply(a:Tensor,b:Tensor){
 const [r,n]=a.shape,[m,c]=b.shape
 if(n!==m||a.shape.length!==2||b.shape.length!==2)throw RangeError('Inner sizes must match')
 const terms=indices(r*c).map(k=>indices(n).map(j=>[Math.floor(k/c)*n+j,j*c+k%c]))
 return {terms,out:tensor([r,c],terms.map(row=>aggregate(row.map(([i,j])=>a.data[i]*b.data[j]),'sum')))}
}
export const sensor=()=>({a:tensor([2,3]),b:tensor([3],[10,20,30])})
export function nested(t:Tensor):string{
 if(!t.shape.length)return String(t.data[0])
 const tail=t.shape.slice(1),n=size(tail)
 return '['+indices(t.shape[0]).map(i=>nested(tensor(tail,t.data.slice(i*n,(i+1)*n)))).join(', ')+']'
}
