"""Self-contained, inspectable experiments. Functions return plots and measurements."""
import numpy as np
from time import perf_counter


def graph(title,guide,x,kind="line",**series):
    return dict(title=title,guide=guide,x=list(x),kind=kind,series=series)


def functions(x,gain,bias):
    grid=np.linspace(-5,5,101)
    y=gain*x+bias
    return [graph("Input x · output f(x)", "Follow the sloped line at the chosen input. Its height changes by the gain per unit step. The dot marks your answer. Move one unit right along the dashed triangle to see the gain. The ring on the vertical axis marks the bias.",grid,Function=gain*grid+bias)],{"f(x)":y,"Range on this domain":sorted([bias-5*gain,bias+5*gain])}


def vectors(x,y,gain,w2=1.):
    v=np.array([x,y])
    w=np.array([gain,w2])
    return [graph("Coordinate · contribution","Read across each row, then add the two contributions. Each contribution is one item’s cost. A negative weight turns a charge into a credit.",[1,2],"bar",Vector=v,Weights=w,Products=v*w)],{"Dot product":v@w,"Length":np.linalg.norm(v),"Shape":list(v.shape)}


def matrices(a,b,c,d,x,y):
    A=np.array([[a,b],[c,d]])
    v=np.array([x,y])
    B=np.array([[0,-1],[1,0]])
    return [graph("Output index · coordinate","Row dot products give the two heights. Compare applying the quarter turn B before or after A. Unequal axis stretches expose the effect of order.",[1,2],"bar",Av=A@v,ABv=A@B@v,BAv=B@A@v)],{"A times v":A@v,"A plus identity":A+np.eye(2),"Transpose":A.T,"A times B":A@B,"B times A":B@A}


def transform(a,b,c,d,bias):
    A=np.array([[a,b],[c,d]])
    # Trace an asymmetric triangle, including its edges.
    corners=np.array([[0,0],[2,0],[0,1],[0,0]])
    points=np.concatenate([np.linspace(u,v,50) for u,v in zip(corners,corners[1:])])
    out=points@A.T+[bias,0]
    return [graph("Plane · horizontal and vertical coordinates","The two outlines show the same triangle before and after the map. A negative determinant reverses orientation. Try rows [0, −1] and [1, 0] for a quarter turn. Bias translates the result.",np.arange(len(out)),"plane",Input=points,Output=out)],{"Area multiplier":abs(np.linalg.det(A)),"Signed determinant":np.linalg.det(A),"Transformed corners":corners@A.T+[bias,0]}


def eigen(p,steps):
    K=np.array([[1-p,p],[p,1-p]])
    v=np.array([1.,0.])
    values=[v]
    for _ in range(steps):
        v=K@v
        values.append(v)
    x=np.arange(steps+1)
    return [graph("Applications · coordinates","Start with all the water on the first side. Each step exchanges the chosen share. A negative difference means the second side now holds more. Try p above one half.",x,First=np.array(values)[:,0],Second=np.array(values)[:,1],Difference=(1-2*p)**x)],{"Difference eigenvalue":1-2*p,"Fixed eigenvalue":1,"Fixed vector":[.5,.5]}


def exponential(x):
    grid=np.linspace(-3,3,61)
    weight=np.exp(x)
    return [graph("Exponent · positive weight","The horizontal coordinate is an exponent. Each step right multiplies height by e. The level line marks the selected weight. Negative inputs still produce positive heights.",grid,Exponential=np.exp(grid),Selected=np.full(61,weight))],{"Weight":weight,"Recovered input":np.log(weight)}


def logits(theta):
    grid=np.linspace(-6,6,121)
    p=1/(1+np.exp(-theta))
    return [graph("Logit · probability","The level guide is the chosen probability. The S curve is steepest near zero. Near either end even a large logit change hardly moves the probability.",grid,Sigmoid=1/(1+np.exp(-grid)),Selected=np.full(121,p))],{"Probability":p,"Odds":np.exp(theta),"Recovered logit":np.log(p/(1-p))}


def tangent(x,gain):
    grid=np.linspace(-5,5,101)
    f=lambda t:(gain*t)**2
    slope=2*(gain*x)*gain
    return [graph("Input · function and tangent","The straight line touches the curve at your chosen x and matches its local slope. Change gain to see how both the inner scale and the outer square affect steepness.",grid,Curve=f(grid),Tangent=f(x)+slope*(grid-x))],{"Derivative":slope,"Value":f(x),"Centered difference":(f(x+.001)-f(x-.001))/.002}


def direction(x,y):
    g=np.array([2*x,4*y])
    t=np.linspace(0,2*np.pi,120)
    radius=np.sqrt(x*x+2*y*y)
    ellipse=np.column_stack([radius*np.cos(t),radius*np.sin(t)/np.sqrt(2)])
    return [graph("Two inputs · equal-cost contour","The outline joins points with the same cost. The arrow points uphill at a right angle to that outline. Its drawn length is one fifth of the gradient length to fit the screen. At zero it disappears.",range(len(t)),"plane",Contour=ellipse,Gradient=np.linspace([x,y],np.array([x,y])+.2*g,len(t)))],{"Gradient":g,"Cost":radius**2}


