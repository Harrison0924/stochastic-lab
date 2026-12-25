import numpy as np
from math import comb, erf
from time import perf_counter
from engines import torx_gradient, torx_samples, torx_ising, torx_cloud, torx_mix


def chart(title, x, kind="line", **series):
    return dict(title=title, x=x, kind=kind, series=series)


def rain(rng, n, p, days):
    # Each row represents one independent stretch of demand.
    counts = rng.binomial(days, p, n)
    k = np.arange(days+1)
    theory = np.array([comb(days,int(i))*p**i*(1-p)**(days-i) for i in k])
    mass = np.bincount(counts,minlength=days+1)/n
    steps = np.unique(np.geomspace(1,n,100).astype(int))
    return [
        chart("Heads · probability mass", k, "bar", Theory=theory, Sample=mass),
        chart("At most k heads · cumulative probability", k, Theory=theory.cumsum(), Sample=mass.cumsum()),
        chart("Running heads fraction · trials",steps,Sample=counts.cumsum()[steps-1]/steps/days,Theory=np.full(len(steps),p))
    ], {"Expected heads":days*p,"Sample mean":counts.mean(),"Variance (heads²)":days*p*(1-p),
        "Standard deviation (heads)":np.sqrt(days*p*(1-p)),"Tails probability":1-p}


def dice(rng,n,p):
    weights = np.array([(1-p)/5]*5+[p])
    rolls = rng.choice(6,n,p=weights)
    return [chart("Face · probability",range(1,7),"bar",Theory=weights,Sample=np.bincount(rolls,minlength=6)/n)],{"Expected face":weights@np.arange(1,7),"Average face":rolls.mean()+1}


def bayes(rng,n,p,hit,false,repeats,alert):
    # Rows: fault, clear. Columns: alert, silence.
    table = np.array([[p*hit,p*(1-hit)],[(1-p)*false,(1-p)*(1-false)]])
    evidence = table.sum(0)[0]
    a,b = (hit,false) if alert else (1-hit,1-false)
    k = np.arange(repeats+1)
    post = p*a**k/(p*a**k+(1-p)*b**k)
    counts = rng.multinomial(n,table.ravel())
    fault = rng.random(n)<p
    match = rng.random(n)<np.where(fault,a,b)**repeats
    return [chart("Fault probability · matching observations",k,Posterior=post,Prior=np.full(len(k),p)),
            chart("Devices · + alert / − silence",["Fault +","Fault −","Working +","Working −"],"bar",Expected=n*table.ravel(),Observed=counts)],{
            "Posterior":post[-1],"Matched trials":match.sum(),"Simulated posterior":fault[match].mean() if match.any() else "No matches",
            "Joint probabilities":table,"Alert marginal":evidence,"Fault marginal":p,
            "Fault–alert correlation":(p*hit-p*evidence)/np.sqrt(p*(1-p)*evidence*(1-evidence))}


def station(rng,n,alpha,beta,hits,misses):
    a,b=alpha+hits,beta+misses
    samples=rng.beta(a,b,n)
    x=(np.arange(50)+.5)/50
    def density(a,b):
        y=x**(a-1)*(1-x)**(b-1)
        return y/y.mean()
    return [chart("Reliability · density on 0–1",x,Prior=density(alpha,beta),Posterior=density(a,b),
                  Sample=np.histogram(samples,50,(0,1),density=True)[0])],{"Posterior mean":a/(a+b),"Sample mean":samples.mean(),"Central 90%":np.quantile(samples,[.05,.95])}


