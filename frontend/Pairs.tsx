import React,{useState} from 'react'
import {Model,Term,fmt} from './notation'

export function dotProduct(sum:Model,c:any):Model{
 const term=(tex:string,name:string,description:string,control?:string):Term=>({tex,name,description,control,kind:control?'Input':'Notation'})
 const terms={
  ...sum.terms,
  total:term('s','s · sum','The final total. Add both item costs to get '+fmt(c.x*c.gain+c.y*c.w2)+'.'),
  quantities:term('v','v · quantities','The ordered list ['+c.x+', '+c.y+'] gives apples first, oranges second.'),
  prices:term('w','w · weights','The matching list ['+c.gain+', '+c.w2+'] gives prices per apple and per orange. A weight multiplies its matching input.'),
  dot:term('\\cdot','Dot · dot product','Read “v dot w”. Multiply each quantity by its own price and add the two costs to get one number.'),
  equals:term('=','Equals','Both expressions give the same basket total.'),
  appleCount:term('v_1','v₁ · number of apples','The small 1 means the first item. Each additional apple adds w₁ to the total.','x'),
  orangeCount:term('v_2','v₂ · number of oranges','The small 2 means the second item. Each additional orange adds w₂ to the total.','y'),
  applePrice:term('w_1','w₁ · price per apple','The first weight multiplies only v₁. A $1 increase adds $'+c.x+' for the current apple quantity.','gain'),
  orangePrice:term('w_2','w₂ · price per orange','The second weight multiplies only v₂. A $1 increase changes the total by '+fmt(c.y)+' because there are '+c.y+' oranges.','w2'),
  times:term('\\times','Times','Multiply the number of items by the price for one item to get that row’s cost.'),
  plus:term('+','Plus','Add the apple cost and the orange cost. A negative cost reduces the total.')
 }
 return {...sum,terms,tex:'@total @equals @quantities @dot @prices @equals @appleCount @times @applePrice @plus @orangeCount @times @orangePrice',extra:sum.tex}
}

export function MatrixExplorer({c}:any){
 const [cell,pick]=useState(0)
 const i=Math.floor(cell/2),j=cell%2
 const A=[[c.a,c.b],[c.c,c.d]],B=[[0,-1],[1,0]]
 const parts=(row:number,col:number)=>A[row].map((value,k)=>value*B[k][col])
 const C=A.map((row,r)=>row.map((_,col)=>parts(r,col).reduce((a,b)=>a+b)))
 return <div className="matrix-demo">
 <h3>Build one cell at a time</h3>
 <p>A row runs across. A column runs down. Select a cell in C to see which row of A and column of B make it. B is fixed and turns a point a quarter turn counterclockwise.</p>
 <div className="tables">
 {[A,B,C].map((table,t)=><table key={t}><caption>{['A','B','C = AB'][t]}</caption><tbody>
 {table.map((row,r)=><tr key={r}>{row.map((v,k)=><td key={k} className={(t===0?r===i:t===1?k===j:r===i&&k===j)?'chosen':''}>
 {t===2?<button aria-label={'C row '+(r+1)+' column '+(k+1)} aria-pressed={r===i&&k===j} onClick={()=>pick(2*r+k)}>{fmt(v)}</button>:fmt(v)}
 </td>)}</tr>)}</tbody></table>)}
 </div>
 <p aria-live="polite">Row {i+1} × column {j+1} → {A[i][0]} × ({B[0][j]}) + {A[i][1]} × ({B[1][j]}) = {fmt(parts(i,j)[0])} + ({fmt(parts(i,j)[1])}) = <b>{fmt(C[i][j])}</b></p>
 <p>The small i selects row {i+1}, j selects column {j+1}, and k counts the two pairs. The separate input v = [{c.x}, {c.y}] lets you compare the order of the two operations below.</p>
 </div>
}