def integration(limit,steps):
    edges=np.linspace(0,limit,steps+1)
    mid=(edges[:-1]+edges[1:])/2
    area=np.sum(mid**2)*limit/steps
    return [graph("Slice midpoint · height","Each bar samples the square function. Multiply each height by the common slice width and sum. Narrower slices improve the area estimate.",mid,"bar",Height=mid**2)],{"Estimated area":area,"Exact area":limit**3/3,"Slice width":limit/steps}


def landscape(x,rate,tilt,steps):
    def cost(t):return (t*t-1)**2+tilt*t
    grid=np.linspace(-2,2,161)
    path=[x]
    for _ in range(steps):
        x=np.clip(x-rate*(4*x*(x*x-1)+tilt),-2,2)
        path.append(x)
    return [graph("Position · cost","The two valleys are possible stopping places. The horizontal line marks the cost reached by this run. Compare it with the bottom of the lower valley.",grid,Cost=cost(grid),Final=np.full(len(grid),cost(x))),
            graph("Iteration · position","Read from left to right to follow the search. Each step subtracts the slope times the learning rate and stays inside [−2,2]. A large step can make the position bounce back and forth.",range(steps+1),Position=path)],{"Final position":x,"Final cost":cost(x),"Best grid cost":cost(grid).min()}


def uniform(rng,n,limit):
    samples=rng.uniform(0,limit,n)
    counts,edges=np.histogram(samples,20,(0,limit))
    return [graph("Position · density","Bars group the draws into 20 equal intervals. The area of a bar gives the fraction in that interval. The reference height falls as the width grows because total area stays one.",(edges[1:]+edges[:-1])/2,"bar",Density=counts*20/(n*limit),Theory=np.full(20,1/limit)),
            graph("Upper bound · cumulative probability","Moving the bound right collects more of the uniform interval. The expected line rises at constant slope. The sampled line counts all draws up to each edge.",edges,CDF=edges/limit,Sample=np.r_[0,counts.cumsum()/n])],{"Density":1/limit,"Expected value":limit/2,"Sample mean":samples.mean()}


def moments(rng,n,bias,noise,rho):
    z=rng.normal(size=(n,2))
    x=bias+noise*z[:,0]
    y=rho*z[:,0]+np.sqrt(1-rho*rho)*z[:,1]
    return [graph("Horizontal X · vertical Y","Each dot is a paired draw. Shared noise tilts the cloud. Changing bias moves its center, whereas increasing the X scale stretches the cloud and rescales covariance.",x[:500],"scatter",Y=y[:500])],{"Expected covariance":rho*noise,"Empirical covariance":np.cov([x,y]),"Mean X":x.mean(),"Variance X":x.var(),"SD X":x.std(),"Correlation":np.corrcoef(x,y)[0,1]}


def conditional(rng,n,p,hit,false):
    mass=np.array([p*hit,p*(1-hit),(1-p)*false,(1-p)*(1-false)])
    observed=rng.multinomial(n,mass)/n
    return [graph("Joint outcomes · probability","The first digit records whether the source is on. The second records a positive reading. Add 11 and 01 for the total chance of a positive reading. For the chance given that the source is on, divide 11’s share by the combined shares of 11 and 10.",["11","10","01","00"],"bar",Joint=mass,Sample=observed)],{"Sensor marginal":mass[0]+mass[2],"Joint 11":mass[0],"Sensor given source":mass[0]/p,"If independent":p*(mass[0]+mass[2])}


def kernels(p,hit,false,steps):
    K=np.array([[1-false,1-hit],[false,hit]])
    v=np.array([1-p,p])
    path=[v]
    for _ in range(steps):
        v=K@v
        path.append(v)
    return [graph("Kernel applications · state probability","Zero and One show how a whole group splits. The heights always sum to one. When hit and false alarm rates match, the next split is the same for every starting group.",range(steps+1),Zero=np.array(path)[:,0],One=np.array(path)[:,1])],{"Final distribution":v,"Column kernel":K,"Row convention":K.T,"Composed kernel":np.linalg.matrix_power(K,steps)}


def rates(up,down,duration):
    from scipy.linalg import expm
    Q=np.array([[-up,down],[up,-down]])
    t=np.linspace(0,duration,51)
    K=expm(Q*duration)
    steady=up/(up+down)
    return [graph("Elapsed time · probability of one","From zero, probability approaches the horizontal equilibrium line exponentially. Faster rates speed up relaxation even if the ratio stays fixed.",t,State=[expm(Q*s)[1,0] for s in t],Equilibrium=np.full(len(t),steady))],{"Equilibrium":steady,"Generator":Q,"Transition matrix":K,"Final probability":K[1,0]}