def gates_lab(rng,n,gates,engine,seed,initial=2):
    # Index i encodes two bits as 2*left + right.
    exact=np.eye(4)
    state=np.full(n,initial)
    stages=[exact[:,initial]]
    for name,p in gates:
        mapping=[2,3,0,1] if name=="PNOT" else [0,2,1,3] if name=="PSWAP" else [0,1,3,2]
        kernel=(1-p)*np.eye(4)+p*np.eye(4)[:,mapping]
        exact=kernel@exact
        stages.append(exact[:,initial])
        if engine=="NumPy":
            state=np.where(rng.random(n)<p,np.array(mapping)[state],state)
    if engine=="Torx":
        # The workbench always shows two wires. A PNOT-only circuit touches
        # just the left wire, so carry the untouched right wire through.
        bits=divmod(initial,2)
        active=bits[:1] if all(name=="PNOT" for name,_ in gates) else bits
        samples=np.asarray(torx_samples(gates,n,seed,initial=active))
        state=2*samples[:,0]+(bits[1] if len(active)==1 else samples[:,1])
    labels=["00","01","10","11"]
    return [chart("Readout · two-bit probability",labels,"bar",Theory=exact[:,initial],Sample=np.bincount(state,minlength=4)/n),
        chart("After each gate · exact probability",["Input"]+[f"{i+1} {g}" for i,(g,_) in enumerate(gates)],
              "step",**dict(zip(labels,np.array(stages).T)))],{
        "Circuit kernel":exact,"Logits":[np.log(p/(1-p)) for _,p in gates],"Input":labels[initial]}


def gaussian(rng,n,rho,angle,scale,shift,noise,engine,seed):
    # One vector per row. Transpose A to apply it to rows.
    S=np.array([[1,rho],[rho,1]])
    t=np.radians(angle)
    A=np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]])@np.diag([scale,1])
    b=np.array([shift,0])
    x=rng.multivariate_normal([0,0],S,n)
    y=x@A.T+b+rng.normal(0,noise,(n,2))
    if engine=="Torx":
        y=np.asarray(torx_cloud(A@np.linalg.cholesky(S),b,noise,n,seed))
    cov=A@S@A.T+noise**2*np.eye(2)
    sd=np.sqrt(cov[0,0])
    z=np.linspace(shift-4*sd,shift+4*sd,61)
    mid=(z[1:]+z[:-1])/2
    return [chart("First coordinate · density",mid,Theory=np.exp(-.5*((mid-shift)/sd)**2)/(sd*np.sqrt(2*np.pi)),Sample=np.histogram(y[:,0],z)[0]/n/(z[1]-z[0])),
        chart("Input · X × Y",x[:500,0],"scatter",Y=x[:500,1]),
        chart("Output · X × Y",y[:500,0],"scatter",Y=y[:500,1])],{
        "Input covariance":S,"Transform A":A,"Expected mean":b,"Sample mean":y.mean(0),"Expected covariance":cov,"Sample covariance":np.cov(y.T)}


def markov(rng,n,matrix,days,season,start):
    M=np.array(matrix,dtype=float)
    M/=M.sum(0)
    exact=np.eye(3)[start]
    states=np.full(n,start)
    history=[]
    for day in range(days+1):
        history.append([*exact,*np.bincount(states,minlength=3)/n,*states[:3]])
        # Periodic forcing moves a fraction of mass to A.
        weight=season*np.sin(np.pi*day/14)**2
        K=(1-weight)*M+weight*np.array([[1],[0],[0]])
        exact=K@exact
        states=(rng.random((1,n))>K.cumsum(0)[:2,states]).sum(0)
    r,s,c,u,v,w,*paths=np.array(history).T
    x=range(days+1)
    return [chart("Step · exact probability",x,A=r,B=s,C=c),chart("Step · simulated fraction",x,A=u,B=v,C=w),
        chart("Paths · 0 A / 1 B / 2 C",x,"step",A=paths[0],B=paths[1],C=paths[2])],{
        "Normalized matrix":M,"Final exact":[r[-1],s[-1],c[-1]],"Final sample":[u[-1],v[-1],w[-1]],
        "Fixed matrix power":np.linalg.matrix_power(M,days),"Fixed step 500 from start":np.linalg.matrix_power(M,500)[:,start]}


