import {useElementary} from './Elementary'
import {SetPractice,useDraft,useScope,useStage,GuideScreens} from './Screen'
import {useContext,useLayoutEffect} from 'react'
import {Tensor,Op,aggregate,alignment,axisNames,broadcast,coords,indices,nested,offset,operations,reduce,replace,sensor,shapeText,size,slice,tensor} from './arrayModel'
import {Change,ChangeNote,Edit,Grid,Options,Play,Stack,fmtCell,slot} from './VisualMath'
import {Help,Lens} from './MathLens'

type Model=ReturnType<typeof sensor>
const kinds=['Scalar','Vector','Matrix','Tensor stack']
const presets=[[],[3],[2,3],[2,2,3]]
const levels=['Visual','In words','Arithmetic','Notation']
const steps=['Objects','Broadcast','Reduce','Try it']
const py=(x:Tensor)=>'np.array('+nested(x)+')'
const sign=(x:number)=>(x>0?'+':'')+x
function Shape({t,name,set}:{t:Tensor,name:string,set:(s:number[])=>void}){
 return <div className="vm-play"><b>{name}</b><select aria-label={name+' rank'} value={t.shape.length} onChange={e=>set(presets[+e.target.value])}>
 {kinds.map((v,i)=><option key={v} value={i}>{v}</option>)}</select>
 {t.shape.map((v,k)=><label key={k}>{axisNames(t.shape)[k]}<select aria-label={name+' axis '+k} value={v}
 onChange={e=>set(t.shape.map((n,j)=>j===k?+e.target.value:n))}>{[1,2,3,4].map(n=><option key={n}>{n}</option>)}</select></label>)}</div>
}
function Align({a,b}:{a:Tensor,b:Tensor}){
 const axes=alignment(a.shape,b.shape)
 return <div className="vm-align">{axes.map(({left,right,valid},i)=><div key={i} data-error={!valid}>
 <small>Axis {i}</small><b>{left??'–'} ↔ {right??'–'}</b><small>{!valid?'Mismatch':left===right?'Match':'Reuse '+((left??1)===1?'A':'b')}</small>
 </div>)}</div>
}

// Use the actual returned native values. The small browser example has different inputs.
export function NativeBroadcast({stats,config}){
 const [row,set]=useDraft('ArrayBench.row',0)
 if(!Array.isArray(stats['Broadcast result'])||!Array.isArray(stats['Row reduction']))return null
 const data=tensor([3,2],stats['Broadcast result'].flat())
 const sums=tensor([3],stats['Row reduction'])
 return <section className="vm">
 <h3>From two corrections to three row sums</h3>
 <Grid name="Native result" t={data} pick={i=>set(Math.floor(i/2))} active={[2*row,2*row+1]}
 inside={i=>i+' + '+(i%2?config.bias:config.gain)}/>
 <Grid name="Sum across axis 1" t={sums} selected={row} pick={set}/>
 <p>Row {row} · {fmtCell(data.data[2*row])} + {fmtCell(data.data[2*row+1])} ≈ {fmtCell(sums.data[row])}. A unit increase to either offset adds one to every row sum and three to the overall total. Only its own column changes before the sum.</p>
 </section>
}