def convergence(rng,p):
    sizes=np.array([10,100,1000,10000])
    x=rng.random(10000)<p
    q=x.cumsum()[sizes-1]/sizes
    se=np.sqrt(p*(1-p)/sizes)
    return [graph("Draw count · relative frequency","Each group includes more draws from the same sequence. Compare the observed shares of ones and zeros with their target chances. The gap can grow temporarily.",sizes,"bar",Ones=q,Zeros=1-q,TargetOne=np.full(4,p),TargetZero=np.full(4,1-p)),
            graph("Draw count · absolute error","The reference standard error shrinks with the square root of count. The actual gap varies across seeds and can exceed that typical size.",sizes,Error=abs(q-p),SE=se)],{"Final estimate":q[-1],"Theoretical SE":se[-1]}


def metropolis(rng,n,beta,burn):
    energy=np.array([0.,2.,1.,3.,.5])
    weights=np.exp(-beta*energy)
    counts=np.zeros(5)
    state=0
    trace=[]
    for i in range(n+burn):
        proposal=(state+rng.choice([-1,1]))%5
        if rng.random()<min(1,weights[proposal]/weights[state]):
            state=proposal
        trace.append(state)
        if i>=burn:counts[state]+=1
    return [graph("Ring site · stationary mass","Each bar gives a share of visits to one of five sites. Compare observed visits with the long-run target. A high beta favors cheap sites but can trap the walker near its start.",range(5),"bar",Target=weights/weights.sum(),Observed=counts/n),
            graph("Iteration · visited site","Follow the walker for up to 300 moves, including the early draws discarded from the counts. A flat step means it stayed at the same site.",range(min(300,len(trace))),"step",Site=trace[:300])],{"Mass at zero":weights[0]/weights.sum(),"Observed at zero":counts[0]/n}

def arrays(gain,index):
    import jax.numpy as jnp
    original=jnp.arange(6,dtype=jnp.float32)
    edited=original.at[index].set(gain)
    return [graph("Index · stored value","Each pair of bars compares a position before and after replacement. The first position is 0. Set the new value equal to the position number to make both bars match.",range(6),"bar",Original=np.asarray(original),Updated=np.asarray(edited))],{"Selected value":float(edited[index]),"Shape":list(edited.shape),"Dtype":str(edited.dtype)}


def broadcast(gain,bias):
    import jax.numpy as jnp
    x=jnp.arange(6.).reshape(3,2)
    y=x+jnp.array([gain,bias])
    total=y@jnp.ones(2)
    return [graph("Row index · values","Each row receives the same two offsets. Left and Right are the adjusted entries. Sum adds them. Increasing one offset by 1 raises every row total by 1.",range(3),"bar",Left=np.array(y[:,0]),Right=np.array(y[:,1]),Sum=np.array(total))],{"Total":float(jnp.sum(y)),"Broadcast result":np.asarray(y),"Row reduction":np.array(y.sum(axis=1))}


def keys(seed,n,noise):
    import jax.random as jr
    root=jr.key(seed)
    a,b=jr.split(root)
    draw=lambda key:np.array(noise*jr.normal(key,(n,)))
    x=draw(a)
    y=draw(b)
    return [graph("Draw index · normal value","First and Replay use the same key, so one line covers the other. Split uses a different key. Move the seed to change both sequences together.",range(40),First=x[:40],Replay=draw(a)[:40],Split=y[:40])],{"Replay max error":abs(x-draw(a)).max(),"Split correlation":np.corrcoef(x,y)[0,1],"First draw":x[0]}


def autodiff(x,delta):
    import jax
    import jax.numpy as jnp
    def f(t):return t**3-2*t
    value,slope=jax.value_and_grad(f)(float(x))
    grid=jnp.linspace(-3,3,61)
    numerical=lambda t:(f(t+delta)-f(t-delta))/(2*delta)
    jac=jax.jacfwd(lambda t:jnp.stack([f(t),t*t]))(float(x))
    return [graph("Input · derivative","The manual and automatic slopes coincide. A large difference step smooths over curvature. Extremely small steps lose precision in float32 subtraction.",np.array(grid),Manual=np.array(3*grid**2-2),Automatic=np.array(jax.vmap(jax.grad(f))(grid)),Finite=np.array(numerical(grid)))],{"Automatic slope":float(slope),"Function value":float(value),"Manual slope":3*x*x-2,"Finite difference":float(numerical(float(x))),"Second derivative":float(jax.grad(jax.grad(f))(float(x))),"Jacobian of two outputs":np.asarray(jac)}


def batches(n,seed,p):
    import jax
    import jax.numpy as jnp
    # Draw once so both implementations process identical inputs.
    u=jax.random.uniform(jax.random.key(seed),(n,16))
    host=np.asarray(u)
    t=perf_counter()
    loop=np.array([np.mean(row<p) for row in host])
    mid=perf_counter()
    batch=jax.vmap(lambda row:jnp.mean(row<p))(u).block_until_ready()
    end=perf_counter()
    return [graph("Batch index · fraction below p","Each group uses 16 draws. Loop checks rows one by one. Mapped applies the same calculation to every row. The lines overlap because they use identical draws.",range(50),Loop=loop[:50],Mapped=np.array(batch[:50]))],{"Mean fraction":float(batch.mean()),"Maximum gap":abs(loop-np.array(batch)).max(),"Loop ms":1000*(mid-t),"vmap first call ms":1000*(end-mid)}