def ising(rng,n,J,h1,h2,beta,dt,engine):
    spins=np.array([[-1,-1],[-1,1],[1,-1],[1,1]])
    a,b=spins.T
    E=-J*a*b-h1*a-h2*b
    neighbors=(spins[:,None]!=spins[None,:]).sum(2)==1
    def generator(beta):
        Q=neighbors/(1+np.exp(beta*(E[:,None]-E[None,:])))
        return Q-np.diag(Q.sum(0))
    Q=generator(beta)
    try:
        from scipy.linalg import expm
        K=expm(Q*dt)
    except ImportError:
        # Uniformization: Poisson mixture of discrete kernels, rate bound 2.
        term=np.eye(4)*np.exp(-2*dt)
        K=term.copy()
        for i in range(1,120):
            term=(np.eye(4)+Q/2)@term*(2*dt/i)
            K+=term
    details={"Energy":E,"Q":Q,"Kernel":K}
    if engine=="Torx":
        native=np.asarray(torx_ising([J,h1,h2,beta,dt]))
        details.update(PISING=native,MaxDifference=np.max(abs(native-K)))
        K=native
    freq=rng.multinomial(n,K[:,0]/K[:,0].sum())/n
    # Cool independent chains by increasing inverse temperature.
    state=np.zeros(n,int)
    costs=[]
    for t in np.linspace(0,beta,41):
        costs.append(E[state].mean())
        P=np.eye(4)+generator(t)/2
        state=(rng.random((1,n))>P.cumsum(0)[:3,state]).sum(0)
    labels=["−−","−+","+−","++"]
    return [chart("State · energy",labels,"bar",Cost=E),chart("From −− · probability",labels,"bar",Kernel=K[:,0],Sample=freq),
        chart("Annealing · mean cost by step",range(41),Cost=costs)],details

def mixture(rng,n,p,shift,engine,seed):
    weights=np.array([1-p,p*.6,p*.4])
    means=np.array([[0.,0.],[shift,2.],[-shift,3.]])
    y=(np.asarray(torx_mix(weights,means,n,seed)) if engine=="Torx" else
       means[rng.choice(3,n,p=weights)]+rng.normal(size=(n,2)))
    z=np.linspace(-shift-4,shift+4,81)
    x=(z[1:]+z[:-1])/2
    pdf=np.exp(-.5*(x[:,None]-means[:,0])**2)@weights/np.sqrt(2*np.pi)
    return [chart("First coordinate · density",x,Theory=pdf,Sample=np.histogram(y[:,0],z)[0]/n/(z[1]-z[0])),
        chart("X × Y",y[:500,0],"scatter",Y=y[:500,1])],{
        "Regime probabilities":weights,"Conditional means":means,"Expected mean":weights@means,"Sample mean":y.mean(0),"Sample covariance":np.cov(y.T)}


