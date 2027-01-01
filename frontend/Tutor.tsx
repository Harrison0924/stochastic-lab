import {useDraft} from './Screen'
import React from 'react'
import {fmt} from './notation'

// An answer can match a useful intermediate step. Name the number, without
// guessing how the learner reasoned. Reference problems use fixed inputs.
const partials:Record<string,[number,string][]> = {
 functions:[[8,'$8 covers the miles. What do you owe before the ride starts?']],
 vectors:[[8,'$8 pays for the pears. Add the plums.'],[6,'$6 pays for the plums. Add the pears.']],
 matrices:[[8,'That is the cost of the first item. The second item also contributes.'],[15,'That is the second cost. Include the first one too.']],
 transform:[[5,'5 is the sum of the two scale factors. To count squares, think rows times columns.']],
 eigen:[[.2,'The size of the gap is right. With 60% moving, which tank has more water after the exchange?']],
 logits:[[4,'4 is the number of wins for each loss. Find the share of wins among all games.']],
 tangent:[[12,'12 is the slope with respect to 3x. How fast does 3x itself change when x changes?']],
 direction:[[4,'4 is the slope in the x direction at this point. This question holds x fixed.']],
 integration:[[8,'8 is the height times the full width. Only part of that rectangle lies under the curve.']],
 rain:[[.35,'That is the chance of heads. How much is left for tails?']],
 dice:[[.75,'That share covers all five other faces together. We need just one.']],
 uniform:[[1/15,'That height uses minutes. The horizontal axis here uses hours. Convert the width before dividing.']],
 moments:[[-.4,'That is the correlation. Covariance also uses the two spreads.']],
 conditional:[[.09,'That is the share of all days with both conditions. Use cloudy days alone as your starting group.']],
 bayes:[[.4,'That is the on-time share among flags. Which flags were late?'],[9,'That counts the late flags. We need their share of all flags.']],
 station:[[.8,'That is the success share in the five new checks alone. Include the starting weights as well.']],
 markov:[[.35,'That is the chance of leaving A. What chance remains for staying?']],
 convergence:[[1/3,'That is the fraction of error left. How many times smaller is it?']],
 mc:[[.2,'0.2 is the share of late trips. We want how much that share might vary across batches.'],[.0016,'That is the variance of the estimated share. A standard error uses its square root.']],
 arrays:[[8,'8 is the number of entries. The first position has label 0.']],
 autodiff:[[-4,'That is the value of the function. We want its slope.']],
 batches:[[10,'That is the count that passed. What share of all readings is it?']],
 execution:[[.09,'That is the chance of two flips. Two flips take us back to the starting bit.']],
 dial:[[.75,'That is the share of forward steps among moves. Remember the dial can stay still.']],
 pmode:[[3,'3 is the standard deviation. Variance uses squared units.']],
 pnot:[[.65,'That is the chance the switch leaves the starting 1 alone. We want the chance it changes.']],
 reset:[[.65,'That is the chance of clearing the bit. What chance is left for keeping the 1?']],
 ising:[[1.5,'The signs agree. Include the minus sign in the energy rule.']],
 reaction:[[.7,'That is the chance of surviving one wash. There is a second wash.']],
 denoise:[[.5,'That is the chance of a color reversal. Compare how often each starting color gives a dark report.']],
 gaussian:[[4,'4 is the new standard deviation. The question asks for variance.']],
 filtering:[[-1,'That is the adjustment to the old prediction. What value does it leave you with?']],
 gradient:[[-.2,'That slope is per unit of reserve probability. Convert it to a slope per unit of log odds.']],
 atmosphere:[[.48,'That counts wet days that stay wet. Include new wet days too.']],
 space:[[.9,'That is the chance of an alert on an unusual day. We want the chance of an unusual day after an alert.']]
}