def compiled(size,gain):
    import jax
    import jax.numpy as jnp
    x=jnp.linspace(0.,1.,size).block_until_ready()
    def f(v):return jnp.sum(jnp.sin(gain*v)**2)
    times=[]
    start=perf_counter()
    lowered=jax.jit(f).lower(x)
    traced=perf_counter()
    executable=lowered.compile()
    built=perf_counter()
    for _ in range(6):
        t=perf_counter()
        y=executable(x).block_until_ready()
        times.append(1000*(perf_counter()-t))
    return [graph("Execution · milliseconds","These calls reuse one compiled executable. Compilation and tracing are separate below. Compare larger shapes after warm-up. Scheduling and caches introduce timing noise.",range(1,7),"bar",Runtime=times)],{"Sum of squares":float(y),"Trace ms":1000*(traced-start),"Compile ms":1000*(built-traced),"First call ms":times[0],"Repeat median ms":np.median(times[1:])}


def scan(seed,steps,gain,noise):
    import jax
    import jax.numpy as jnp
    inputs=noise*jax.random.normal(jax.random.key(seed),(steps,))
    def step(x,e):
        y=jax.lax.cond(x>0,lambda z:gain*z,lambda z:.5*z,x)+e
        return y,y
    last,path=jax.lax.scan(step,0.,inputs)
    check=jax.lax.fori_loop(0,steps,lambda i,x:step(x,inputs[i])[0],0.)
    return [graph("Step · state","Innovation is the fresh random amount. State combines it with the old value multiplied by the gain for positive values or by one half otherwise. Look for a big surprise and trace its effect.",range(1,steps+1),State=np.asarray(path),Innovation=np.asarray(inputs))],{"Scan result":float(last),"Loop result":float(check)}


def trees(rate,steps,gain):
    import jax
    import jax.numpy as jnp
    x=jnp.array([-1.,0.,1.])
    target=2*x+1
    params={"w":float(gain),"b":0.}
    def loss(t):return jnp.mean((t["w"]*x+t["b"]-target)**2)
    history=[]
    for _ in range(steps):
        value,grad=jax.value_and_grad(loss)(params)
        history.append(float(value))
        params=jax.tree.map(lambda w,g:w-rate*g,params,grad)
    return [graph("Update · mean squared error","Height is the average of three squared errors before each update. Closer to zero means a better fit. A learning rate that is too large can make the error bounce or grow.",range(steps),Loss=history)],{"Final loss":float(loss(params)),"Slope":float(params["w"]),"Bias":float(params["b"])}


def binary(gate,p,initial,n,seed):
    import jax
    import jax.numpy as jnp
    from torx import psc
    one=gate in ("PNOT","PReset")
    op=getattr(psc,gate)(0 if one else [0,1])
    width=1 if one else 2
    bits=jnp.array([initial] if one else divmod(initial,2),dtype=jnp.int32)
    theta=jnp.array([jnp.log(p/(1-p))])
    K=np.asarray(op.get_matrix(theta))
    circuit=psc.DiscretePCircuit([op])
    sim=psc.BranchingSimulator(num_samples=n)
    compiled=sim.build_circuit(circuit,[theta])
    samples=np.asarray(sim.sample(compiled,bits,jax.random.key(seed)))
    codes=samples@np.array([1] if one else [2,1])
    labels=[format(i,f"0{width}b") for i in range(2**width)]
    observed=np.bincount(codes,minlength=len(labels))/n
    return [graph("Output bitstring · probability","Read down the selected matrix column. Each bar compares its exact entry with a sample fraction. A branch that leaves the input unchanged adds to the stay probability.",labels,"bar",Theory=K[:,initial],Sample=observed)],{"Change probability":1-float(K[initial,initial]),"Observed change":1-observed[initial],"Transition matrix":K,"First five samples":samples[:5],"Input":labels[initial],"Logit":float(theta[0])}


def execution(p,initial,n,seed,repeats):
    import jax
    import jax.numpy as jnp
    from torx import psc
    circuit=psc.DiscretePCircuit([psc.PNOT(0)],reps=repeats)
    params=[jnp.array([jnp.log(p/(1-p))])]
    exact=psc.StateVectorSimulator()
    state=jnp.eye(2)[initial]
    probs=exact.density(exact.build_circuit(circuit,params),state)
    sim=psc.BranchingSimulator(num_samples=n)
    out=sim.expval_all(sim.build_circuit(circuit,params),jnp.array([initial]),jax.random.key(seed))
    return [graph("Final bit · probability","Exact shows the predicted share ending in each bit. Readout counts results from random trials. Two almost certain flips tend to undo one another.",[0,1],"bar",Exact=np.array(probs),Readout=[1-float(out[0]),float(out[0])])],{"Exact one":float(probs[1]),"Sample mean":float(out[0])}