def paths(rng,n,days,start,drift,noise,threshold,mode,enter=0,leave=0,flare=0,hit=.8,false=.2,alert=1):
    # Keep one row per day, one column per independent world.
    y=np.full((days+1,n),float(start))
    active=np.zeros(n,bool)
    wind=np.zeros_like(y)
    history=[]
    for day in range(1,days+1):
        active=rng.random(n)<np.where(active,1-leave,enter)
        burst=active & (rng.random(n)<flare)
        disturbed=rng.random(n)<(.05+.25*active+.55*burst)
        flag=disturbed if mode=="space" else active
        history.append([active.mean(),burst.mean(),disturbed.mean()])
        wind[day]=.6*wind[day-1]+2*flag+rng.normal(size=n)
        y[day]=y[day-1]+drift+flag*.6+noise*(1+flag)*rng.normal(size=n)
    unit="toy TEC" if mode=="space" else "units"
    x=range(days+1)
    low,high=np.percentile(y,[5,95],axis=1)
    events=y>threshold
    p=events[-1].mean()
    se=np.sqrt(p*(1-p)/n)
    # Wilson interval remains informative even with zero observed events.
    radius=1.96*np.sqrt(se**2+1.96**2/(4*n*n))
    ci=(p+1.96**2/(2*n)+np.array([-radius,radius]))/(1+1.96**2/n)
    hist,edges=np.histogram(y[-1],30)
    steps=np.unique(np.geomspace(1,n,100).astype(int))
    charts=[chart("Step · "+unit+" · central 90%",x,Mean=y.mean(1),P05=low,P95=high,Path1=y[:,0],Path2=y[:,1],Path3=y[:,2]),
        chart("Step · probability above threshold",x,Probability=events.mean(1)),
        chart("Final "+unit+" · counts",np.round((edges[1:]+edges[:-1])/2,3),"bar",Trials=hist),
        chart("Trials · running event fraction",steps,Estimate=events[-1].cumsum()[steps-1]/steps)]
    stats={"Final exceedance":p,"Standard error":se,"95% Wilson interval":ci,"Final mean":y[-1].mean()}
    if mode=="mc":
        exact=.5*(1-erf((threshold-start-days*drift)/(noise*np.sqrt(2*days))))
        stats["Exact exceedance"]=exact
        sizes=np.array([200,1000,10000])
        # Direct terminal draws have the same distribution as the walk endpoint.
        draws=rng.normal(start+days*drift,noise*np.sqrt(days),10000)
        charts.append(chart("Independent terminal trials · probability",sizes,"bar",
            Estimate=[(draws[:m]>threshold).mean() for m in sizes],Theory=[exact]*3,SE=np.sqrt(exact*(1-exact)/sizes)))
    elif mode=="hybrid":
        charts.append(chart("Step · second signal",x,Mean=wind.mean(1),Path1=wind[:,0],Path2=wind[:,1]))
        stats["Final covariance"]=np.cov([y[-1],wind[-1]])
    else:
        a,b=(hit,false) if alert else (1-hit,1-false)
        def update(q):
            return q*a/(q*a+(1-q)*b)
        stats["Posterior"]=update(p)
        charts.extend([chart("Synthetic rates · day",range(1,days+1),Active=np.array(history)[:,0],Flare=np.array(history)[:,1],Disturbed=np.array(history)[:,2]),
            chart("Assumed sensor · probability",["Prior","Posterior"],"bar",Probability=[p,update(p)]),
            chart("Sensitivity · threshold shift",[-1,-.5,0,.5,1],Posterior=[update((y[-1]>threshold+d).mean()) for d in [-1,-.5,0,.5,1]])])
    return charts,stats


