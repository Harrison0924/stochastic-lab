export type Term={tex:string,name:string,description:string,kind:string,control?:string,related?:string[]}
type Terms=Record<string,Term>
const term=(tex:string,name:string,description:string,kind='Operation',control?:string):Term=>({tex,name,description,kind,control})
const input=(tex:string,name:string,description:string,control:string)=>term(tex,name,description,'Input',control)
const random=(tex:string,name:string,description:string)=>term(tex,name,description,'Random variable')
const theory=(tex:string,name:string,description:string)=>term(tex,name,description,'Theory')
const common:Terms={
 openGroup:term('(','Open parentheses','Start a group. After a function name, what follows is its input.'),
 closeGroup:term(')','Close parentheses','Finish the group before applying an outside operation.'),
 expectationStart:term('[','Open bracket','Start the quantity whose average we want.'),
 expectationEnd:term(']','Close bracket','End the quantity to average across trials.'),
 fraction:term('/','Divided by','The line is a division sign. Calculate the top and bottom separately and divide the top by the bottom.'),
 radical:term('\\surd','Square root','Find the nonnegative number whose square gives the value under this roof. For example, the square root of 9 is 3.'),
 absoluteStart:term('\\lvert','Absolute value','Measure the distance of the enclosed difference from zero.'),
 absoluteEnd:term('\\rvert','End absolute value','Keep a positive difference or reverse a negative one. A difference of −0.1 gives an error of 0.1.'),
 eq:term('=','Equals','The expressions on either side describe the same quantity.'),
 plus:term('+','Plus','Combine the adjacent contributions by addition.'),
 minus:term('-','Minus','Subtract the next term. In 1 − p this gives the chance of the opposite event.'),
 neg:term('-','Negative','Reverse the sign of the next quantity. A negative input becomes positive.'),
 one:term('1','One','One represents a whole unit, or all probability when taking a complement.','Constant'),
 times:term('\\cdot','Times','Multiply adjacent quantities. A probability times a count gives an expected count.'),
 given:term('\\mid','Given','Restrict attention to cases matching the information on the right.'),
 exp:term('\\exp','Exponential, “e to the power”','Raise e (about 2.718) to the input power. This gives a positive weight, even for negative inputs.'),
 square:term('2','Squared','Multiply the amount by itself. Doubling the gap makes a squared penalty four times as large.','Constant'),
 theta:input('\\theta','Theta · logit','The log of switch odds. Zero gives equal odds and a 50% chance.','theta'),
 sigmoid:term('\\sigma','Sigma · sigmoid function','Convert a logit to a probability between zero and one. At zero the result is 0.5.'),
 J:input('J','J · coupling','Strength of the link between spins. Positive values favor matching flags.','J'),
 risk:input('r','Risk multiplier','How costly a shortfall is when demand spikes.','risk'),
 fault:input('p','Demand probability','Chance of high demand before making a scheduling decision.','p'),
 N:input('N','Sample count','Number of independent paths. Count one final reading from each path.','n')
}
export const fmt=(x:number)=>Number.isFinite(x)?(x!==0&&Math.abs(x)<.00001?x.toExponential(2):String(+x.toFixed(5))):'—'
const pct=(x:number)=>fmt(100*x)+'%'
const vec=(x:number[])=>'['+x.map(fmt).join(', ')+']'
export type Model={tex:string,terms:Terms,value:string,steps:string[],label:string,extra?:string}
export function notation(id:string,c:any,r:any):Model{
 const annotate=(s:string)=>s?.replace(/\\left\(|\\right\)|[()[\]]/g,token=>' @'+({'(':'openGroup',')':'closeGroup','[':'expectationStart',']':'expectationEnd'}[token.at(-1)])+' ')
 const model=(tex:string,terms:Terms,value:string,steps:string[],label='Theoretical prediction',extra?:string)=>({tex:annotate(tex),terms:{...common,...terms},value,steps,label,extra:annotate(extra)})
 const {p,days,shift,J,theta,risk,start}=c
 const stats=r?.stats
 switch(id){
 case 'rain':return model('@E[@X] @eq @d @times @p',{
 E:theory('\\mathbb E','E · expected value','The average outcome over many repetitions. Here it is the long-run mean number of heads.'),
 X:random('X','X · heads count','Count the heads in one trial. The count is always a whole number, even when its average is fractional.'),
 d:input('d','D · flips per trial','The length of each simulated batch of flips.','days'),
 p:input('p','P · heads probability','The chance of heads on each independent flip. 0.3 means about 30 heads per 100.','p')
 },'E[X] = '+days+' × '+p+' = '+fmt(days*p)+' heads',[
 'Give each head a score of 1 and each tail 0. The average score per flip is '+p+'.',
 'Add that contribution across '+days+' flips. Multiplication is a shortcut for repeated addition.',
 'Expect '+fmt(days*p)+' heads per trial on average.'+(stats?' The simulated mean is '+fmt(stats['Sample mean'])+' heads.':'')])
 case 'dice':return model('@q @eq \\frac{@one @minus @p}{@five}',{
 q:theory('q','Q · other-face probability','Chance of each individual die face from one through five.'),
 p:input('p','P · six probability','Probability assigned to face six alone.','p'),
 five:term('5','Five ordinary faces','The five equally weighted categories left after reserving face six.','Constant')
 },'q = (1 − '+p+') ÷ 5 = '+fmt((1-p)/5),['The chance of rolling a six is '+pct(p)+'. That leaves 100% − '+pct(p)+' = '+pct(1-p)+'.','The other five faces have equal chances. Each gets '+pct(1-p)+' ÷ 5 = '+pct((1-p)/5)+'.','Add all six chances to check the distribution. '+pct(p)+' + 5 × '+pct((1-p)/5)+' = 100%.'])
 case 'space':case 'bayes':{
 const space=id==='space',event=space?'threshold crossing':'fault',prior=space?stats?.['Final exceedance']:p
 const a=c.alert?c.hit:1-c.hit,b=c.alert?c.false:1-c.false,k=c.repeats??1
 const yes=prior*a**k,no=(1-prior)*b**k,post=yes/(yes+no)
 return model('@P(@event @given @reading) @eq \\frac{@p @a}{@p @a @plus (@one @minus @p)@b}',{
 P:term('P','Conditional probability','Among matching readings, find the fraction with a '+event+'.',space?'Estimate':'Theory'),
 event:random(space?'D':'S',space?'D · disturbance event':'S · fault',space?'The final signal is above the limit. A high value earlier in the path alone does not count.':'The device has a fault. An alert is a clue and can be a false alarm.'),
 reading:term('R','R · observed evidence',k+' '+(c.alert?'alert':'quiet')+(k===1?' reading.':' readings.')+' Count each separate reading once. A duplicate is still the same observation.','Observation','alert'),
 p:space?term('p','p · simulated prior','Fraction of synthetic final TEC anomalies above the threshold, before using the sensor.','Estimate','threshold'):input('p','p · prior fault chance','Chance of a fault before seeing the sensor.','p'),
 a:term('a','a · likelihood with event','Chance of seeing these readings if there is a '+event+'. Each '+(c.alert?'alert uses the hit rate.':'quiet reading uses 1 minus the hit rate.')+' This gives a = '+fmt(a**k)+'.','Derived input','hit'),
 b:term('b','b · likelihood without event','Chance of seeing these readings without a '+event+'. Each '+(c.alert?'alert uses the false alarm rate.':'quiet reading uses 1 minus the false alarm rate.')+' This gives b = '+fmt(b**k)+'.','Derived input','false')
 },prior==null?'Waiting for the simulated prior…':fmt(yes)+' ÷ ('+fmt(yes)+' + '+fmt(no)+') = '+pct(post),[
 'Start before the reading. The chance of a '+event+' is '+(prior==null?'still being estimated':pct(prior))+'. This is the prior.',
 (k>1?'Assume each reading gives a fresh clue for the same state. Multiply the chances of the '+k+' readings. ':'For this reading, ')+
 'a = '+(k>1?fmt(a)+'^'+k+' ≈ ':'')+fmt(a**k)+' with the event. b = '+(k>1?fmt(b)+'^'+k+' ≈ ':'')+fmt(b**k)+' without it.',
 prior==null?'The simulation supplies the starting share.':'With the event, '+fmt(prior)+' × '+fmt(a**k)+' ≈ '+fmt(yes)+'. Without it, '+fmt(1-prior)+' × '+fmt(b**k)+' ≈ '+fmt(no)+'. Together these give '+fmt(yes+no)+'.',
 (prior==null?'':'Divide the part with the event by that total. The updated chance is '+pct(post)+'. ')+(space?'This update uses synthetic data only.':'Reusing a duplicate alert would overstate the evidence.')],space?'Estimated posterior':'Posterior probability')
 }
 case 'station':{
 const a=c.alpha+c.hits,b=c.beta+c.misses
 return model('@m @eq \\frac{@a @plus @h}{@a @plus @b @plus @h @plus @k}',{
 m:theory('m','M · posterior mean','Estimated chance the device gets its next check right under the Beta model.'),
 a:input('a','A · alpha','Prior weight favoring successful checks.','alpha'),b:input('b','B · beta','Prior weight favoring failed checks.','beta'),
 h:input('h','H · hits','Count of verified correct readings. Each one adds a unit of success weight.','hits'),k:input('k','K · misses','Count of verified incorrect readings. Adding a miss lowers the estimated mean.','misses')
 },'m = '+a+' ÷ ('+a+' + '+b+') = '+pct(a/(a+b)),['Combine prior success weight and observed hits to get '+a+'.','Combine failure weight and misses to get '+b+'.','Divide success weight by all weight. The curve still has width because reliability is uncertain.'])
 }
 case 'gaussian':{
 const angle=c.angle*Math.PI/180,u=Math.cos(angle)*c.scale,v=-Math.sin(angle)
 const sd=Math.sqrt(u*u+v*v+2*u*v*c.rho+c.noise**2)
 return model('@Y @eq @A @X @plus @bias @plus @eps',{Y:random('\\mathbf Y','Y · output vector','A pair of new first and second coordinates.'),
 A:input('\\mathbf A','A · matrix','Each row mixes two inputs. The first row gives the weights for the horizontal position. The scale is '+c.scale+' and the turn is '+c.angle+'°.','angle'),
 X:random('\\mathbf X','X · input vector','Two correlated readings before scaling or rotation. Their means are zero.'),
 bias:input('\\mathbf b','B · bias vector','Move the coordinate X center while leaving coordinate Y centered at zero.','shift'),
 eps:term('\\varepsilon','Epsilon · random noise','A separate random change on each output. The changes follow a bell curve centered at zero. Noise sets its spread.','Random variable','noise'),
 mu:term('\\mu','Mu · output mean','Say “mew.” The coordinate X center in units. A centered input leaves only the shift.','Theory','shift'),
 sigma:term('\\sigma','Sigma · standard deviation','The spread of horizontal positions. Square the noise setting to get the extra variance. About 68% of positions fall within one standard deviation of the center.','Theory','noise'),
 normal:term('\\mathcal N','Normal distribution','A symmetric bell determined by a mean and a variance.','Distribution'),
 temp:random('T','T · first coordinate','The first component of the output, measured in units.'),
 follows:term('\\sim','Distributed as','The reading on the left is drawn from the distribution on the right.'),
 integral:term('\\int','Integral','Add tiny slices of density across the interval to find probability.'),
 density:term('f','F · density','Height of the normal curve per unit. Area gives probability.','Theory'),
 t:term('t','T · possible coordinate X','A horizontal position along the coordinate X axis.','Variable'),
 dt:term('\\mathrm{d}t','Dee t','A tiny width in units. Multiplying height by width gives a small probability.')
 },'μ = '+shift+' units · σ = '+fmt(sd)+' units',[
 'Scale then rotate. The first row of A is '+vec([u,v])+'. Multiply the two readings by these weights and add.',
 'The inputs average zero. Adding '+shift+' units moves the mean to '+shift+' units.',
 'Square each weight. Add twice their product times the correlation, then add the noise variance. The spread is √('+fmt(u*u)+' + '+fmt(v*v)+' + ('+fmt(2*u*v*c.rho)+') + '+fmt(c.noise**2)+') ≈ '+fmt(sd)+' units.',
 (c.engine==='Torx'?'Torx receives the log of the noise variance. ':'')+'Between '+fmt(shift-sd)+' and '+fmt(shift+sd)+' units the bell contains about 68% of the probability.'
 ],'Theoretical coordinate X','@temp @follows @normal(@mu,@sigma^{@square})\\quad @integral_{@mu @minus @sigma}^{@mu @plus @sigma}@density(@t)\\,@dt')
 }
 case 'markov':{
 const col=c.matrix.map(row=>row[start]),sum=col.reduce((a,b)=>a+b,0)
 return model("@next @eq @M @v",{
 next:theory("\\mathbf v'","V prime · the next step","Updated A, B and C probabilities."),
 M:input('\\mathbf M','M · transition matrix','Choose a starting column. Read down it to see the chances of ending in A, B and C. The weather chapter uses the same idea with starting states across rows.','matrix'),
 v:input('\\mathbf v','V · current state vector','An ordered list of A, B and C probabilities.','start')
 },sum?'Day 1 = '+vec(col.map(x=>x/sum)):'Add positive weight to this column.',[
 'Everyone starts in '+['A','B','C'][start]+'. Read down its column.',
 'Divide the selected column '+vec(col)+' by its sum '+fmt(sum)+' so the probabilities add to one.',
 'Multiply each column by the share starting there, then add the columns. On day one only the chosen column counts. The seasonal change starts at zero.'])
 }
 case 'gates_lab':{
 const [gate,q]=c.gates[0],t=Math.log(q/(1-q)),e=Math.exp(-t)
 return model('@p @eq @sigmoid(@theta) @eq \\frac{@one}{@one @plus @exp(@neg @theta)}',{
 p:input('p','P · switch probability','Chance of taking the active branch of the first '+gate+' gate. The branch can leave the bits unchanged.','gates'),
 theta:term('\\theta','Theta · switching logit','First divide the chance of switching by the chance of staying, p ÷ (1 − p). Take the natural log of that ratio to get θ.','Derived input','gates'),
 log:term('\\ln','Natural logarithm','Undo exponentiation with base e to convert positive odds into a signed logit.')
 },gate+' · θ = '+fmt(t)+' → p = '+pct(q),[
 'The switch odds are '+fmt(q)+' ÷ '+fmt(1-q)+' ≈ '+fmt(q/(1-q))+'. Their natural log is θ ≈ '+fmt(t)+'.',
 'Change the sign and raise e to that power. exp(−θ) ≈ '+fmt(e)+'. These are the inactive shares for one active share.',
 'Add one active share. Total weight = '+fmt(1+e)+'.',
 'Divide one active share by this total to recover '+fmt(q)+'.',
 (c.engine==='Torx'?'Torx uses θ to set the switch chance.':'NumPy compares a random draw with p directly.')+' The first gate acts with chance '+pct(q)+'. When active, use this rule. '+({PNOT:'Flip the left bit.',PSWAP:'Exchange the bits. Equal bits look unchanged.',PCNOT:'Flip the right bit only for control 1.'}[gate])
 ],'First gate · parameter conversion','@theta @eq @log\\left(\\frac{@p}{@one @minus @p}\\right)')
 }
 case 'ising':return model('@E @eq @neg @J @a @b @minus @hA_{@first}@a @minus @hB_{@second}@b',{
 E:theory('E','E · energy','Cost of one spin configuration. Lower values are favored at positive inverse temperature.'),
 a:term('a','A · first spin','Left flag, either −1 or +1. The example uses +1.','State'),
 b:term('b','B · second spin','Right flag, either −1 or +1. The example uses +1.','State'),
 hA:input('h','H one · first field','Rewards positive left spins when positive.','h1'),hB:input('h','H two · second field','Rewards positive right spins when positive.','h2'),
 first:term('1','Subscript one','Select the field for the first spin.','Index'),second:term('2','Subscript two','Select the field for the second spin.','Index')
 },'E(++) = −('+J+') − ('+c.h1+') − ('+c.h2+') = '+fmt(-J-c.h1-c.h2),['Choose ++ as a worked state. Both signs are +1, so their product is 1.','The interaction contributes '+fmt(-J)+'. Opposite spins reverse that contribution.','Subtract both fields. PISING turns differences in energy into rates of single flips.'])
 case 'mixture':return model('@m @eq @sum @w_{@i} @mu_{@i}',{
 m:theory('m','M · mixture mean','Overall first coordinate across all regimes.'),
 sum:term('\\sum','Capital sigma · sum','Add the contributions of central, positive and negative regimes.'),
 w:term('w','W · regime weight','Chance of choosing this category before drawing a coordinate X.','Derived input','p'),
 i:term('i','I · regime index','Use the same category for its weight and mean. 0 central, 1 positive, 2 negative.','Index'),
 mu:input('\\mu','Mu · conditional mean','Coordinate X center in a specific regime. Positive and negative use opposite shifts.','shift')
 },'m = '+fmt(.6*p)+' × '+shift+' − '+fmt(.4*p)+' × '+shift+' = '+fmt(.2*p*shift)+' units',[(c.engine==='Torx'?'Torx uses PditCycle':'NumPy uses a random draw')+' to pick one of three groups with chances '+vec([1-p,.6*p,.4*p])+'.','Multiply each chance by its group’s center '+vec([0,shift,-shift])+'. This gives '+vec([0,.6*p*shift,-.4*p*shift])+'.','Add the three contributions. The mean is '+fmt(.2*p*shift)+' units. '+(c.engine==='Torx'?'MixtureGaussianGate draws a value around the chosen center.':'NumPy adds a random change with mean zero to the chosen center.')])
 case 'hybrid':return model("@next @eq @X @plus @d @plus @bonus @s @plus @eps",{
 next:random("X'","X prime · next coordinate X","Tomorrow’s anomaly after drift, regime and noise."),X:term('X','X · current anomaly','The first day begins at Start. Later values depend on the path.','State','start'),
 d:input('d','D · drift per step','Baseline change in units per step.','drift'),bonus:term('0.6','Active bonus','Extra change in units on an active day.','Constant'),
 s:random('s','S · regime flag','Zero for inactive and one for active. The switch happens before the increment.'),
 eps:term('\\varepsilon','Epsilon · random increment','A centered normal draw. Active state doubles the noise amplitude.','Random variable','noise')
 },'Day 1 mean = '+start+' + '+c.drift+' + 0.6 × '+c.enter+' = '+fmt(start+c.drift+.6*c.enter)+' units',['Begin inactive. The first chance of becoming active is '+pct(c.enter)+'.','Average the active bonus across both regimes. Noise has mean zero.','Add the expected increment to the starting value. Individual trajectories can move either way.'])
 case 'mc':{
 const q=stats?.['Final exceedance']
 return model('@se @eq \\sqrt{\\frac{@p(@one @minus @p)}{@N}}',{
 se:term('\\mathrm{SE}','Standard error','Run the same number of trips many times. This measures how much the estimated share typically varies across those runs.','Estimate'),
 p:term('p','p · estimated exceedance','Fraction of final values above the threshold. It is estimated from the current paths.','Estimate','threshold')
 },q==null?'Waiting for final events across '+c.n+' paths…':'SE = √('+fmt(q)+' × '+fmt(1-q)+' ÷ '+c.n+') ≈ '+fmt(Math.sqrt(q*(1-q)/c.n)),['Count paths above '+c.threshold+' units on day '+days+' and divide by '+c.n+'.','A path ends above the limit or it does not. Multiply the share above by the share left over (1 − p). This estimates the variance of a single 1 or 0.','Divide by the path count and take the square root. If no path passes the limit, this formula gives zero. The true chance may still be positive. Check the range marked Wilson for uncertainty near zero.'],'Empirical estimate')
 }
 case 'gibbs':return model('@P(@up @given @b) @eq \\frac{@one}{@one @plus @exp(@neg @two @J @b)}',{
 P:theory('P','P · conditional chance','Probability that the refreshed spin becomes positive.'),
 up:term('+','Positive spin','We are asking how often the new sign is +1.','State'),
 b:term('b','B · neighboring spin','The neighbor is held fixed during this update. The example conditions on +1.','State'),
 two:term('2','Two','A flip from −1 to +1 spans two units.','Constant')
 },'P(+ | +) = 1 ÷ (1 + exp('+fmt(-2*J)+')) = '+pct(1/(1+Math.exp(-2*J))),['Fix the neighbor at +1. Subtract the energy of plus from the energy of minus. The gap is '+fmt(2*J)+'.','Use 1 share for plus. The weight of minus relative to plus is exp('+fmt(-2*J)+') ≈ '+fmt(Math.exp(-2*J))+'.','Divide the plus weight 1 by the total '+fmt(1+Math.exp(-2*J))+'. That gives '+pct(1/(1+Math.exp(-2*J)))+' for plus. Now use the new sign as the neighbor when you draw the other one.'])
 case 'optimize':return model('@L @eq (@one @minus @fault)@x^{@square} @plus @risk @fault(@one @minus @x)^{@square}',{
 L:theory('L','L · expected loss','Average penalty of the schedule before the demand is known.'),
 x:input('x','X · reserved fraction','The controllable share of the day in reserve. Start sets the first decision.','start')
 },'L('+start+') = '+fmt((1-p)*start**2)+' + '+fmt(risk*p*(1-start)**2)+' = '+fmt((1-p)*start**2+risk*p*(1-start)**2),['Square the reserved fraction to penalize unused reserve. Weight by '+pct(1-p)+'.','Square the unreserved fraction and multiply by risk and fault probability.','Add both contributions. Gradient descent adjusts the decision while the demand probability stays fixed.'])
 case 'gradient':{
 const q=1/(1+Math.exp(-theta)),gap=1-p-risk*p
 return model('@g @eq @q(@one @minus @q)(@one @minus @fault @minus @risk @fault)',{
 g:theory('g','G · policy gradient','How much the average cost changes for a small increase in the decision score. A positive slope means raising the score costs more.'),
 q:term('q','Q · reserved probability','Chance of keeping a spare. The sigmoid turns a score θ into this chance. At θ = 0 the chance is one half.','Derived input','theta'),
 grad:term('\\nabla','Nabla · gradient','Collect the slopes for all decisions. There is just one decision here.'),
 L:theory('L','L · expected cost','Mean cost over many decisions. An unused spare costs 1. A shortage costs r.'),
 diff:term('\\partial','Partial derivative','Measure how the result changes when we move just one input.')
 },'g = '+fmt(q)+' × '+fmt(1-q)+' × '+fmt(gap)+' = '+fmt(q*(1-q)*gap),[
 'The score θ = '+theta+' sets the chance of reserving a spare. q = 1 ÷ (1 + exp(−θ)) ≈ '+fmt(q)+'.',
 'Always reserving costs 1 − '+fmt(p)+' = '+fmt(1-p)+' on average. Never reserving costs '+risk+' × '+fmt(p)+' = '+fmt(risk*p)+'. The difference is '+fmt(gap)+'.',
 'The slope of q is q(1 − q) ≈ '+fmt(q*(1-q))+'. '+(c.engine==='Torx'?'For the sampled curve, Torx estimates this slope by shifting the input score.':'For the sampled curve, NumPy uses this slope directly.'),
 'Multiply the slope by the cost difference. The expected cost slope is '+fmt(q*(1-q)*gap)+'. '+(Math.abs(gap)<1e-12?'Both choices have the same average cost.':gap<0?'Raising the score favors reserving and lowers average cost.':'Lowering the score favors skipping the spare and lowers average cost.')
 ],'Theoretical slope','@grad_{@theta}@L @eq \\frac{@diff @L}{@diff @theta} @eq @g')
 }
 case 'benchmark':{
 const error=r?.charts[1].series.Error[1], observed=stats?.['NumPy fraction']
 return model('@e @eq @absoluteStart @q @minus @p @absoluteEnd',{
 e:term('e','E · absolute error','Distance between measured and configured switch chances.','Estimate'),
 q:term('q','Q · measured switch fraction','NumPy successes divided by trials in this benchmark.','Estimate','n'),
 p:input('p','P · target switch probability','The same chance is used for every engine.','p')
 },error==null?'Waiting for '+c.n+' trials…':'NumPy · |'+fmt(observed)+' − '+p+'| = '+fmt(error),[observed==null?'Run to count switches.':'Divide '+Math.round(observed*c.n)+' switches by '+c.n+' trials for '+fmt(observed)+'.','Subtract the target '+p+' and take the magnitude. Equal errors can come from opposite directions.','Compare against the runtime bars. A single random error does not rank the accuracy of engines.'],'Measured error')
 }
 default:throw Error('Missing lesson notation: '+id)
 }
}
