import {useState} from 'react'
import {tensor,multiply,replace,indices,aggregate} from './arrayModel'
import {Lens,Help} from './MathLens'
import {Grid,Options,Play,Edit,slot,ChangeNote,Change} from './VisualMath'

export function ProductsBench({dot=false}:{dot?:boolean}){
 const first=()=>dot?{a:tensor([1,2],[3,2]),b:tensor([2,1],[2,1])}:{a:tensor([2,3],[2,1,3,4,2,1]),b:tensor([3,2],[1,3,4,2,2,5])}
 const [models,store]=useState([first()])
 const [dest,locate]=useState(0),[k,match]=useState(0),[side,select]=useState(0)
 const [note,tell]=useState<Change>(),[prediction,predict]=useState(-1)
 const {a,b}=models.at(-1)!,{terms,out}=multiply(a,b)
 const [rows,n]=a.shape,cols=b.shape[1],row=Math.floor(dest/cols),col=dest%cols
 const pairs=terms[dest],values=pairs.map(([i,j])=>a.data[i]*b.data[j])
 const [i,j]=pairs[k],t=side?b:a,ix=side?j:i
 function focus(d:number,m:number,s:number){
  locate(d);match(m);select(s);tell(undefined)
 }
 function change(v:number){
  const edited={a,b,[side?'b':'a']:replace(t,ix,v)}
  const next=multiply(edited.a,edited.b).out
  const delta=v-t.data[ix],factor=side?a.data[i]:b.data[j]
  tell({what:(side?'B':'A')+slot(t,ix)+' · '+t.data[ix]+' → '+v,
   where:'Selected total '+out.data[dest]+' → '+next.data[dest]+'.',
   why:'The change is '+delta+' × '+factor+' = '+delta*factor+'. Only this matching pair changes in the selected sum.',
   fixed:dot?'The other component stays fixed.':'Only results in '+(side?'column '+col:'row '+row)+' can change.',
   next:dot?'Try a zero partner. Can a component change without affecting the sum?':'Check the other product in this '+(side?'column.':'row.')})
  store([...models.slice(-15),edited])
 }
 const label=(v:number)=>dot?'Component '+v:'Pair '+v
 return <section className="vm"><div className="vm-top"><strong>{dot?'One basket · matching components':'Two suppliers · two orders'}</strong>
 <button onClick={()=>{store([first()]);focus(0,0,0)}}>Reset products</button>
 <button disabled={models.length<2} onClick={()=>{store(models.slice(0,-1));tell(undefined)}}>Undo product</button></div>
 <p>{dot?'Three apples and two oranges. Prices start at $2 and $1. Predict which price changes the bill more.':'Each row of A lists three unit prices in dollars. Each column of B lists quantities for one order in the same item order. Pick a quote to see where it comes from.'}</p>
 <div className="vm-split"><div>
 {!dot&&<><Options label="Supplier" items={indices(rows).map(i=>'Row '+i)} current={row} onPick={v=>focus(v*cols+col,0,0)}/>
 <Options label="Order" items={indices(cols).map(j=>'Column '+j)} current={col} onPick={v=>focus(row*cols+v,0,1)}/></>}
 <div className="vm-pair"><Grid name="A" t={a} selected={i} active={pairs.map(x=>x[0])} pick={v=>focus(Math.floor(v/n)*cols+col,v%n,0)}/>
 <Grid name="B" t={b} selected={j} active={pairs.map(x=>x[1])} pick={v=>focus(row*cols+v%cols,Math.floor(v/cols),1)}/></div>
 <Edit label={(side?'B':'A')+slot(t,ix)} value={t.data[ix]} min={0} max={12} change={change}/>
 <Grid name="Quote" t={out} selected={dest} pick={v=>focus(v,0,0)}
  old={note?multiply(models.at(-2).a,models.at(-2).b).out:undefined}
  active={note?indices(out.data.length).filter(v=>side?v%cols===col:Math.floor(v/cols)===row):[]}/>
 <Play at={k} total={n} seek={v=>focus(dest,v,0)}/>
 </div>
 <div className="vm-side"><ChangeNote value={note}/>
 <h3>From one item to a bill</h3>
 <Lens label={'Pair '+k} value={'$'+values[k]} help="Dot product">
 {dot?a.data[i]:b.data[j]} items × ${dot?b.data[j]:a.data[i]} each. Amber identifies one pair. Teal marks its row and column.
 <div className="vm-equation"><button aria-pressed={!side} onClick={()=>focus(dest,k,0)}>A{slot(a,i)} · {a.data[i]}</button>
 <button aria-pressed={!!side} onClick={()=>focus(dest,k,1)}>B{slot(b,j)} · {b.data[j]}</button></div>
 {side?'B':'A'} supplies the {Boolean(side)===dot?'price':'quantity'}. Adding one changes this bill by ${side?a.data[i]:b.data[j]}.
 </Lens>
 <div className="vm-equation">{pairs.map(([u,v],m)=><button key={m} aria-pressed={k===m} onClick={()=>focus(dest,m,0)}>{label(m)} · {a.data[u]} × {b.data[v]} = {values[m]}</button>)}</div>
 <p className="vm-result">{values.join(' + ')} = ${out.data[dest]}</p>
 <p>Through pair {k} · ${aggregate(values.slice(0,k+1),'sum')}. Multiplying units by dollars per unit gives dollars. Adding across items gives one price.</p>
 <details><summary>Compare multiplication rules</summary>
 <div className="compare-math"><div><strong>Multiply matching entries</strong>Take these two length-{n} lists. Keep the {n} costs [{values.join(', ')}]. This lets you itemize a receipt.</div>
 <div><strong>Dot product</strong>Sum the costs to get one number, ${out.data[dest]}. Repeat for each row and column to fill the quote table.</div></div>
 {!dot&&<p>A and B themselves have shapes (2, 3) and (3, 2). Their inner sizes match for A @ B. Elementwise A * B fails because the last axes have different non-singleton sizes.</p>}
 <Help start="Weight"/></details>
 <details><summary>Read the indices</summary>
 <p>C[{row}, {col}] = Σₖ A[{row}, k] B[k, {col}]. The sum runs from k = 0 to {n-1}. A’s last size and B’s first size must match so every price has a quantity.</p>
 {dot&&<p>We displayed two vectors as a row and a column. The one-cell matrix contains their scalar dot product. For geometric vectors the same sum is the product of lengths times the cosine of their angle. Opposing components can cancel.</p>}
 <a href="#/vector-lab">Drag vectors and compare alignment</a></details>
 <p>{dot?'If a price doubles, which part must double?':'A supplier changes just one price. Which quotes could change?'}</p>
 <Options label="Product prediction" items={dot?['Whole total','Matching contribution']:['One supplier row','One order column']} current={prediction} onPick={predict}/>
 {prediction>=0&&<p role="status">{prediction===Number(dot)?'Yes. Trace the changed coefficient through its matching terms.':'Only products containing that price can respond. Watch which partners are reused.'}</p>}
 </div></div></section>
}