def gibbs(rng,n,burn,J):
    # Alternately refresh each spin conditional on its neighbor.
    a=b=-1
    trace=[]
    for i in range(n+burn):
        a=1 if rng.random()<1/(1+np.exp(-2*J*b)) else -1
        b=1 if rng.random()<1/(1+np.exp(-2*J*a)) else -1
        trace.append((a,b))
    chain=np.array(trace[burn:])
    z=chain[:,0]-chain[:,0].mean()
    freq=np.bincount(((chain[:,0]+1)+(chain[:,1]+1)//2),minlength=4)/n
    target=np.exp(np.array([J,-J,-J,J]))
    target/=target.sum()
    corr=[]
    for lag in range(1,min(200,n//2)):
        value=z[lag:]@z[:-lag]/max(z@z,1e-12)
        if value<=0: break
        corr.append(value)
    return [chart("First spin · iteration including warm-up",range(min(400,len(trace))),"step",Spin=np.array(trace[:400])[:,0]),
        chart("Retained states · probability",["−−","−+","+−","++"],"bar",Target=target,Sample=freq)],{
        "Lag one":np.mean(z[1:]*z[:-1])/z.var() if z.var() else "No movement",
        "Approximate effective samples":n/(1+2*sum(corr)) if z.var() else "Unknown"}


def optimize(rng,n,p,rate,risk,start):
    # Choose the reserve fraction.
    faults=rng.random(n)<p
    def loss(x):
        return (1-p)*x*x+risk*p*(1-x)**2
    def slope(x,q):
        return 2*((1-q)*x-risk*q*(1-x))
    a=b=start
    rows=[]
    for batch in np.array_split(faults,40):
        rows.append([a,b,loss(a),loss(b)])
        a=np.clip(a-rate*slope(a,p),0,1)
        b=np.clip(b-rate*slope(b,batch.mean()),0,1)
    x=np.linspace(0,1,101)
    u,v,w,z=np.array(rows).T
    return [chart("Reserve fraction · expected cost",x,Loss=loss(x)),
        chart("Update · decision",range(40),Exact=u,Sample=v),
        chart("Update · expected cost",range(40),Exact=w,Sample=z)],{
        "Optimum":risk*p/(1-p+risk*p),"Initial gradient":slope(start,p),
        "Finite difference":(loss(start+.0001)-loss(start-.0001))/.0002,
        "Sample gradient":slope(start,faults.mean())}


def gradient(rng,n,theta,p,risk,seed,engine):
    # Holding demand fixed, the two choices have different costs.
    def sigmoid(t):
        return 1/(1+np.exp(-t))
    def cost(t):
        return (1-p)*sigmoid(t)+risk*p*(1-sigmoid(t))
    q=sigmoid(theta)
    slope=q*(1-q)
    gap=1-p-risk*p
    demand=rng.random(n)<p
    differences=np.where(demand,-risk,1.)
    derivative=torx_gradient(theta,n,seed) if engine=="Torx" else slope
    k=np.unique(np.geomspace(1,n,80).astype(int))
    t=np.linspace(-5,5,101)
    return [chart("Decision logit · expected cost",t,Cost=cost(t)),
            chart("Weather draws · cost slope",k,Estimate=derivative*differences.cumsum()[k-1]/k,
                  Exact=np.full(len(k),slope*gap))],{
        "Reserve probability":q,"Expected cost":cost(theta),"Exact slope":slope*gap,
        "Finite difference":(cost(theta+.001)-cost(theta-.001))/.002,
        "Switch derivative":derivative,"Sample slope":derivative*differences.mean()}


def benchmark(rng,n,p,seed,engine):
    # Force materialization before stopping the timer.
    def numpy_run():
        return (np.random.default_rng(seed).random(n)<p).mean()
    import random
    def python_run():
        gen=random.Random(seed)
        return sum(gen.random()<p for _ in range(n))/n
    methods={"Python":python_run,"NumPy":numpy_run}
    details={"Logical input bits":2,"Steps":1}
    if engine=="Torx":
        import jax
        import jax.numpy as jnp
        key=jax.random.key(seed)
        run=jax.jit(lambda k:jnp.mean(jax.random.bernoulli(k,float(p),(n,))))
        methods["JAX eager"]=lambda:float(jnp.mean(jax.random.bernoulli(key,float(p),(n,))))
        methods["JAX vmap"]=lambda:float(jnp.mean(jax.vmap(lambda k:jax.random.bernoulli(k,float(p)))(jax.random.split(key,n))))
        started=perf_counter()
        executable=run.lower(key).compile()
        details["JAX lower + compile (ms)"]=(perf_counter()-started)*1000
        methods["JAX JIT"]=lambda:float(executable(key))
        methods["Torx"]=lambda:np.mean(np.asarray(torx_samples([("PSWAP",p)],n,seed,initial=(1,0)))[:,1])
    rows=[]
    for method,f in methods.items():
        start=perf_counter()
        f()
        mid=perf_counter()
        values=[f() for _ in range(3)]
        details[f"{method} fraction"]=float(values[0])
        rows.append([(mid-start)*1000,(perf_counter()-mid)*1000/3,abs(values[0]-p)])
    warm,timed,error=np.array(rows).T
    return [chart("CPU · milliseconds",list(methods),"bar",First=warm,Repeat=timed),
            chart("Absolute probability error",list(methods),"bar",Error=error)],{**details,"Trials per call":n,"Expected probability":p}