def dial(p,position,back,n,seed):
    import jax
    import jax.numpy as jnp
    from torx import psc
    # Partition the moving mass between clockwise and counterclockwise.
    weights=jnp.array([1-p,p*(1-back),p*back])
    theta=jnp.log(weights[1:]/weights[0])
    gate=psc.PditCycle(0,5)
    K=np.asarray(gate.get_matrix(theta))
    sim=psc.BranchingSimulator(num_samples=n)
    compiled=sim.build_circuit(psc.DiscretePCircuit([gate]),[theta])
    x=sim.sample(compiled,jnp.array([position]),jax.random.key(seed))
    return [graph("Dial position · probability","A five-position dial wraps across the 4 to 0 boundary. Compare the three exact branches with sampled frequencies. Back controls the fraction of moves that reverse direction.",range(5),"bar",Theory=K[:,position],Sample=np.bincount(np.array(x[:,0]),minlength=5)/n)],{"Stay probability":1-p,"Transition matrix":K,"Input":str(position)}


def shift(p,position,n,seed):
    import jax
    import jax.numpy as jnp
    from torx import psc
    gate=psc.PditShift(0,5)
    t=jnp.array([jnp.log(p/(1-p))])
    K=np.array(gate.get_matrix(t))
    sim=psc.BranchingSimulator(num_samples=n)
    samples=sim.sample(sim.build_circuit(psc.DiscretePCircuit([gate]),[t]),jnp.array([position]),jax.random.key(seed))
    return [graph("Dial position · output mass","The pointer stays put or moves ahead by one. Try starting at 4. The next label is 0, so these are the only two bars that can rise.",range(5),"bar",Exact=K[:,position],Observed=np.bincount(np.array(samples[:,0]),minlength=5)/n)],{"Forward mass":p,"Transition matrix":K,"Input":str(position)}


def pmode(bias,noise,n,seed):
    import jax
    import jax.numpy as jnp
    from torx import psc
    gate=psc.AffineGaussianGate([0],dims=(1,))
    params=dict(A=jnp.eye(1),b=jnp.array([float(bias)]),log_var=jnp.array([jnp.log(noise**2)]))
    origin=dict(discrete=jnp.zeros(0,dtype=jnp.int32),continuous=jnp.zeros(1))
    y=psc.HybridPCircuit([gate]).sample_multiple(jax.random.key(seed),origin,[params],n_samples=n)
    x=np.array(y["continuous"][:,0])
    hist,e=np.histogram(x,40,density=True)
    mid=(e[:-1]+e[1:])/2
    return [graph("Mode value · density","Each bin counts a range of real values per unit width. Increasing noise spreads the same mass over a wider range. Bias translates the bell.",mid,Theory=np.exp(-.5*((mid-bias)/noise)**2)/(noise*np.sqrt(2*np.pi)),Sample=hist)],{"Expected mean":bias,"Sample mean":x.mean(),"Variance":x.var()}


def affine(a,b,c,d,bias,offset,noise,spread,n,seed):
    import jax
    import jax.numpy as jnp
    from torx import psc
    A=np.array([[a,b],[c,d]],float)
    m=np.array([bias,offset],float)
    var=np.square([noise,spread])
    gate=psc.AffineGaussianGate([0,1],dims=(1,1))
    source=gate.init_params(jax.random.key(0))
    params=dict(A=jnp.asarray(A),b=jnp.asarray(m),log_var=jnp.log(jnp.array(var)))
    origin=dict(discrete=jnp.zeros(0,dtype=jnp.int32),continuous=jnp.zeros(2))
    y=psc.HybridPCircuit([gate,gate]).sample_multiple(jax.random.key(seed),origin,[source,params],n_samples=n)
    x=np.array(y["continuous"])
    return [graph("Output coordinate 1 · coordinate 2","Each dot is a pair of readings. The two inputs start independently with average zero and spread one. Increase b or c to mix them. A tilted cloud shows that the outputs tend to change together.",x[:500,0],"scatter",Output=x[:500,1])],{"First variance":float(a*a+b*b+noise**2),"Expected mean":m,"Sample mean":x.mean(0),"Expected covariance":A@A.T+np.diag(var),"Sample covariance":np.cov(x.T)}


def boltzmann(rng,J,h,beta,n):
    from itertools import product
    states=np.array(list(product([-1,1],repeat=4)))
    energy=-J*(states*np.roll(states,1,axis=1)).sum(1)-h*states.sum(1)
    weights=np.exp(-beta*energy)
    mass=weights/weights.sum()
    labels=[''.join('+' if s>0 else '-' for s in row) for row in states]
    return [graph("Spin configuration · energy","Read each pattern as four signs in a ring. Every matching neighboring pair adds −J to the cost. Compare the lowest bars here with the highest chances below.",labels,"bar",Cost=energy),
            graph("Spin configuration · probability","Divide each weight by the sum of all 16 weights to get its chance. At beta zero all patterns tie. Raising beta favors cheaper patterns. The sample bars count actual draws.",labels,"bar",Gibbs=mass,Sample=rng.multinomial(n,mass)/n)],{"Minimum energy":energy.min(),"Partition sum":weights.sum(),"Largest mass":mass.max()}


