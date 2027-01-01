import React,{useState as state,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {HashRouter,useLocation} from 'react-router-dom'
import {modules} from './course'
import {workshops} from './workshops'
import {syncAcademy} from './shelf'
import {api} from './client'
// Shared workshop layout must precede tablet overrides even on a cold lazy route.
import './vector.css'
import './guide.css'
import './style.css'
import './theme.css'
import './journey.css'
const Lesson=React.lazy(()=>import('./ReferenceLesson').then(m=>({default:m.Lesson})))
const Workshop=React.lazy(()=>import('./Workshop').then(m=>({default:m.Workshop})))
const Probability=React.lazy(()=>import('./Probability').then(m=>({default:m.Probability})))
const Monte=React.lazy(()=>import('./Monte').then(m=>({default:m.Monte})))
const Bayes=React.lazy(()=>import('./Bayes').then(m=>({default:m.Bayes})))
const Markov=React.lazy(()=>import('./Markov').then(m=>({default:m.Markov})))
const VectorLab=React.lazy(()=>import('./VectorLab').then(m=>({default:m.VectorLab})))
const glossary={
 'Dot product':'The dot between two lists tells you to multiply matching numbers and then add those products. [2,3] · [4,5] gives 2 × 4 + 3 × 5 = 23.',
 Product:'The result of multiplication. In 2 × 3 = 6, the product is 6.',
 Weight:'A number that tells us how much an input counts. In a bill it can be an item price. In a probability model divide each weight by the sum of all weights to get chances.',
 Vector:'Numbers in a specific order. In [3,2] the first entry is 3 and the second is 2.',
 Matrix:'Numbers arranged in rows across and columns down. A cell is where a row and column meet.',
 Subscript:'A small label below a letter. In w₂ the 2 picks the second weight when counting from one.',
 Superscript:'A small label above a number or letter. In x² it means multiply x by itself. On a matrix T means transpose, exchanging rows and columns.',
 'Square root':'The nonnegative number that multiplies by itself to give the starting value. The square root of 25 is 5.',
 'Absolute value':'Distance from zero. Both −3 and 3 are three units from zero.',
 'Variable':'A name for a quantity that can take different values. A constant stays fixed.',
 'Function':'A rule that gives one result for each allowed input.',
 'Average':'Add the values and divide by the number of values. The average of 2 and 6 is 8 ÷ 2 = 4.',
 'Random variable':'A number determined by a chance outcome, such as the count of heads.',
 'Distribution':'A description of possible values and how likely different values or ranges are.',
 'Gaussian':'A bell-shaped distribution. Its mean sets the center and its standard deviation sets the width.',
 'Trial':'One attempt. Repeating trials gives a sample of outcomes.',
 'Simulation':'A calculation that copies the rules of a situation to explore what might happen.',
 'Stochastic':'Involving chance. One run can give a different outcome from the next.',
 'Derivative':'The rate at which a result changes near one input. On a graph it is the slope at that point.',
 'Integral':'A total made by adding many small pieces, such as areas under a curve.',
 'Logarithm':'The power needed to obtain a number. With base 2, the logarithm of 8 is 3 because 2 × 2 × 2 = 8.',
 'Sigmoid':'An S-shaped rule that turns a score into a probability. Zero gives one half.',
 'Logit':'The natural logarithm of the odds. Positive values mean success is more likely than failure.',
 'Odds':'Compare the chance of success with the chance of failure. Odds of 3 to 1 mean 3 chances in 4.',
 'Histogram':'Bars group values into intervals so you can see where the observations collect.',
 'Percentile':'A cutoff in an ordered set. About 90% of readings lie at or below the 90th percentile.',
 'Scalar':'A single number. The sum of a list is a scalar.',
 'Gate':'One rule in a circuit. A random gate chooses an action using a probability.',
 'Bit':'A value with two possibilities, 0 and 1.',
 'Likelihood':'Keep the observation fixed and compare explanations. A warning might occur on 80% of storm days and 10% of calm days. Those are likelihoods for this warning. We still need the usual storm rate to find the chance of a storm.',
 'Conditional':'Limited to cases meeting a condition. Read P(B∣A) as the chance of B among cases where A happened.',
 'Sample':'A set of results from draws or observations. A measured fraction may differ from the true chance.',
 'Frequency':'How often something happened. If 7 of 10 trips were late, the count is 7 and the relative frequency is 7/10.',
 'Estimate':'A number we use as our best guess. A late share of 7/10 gives an estimate of the chance of being late next time.',
 'Confidence interval':'A range built from a sample. Under the stated assumptions, a 95% method covers the true value in about 95 of 100 repeats over the long run.',
 'Standard error':'How much an estimate would typically vary across fresh samples of the same size. It measures the spread of estimates.',
 'Bias':'How far the average estimate sits above or below the truth. A scale that reads 2 kg high on average has bias +2 kg. In a formula like mx + b, bias can also mean the added constant b.',
 'Parameter':'A number that sets a rule, such as a coin’s chance of heads. We may choose it or estimate it from data.',
 'State':'The situation we record at one step. For example, a lamp has two states, off and on.',
 'Covariance':'Average the products of two readings’ differences from their own means. A positive result means they tend to be above average together or below average together.',
 'Autocorrelation':'How closely a sequence follows a copy of itself shifted in time. At lag 1, compare each reading with the previous one.',
 'Sampling':'Take observations or draw possible outcomes from a model. The resulting collection is a sample.',
 'Array':'Numbers stored in order. A list has one direction to count along. A table has two, rows and columns.',
 'Tensor':'In array code, a collection of numbers with a shape. A stack of 3 tables with 2 rows and 5 columns has shape (3, 2, 5).',
 'Vectorization':'Apply the same rule to many inputs together. Doubling [2, 3] gives [4, 6].',
 'JIT':'Just-in-time compilation. Build a version of a calculation the device can run, then reuse it for matching inputs. The first call can take longer.',
 'Theory':'A prediction calculated from the model, such as the chance of heads on a fair coin.',
 Probability:'A chance on a scale from 0 (impossible) to 1 (certain). A probability of 0.3 means 30%.',Seed:'A starting number that lets you replay a random sequence.',Mean:'The balance point or long-run average.',Variance:'Average squared distance from the mean.',SD:'Standard deviation, the square root of variance.',Kernel:'A rule assigning output probabilities to each input.',Prior:'Belief before using a reading.',Posterior:'Belief after using a reading.',Independent:'Learning one outcome leaves the chances of the other unchanged.',Correlation:'A score from −1 to 1 for how closely points follow a straight line. Negative means one reading tends to fall as the other rises. A curved pattern can score zero.',Gradient:'One slope per input. Each tells us how fast the output changes if we increase only that input a little.',Pbit:'A bit whose value is chosen by chance.',Pdit:'A random choice from a fixed list of labels.',Pmode:'A value on a continuous scale that can vary randomly.'}
import {Navigation} from './Navigation'
import './responsive.css'
import './tablet.css'
function LabPage({data}:any){
 const path=useLocation().pathname
 const key=path.slice(1,-4)
 if(workshops[key])return <Workshop key={key} id={key} data={data} request={api}/>
 if(path==='/probability-lab')return <Probability/>
 if(path==='/monte-lab')return <Monte/>
 if(path==='/bayes-lab')return <Bayes/>
 if(path==='/markov-lab')return <Markov/>
 return path==='/vector-lab'?<VectorLab/>:null
}
const Weather=React.lazy(()=>import('./Weather'))
const Explore=React.lazy(()=>import('./Explore'))
const Challenges=React.lazy(()=>import('./Challenges'))
const Studio=React.lazy(()=>import('./ModelStudio'))
const Equipment=React.lazy(()=>import('./PumpLab'))
const Learn=React.lazy(()=>import('./Learn'))
const Station=React.lazy(()=>import('./Station'))
function App(){
 const [data,set]=state<any>(),[progress,save]=state<any>({}),[saved,store]=state({}),[err,error]=state('')
 const route=useLocation(),path=route.pathname.slice(1)
 const refresh=()=>api('scenarios').then(store)
 useEffect(()=>{Promise.all([api('lessons').then(set),api('progress').then(save),refresh()]).catch(e=>error(String(e)))},[])
 const writes=React.useRef(Promise.resolve())
 const revision=React.useRef(0)
 function update(k,v){
  const bit=(progress[k]||0)^v
  const current=++revision.current
  save(prev=>({...prev,[k]:v}))
  writes.current=writes.current.then(async()=>{
   const response=await api('progress',k==='dark'?{dark:v}:{[k]:v,_bit:bit})
   if(current===revision.current&&response.value!=null)save(prev=>({...prev,[k]:response.value}))
  }).catch(e=>error(String(e)))
 }
 useEffect(()=>{
  if(!data?.sync)return
  const reload=()=>{
   const current=revision.current
   writes.current.then(()=>api('progress')).then(next=>{if(current===revision.current)save(next)}).catch(()=>{})
  }
  window.addEventListener('focus',reload)
  return ()=>window.removeEventListener('focus',reload)
 },[data])
 useEffect(()=>{if(data?.sync)return syncAcademy()},[data])
 const lab=modules.some(m=>path===m[1]+"-lab")
 if(err)return <div className={progress.dark?'dark':''}><main role="alert">{err} <button onClick={()=>location.reload()}>Retry</button></main></div>
 if(!data)return <div className={progress.dark?'dark':''}><main role="status">Opening lab…</main></div>
 if(path==='models')return <div className={progress.dark?'dark':''}><React.Suspense fallback={<p>Opening models…</p>}><Studio/></React.Suspense></div>
 if(path==='challenge')return <div className={progress.dark?'dark':''}><React.Suspense fallback={<p>Opening practice…</p>}><Challenges/></React.Suspense></div>
 const keys=Object.keys(data.lessons),registry={...data.lessons,...data.archive},id=path==='explore'||path==='weather'?path:path==='laboratory'?'equipment':path==='reference'?'home':!path||path==='learn'?'journey':['investigate','notebook','sandbox'].includes(path)?'applied-project':lab?path:Object.hasOwn(registry,path)?path:keys[0],following=id==='atmosphere'?'space':keys[keys.indexOf(id)+1]
 const immersive=(id==='journey'||Object.hasOwn(registry,path))&&new URLSearchParams(route.search).get('view')!=='reference'
 return <div className={(progress.dark?'dark ':'')+(immersive?'immersive':'')}><Navigation immersive={immersive} definitions={glossary} {...{data,id,progress}} theme={()=>update('dark',!progress.dark)}>
 {id==='weather'?<React.Suspense fallback='Opening forecast…'><Weather/></React.Suspense>:id==='explore'?<React.Suspense fallback='Opening exploration…'><Explore/></React.Suspense>:id==='equipment'?<React.Suspense fallback='Opening laboratory'><Equipment api={api}/></React.Suspense>:id==='journey'?<React.Suspense fallback="Opening chapters..."><Learn immersive={immersive} api={api} data={data}/></React.Suspense>:id==='applied-project'?<React.Suspense fallback="Opening project..."><Station key={path+window.location.hash} api={api} sandbox={path==='sandbox'}/></React.Suspense>:id==='home'?null:lab?<React.Suspense fallback={<p role="status">Loading activity…</p>}><LabPage data={data}/></React.Suspense>:<React.Suspense fallback='Opening reference…'><Lesson immersive={immersive} previous={keys.indexOf(id)>0?{id:keys[keys.indexOf(id)-1],...registry[keys[keys.indexOf(id)-1]]}:undefined} key={id} {...{id,saved,refresh,update}} index={keys.indexOf(id)} total={keys.length} next={following&&{id:following,...registry[following]}} spec={registry[id]} torx={data.torx} flags={progress[id]||0}/></React.Suspense>}</Navigation></div>
}
if(typeof document!=='undefined')createRoot(document.getElementById('root')!).render(<HashRouter><App/></HashRouter>)