const pitfalls={
 functions:'The starting fee is paid once. Only the distance charge repeats.',
 vectors:'Prices belong to specific items. Pair them before adding.',
 moments:'Correlation has no units. Covariance also depends on both spreads.',
 bayes:'The condition is a flag. Include false alarms in the group you divide by.',
 gibbs:'With zero coupling, knowing the neighbor gives no preference for either sign.',
 compiled:'A larger grid adds more terms, but each term still has the same zero input.',
 pnot:'Starting at one means only a flip can produce zero. Staying put contributes nothing.',
 ising:'Two negative signs agree. The minus sign in the energy rule is separate.',
 losses:'An unpredictable outcome can still have a perfect probability forecast. KL measures the extra penalty.',
 atmosphere:'Some wet days stay wet. Count those as well as new arrivals from dry days.'
}
export function Practice({spec,id}:any){
 const [, , ,question,hint,answer]=spec.text
 const key=spec.part?'transfer.'+spec.part:'practice'
 const [input,edit]=useDraft(key+'.input','')
 const [attempts,count]=useDraft(key+'.attempts',0)
 const [status,set]=useDraft(key+'.status','')
 const [level,help]=useDraft(key+'.help',1)
 const correct=status==='correct'
 const near=partials[id]?.find(([v])=>Math.abs(Number(input.replace('−','-'))-v)<.00051)?.[1]
 return <section className="practice">
  <h3>Check your understanding</h3>
  <small>Predict before checking · use the numbers in this question</small>
  <p>{question}</p>
  <small>Enter a number. For a probability, use a decimal between 0 and 1. If needed, round to three decimal places.</small>
  <form onSubmit={e=>{
    e.preventDefault()
    const value=Number(input.trim().replace('−','-'))
    if(!input.trim()||!Number.isFinite(value)){set('invalid');return}
    count(n=>n+1)
    set(Math.abs(value-answer)<.00051?'correct':value<answer?'low':'high')
  }}>
   <input aria-label="Prediction" placeholder="Number or decimal" value={input} onChange={e=>{edit(e.target.value);set('')}}/>
   <button>Check</button>
  </form>
  <div role="status">
   {status==='invalid'&&'Use digits and a decimal point. For example, enter 0.25 for one quarter.'}
   {correct&&<p>Correct. {spec.solution}</p>}
   {['low','high'].includes(status)&&<>
    <p>{near||('Your result is too '+status+'. '+hint)} {!near&&attempts>1&&pitfalls[id]}</p>
    {spec.hints?.slice(1,level).map((line:string)=><p key={line}>{line}</p>)}
    {spec.hints?.length>level&&<button onClick={()=>help(n=>n+1)}>{level===1?'Show the rule':'Start the calculation'}</button>}
   </>}
  </div>
  {attempts>0&&!correct&&<details><summary>Show the full solution</summary><p>{spec.solution}</p></details>}
 </section>
}

export function Products({c,active}:any){
 const {x,y,gain,w2}=c
 return <div className="products">
 <p>v = [{x}, {y}]　 w = [{gain}, {w2}]</p>
 <table><thead><tr><th>Input</th><th>× Weight</th><th>→ Contribution</th></tr></thead>
 <tbody>{[[x,gain],[y,w2]].map(([v,w],i)=><tr key={i} className={(i?['orangePrice','orangeCount']:['applePrice','appleCount']).includes(active)?'chosen':''}><td>{i?'Oranges':'Apples'}<br/>{i?'v₂':'v₁'} = {v}</td><td>{i?'w₂':'w₁'} = ${w}</td><td>→ ${fmt(v*w)}</td></tr>)}</tbody>
 <tfoot><tr><th colSpan={2}>Sum of products</th><th>↓ ${fmt(x*gain+y*w2)}</th></tr></tfoot></table></div>
}

export function FunctionPlot({c}:any){
 const {x,gain:g,bias:b}=c,y=g*x+b
 const limit=Math.max(4,Math.abs(b)+5*Math.abs(g))
 const X=(v:number)=>220+35*v,Y=(v:number)=>160-116*v/limit
 return <>
 <svg viewBox="0 0 440 320" width="100%" role="img" aria-label={'Function line through (0, '+b+') and ('+x+', '+fmt(y)+'). Gain '+g}>
 <g stroke="currentColor" opacity=".55"><path d="M35 160H407 M220 30V287"/></g>
 <g fontSize="13" fill="currentColor">
 <text x="232" y="21">Output f(x)</text><text x="343" y="310">Input x</text>
 {[-5,-3,0,3,5].map(t=><text key={t} textAnchor="middle" x={X(t)} y="178">{t}</text>)}
 {[-limit,limit].map(t=><text key={t} textAnchor="end" x="212" y={Y(t)}>{fmt(t)}</text>)}
 </g>
 <path d={'M45 '+Y(b-5*g)+' L395 '+Y(b+5*g)} stroke="#14867b" strokeWidth="3"/>
 <path d={'M220 '+Y(y)+' H'+X(x)+' V160'} stroke="currentColor" strokeDasharray="4 4" fill="none"/>
 <path d={'M'+X(x)+' '+Y(y)+' h35 V'+Y(y+g)+' Z'} stroke="#c37315" strokeDasharray="5 3" strokeWidth="2" fill="#d4872928"/>
 <circle cx="220" cy={Y(b)} r="9" stroke="#a676ce" strokeWidth="3" fill="none"/>
 <circle cx={X(x)} cy={Y(y)} r="5" fill="currentColor"/>
 </svg>
 <p>Teal line · f(x) = {g}x + ({b})　● Selected point ({x}, {fmt(y)})</p>
 <p>○ Bias at (0, {b}). Orange step moves right 1 and changes height by {g}.{g===0?' The triangle flattens because the output stays constant.':''}</p>
 </>
}

