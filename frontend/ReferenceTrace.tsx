import {Concept,Help,Lens,usePrior} from './MathLens'
import {ChangeNote} from './VisualMath'

type Run={lesson:string,config:Record<string,any>,stats:Record<string,any>}
const f=(v:any):string=>typeof v==='number'?Number(v.toPrecision(6)).toString():Array.isArray(v)?'['+v.map(f).join(', ')+']':String(v)
type Report=[Concept,string,string,string,string]
export function referenceReport({lesson,config:c,stats:s}:Run):Report|undefined{
 const {x,y,gain,bias,p,n,hit}=c
 switch(lesson){
 case 'functions':return ['Function','Height '+f(s['f(x)']),gain+' × '+x+' + '+bias+'. Gain sets the cost per unit. Bias shifts every quote by the same fee.','The price rule stays linear in distance.','Compare the quote at zero distance with one extra mile.']
 case 'vectors':return ['Dot product','Bill $'+f(s['Dot product']),x+' × '+gain+' + '+y+' × '+c.w2+'. Only matched pairs contribute to each item cost.','The first quantity always pairs with the first price.','A higher price can lower the bill when its quantity represents a return.']
 case 'matrices':return ['Matrix','Output '+f(s['A times v']),'Each output uses one row. First '+c.a+' × '+x+' + '+c.b+' × '+y+', then '+c.c+' × '+x+' + '+c.d+' × '+y+'.','Each coordinate still uses the same two inputs.','Changing one matrix row affects only its coordinate in Av. Changing one input can affect both.']
 case 'transform':return ['Matrix','Signed area factor '+f(s['Signed determinant']),c.a+' × '+c.d+' − '+c.b+' × '+c.c+'. The sign measures orientation. Translation by '+bias+' does not enter this product.','The source triangle is fixed.','Zero flattens the drawing. A negative sign reverses its orientation.']
 case 'exponential':return ['Function','Weight '+f(s.Weight),'exp('+x+') multiplies by e for each unit step. Taking its natural log recovers '+f(s['Recovered input'])+'.','All weights remain positive.','Compare equal input steps to see equal ratios rather than equal differences.']
 case 'tangent':return ['Function','Height '+f(s.Value)+' · slope '+f(s.Derivative),'Squaring '+gain+' × '+x+' gives the height. Slope = 2 × '+gain+'² × '+x+'.','The minimum value stays zero.','Reversing the sign of gain preserves height and slope. Reversing x flips only the slope.']
 case 'direction':return ['Gradient','Gradient '+f(s.Gradient),'At ('+x+', '+y+'), the two slopes are 2 × '+x+' and 4 × '+y+'.','The vertical squared error still costs twice as much.','Compare these rates before choosing which coordinate to adjust.']
 case 'arrays':return ['Index','Entry '+c.index+' = '+f(s['Selected value']),'Replace the original '+c.index+' with '+gain+' at index '+c.index+'. Difference '+f(gain-c.index)+'.','The original list and its shape (6,) stay fixed.','Changing the index returns the former position to its original value in the next run.']
 case 'broadcast':return ['Axis','Row totals '+f(s['Row reduction']),'Every row gets '+gain+' + '+bias+' extra. Grand total = 15 + 3 × ('+gain+' + '+bias+') = '+f(s.Total)+'.','The three input rows stay fixed.','Opposite changes can cancel in every total while individual prices change.']
 case 'autodiff':return ['Gradient','Automatic slope '+f(s['Automatic slope'])+' · finite '+f(s['Finite difference']),'For x³ − 2x, the slope is 3 × ('+x+')² − 2. Only the numerical comparison uses step '+c.delta+'.','The underlying function is fixed.','A smaller step reduces curvature error until subtraction loses precision.']
 case 'compiled':return ['Shape','Sum '+f(s['Sum of squares'])+' · warm median '+f(s['Repeat median ms'])+' ms','Add '+c.size+' squared sine values at gain '+gain+'. A new shape can require a different compiled program.','Each measured batch reuses one executable.','The warm median excludes setup. Scheduling noise can change timings even for identical inputs.']
 case 'keys':return ['Distribution','First draw '+f(s['First draw'])+' · replay gap '+f(s['Replay max error']),'Seed '+c.seed+' determines the random stream. Scale '+c.noise+' multiplies the normal draws.','The replay in each run uses the same key and shape as its original.','A different seed tests another realization. A new noise scale changes the distribution.']
 case 'batches':return ['Axis','Mean fraction '+f(s['Mean fraction'])+' · maximum gap '+f(s['Maximum gap']),'Compare 16 draws per row to '+p+', then average across '+n+' rows. A threshold only changes a vote when it crosses a draw.','Both methods receive identical inputs within this run.','Agreement checks the batch operation. A larger sample does not guarantee a closer individual estimate.']
 case 'uniform':return ['Distribution','Height '+f(s.Density)+' · sample mean '+f(s['Sample mean']),'Spread one unit of probability over width '+c.limit+'. Height is 1 / '+c.limit+'. Exact mean '+f(s['Expected value'])+'.','The area remains one.','The histogram fluctuates with sampling. A density above one is possible over a narrow interval.']
 case 'rain':return ['Expected value','Mean '+f(s['Expected heads'])+' heads · sample '+f(s['Sample mean']),c.days+' flips × '+p+' per flip. Variance '+f(s['Variance (heads²)'])+' uses p(1−p), largest at one half for fixed flips.','The model assumes independent flips.','Changing trial count affects sampling precision but leaves the exact mean alone.']
 case 'dice':return ['Expected value','Mean face '+f(s['Expected face'])+' · sample '+f(s['Average face']),'Faces 1 to 5 share the remaining mass equally and average 3. The full mean is 3 × (1 − '+p+') + 6 × '+p+'.','Possible faces stay fixed.','The expected face can lie between faces. Trial averages vary around it.']
 case 'moments':return ['Covariance','Model covariance '+f(s['Expected covariance'])+' · sample correlation '+f(s.Correlation),'Multiply X scale '+c.noise+' by shared correlation '+c.rho+'. Shifting X by '+bias+' moves its mean but cancels in centered differences.','Y keeps unit population variance.','At fixed correlation a new scale changes covariance. Sample correlation can fluctuate around its population value.']
 case 'conditional':return ['Conditional probability','Report probability '+f(s['Sensor marginal']),p+' × '+hit+' + (1 − '+p+') × '+c.false+'. Combine true reports and false reports.','These are two mutually exclusive routes to a report.','This total is the denominator for finding the source after a report. Sample counts can vary.']
 case 'bayes':return ['Likelihood','Posterior '+f(s.Posterior)+' · matched '+s['Matched trials']+' of '+n,'Multiply prior fault mass '+p+' by '+f(c.alert?hit:1-hit)+' raised to '+c.repeats+'. Normalize against the working branch with likelihood '+f(c.alert?c.false:1-c.false)+'.','Repeated observations are assumed independent given the device state.','Rare report sequences can leave few sampled matches. Repeating a copied report would overstate its evidence.']
 }
}