def diffusion(duration,steps):
    from scipy.linalg import expm
    left=np.array([[-1.,1,0],[1,-1,0],[0,0,0]])
    right=left[::-1,::-1]
    Q=left+right
    def propagate(k):
        A=expm(left*duration/k)
        B=expm(right*duration/k)
        return np.linalg.matrix_power(B@A,k)[:,0]
    exact=expm(Q*duration)[:,0]
    approx=propagate(steps)
    return [graph("Vertex · probability","Start at site 0. Exact allows flow on both links at once. Split shares left then right, while Reverse starts on the right. Increase the slice count to make the three answers closer.",[0,1,2],"bar",Exact=exact,Split=approx,Reverse=np.linalg.matrix_power(expm(left*duration/steps)@expm(right*duration/steps),steps)[:,0])],{"Maximum error":abs(exact-approx).max(),"Adjacency":Q-np.diag(np.diag(Q)),"Generator":Q}


def reaction(up,duration,steps,n,seed):
    import jax
    import jax.numpy as jnp
    from torx import psc
    # A single conserved token moves from 10 to 01.
    chance=-np.expm1(-up*duration/steps)
    circuit=psc.DiscretePCircuit([psc.PJUMP([0,1])],reps=steps)
    sim=psc.BranchingSimulator(num_samples=n)
    theta=jnp.array([jnp.log(chance/(1-chance))])
    compiled=sim.build_circuit(circuit,[theta])
    samples=np.array(sim.sample(compiled,jnp.array([1,0]),jax.random.key(seed)))
    survival=np.exp(-up*duration)
    return [graph("Species · occupancy","The transfer consumes A and creates B. Bars should total one per series. Increase elapsed time to deplete A. This single irreversible channel has an exact finite-time probability.",["A","B"],"bar",Theory=[survival,1-survival],Observed=samples.mean(0))],{"One-step jump":chance,"Remaining A":samples[:,0].mean()}


def denoise(p,hit,n,seed):
    import jax
    import jax.numpy as jnp
    from torx import psc
    # hit is the prior probability of a bright center pixel.
    readings=np.array([0,0,1,0,1,1,1,0])
    likelihood=np.where(readings,1-p,p)
    post=hit*likelihood/(hit*likelihood+(1-hit)*(1-likelihood))
    # One shared kernel on all pixels. Each column starts at the observed bit.
    flip=np.where(readings,1-post,post)
    gates=[psc.PNOT(i) for i in range(len(readings))]
    sim=psc.BranchingSimulator(num_samples=n)
    compiled=sim.build_circuit(psc.DiscretePCircuit(gates),[jnp.array([np.log(q/(1-q))]) for q in flip])
    output=sim.sample(compiled,jnp.array(readings),jax.random.key(seed))
    return [graph("Pixel · brightness probability","Input is the observed dark or bright pixel. Posterior is the revised chance of brightness. Sample is the fraction of reconstructions that came out bright. At flip chance 0.5 the reading gives no help.",range(8),"bar",Input=readings,Posterior=post,Sample=np.array(output).mean(0))],{"First posterior":post[0],"Mean posterior":post.mean()}


def convolution(gain,bias,seed,n):
    import jax
    import jax.numpy as jnp
    from torx import psc
    x=np.array([0.,0.,1.,1.,1.,0.,1.,0.])
    # A shared three-tap host filter supplies position-specific logits.
    local=np.convolve(x,[.25,.5,.25],mode="same")
    logits=local*gain+bias
    sim=psc.BranchingSimulator(num_samples=n)
    circuit=psc.DiscretePCircuit([psc.PNOT(i) for i in range(8)])
    compiled=sim.build_circuit(circuit,[jnp.array([t]) for t in logits])
    draws=sim.sample(compiled,jnp.zeros(8,dtype=jnp.int32),jax.random.key(seed))
    return [graph("Position · activation","The same filter slides across eight inputs with zeros outside. Neighboring bright inputs raise local averages. Positive gain turns high averages into more frequent active bits.",range(8),"bar",Input=x,Local=local,Theory=1/(1+np.exp(-logits)),Observed=np.asarray(draws).mean(0))],{"First logit":logits[0],"Peak logit":logits.max()}


def filtering(rng,steps,noise,spread):
    hidden=np.cumsum(rng.normal(0,noise,steps))
    obs=hidden+rng.normal(0,spread,steps)
    mean=var=0.
    estimates=[]
    variances=[]
    for y in obs:
        var+=noise**2
        gain=var/(var+spread**2)
        mean+=gain*(y-mean)
        var*=1-gain
        estimates.append(mean)
        variances.append(var)
    smooth=estimates.copy()
    for i in range(steps-2,-1,-1):
        smooth[i]+=variances[i]/(variances[i]+noise**2)*(smooth[i+1]-estimates[i])
    return [graph("Step · signal value","The hidden walk is known only in this synthetic check. Filtering uses observations through today. Smoothing also uses the future. Raise measurement spread to reduce trust in each reading.",range(steps),Hidden=hidden,Observed=obs,Filtered=estimates,Smoothed=smooth)],{"Final gain":gain,"Posterior variance":var}