export function ArrayBench({initial=0}:{initial?:number}){
 const [page,show]=useDraft('ArrayBench.page',initial)
 const [models,save]=useDraft<Model[]>('ArrayBench.models',[sensor()])
 const {a,b}=models.at(-1)!,prev=models.at(-2)
 const [source,edit]=useDraft<'A'|'b'>('ArrayBench.source','b'),[pos,select]=useDraft('ArrayBench.pos',0)
 const [level,explain]=useDraft('ArrayBench.level',0),[three,rotate]=useDraft('ArrayBench.three',false),[sliceAxis,fix]=useDraft('ArrayBench.sliceAxis',0)
 const [axis,collapse]=useDraft<number|null>('ArrayBench.axis',0),[op,method]=useDraft<Op>('ArrayBench.op','sum'),[keep,retain]=useDraft('ArrayBench.keep',false)
 const [note,tell]=useDraft<Change>('ArrayBench.note',),[guess,predict]=useDraft('ArrayBench.guess',-1)
 const calc=broadcast(a,b),y=calc?.out
 const rank=a.shape.length,ax=Math.min(sliceAxis,rank-1)
 const k=rank?Math.min(pos,a.data.length-1):0,x=coords(a.shape,k)
 const section=rank?slice(a,ax,x[ax]):null
 const cell=Math.min(pos,(y?.data.length||1)-1)
 const [ai,bi]=calc?.pairs[cell]??[0,0]
 const touched=calc?.pairs.flatMap((pair,j)=>pair[1]===bi?[j]:[])??[]
 const selected=page===0?k:source==='A'?ai:bi
 const current=page===0||source==='A'?a:b
 const key=page===0?'A':source
 const name=key+slot(current,selected)
 const dim=axis!==null&&axis>=(y?.shape.length??0)?null:axis
 const red=y&&reduce(y,dim,op,keep)
 const group=red?.groups.findIndex(ids=>ids.includes(cell))??0
 const members=red?.groups[group]??[]
 const parts=members.map(i=>y.data[i])
 const names=y?axisNames(y.shape):[]
 const shape=y?shapeText(y.shape):''
 const operation=op==='sum'||op==='mean'?parts.map(v=>v<0?'('+v+')':v).join(' + '):op+'('+parts.join(', ')+')'
 const final=red?fmtCell(red.out.data[group]):''
 const line=(i:number)=>{
  const [l,r]=calc.pairs[i]
  return a.data[l]+' + '+(b.data[r]<0?'('+b.data[r]+')':b.data[r])+' = '+y.data[i]
 }
 const sensorTable=a.shape.join()==='2,3'&&b.shape.join()==='3'
 function go(i:number){
  if(i===page)return
  show(i)
  select(i===0&&page!==3?ai:page===0&&calc?Math.max(0,calc.pairs.findIndex(([l])=>l===k)):cell)
  edit(i===0?'A':'b');tell(undefined);predict(-1)
 }
 function summarize(nextAxis:number|null,nextOp:Op,nextKeep:boolean){
  const result=reduce(y,nextAxis,nextOp,nextKeep)
  const target=result.groups.findIndex(ids=>ids.includes(cell))
  const name=(d:number|null)=>d===null?'all axes':names[d]+' axis'
  const keepOnly=nextKeep!==keep
  tell({what:keepOnly?'Keep dimensions '+(nextKeep?'on':'off'):nextOp!==op?op+' → '+nextOp:name(dim)+' → '+name(nextAxis),
   where:'Output '+shapeText(red.out.shape)+' → '+shapeText(result.out.shape)+'. The group containing Y'+slot(y,cell)+' gives '+final+' → '+fmtCell(result.out.data[target])+'.',
   why:keepOnly?'Keeping length-one axes lets a summary line up with the original table for another broadcast.':nextOp===op?'We now combine '+result.groups[target].length+' entries across the '+name(nextAxis)+'.':nextOp==='mean'?'Divide the group sum by its size.':nextOp==='sum'?'Count every value once.':'Only the extreme value is reported.',
   fixed:keepOnly?'The values and group membership are identical.':'Input readings and offsets stay fixed.',
   next:'Select an input to locate its summary.'})
  collapse(nextAxis);method(nextOp);retain(nextKeep)
 }
 function reset(model?:Model){
  save(model?[...models.slice(-19),model]:models.slice(0,-1))
  select(0);fix(0);collapse(0);predict(-1);tell(undefined);edit(page===0?'A':'b')
 }
 function change(v:number){
  const next={a,b,[key==='A'?'a':'b']:replace(current,selected,v)}
  const before=current.data[selected]
  save([...models.slice(-19),next])
  const spots=page===0?[]:calc.pairs.flatMap(([i,j],n)=>(key==='A'?i:j)===selected?[n]:[])
  tell({what:name+' changed from '+before+' to '+v+'.',
    where:page===0?'Only this position changed.':(sensorTable&&key==='b'?'Column '+bi+' · ':'')+spots.length+' result cells changed by '+sign(v-before)+' each.',
    why:page===0?'Its address still identifies the same position.':'Each highlighted output uses this value once in an addition.',
    fixed:page===0?'The shape '+shapeText(a.shape)+' and all other values stay fixed.':'Output shape stays '+shape+'. '+(spots.length<y.data.length?'Other results are unchanged.':'This input reaches every result.'),
    next:page===0?'Try extracting a slice through this point.':'Compare a shared calibration with a correction for just one reading.'})
 }
 function reshape(key:'a'|'b',s:number[]){
  const t=key==='a'?a:b
  const values=size(s)===t.data.length?t.data:indices(size(s)).map(i=>t.data[i]??(key==='a'?i+1:(i+1)*10))
  reset({a,b,[key]:tensor(s,values)})
 }
 function choose(i:number,from:'A'|'b'='A'){
  select(i);edit(from);tell(undefined)
 }
 const focus=source==='b'?touched:calc?.pairs.flatMap(([l],i)=>l===ai?[i]:[])??[]
 const old=prev&&note?broadcast(prev.a,prev.b)?.out:undefined
 useElementary(['arrays','broadcast','reduce','broadcast'][page],page===3?undefined:<>
  {note&&<p>{note.what} {note.where} {note.why} {note.fixed}</p>}
  {page===0?<>Shape {shapeText(a.shape)}. {name} holds {a.data[k]}. {rank>0?'Read the address from left to right, starting at zero for each direction.':'A single value needs no address.'}</>:
   !y?'These sizes do not fit. Match from the right. Each pair must agree or include a one.':
   page===2?<>{dim===null?'Gather every cell.':'Gather cells along the '+names[dim]+' direction. Hold the other positions still.'}
    <div className="tiny-cells">{members.map(m=><span key={m} data-on={m===cell}>Y{slot(y,m)} = {y.data[m]}</span>)}</div>
    {op} · {operation}{op==='mean'?' then divide by '+parts.length:''} → {final}. Shape {shape} → {shapeText(red.out.shape)}. {keep?'Keep each combined direction at size one.':'One result per group replaces the combined directions.'}</>:
   <>{source==='b'?'Each lit box uses '+name+'. Changing that instruction reaches every lit box.':'Each lit answer uses '+name+'.'} Unlit answers use other entries.
    <div className="tiny-cells" style={sensorTable?{gridTemplateColumns:"repeat(3,minmax(0,1fr))"}:undefined}>{calc.pairs.map((_,m)=><span key={m} data-on={focus.includes(m)}>Y{slot(y,m)}<br/>{line(m)}</span>)}</div></>}
 </>)
 const scope=useScope(),stage=useStage(),setDeck=useContext(SetPractice)
 useLayoutEffect(()=>{if(scope)setDeck(['arrays','broadcast','reduce'][page])},[scope,page,setDeck])
 if(scope&&stage!==1){
  const objects=page===0,combine=page===2
  const output=objects?a:combine?red?.out:y
  if(!output)return <section><h2>Check the alignment first</h2><Align a={a} b={b}/><p>There is no output for these sizes. In Visualize, match each pair of trailing sizes or use a singleton.</p></section>
  const index=objects?k:combine?group:cell
  const quantity=objects?name:combine?op+slot(output,group):'Y'+slot(output,cell)
  const board=<Grid t={output} name={objects?'A':combine?'Result':'Y'} selected={index} active={objects?section?.ids:combine?[group]:focus}
   pick={i=>choose(combine?red.groups[i][0]:i,objects?'A':'b')}/>
  const axisText=dim===null?'all axes':'axis '+dim
  return <GuideScreens data={{
   title:objects?'Where is one reading stored?':combine?'What does one summary represent?':'Which readings share a correction?',
   intro:objects?'One number is a scalar. In a list, choose a position. In a table, choose a row and a column. A stack also needs a layer. Each position number is an index. Count from zero.':combine?'Imagine one row per day and one column per sensor. To get one reading per sensor, combine the days in each column. The direction you combine is the axis you reduce.':'A sensor reads 2 degrees too low. Add 2 to its whole column. A correction like this is an offset. Broadcasting lets us apply a list of offsets to every row.',
   why:objects?'Shape tells you which addresses exist before you look up a measurement.':combine?'Choose the group before you choose the statistic. One total per sensor answers a different question from one total per time.':'Compare shapes from the right. Equal sizes match. A size of 1 or a missing position on the left lets the same value serve several readings.',
   entries:[['Input A',shapeText(a.shape)],...(objects?[]:[['Offsets b',b.data.join(', ')] as [string,string]]),['Shape',shapeText(output.shape)],[quantity,output.data[index]]],
   values:output.data,columns:output.shape.at(-1)||1,example:board,
   board:<>{board}{combine?<Grid name="Contributors" t={y} active={members} pick={i=>choose(i)}/>:!objects&&<div className="vm-equation">
   <button aria-pressed={source==='A'} onClick={()=>choose(cell,'A')}>A{slot(a,ai)} = {a.data[ai]}</button>
   <button aria-pressed={source==='b'} onClick={()=>choose(cell,'b')}>+ b{slot(b,bi)} = {b.data[bi]}</button></div>}</>,
   steps:objects?['Shape '+shapeText(a.shape)+' has '+rank+' axes.',rank?a.shape.join(' × ')+' = '+a.data.length+' values.':'One value, no axes.',quantity+' = '+a.data[k]+(section?' · fixing axis '+ax+' gives '+shapeText(section.out.shape):'')]:
   combine?['Combine '+axisText+' of '+shape+'.',operation,op==='mean'?'Divide the sum by '+parts.length+' to get '+final:quantity+' = '+final,'Output shape '+shapeText(output.shape)+(keep?' · reduced axes stay at length one.':'.')]:
   ['Match '+shapeText(a.shape)+' and '+shapeText(b.shape)+' → '+shape+'.',quantity+' = A'+slot(a,ai)+' + b'+slot(b,bi),line(cell),'This offset contributes to '+touched.length+' output cells.'],
   impact:objects?'Changing one reading preserves its address.':combine?'The grouping fixes the output shape. Changing the statistic keeps the same groups.':'Adding 1 to the selected offset increases each linked output by 1. Other offsets stay fixed.',
   task:objects?{question:'In a stack indexed [day, row, sensor], where is the first day, second row and third sensor?',choices:['[1, 2, 3]','[0, 1, 2]','[2, 1, 0]'],answer:1,why:'Each count starts at zero. The day comes first.',hint:'Subtract one from each position and keep the order.'}:
   combine?{question:'Rows are days and columns are sensors. Which mean gives one result per sensor?',choices:['Mean over axis 0','Mean over axis 1','Mean over all cells'],answer:0,why:'We combine day 0 and day 1 for each sensor. That removes the day axis, axis 0. Each sensor still has its own result.',hint:'Which axis counts the days you want to combine?'}:
   {question:'A two-day log has three sensor columns. Apply +2, 0 and −1 respectively to both days. Choose the offset.',choices:['One scalar 2','A column [2, 0, −1]ᵀ','One vector [2, 0, −1]'],answer:2,why:'Three offsets line up with three columns and repeat across the two days.',hint:'Each row needs three corrections. A column of three numbers has shape (3, 1). Its first size would need to match the two days.'}
  }}/>
 }
 const problem=[
 'How many addresses do we need to locate one reading? Select a number, then follow its position.',
 'Two readings from each of three sensors need a correction. Predict which entries share the same correction.',
 'What should one summary stand for? Keep one total per sensor, or one per reading time.',
 'Transfer the rule to a new table before using code.'
 ]
 return <section className="vm" aria-label="Array workbench">
 <div className="vm-top"><strong>Array workbench</strong><Options label="Investigation" items={scope?steps.slice(0,3):steps} current={page} onPick={go}/>
 <button disabled={models.length===1} onClick={()=>reset()}>Undo edit</button><button onClick={()=>{reset(sensor());method('sum');retain(false);rotate(false)}}>Reset example</button></div>
 {!scope&&<p className="vm-aim">{page>0&&page<3&&!sensorTable?'Custom arrays · follow the positions that line up from the right.':problem[page]}</p>}
 {page===3?<ArrayTask/>:<>
 {page===0&&<Options label="Array kind" items={kinds} current={rank} onPick={i=>reshape('a',presets[i])}/>}
 <details open={scope?undefined:true} className="s53-settings"><summary>Examples & shapes</summary>
 {sensorTable&&page===1&&<details><summary>Predict before editing · b[1] goes up by 5</summary>
 <Options label="Prediction" items={['One row','Second column','Every entry']} current={guess} onPick={predict}/>
 {guess>=0&&<p role="status">{guess===1?'Yes. The second column uses index 1 in every row.':guess===0?'Rows index times. The last axis indexes sensors.':'One shared scalar would reach every entry. This vector has three distinct positions.'} Select b[1] and try the edit.</p>}</details>}
 {page!==0&&<>
 <div className="vm-play"><label>Example<select aria-label="Example" value="" onChange={e=>{
 const s=[[],[3],[2,3],[2,1],[2],[1,3],[2,1,1]][+e.target.value]
 const a=tensor(+e.target.value===6?[2,2,3]:[2,3])
 reset({a,b:tensor(s,indices(size(s)).map(i=>10*(i+1)))})
 }}><option value="" disabled>Choose another…</option>{['One scalar','Per sensor','Per cell','Per row','Mismatch','Singleton row','3D · per layer'].map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label>
 {page===2&&y&&<><select aria-label="Reduction" value={op} onChange={e=>summarize(dim,e.target.value as Op,keep)}>{operations.map(v=><option key={v}>{v}</option>)}</select>
 <label><input type="checkbox" checked={keep} onChange={e=>summarize(dim,op,e.target.checked)}/>Keep dimensions</label></>}
 </div></>}
 <details><summary>Build shapes · edit axis lengths</summary>
 <p>Choose one to four positions per axis. Changing the count keeps the available prefix, then fills new positions with example values.</p>
 <Shape name="A" t={a} set={s=>reshape('a',s)}/>{page>0&&<Shape name="b" t={b} set={s=>reshape('b',s)}/>}</details>
 </details>
 {page>0&&!calc?<div className="vm-split"><div><Grid name="A" t={a} pick={i=>{go(0);select(i)}}/><Grid name="b" t={b} selected={Math.min(pos,b.data.length-1)} pick={select}/><p>Selecting a different correction cannot fix mismatched lengths. Change the shape.</p></div>
 <div className="vm-side" role="alert"><h3>These sizes cannot share an address</h3><Align a={a} b={b}/>
 {alignment(a.shape,b.shape).map((v,i)=>!v.valid&&<p key={i}>Axis {i} pairs {v.left} positions with {v.right}. Neither size is one. A length-{v.right} axis cannot supply exactly one value to each of {v.left} positions.</p>)}
 <p>Match from the right. A missing axis behaves like length one. A single value along an axis can serve every position.</p>
 <Help start="Shape"/>
 {a.shape.length===2&&b.shape.length===1&&b.data.length===a.shape[0]&&<div className="compare-math">
 <div><strong>As a list {shapeText(b.shape)}</strong>Last size {b.data.length} conflicts with {a.shape[1]} columns.</div>
 <div><strong>As a column ({b.data.length}, 1)</strong>Same values. Share one across the columns of each row.</div></div>}
 {a.shape.length===2&&b.shape.length===1&&b.data.length===a.shape[0]&&<button onClick={()=>reshape('b',[b.data.length,1])}>Keep values · reshape to a column</button>}
 <button onClick={()=>reshape('b',[a.shape.at(-1)])}>Match last axis</button>
 <button onClick={()=>reshape('b',[])}>One shared value</button></div></div>:
 <div className="vm-split"><div className="vm-board">
 {page===0&&<>
 {rank===3&&<><button aria-pressed={three} onClick={()=>rotate(!three)}>3D view</button>{three&&<Stack t={a} selected={k} pick={i=>choose(i)} axis={ax}/>}</>}
 <Grid t={a} name="A" selected={k} pick={i=>choose(i)} axis={ax} active={section?.ids} old={note?prev?.a:undefined}/>
 <Edit label={name} value={a.data[k]} change={change}/>
 {section&&<>
 <h4>Fix one index to extract a slice</h4>
 <Options label="Slice axis" items={axisNames(a.shape).map((n,i)=>n+' · '+i)} current={ax} onPick={fix}/>
 <Options label="Fixed index" items={indices(a.shape[ax]).map(i=>axisNames(a.shape)[ax]+' '+i)} current={x[ax]} onPick={v=>choose(offset(a.shape,x.map((n,i)=>i===ax?v:n)))}/>
 <Grid t={section.out} name="Slice" selected={section.ids.indexOf(k)} pick={i=>choose(section.ids[i])}/>
 </>}
 </>}
 {page===1&&<>
 <Grid name="b" t={b} selected={bi} active={[bi]} pick={j=>choose(calc.pairs.findIndex(pair=>pair[1]===j),'b')}/>
 <Grid name="A" t={a} active={focus.map(i=>calc.pairs[i][0])} selected={ai} pick={j=>choose(calc.pairs.findIndex(pair=>pair[0]===j))}/>
 <Grid name="Y" t={y} selected={cell} active={focus} pick={i=>choose(i,'b')} old={old} inside={i=>line(i).split(' =')[0]}/>
 {!scope&&<Edit label={name} value={current.data[selected]} change={change}/>}
 <Play at={cell} total={y.data.length} seek={i=>choose(i,'b')}/>
 </>}
 {page===2&&<>
 <Options label="Reduce axis" items={[...names.map((n,i)=>'Axis '+i+' · '+n),'All axes']} current={dim??names.length} onPick={i=>summarize(i===names.length?null:i,op,keep)}/>
 <Grid name="Y" t={y} selected={cell} active={members} axis={dim??undefined} pick={i=>choose(i)}/>
 <Grid name="Result" t={red.out} selected={group} pick={i=>choose(red.groups[i][0])}/>
 <Play at={group*members.length+members.indexOf(cell)} total={y.data.length} seek={i=>select(red.groups.flat()[i])}/>
 <p>Each highlighted group feeds one result. Step through its members, then watch the group move.</p>
 <div className="vm-result">Running {op} · {fmtCell(aggregate(parts.slice(0,members.indexOf(cell)+1),op))} after {members.indexOf(cell)+1} of {members.length}</div>
 </>}
 </div>
 <div className="vm-side">
 {scope&&page===1&&<Edit label={name} value={current.data[selected]} change={change}/>}
 <ChangeNote value={note}/>
 <Options label="Explanation" items={levels} current={level} onPick={explain}/>
 {page===0&&<>
 <h3>{kinds[rank]} · {shapeText(a.shape)}</h3>
 <p>{['One value needs no position. Its shape has no sizes inside the parentheses.','A list has one direction to count along. Its first position is 0. The comma marks a one-axis shape.','Rows run across. Count down for the row index, then across for the column index. Both start at 0.','Think of daily tables. Choose a day, then a row on that day, then a column.'][rank]}</p>
 <div className="vm-equation"><button onClick={()=>choose(k)}>{name} = {a.data[k]}</button>{x.map((v,i)=><button key={i} aria-pressed={ax===i} onClick={()=>fix(i)}>{axisNames(a.shape)[i]} {v}</button>)}</div>
 <Lens label={name} value={a.data[k]} shape={a.shape} help={(['Scalar','Vector','Matrix','Tensor'] as const)[rank]}>
 {rank} {rank===1?'axis':'axes'} · {a.data.length} {a.data.length===1?'value':'values'} · {rank?'sizes '+a.shape.join(' × '):'one number'}.
 {rank?' Selecting a different address changes what you read. Editing the value leaves its address fixed.':' One shared correction needs no position.'}</Lens>
 <details><summary>Compare the number of addresses</summary>
 <div className="compare-math">{presets.map((s,i)=><div key={i}><strong>{kinds[i]} · {shapeText(s)}</strong>
 {size(s)} {i?'entries':'entry'} · {i} {i===1?'index':'indices'}
 <div className="lens-shapes">{indices(s[0]&&s.length===3?s[0]:1).map(l=><div key={l} style={{gridTemplateColumns:'repeat('+(s.at(-1)??1)+', 14px)'}}>{indices((s.at(-1)??1)*(s.at(-2)??1)).map(j=><i key={j}/>)}</div>)}</div>
 {i===3?'Two layers':i===2?'One table':i?'One list':'One value'}</div>)}</div>
 <Help start="Index"/> <Help start="Dimension"/></details>
 <details><summary>Shape, index or rank?</summary><p>An axis is a direction of counting. The shape {shapeText(a.shape)} lists its sizes. Array rank counts those sizes. An index picks a position, starting at zero. {rank?'The highlighted address is '+name+'.':'A scalar needs no index and therefore has zero axes.'}</p></details>
 {section&&<p>Hold {axisNames(a.shape)[ax]} {x[ax]} fixed. The remaining positions have shape {shapeText(section.out.shape)}. A colon means keep every position on that axis.</p>}
 <p>{['The outline locates one value. Shading selects all values sharing the fixed index.','An axis is a direction of indexing. Shape lists how many choices each axis has. An index selects one of those choices.','Number of values = '+(a.shape.join(' × ')||'1')+' = '+a.data.length+'. '+x.map((v,i)=>'Axis '+i+' allows 0 through '+(a.shape[i]-1)+'.').join(' '),'Array rank (ndim) counts axes. A numerical tensor here means an array. Matrix rank instead counts independent columns.'][level]}</p>
 </>}
 {page===1&&<>
 {!scope&&<h3>Which correction applies?</h3>}
 <div className="vm-equation">{(['A','b'] as const).map((v,i)=><button key={v} aria-pressed={source===v} onClick={()=>choose(cell,v)}>{i?'+ b'+slot(b,bi):'A'+slot(a,ai)}</button>)}<button onClick={()=>choose(cell,'b')}>= Y{slot(y,cell)}</button></div>
 <Lens label={name} value={current.data[selected]} shape={current.shape} help={source==='b'?'Shape':'Index'}>
 <strong className="vm-result">{line(cell)}</strong>
 {source==='A'?'Reading':'Correction'} {name} contributes to {focus.length} {focus.length===1?'output':'outputs'}. A unit edit adds one to each.
 </Lens>
 <p>{sensorTable?'Each row is one time. Sensor '+bi+' always uses b['+bi+']. The other columns have their own offsets.':'Every matching position uses the same source index. Singleton axes always read index 0.'}</p>
 <Align a={a} b={b}/>
 <p>{['Line up the last sizes first. A dash means that axis is missing. Follow one correction through the highlighted cells.','Equal lengths pair one to one. A length of one or a missing size lets the same entry be reused. This rule does not require copied arrays.',focus.map(i=>'Y'+slot(y,i)+' = '+line(i)).join(' · '),'Y = A + b has shape '+shape+'. At each output index, drop missing leading axes and replace coordinates on singleton axes with zero to read each operand.'][level]}</p>
 <details><summary>Shared correction or separate entries?</summary>
 <div className="compare-math">
 <div><strong>Shared · b{shapeText(b.shape)}</strong>Editing b{slot(b,bi)} changes {touched.length} of {y.data.length} results. The address can repeat.</div>
 <div><strong>Full table · {shape}</strong>Give each position its own correction. Editing only the entry at {slot(y,cell)||'the scalar'} changes one result.</div></div>
 <p>The additions can agree initially. {touched.length>1?'The edits reveal the difference.':'This correction is already used once.'} No physical copies are required for broadcasting.</p>
 </details>
 </>}
 {page===2&&<>
 <Lens label={'Result'+slot(red.out,group)} value={final} shape={red.out.shape} help="Axis">
 {shape} → {shapeText(red.out.shape)} · {op} of {members.length} {members.length===1?'entry':'entries'}.
 {op==='mean'?' Each contributes its value divided by '+members.length+'.':op==='sum'?' A unit increase here raises the selected sum by one.':' An edit matters only if it changes the extreme value.'}</Lens>
 {y.shape.length===2&&<details><summary>Compare both axes on this table</summary>
 <div className="compare-math">{[0,1].map(d=>{
 const r=reduce(y,d,op,keep),j=r.groups.findIndex(ids=>ids.includes(cell))
 return <div key={d}><strong>Axis {d} · {d?'across':'down'}</strong>
 {r.groups[j].map(i=>y.data[i]).join(', ')} → {fmtCell(r.out.data[j])}
 <small>One per {d?'row':'column'} · {shapeText(r.out.shape)}</small>
 <button onClick={()=>summarize(d,op,keep)}>Trace axis {d}</button></div>
 })}</div>
 <p>Both groups include Y{slot(y,cell)}. The axis names the direction combined, not the one left over.</p></details>}
 <p>{dim===null?'Combine every reading.':'Combine across the '+names[dim]+' axis. '+(names.length===1?'One result covers the list.':'Keep each '+names.filter((_,i)=>i!==dim).join(' and ')+' position separate.')}
 {keep?' Reduced axes keep a length of one.':' Each reduced axis disappears.'}</p>
 <div className="vm-equation">{members.map(i=><button key={i} aria-pressed={i===cell} onClick={()=>select(i)}>Y{slot(y,i)} · {y.data[i]}</button>)}</div>
 <strong className="vm-result">{op==='mean'?'('+operation+') ÷ '+parts.length:operation} = {final}</strong>
 <p>{['Tap a result to light up every reading that contributes. Follow the outline within that group.',{sum:'Accumulate the total of this group.',mean:'Share the total equally among the readings.',min:'Keep the lowest value in this group.',max:'Keep the highest value in this group.'}[op],'Through the selected cell, '+op+' so far = '+fmtCell(aggregate(parts.slice(0,members.indexOf(cell)+1),op))+'.','R'+slot(red.out,group)+' = '+op+' over '+(dim===null?'all indices':'index '+names[dim])+'. Only indices outside the reduced axes can vary across outputs.'][level]}</p>
 {sensorTable&&<p>{dim===0?'One summary per sensor over time.':dim===1?'One summary per time across sensors.':'One summary of the whole table.'} A mean keeps the scale of a reading. A sum depends on how many readings you took.</p>}
 </>}
 <details><summary>NumPy and JAX · this operation</summary>
 <pre>{'import numpy as np\nA = '+py(a)+(page===0?'\nprint(A'+(rank?'['+x.map((v,i)=>i===ax?v:':').join(', ')+']':'')+')':'\nb = '+py(b)+'\nY = A + b\nprint('+(page===1?'Y':'np.'+op+'(Y, axis='+(dim??'None')+', keepdims='+(keep?'True':'False')+')')+')')}</pre>
 <p>For JAX replace the import with <code>import jax.numpy as np</code>. These are equivalent array operations. The visual model runs in your browser.</p></details>
 <button className="vm-primary" onClick={()=>go(page+1)}>Next · {steps[page+1]} →</button>
 </div></div>}
 </>}
   {!scope&&<p><a href={'#/challenge?set='+['arrays','broadcast','reduce','broadcast'][page]}>Practice {['shapes and slices','broadcasting','reductions','array calibration'][page]} →</a></p>}
 </section>
}

function ArrayTask(){
 const [marked,mark]=useDraft<number[]>('ArrayBench.marked',[]),[picked,choose]=useDraft('ArrayBench.picked',0),[axis,set]=useDraft('ArrayTask.axis',-1),[checked,check]=useDraft('ArrayBench.checked',false)
 const a=tensor([3,2],[4,6,3,5,7,8])
 const shapes=[[3],[2],[3,1],[1,1]],b=tensor(shapes[picked],indices(size(shapes[picked])).map(i=>i+1))
 const calc=broadcast(a,b)
 const match=marked.length===2&&marked.includes(2)&&marked.includes(3)
 const message=!calc?'A length-three vector aligns with two columns. Give the three row values their own axis and a single column.':
 picked!==2?'The shape fits, but '+(picked===1?'each machine gets a correction instead of each day.':'all days share one correction.'):
 !match?'The middle day is row 1. Find every machine measured on that day.':
 axis!==0?'Keep the two machines separate. Combine the three days, so the result needs two entries.':''
 return <div className="vm-split"><div>
 <h3>Repair a factory log</h3><p>Rows are days. Columns are machines. A clock undercounted both machines by 1, 2 and 3 minutes on successive days.</p>
 <p>Choose the shape for one adjustment per day. Mark just the readings that receive +2.</p>
 <Options label="Correction shape" items={shapes.map(shapeText)} current={picked} onPick={i=>{choose(i);check(false)}}/>
 <Grid name="Minutes" t={a} active={marked} pick={i=>{mark(marked.includes(i)?marked.filter(j=>i!==j):[...marked,i]);check(false)}}/>
 <p>Which sum produces one subtotal for each machine from these three days?</p>
 <Options label="Subtotal axis" items={['Axis 0','Axis 1','All']} current={axis} onPick={i=>{set(i);check(false)}}/>
 <button className="vm-primary" onClick={()=>check(true)}>Check model</button></div>
 <div className="vm-side"><h3>Test your reasoning</h3>
 <p role="status">{!checked?'Think about which positions must share a clock correction. Decide which labels should survive the sum.':message||'Correct. Both machines use the day’s correction. Summing down each column gives '+reduce(calc.out,0,'sum').out.data.join(' and ')+' minutes.'}</p>
 {checked&&calc&&<Grid name="Your corrected log" t={calc.out} active={calc.pairs.flatMap(([,j],i)=>b.data[j]===2?[i]:[])} pick={i=>{mark([i]);check(false)}}/>}
 </div></div>
}