export function ReferenceTrace({run,pending}:{run?:Run,pending:boolean}){
 const report=run&&referenceReport(run)
 const current=report?{config:run.config,metric:report[1]}:undefined
 const before=usePrior(current)
 if(!current||!report||pending)return null
 const keys=before?Object.keys(current.config).filter(k=>current.config[k]!==before.config[k]):[]
 if(!before||!keys.length)return null
 const [help,metric,why,fixed,next]=report
 return <div className="reference-trace"><ChangeNote value={{
  what:keys.map(k=>k+' '+f(before.config[k])+' → '+f(current.config[k])).join(' · '),
  where:before.metric+' → '+metric+'. '+(keys.length>1?'Several inputs changed together. Compare one at a time to separate their effects.':''),
  why,fixed,next
 }}/><Help start={help}/></div>
}

const charts=['rain','dice','uniform','conditional','bayes','tangent','autodiff','arrays','broadcast','keys','batches','compiled','exponential','moments']
export const hasPointLesson=(id:string)=>charts.includes(id)
export function PointTrace({p,r,index,point,pick}:{p:{x:(string|number)[],series:Record<string,number[]>},r:Run,index:number,point:number,pick:(i:number)=>void}){
 const report=referenceReport(r)
 if(!report||!p.x.length)return null
 const j=Math.min(point,p.x.length-1),x=p.x[j],s=p.series,c=r.config
 const data=Object.keys(s).map(k=>k+' '+f(s[k][j])).join(' · ')
 let detail=report[2]
 if(r.lesson==='dice'||(r.lesson==='rain'&&index===0))detail='This outcome contributes '+x+' × '+f(s.Theory[j])+' = '+f(+x*s.Theory[j])+' to the model mean. The sample share comes from actual simulated counts.'
 if(r.lesson==='rain'&&index===1)detail='Add every probability from zero through '+x+' heads. This includes exactly '+x+'.'
 if(r.lesson==='rain'&&index===2)detail='After '+x+' trials, divide the total heads by '+(+x*c.days)+' flips. The theoretical fraction stays '+c.p+'.'
 if(r.lesson==='moments')detail='This paired observation contributes ('+f(x)+' − '+f(c.bias)+') × '+f(s.Y[j])+' to the sum of population-centered products. The sample covariance instead uses sample means.'
 if(r.lesson==='tangent')detail='At '+f(x)+' the curve has height '+f(s.Curve[j])+'. The tangent extends the local slope at '+c.x+' to this position.'
 if(r.lesson==='autodiff')detail='At this point the exact derivative uses 3 × ('+f(x)+')² − 2. Compare the finite approximation with automatic differentiation.'
 if(r.lesson==='arrays')detail='Position '+j+(c.index===j?' receives the replacement.':' keeps its original value. The replacement is at position '+c.index+'.')
 if(r.lesson==='broadcast')detail='Row '+j+' · '+f(s.Left[j])+' + '+f(s.Right[j])+' ≈ '+f(s.Sum[j])+'. Each column uses its own offset.'
 if(r.lesson==='uniform')detail=index?'The continuous model collects probability '+f(+x/c.limit)+' through this upper bound.':'This bin contributes height × width ≈ '+f(s.Density[j]*c.limit/20)+' of the sampled mass.'
 if(r.lesson==='conditional')detail=['Source and signal','Source without signal','False signal','Neither'][j]+'. Multiply '+f(j<2?c.p:1-c.p)+' by '+f([c.hit,1-c.hit,c.false,1-c.false][j])+' for its joint share.'
 if(r.lesson==='bayes')detail=index?'The expected count is '+c.n+' times this joint probability. Observations can differ.':'Update for '+x+' matching reports. Zero reports keeps the prior.'
 if(r.lesson==='exponential')detail='exp('+f(x)+') ≈ '+f(s.Exponential[j])+'. Compare this height with the horizontal line for the chosen input.'
 return <div className="plot-trace"><label>Inspect point {j+1} of {p.x.length}
 <input aria-label="Inspect plotted point" type="range" min={0} max={p.x.length-1} value={j} onChange={e=>pick(+e.target.value)}/></label>
 <Lens label={'x = '+f(x)} value={data} help={report[0]}>{detail}</Lens></div>
}