def langevin(rng,n,rate,steps,x):
    state=np.full(n,float(x))
    history=[]
    for _ in range(steps):
        state-=rate*state
        state+=np.sqrt(2*rate)*rng.normal(size=n)
        history.append([state.mean(),state.var()])
    return [graph("Update · moments","The drift pulls toward zero and injected noise replenishes spread. A smaller step reduces the bias of the limiting variance but requires more updates.",range(1,steps+1),Mean=np.array(history)[:,0],Variance=np.array(history)[:,1],Target=np.ones(steps))],{"Limiting variance":2/(2-rate),"Observed variance":state.var()}


def factors(gain,bias,order,depth,seed):
    import torx
    import jax
    import jax.numpy as jnp
    port=jax.ShapeDtypeStruct((),jnp.float32)
    def scale(inputs,info):return inputs["x"]*info
    def shift(inputs,info):return inputs["x"]+info
    operations=[(scale,float(gain)),(shift,float(bias))]
    if order:operations.reverse()
    sites=[]
    parent="input"
    for i,(fn,value) in enumerate(operations[:depth]):
        node=torx.DeterministicFactor(fn,{"x":port},port)
        name=f"node{i}"
        sites.append(torx.Site(name,node,(parent,),("x",),None,None,value))
        parent=name
    network=torx.DFG(tuple(sites),{"input":port},parent)
    x=jnp.linspace(-2,2,41)
    y=jax.vmap(lambda t:network.sample(jax.random.key(seed),{"input":t},{}))(x)
    return [graph("Input port · output port","Identity gives back the input unchanged. Graph shows the connected rules. Compare the two heights at zero to see how changing the order affects the shift.",np.asarray(x),Identity=np.asarray(x),Graph=np.asarray(y))],{"Output at zero":float(y[20]),"Output at one":float(y[30])}


def block(rng,J,steps,n):
    x=np.ones((n,4),int)
    history=[]
    for _ in range(steps):
        for group in ([0,2],[1,3]):
            # Opposite corners have no edge between them.
            neighbors=np.roll(x,1,1)+np.roll(x,-1,1)
            prob=1/(1+np.exp(-2*J*neighbors[:,group]))
            x[:,group]=np.where(rng.random((n,2))<prob,1,-1)
        history.append((x*np.roll(x,1,1)).mean())
    t=np.tanh(J)
    exact=(t+t**3)/(1+t**4)
    return [graph("Sweep · neighboring spin product","Positive averages indicate alignment. Each sweep resamples two nonadjacent blocks. Compare the ensemble with the exact ring correlation. Strong coupling can slow relaxation.",range(1,steps+1),Estimate=history,Target=np.full(steps,exact))],{"Equilibrium correlation":exact,"Final estimate":history[-1]}


def losses(p,theta):
    q=1/(1+np.exp(-theta))
    grid=np.linspace(.01,.99,99)
    def ce(x):return -p*np.log(x)-(1-p)*np.log(1-x)
    return [graph("Predicted probability · loss","All three curves are penalties. Cross-entropy measures average surprise, KL measures extra surprise and squared error measures the squared gap between chances. Find where each reaches its lowest point.",grid,CrossEntropy=ce(grid),KL=ce(grid)-ce(p),Squared=(p-grid)**2),
            graph("Selected prediction · cost","The logit controls the chosen probability. A confident wrong model is expensive under logarithmic loss. Compare these heights as you move theta.",["CE","KL","MSE"],"bar",Loss=[ce(q),ce(q)-ce(p),(q-p)**2])],{"Predicted probability":q,"Cross entropy":ce(q),"KL divergence":ce(q)-ce(p)}


def estimators(rng,theta,bias,noise,n):
    # X = theta + noise * Z. Both estimators target the same derivative.
    z=rng.normal(size=n)
    x=theta+noise*z
    path=2*(x-bias)
    score=(x-bias)**2*z/noise
    k=np.unique(np.geomspace(1,n,80).astype(int))
    return [graph("Samples · running gradient","Both lines estimate the slope of expected squared error. The score multiplies loss by a log-density slope and can fluctuate more. Vary noise and compare estimator variances.",k,Pathwise=path.cumsum()[k-1]/k,Score=score.cumsum()[k-1]/k,Exact=np.full(len(k),2*(theta-bias)))],{"Exact derivative":2*(theta-bias),"Path variance":path.var(),"Score variance":score.var()}


def contrast(rng,rate,steps,depth,n,p):
    # p is the data frequency of equal spin pairs. Freeze one spin as +1.
    curves=[]
    for persistent in (False,True):
        J=0.
        chain=np.ones(n)
        row=[]
        for _ in range(steps):
            if not persistent:chain=np.where(rng.random(n)<p,1,-1)
            for _ in range(depth):
                refresh=rng.random(n)<.5
                draw=np.where(rng.random(n)<1/(1+np.exp(-2*J)),1,-1)
                chain=np.where(refresh,draw,chain)
            J+=rate*((2*p-1)-chain.mean())
            row.append(J)
        curves.append(row)
    target=.5*np.log(p/(1-p))
    return [graph("Training iteration · coupling","CD starts each round from the data. Persistent continues from the last simulated sign. Both adjust J toward the best fit. Compare their distances from the flat target line.",range(steps),CD=curves[0],Persistent=curves[1],Optimum=np.full(steps,target))],{"Fitted target":target,"Data correlation":2*p-1}