const labels:Record<string,Record<string,string>>={
 transform:{bias:'Shift right · first entry of b'},eigen:{p:'p · share exchanged'},exponential:{x:'x · exponent'},
 direction:{x:'x · horizontal position',y:'y · vertical position'},moments:{bias:'Mean of X',noise:'σ · spread of X'},
 bayes:{repeats:'Matching reports'},markov:{season:'Season strength',start:'Start (0 A, 1 B, 2 C)'},
 rates:{up:'Rate from 0 to 1',down:'Rate from 1 to 0'},autodiff:{x:'x · slope location'},
 pmode:{bias:'b · average reading'},boltzmann:{h:'h · shared field'},diffusion:{steps:'m · slices'},
 gaussian:{scale:'Stretch first input',shift:'b · horizontal shift'},mixture:{shift:'Distance of side centers',p:'p · combined side chance'},
 functions:{x:'x · input',gain:'g · gain',bias:'b · bias'},
 vectors:{x:'v₁ · apples',y:'v₂ · oranges',gain:'w₁ · $ per apple',w2:'w₂ · $ per orange'},
 matrices:{x:'v₁ · input',y:'v₂ · input'},
 rain:{days:'d · flips per trial'},filtering:{noise:'Step spread',spread:'Reading spread'},affine:{noise:'First noise SD',spread:'Second noise SD',bias:'First shift',offset:'Second shift'},kernels:{p:'Initial on chance p',hit:'Stay on',false:'Turn on'},conditional:{p:'P(A) · source on'},arrays:{gain:'g · new value',index:'i · position'},
 broadcast:{gain:'b₀ · first offset',bias:'b₁ · second offset'},
 tangent:{x:'x · contact point',gain:'g · gain'},integration:{limit:'L · endpoint',steps:'Slices'},
 uniform:{limit:'L · width'},landscape:{x:'x · initial position',tilt:'t · tilt',rate:'Step size'},
 denoise:{hit:'h · prior brightness',p:'Flip chance'},dial:{back:'b · backward share',p:'p · move chance'},
 reaction:{steps:'m · time slices',up:'r · change rate'},scan:{gain:'a · positive gain'},
 estimators:{theta:'θ · mean',bias:'b · target'},convolution:{gain:'g · gain',bias:'b · bias'},
 gibbs:{J:'J · coupling'},langevin:{x:'x · starting position',rate:'h · step size'},policy:{risk:'r · risk weight'},
 station:{alpha:'a · success weight',beta:'b · failure weight',hits:'h · hits',misses:'k · misses'},
 atmosphere:{enter:'a · enter wet',leave:'b · leave wet',bias:'Starting mean °C'},
 factors:{gain:'Scale multiplier',bias:'Shift amount',order:'Order (0 scale first, 1 shift first)',depth:'Number of rules'},
 contrast:{p:'Agreement chance p',depth:'Sampling steps'},trees:{gain:'Initial weight w'},
 compiled:{size:'Grid points',gain:'g · gain'},execution:{repeats:'r · applications'},
 batches:{n:'Groups of 16'},keys:{seed:'k · starting seed'},
 losses:{theta:'θ · forecast score'},logits:{theta:'θ · log odds'}
}
const common:Record<string,string>={threshold:'End value to exceed',n:'Samples N',seed:'Seed · replay number',noise:'Noise spread (SD)',steps:'Steps',days:'Steps',beta:'β · cost sensitivity',J:'J · coupling',rho:'ρ · correlation',duration:'t · time',burn:'Early draws to discard',delta:'Difference step',h1:'h₁ · first field',h2:'h₂ · second field',initial:'Starting state',spread:'Additional spread',position:'Starting position',prior:'Prior wet chance',risk:'r · penalty',drift:'d · drift'}
export function controlLabel(id:string,k:string,fallback:string){
 if(['matrices','transform','affine'].includes(id)&&/^[abcd]$/.test(k))return k+' · A row '+('ab'.includes(k)?1:2)+', column '+('ac'.includes(k)?1:2)
 if(k==='initial'&&['pcnot','pswap','copy','jump'].includes(id))return 'Pair (0 = 00, 1 = 01, 2 = 10, 3 = 11)'
 if(k==='rate'&&['trees','contrast'].includes(id))return 'η · learning rate'
 if(k==='p'&&['gradient','optimize','policy'].includes(id))return 'p · demand chance'
 return labels[id]?.[k]??common[k]??fallback
}
