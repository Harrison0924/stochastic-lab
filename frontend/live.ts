import {fmt as f} from './notation'

const sigmoid=(t:number)=>1/(1+Math.exp(-t))
export function trace(id:string,c:any,r:any):string[]{
 const {x,y,gain:g,bias:b,p,theta:t,a,noise:u,J,rate:h,steps:m,limit:L,hit,initial,n,beta}=c
 const series=r?.charts[0].series,stats=r?.stats
 const waiting='Waiting for this run’s draws.'
 switch(id){
 case 'functions':return ['Multiply the input by the gain. '+g+' × '+x+' = '+f(g*x),'Add the bias. '+f(g*x)+' + ('+b+') = '+f(g*x+b),'f('+x+') = '+f(g*x+b)]
 case 'vectors':return ['First pair gives '+x+' × '+g+' = '+f(x*g),'Second pair gives '+y+' × '+c.w2+' = '+f(y*c.w2),'s = '+f(x*g)+' + ('+f(y*c.w2)+') = '+f(x*g+y*c.w2)]
 case 'matrices':return ['B rotates [x,y] a quarter turn to ['+f(-y)+', '+x+']. Its rows are [0,−1] and [1,0].','For C = AB, pair each row with each column. Row one gives [b,−a] = ['+c.b+', '+f(-a)+']. Row two gives [d,−c] = ['+c.d+', '+f(-c.c)+'].','For Av alone, the row totals are '+f(a*x)+' + ('+f(c.b*y)+') and '+f(c.c*x)+' + ('+f(c.d*y)+').','Av = ['+f(a*x+c.b*y)+', '+f(c.c*x+c.d*y)+']']
 case 'transform':return ['The triangle has corners (0,0), (2,0), (0,1). Follow (2,0).','Multiply each row by [2,0]. Get [2 × '+a+', 2 × '+c.c+'] = ['+f(2*a)+', '+f(2*c.c)+'].','Add ['+b+', 0] to reach ('+f(2*a+b)+', '+f(2*c.c)+').']
 case 'eigen':return ['Keep '+f(1-p)+' on each side and exchange '+p+'.','Subtract to find λ = '+f(1-p)+' − '+p+' = '+f(1-2*p),'Starting gap 1 after '+m+' steps → ('+f(1-2*p)+')^'+m+' ≈ '+f((1-2*p)**m)]
 case 'exponential':return ['Use e ≈ 2.71828 as the growth factor. A negative power takes the reciprocal.','Raise e to '+x+' to get '+f(Math.exp(x))+'.','Reverse with ln('+f(Math.exp(x))+') ≈ '+x]
 case 'logits':return ['Reverse the sign of θ to get '+f(-t)+'.','Exponentiate to get '+f(Math.exp(-t))+'.','Add one for '+f(1+Math.exp(-t))+'.','p = 1 ÷ '+f(1+Math.exp(-t))+' ≈ '+f(sigmoid(t))]
 case 'tangent':return ['Scale the input. '+g+' × '+x+' = '+f(g*x),'Squaring gives height '+f((g*x)**2)+'. The square’s slope here is twice its input, '+f(2*g*x)+'.','Multiply by inner gain '+g+' for slope '+f(2*g*g*x)+'.']
 case 'direction':return ['At this point the cost is '+f(x*x)+' + '+f(2*y*y)+' = '+f(x*x+2*y*y),'Along x, double '+x+' to get '+f(2*x)+'. Along y, quadruple '+y+' to get '+f(4*y)+'.','∇L = ['+f(2*x)+', '+f(4*y)+']']
 case 'integration':{
 const w=L/m
 return ['Width = '+L+' ÷ '+m+' ≈ '+f(w),'First midpoint = '+f(w/2)+'. Square it and multiply by width for area '+f(w**3/4)+'.','Sum all '+m+' rectangles ≈ '+f(Array.from({length:m},(_,i)=>w**3*(i+.5)**2).reduce((a,b)=>a+b)),'Exact area = '+f(L**3)+' ÷ 3 ≈ '+f(L**3/3)]}
 case 'landscape':{
 const d=x*x-1,s=4*x*d+c.tilt
 return ['Square and subtract one for '+f(d)+'. Square again and add tilt × x for '+f(d*d+c.tilt*x)+'.','Slope = 4 × '+x+' × '+f(d)+' + ('+c.tilt+') = '+f(s),'Subtract '+f(h*s)+' and keep within [−2,2]. First position = '+f(Math.max(-2,Math.min(2,x-h*s)))+'.',stats?'After '+m+' updates → '+f(stats['Final position']):'Run for the final position.']}
 case 'uniform':return ['The interval starts at 0 and ends at '+L+'.','Total area is 1. Density = 1 ÷ '+L+' ≈ '+f(1/L)]
 case 'moments':return ['X has center '+b+' and variance '+u+'² = '+f(u*u)+'. Y has center 0 and variance 1.','Covariance = '+c.rho+' × '+u+' × 1 = '+f(c.rho*u)]
 case 'conditional':return ['A has chance '+p+'. Both A and B occur with chance '+p+' × '+hit+' = '+f(p*hit)+'.','False positives contribute '+f((1-p)*c.false)+' outside A. Exclude those.','P(B given A) = '+f(p*hit)+' ÷ '+p+' = '+hit]
 case 'kernels':return ['Start off with chance '+f(1-p)+' and on with '+p+'.','Off to on gives '+f((1-p)*c.false)+'. Staying on gives '+f(p*hit)+'.','Next on chance = '+f((1-p)*c.false+p*hit)]
 case 'rates':{
 const total=c.up+c.down,q=c.up/total
 return ['Sum the rates for '+f(total)+'. The long-run on share is '+c.up+' ÷ '+f(total)+' ≈ '+f(q)+'.','From off, close a fraction 1 − exp(−'+f(total*c.duration)+') of that gap.','Final on chance ≈ '+f(q*(1-Math.exp(-total*c.duration)))]}
 case 'convergence':return ['For a zero or one draw the variance is '+p+' × '+f(1-p)+' = '+f(p*(1-p)),...[10,100,1000,10000].map(k=>'At N = '+k+', divide by '+k+' then take the square root. SE ≈ '+f(Math.sqrt(p*(1-p)/k)))]
 case 'metropolis':return ['Costs around the ring are [0,2,1,3,0.5]. From site 0 consider a move to 1. Each direction is proposed half the time.','Δ = 2 − 0 = 2. Multiply by −β to get '+f(-2*beta)+'.','Acceptance = min(1, exp('+f(-2*beta)+')) ≈ '+f(Math.exp(-2*beta))]
 case 'arrays':return ['Start with [0,1,2,3,4,5]. Position '+c.index+' holds '+c.index+'.','Replace just that entry with '+g+'.','New list = ['+[0,1,2,3,4,5].map(v=>v===c.index?g:v).join(', ')+']']
 case 'broadcast':return [0,2,4].map(v=>'Row '+v/2+' gives ('+v+' + '+g+') + ('+(v+1)+' + '+b+') = '+f(v+g)+' + '+f(v+1+b)+' = '+f(2*v+1+g+b))
 case 'keys':return ['Split seed '+c.seed+' into two keys. Each produces '+n+' centered draws scaled by '+u+'.',series?'First draw '+f(series.First[0])+'. Replay '+f(series.Replay[0])+'. Other key '+f(series.Split[0])+'.':waiting,stats?'Largest replay difference = '+f(stats['Replay max error']):waiting]
 case 'autodiff':return ['Square '+x+' to get '+f(x*x)+'. Multiply by 3 for '+f(3*x*x)+'.','Subtract 2 for exact slope '+f(3*x*x-2)+'.','Compare points '+f(x-c.delta)+' and '+f(x+c.delta)+'. Their height difference divided by '+f(2*c.delta)+' gives '+f(3*x*x-2+c.delta**2)+'.']
 case 'batches':return ['Count draws below '+p+' in each of '+n+' rows of 16.',series?'Row zero has '+Math.round(series.Mapped[0]*16)+' passes. Divide by 16 for '+f(series.Mapped[0])+'.':waiting,stats?'Average of the row fractions ≈ '+f(stats['Mean fraction']):waiting]
 case 'compiled':return ['Space '+c.size+' points from 0 to 1 by steps of 1 ÷ '+(c.size-1)+'.','The last angle is '+g+' × 1. Its sine is '+f(Math.sin(g))+'. Square for '+f(Math.sin(g)**2)+'.',stats?'Sum over the grid ≈ '+f(stats['Sum of squares']):'Run to sum the grid.']
 case 'scan':return ['Start at zero. Keep half of nonpositive values or multiply positive ones by '+g+'.',...(series?series.State.slice(0,3).map((v,i)=>'Step '+(i+1)+' retains '+f(v-series.Innovation[i])+' and adds '+f(series.Innovation[i])+' to reach '+f(v)): [waiting]),stats?'After '+m+' steps → '+f(stats['Scan result']):waiting]
 case 'trees':{
 const slope=4*(g-2)/3
 return ['Fit 2x + 1 at −1, 0 and 1. Start with weight '+g+' and bias 0. Errors are '+f(1-g)+', −1, '+f(g-3)+'.','Average twice each error times x. Weight slope = 4 × ('+g+' − 2) ÷ 3 ≈ '+f(slope)+'.','First weight = '+g+' − ('+f(h*slope)+') ≈ '+f(g-h*slope)]}
 case 'execution':{
 let q=initial
 return ['Start with chance '+initial+' of one.',...Array.from({length:c.repeats},(_,i)=>{const stay=q*(1-p),flip=(1-q)*p;q=stay+flip;return 'Step '+(i+1)+' · stay '+f(stay)+' + flip '+f(flip)+' → '+f(q)}), 'Final P(1) ≈ '+f(q)]}
 case 'dial':return ['Stay at '+c.position+' with chance '+f(1-p)+'.','Backward to '+(c.position+4)%5+' gets '+p+' × '+c.back+' = '+f(p*c.back),'Forward to '+(c.position+1)%5+' gets '+p+' × '+f(1-c.back)+' = '+f(p*(1-c.back))]
 case 'pmode':return ['Start at zero and add '+b+'. Centered noise has average zero.','Mean = '+b+' and variance = '+u+' × '+u+' = '+f(u*u)]
 case 'boltzmann':{
 const E=-4*J-4*c.h,W=Math.exp(-beta*E)
 return ['For ++++ all four neighboring products are 1. Energy = −4J − 4h = '+f(E),'Weight = exp('+f(-beta*E)+') ≈ '+f(W),stats?'Divide by the sum of all 16 weights, '+f(stats['Partition sum'])+', for P(++++) ≈ '+f(W/stats['Partition sum']):'Run to normalize weights.']}
 case 'diffusion':{
 const dt=c.duration/m,q=(1-Math.exp(-2*dt))/2
 return ['Divide duration by '+m+' for a slice of '+f(dt)+'. Each edge exchanges at unit rate.','The transferred share is (1 − exp(−2 × '+f(dt)+')) ÷ 2 ≈ '+f(q)+'. Apply left then right.','After one slice the right end holds '+f(q)+'² ≈ '+f(q*q)+'.']}
 case 'reaction':return ['Slice duration = '+c.duration+' ÷ '+m+' ≈ '+f(c.duration/m),'Survival per slice = exp(−'+f(c.up*c.duration/m)+') ≈ '+f(Math.exp(-c.up*c.duration/m)),'Jump chance = '+f(-Math.expm1(-c.up*c.duration/m))+'. Survival over all slices ≈ '+f(Math.exp(-c.up*c.duration))]
 case 'denoise':{
 const yes=hit*p,no=(1-hit)*(1-p)
 return ['Readings are 00101110. A bright first pixel must flip to explain the observed zero.','Bright weight = '+hit+' × '+p+' = '+f(yes)+'. Dark weight = '+f(1-hit)+' × '+f(1-p)+' = '+f(no)+'.','First bright probability = '+f(yes)+' ÷ '+f(yes+no)+' ≈ '+f(yes/(yes+no))]}
 case 'convolution':return ['Input is 00111010 with zero padding. At index 2, weights [¼,½,¼] meet [0,1,1].','Local average = 0 + 0.5 + 0.25 = 0.75. Score = '+g+' × 0.75 + ('+b+') = '+f(.75*g+b),'Chance at index 2 = 1 ÷ (1 + exp('+f(-.75*g-b)+')) ≈ '+f(sigmoid(.75*g+b))]
 case 'affine':return ['Square row weights. First row contributes '+f(a*a+c.b**2)+' and second '+f(c.c**2+c.d**2)+'.','Rows share '+f(a*c.c+c.b*c.d)+' covariance. Add independent noise variances '+f(u*u)+' and '+f(c.spread**2)+' to the diagonal.','Variances = ['+f(a*a+c.b**2+u*u)+', '+f(c.c**2+c.d**2+c.spread**2)+']']
 case 'filtering':{
 const k=u*u/(u*u+c.spread**2)
 return ['Start at zero. First predicted variance is '+f(u*u)+' and reading variance is '+f(c.spread**2)+'.','Divide predicted variance by their sum for gain '+f(k)+'.',series?'First update = 0 + '+f(k)+' × ('+f(series.Observed[0])+' − 0) ≈ '+f(series.Filtered[0]):waiting]}
 case 'langevin':return ['Keep 1 − '+h+' = '+f(1-h)+' of '+x+'.','Multiply a fresh standard normal draw by √'+f(2*h)+' ≈ '+f(Math.sqrt(2*h))+'.','Expected next position = '+f((1-h)*x)+' and added variance = '+f(2*h)]
 case 'factors':{
 const first=c.order?1+b:g
 return ['Follow input 1 through '+(c.order?'shift':'scale')+' to '+f(first)+'.',c.depth===1?'Stop at '+f(first)+'.':'Then '+(c.order?'multiply by '+g:'add '+b)+' for '+f(c.order?first*g:first+b)+'.']}
 case 'block':return ['Start at ++++. Both neighbors contribute +1, so s = 2.','Score = 2 × '+J+' × 2 = '+f(4*J),'First plus chance = 1 ÷ (1 + exp('+f(-4*J)+')) ≈ '+f(sigmoid(4*J))]
 case 'losses':{
 const q=sigmoid(t),yes=-p*Math.log(q),no=-(1-p)*Math.log(1-q)
 return ['Convert score '+t+' to q = 1 ÷ (1 + exp('+f(-t)+')) ≈ '+f(q),'Weighted surprises are −'+p+' × ln('+f(q)+') ≈ '+f(yes)+' and −'+f(1-p)+' × ln('+f(1-q)+') ≈ '+f(no)+'.','Cross-entropy ≈ '+f(yes+no)]}
 case 'estimators':return ['Mean minus target = '+t+' − ('+b+') = '+f(t-b),'Centered noise has mean zero. Double the gap for expected slope '+f(2*(t-b))+'.']
 case 'contrast':return ['Equal pairs count +1 and others −1. Data score = 2 × '+p+' − 1 = '+f(2*p-1)+'.','Start at J = 0. Refresh each sign with chance 0.5 for '+c.depth+' rounds.',series?'First restarted model score ≈ '+f(2*p-1-series.CD[0]/h)+'. Multiply the gap by '+h+' for new J ≈ '+f(series.CD[0]):waiting]
 case 'maxcut':return ['Connections are 01, 12, 23, 30 and 02. Start with all signs equal for score 0.','Moving vertex 0 alone changes edges 01, 30 and 02. Each contributes (1 − (−1)) ÷ 2 = 1.','Candidate score = 1 + 0 + 0 + 1 + 1 = 3. Compare the sampled search below.']
 case 'policy':{
 const q=series?.Estimate?.[0]
 return ['At reserve zero a demand costs 1 and no demand costs 0. Compare 51 reserves from 0 to 1.','Population mean = '+p+' and spread = √('+f(p*(1-p))+') ≈ '+f(Math.sqrt(p*(1-p))), 'Population score at zero ≈ '+f(p+c.risk*Math.sqrt(p*(1-p)))+(q!=null?'. Sample mean = '+f(q)+'. Sample score = '+f(series.Penalized[0]):'')]}
 case 'atmosphere':{
 const wet=c.prior*(c.alert?hit:1-hit),dry=(1-c.prior)*(c.alert?c.false:1-c.false),q=wet/(wet+dry)
 return ['Weight the reading. Wet contributes '+f(wet)+' and dry '+f(dry)+'.','Today’s wet chance = '+f(wet)+' ÷ '+f(wet+dry)+' ≈ '+f(q),'Tomorrow = '+f((1-q)*c.enter)+' entering + '+f(q*(1-c.leave))+' staying ≈ '+f((1-q)*c.enter+q*(1-c.leave))]}
 default:{
 const start=id==='shift'?c.position:initial
 const to=({pbit:1-start,pnot:1-start,pswap:[0,2,1,3][start],pcnot:[0,1,3,2][start],reset:0,copy:[0,0,3,3][start],jump:[0,1,1,3][start],shift:(start+1)%5})[id]
 if(to==null)throw Error('Missing walkthrough for '+id)
 const name=(i:number)=>['pswap','pcnot','copy','jump'].includes(id)?i.toString(2).padStart(2,'0'):String(i)
 return ['Idle keeps '+name(start)+' with chance 1 − '+p+' = '+f(1-p)+'.','The active branch sends '+name(start)+' → '+name(to)+' with chance '+p+'.',start===to?'Both paths end at '+name(to)+'. Add their chances for 1.':'Chance of change = '+p+'.']
 }
 }
}