def maxcut(rng,beta,steps):
    from itertools import product
    edges=[(0,1),(1,2),(2,3),(3,0),(0,2)]
    def score(bits):return sum(bits[i]!=bits[j] for i,j in edges)
    best=max(score(b) for b in product([0,1],repeat=4))
    bits=[0]*4
    history=[]
    for _ in range(steps):
        proposal=bits.copy()
        proposal[rng.integers(4)]^=1
        if rng.random()<np.exp(beta*(score(proposal)-score(bits))):bits=proposal
        history.append(score(bits))
    return [graph("Proposal · crossing edges","Each step proposes moving one vertex. The current cut can worsen while the best seen never decreases. Increase beta to favor improvements at the expense of exploration.",range(steps),"step",Current=history,Best=np.maximum.accumulate(history),Optimum=np.full(steps,best))],{"Best found":max(history),"Exact maximum":best,"Final partition":bits}


def policy(rng,n,p,risk):
    demand=rng.random(n)<p
    x=np.linspace(0,1,51)
    costs=(x[:,None]-demand)**2
    mean=costs.mean(1)
    obj=mean+risk*costs.std(1)
    exact=(1-p)*x*x+p*(1-x)**2
    return [graph("Capacity fraction · cost","Each decision sees the same random demand draws. A penalty on spread favors steadier outcomes. Increasing sample count sharpens the estimate without removing demand uncertainty.",x,Theory=exact,Estimate=mean,Penalized=obj)],{"Selected capacity":x[obj.argmin()],"Mean-only optimum":p,"Minimum sampled objective":obj.min()}


def atmosphere(rng,n,steps,prior,enter,leave,rho,bias,noise,hit,false,alert):
    # Synthetic only. A sensor observes the initial wet regime once.
    a,b=(hit,false) if alert else (1-hit,1-false)
    posterior=prior*a/(prior*a+(1-prior)*b)
    regime=rng.random(n)<posterior
    temp=rng.normal(bias,noise,n)
    humidity=np.clip(55+15*regime+rng.normal(0,5,n),0,100)
    pressure=rng.normal(1014-8*regime,2,n)
    wind=np.zeros(n)
    exact=posterior
    rows=[]
    start=perf_counter()
    for _ in range(steps):
        regime=rng.random(n)<np.where(regime,1-leave,enter)
        exact=exact*(1-leave)+(1-exact)*enter
        z,u=rng.normal(size=(2,n))
        temp=.85*temp+.15*(bias-3*regime)+noise*z
        humidity=np.clip(.75*humidity+.25*(50+35*regime)+6*(rho*z+np.sqrt(1-rho**2)*u),0,100)
        pressure=.8*pressure+.2*(1014-10*regime)+rng.normal(size=n)
        wind=np.maximum(0,.5*wind+.25*abs(1014-pressure)+rng.normal(1,1,n))
        rain=rng.random(n)<1/(1+np.exp(-(humidity-75)/8-regime*.8))
        rows.append([temp.mean(),*np.percentile(temp,[5,95]),temp[0],humidity.mean(),pressure.mean(),wind.mean(),rain.mean(),regime.mean(),exact])
    elapsed=1000*(perf_counter()-start)
    t,lo,hi,path,h,pr,w,r,s,q=np.array(rows).T
    days=range(1,steps+1)
    return [graph("Initial regime · probability","Prior is the wet chance before the simulated report. Posterior is the chance after it. If hits and false alarms are equally likely, the report changes nothing.",["Prior","Posterior"],"bar",Wet=[prior,posterior]),
            graph("Day · temperature °C","The shaded band contains the middle 90% of simulated temperatures each day. Path is one possible future. Mean averages them all. Raising noise tends to widen the band.",days,Mean=t,P05=lo,P95=hi,Path=path),
            graph("Day · event probability","Wet counts how many simulated days are in wet conditions as a fraction of all paths. Exact calculates that chance directly. Rain is a separate event that also depends on humidity.",days,Wet=s,Exact=q,Rain=r),
            graph("Day · relative humidity %","Humidity moves toward 50% in dry conditions and 85% in wet conditions. The correlation setting links the new surprises in temperature and humidity. It does not set the final correlation.",days,Humidity=h),
            graph("Day · pressure hPa","Pressure is measured in hectopascals. Its target falls from 1014 to 1004 in wet weather. Lower the chance of leaving wet weather and watch how slowly the average follows.",days,Pressure=pr),
            graph("Day · wind speed m/s","The average wind speed is in meters per second. Larger departures from pressure 1014 raise wind speed in this model. Individual speeds cannot drop below zero.",days,Wind=w)],{"Posterior":posterior,"Final rain probability":r[-1],"Wet probability error":abs(s[-1]-q[-1]),"Rain standard error":np.sqrt(r[-1]*(1-r[-1])/n),"Ensemble ms":elapsed,"Final temperature humidity correlation":np.corrcoef(temp,humidity)[0,1]}

