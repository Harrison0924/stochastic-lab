P=[.3,.01,.99,.01]
D=[14,1,60,1]
S=[0,-5,5,.1]
B=[1,0,5,.1]
J=[1,-3,3,.1]
A=dict(hit=[.8,.01,.99,.01],false=[.2,.01,.99,.01],alert=[1,0,1,1])
W=dict(days=D,start=S,drift=[.1,-1,1,.1],noise=[1,.1,3,.1],threshold=[3,-10,20,.1])
R=dict(**W,enter=[.15,.01,.99,.01],leave=P)
fields=dict(rain=dict(p=P,days=[7,1,30,1]),dice=dict(p=P),
 bayes=dict(p=[.1,.01,.99,.01],**A,repeats=[1,1,8,1]),
 station=dict(alpha=[2,1,20,1],beta=[2,1,20,1],hits=[8,0,100,1],misses=[2,0,100,1]),
 gaussian=dict(rho=[.5,-.99,.99,.01],angle=[0,-180,180,1],scale=[1,.1,4,.1],shift=S,noise=[.2,.1,3,.1]),
 markov=dict(days=D,season=[0,0,1,.01],start=[0,0,2,1]),
 gates_lab={},ising=dict(J=J,h1=S,h2=S,beta=B,dt=B),
 mixture=dict(p=P,shift=[3,0,8,.1]),hybrid=R,mc=W,gibbs=dict(burn=[50,0,500,1],J=J),
 optimize=dict(p=P,rate=[.15,.01,1,.01],risk=[2,1,5,.1],start=[0,0,1,.01]),
 gradient=dict(theta=[0,-5,5,.1],risk=[2,1,5,.1],p=P),benchmark=dict(p=P),space=dict(**R,flare=P,**A))
notes="""Random variables and binomial counts|Represent repeated success or failure as a number you can average. Think of a batch of biased coin flips. The sample space for one flip is heads or tails. An event selects a subset of outcomes.|E[X]=dp|X counts heads in d independent flips with fixed success chance p. Seven flips at 0.3 average 2.1 heads. What is the chance of tails?|Subtract p from one.|0.7|One Bernoulli trial gives yes or no. Their sum is binomial. Mass belongs to one count, cumulative probability adds all counts through it. Variance dp(1−p) averages squared deviations. Its square root returns to units of heads. Compare 100 and 10000 trials to see the law of large numbers.
Categorical distributions|Sample one label from a finite set. Think of a loaded die whose last face has its own probability. This is the state space used by a pdit.|q=(1-p)/5|Face six has mass p. Each other face gets q. If six takes 0.5, how much goes to face one?|Share the remaining half equally.|0.1|Expected value weights each face by its probability. A mean between faces is possible. Try p near one and explain the shrinking spread.
Bayesian inference and repeated evidence|Infer a hidden fault from a diagnostic reading. A Bayesian network draws the dependency as fault → sensor. The prior is the chance of a fault before looking.|P(S∣A)=ph/(ph+(1-p)f)|Among 100 devices, 10 have faults. A hit rate h = 0.8 gives 8 true alerts. False rate f = 0.2 gives 18 more. What fraction of alerts indicate faults?|Divide 8 by all 26 alerts.|0.3077|The likelihood is the chance of this reading given a state. Evidence is total alert probability. The posterior restricts attention to alerts. Rows sum to source marginals, columns to sensor marginals. Repetition assumes independent readings given one unchanged state. Duplicates violate this. Set hit equal to false and explain why the prior survives.
Beta–Bernoulli updating|Estimate an unknown success chance like updating two jars of beads. Each verified check is a Bernoulli observation. A Beta density describes plausible values of its probability.|m=(a+h)/(a+b+h+k)|Beta prior weights a and b represent success and failure. Add h hits and k misses. Starting at 2 each, add 8 hits and 2 misses. What is mean reliability m?|Divide 10 by 14.|0.7143|The posterior stays Beta, called conjugacy. Density gives probability by area over an interval. Compare 8/10 with 80/100 and explain why uncertainty remains.
Gaussian transformations|Predict how a matrix changes the center and spread of a Gaussian cloud. Two standardized coordinates share random variation. This prepares the moment calculation for a continuous gate.|Y=AX+b+ε|Each row of A takes a dot product with input X by multiplying matching entries and adding. Shift b moves the center. Independent noise ε adds spread. Double a unit standard deviation without noise. What is the new variance?|Square the new standard deviation.|4|Matrix multiplication takes row by column dot products. Transpose swaps rows and columns. Output covariance is AΣAᵀ plus noise covariance. Diagonals are variances. Off-diagonals measure joint movement. Correlation rho divides covariance by both standard deviations. Rotate uneven scales at zero rho. Shared inputs induce correlation. Normal tails extend without bound, which can misrepresent nonnegative quantities.
Markov chains and changing kernels|Propagate a distribution over three machine states. Like a memoryless controller, the next step’s state depends on the current state and transition rule. A fixed rule is time-homogeneous.|v'=Mv|Vector v lists states A, B, C. Column j divides state j among destinations. Starting entirely in A with stay chance 0.6, what is its next probability?|Read the first column.|0.6|A kernel gives a distribution for each input. Normalize columns to one. Repeated fixed steps use powers of M. A steady state satisfies Mv=v. Step 500 is only a diagnostic. Turn on periodic forcing and explain why a single fixed power fails.
Circuit composer and joint readout|Wire two flags into a parametrised stochastic circuit. Like a list of function calls, the order matters. Unlike a deterministic program, the result is a distribution.|p=1/(1+exp(-θ))|The sigmoid converts a logit parameter θ to switch chance p. At θ = 0 the exponential is one. What is p?|Divide one by two.|0.5|Finite logits give strictly interior probabilities. PNOT flips the left bit. PSWAP exchanges both. PCNOT flips the right bit only when the left bit is one and the switch fires. Columns of the kernel describe inputs 00 through 11. Reverse two gates and explain the change. Exact enumeration grows as two to the number of bits.
Ising energy and PISING|Connect probability and energy through two interacting switches. A spin takes −1 or +1. Coupling rewards a relationship, while a local field rewards one sign.|E=-Jab-h₁a-h₂b|Coupling J rewards agreement when positive. Fields h favor individual signs. At J = 1 and zero fields, what is the cost of ++?|Multiply signs before negating.|-1|Hamming distance counts different signs. Glauber rates connect only distance one with rate 1/(1+exp(β change in cost)). Q columns sum to zero. Continuous time allows multiple flips over duration dt, giving exp(Q dt) with unit column sums. Increase inverse temperature β. A local minimum beats neighbors, a global one beats all states. Cooling searches for low cost. Fixed-temperature Gibbs sampling targets frequencies. Pair gates alone need not preserve a network target.
MixtureGaussianGate|Connect a discrete label to a continuous sample. Imagine choosing a bag before drawing a value from its bell curve. A Gaussian–categorical joint model assigns mass to each label and density within it.|m=Σwᵢμᵢ|Each weight w multiplies a conditional mean μ. Central has weight 1−p, positive has .6p and negative .4p. At p = .5 what is positive probability?|Multiply .6 by .5.|0.3|A pdit stores a category. PditCycle starts at zero and chooses stay, forward or backward. A pmode stores real values. MixtureGaussianGate selects Gaussian parameters by category. Increase shift and count visible peaks.
Regime-switching dynamics|Simulate a hidden switch that changes the drift and volatility of a continuous signal. The signal alone can conceal which rule produced a step.|X'=X+d+0.6s+ε|Daily drift d and centered noise ε change coordinate X X in units. Active flag s doubles noise amplitude. With drift .1 and the active state what is the expected increment?|Add the active bonus.|0.7|Enter and leave are daily switching probabilities. The second signal retains 60% of its previous anomaly and gains 2 units when active. Increase persistence by lowering leave. Explain shared variation.
Monte Carlo trajectories|Estimate how often a random walk ends above a threshold. Each path is an independent possible history. The ensemble lets you quantify sampling error.|SE=√(p(1-p)/N)|Standard error estimates the spread of a fraction p across batches of N trials. At p = .5 and N = 100 what is SE?|Take the square root of .0025.|0.05|Independent daily Gaussian increments add drift and variance. P05 to P95 describes paths. The Wilson interval addresses sampling uncertainty in the final probability. Quadruple N to halve typical error. More trials cannot repair a bad model.
Gibbs sampling and mixing|Use a Markov chain to sample a target distribution. Refreshing one spin given the other is like alternating turns. The sweep counter measures computation rather than physical time.|P(+∣b)=1/(1+exp(-2Jb))|Neighbor sign b and coupling J set the conditional chance. At zero coupling what is the chance of plus?|The exponential equals one.|0.5|Burn-in discards early sweeps. Autocorrelation measures resemblance across lags. Effective size divides retained count by one plus twice the positive initial correlation sum, truncated here at 199. Increase coupling and inspect sticking. Unlike independent paths, draws share history.
Gradient descent|Choose the fraction x of capacity held in reserve. Overprovisioning costs capacity and a demand spike penalizes shortages. Minimize expected loss without changing demand.|L=(1-p)x²+rp(1-x)²|Risk multiplier r weights shortage losses. A function maps each decision to a cost L. At equal chances and r = 1 what symmetric decision minimizes cost?|Balance both squared penalties.|0.5|A derivative is local slope. A gradient lists slopes for each decision. Subtract learning rate times slope and clip to feasible bounds. This bowl has one minimum. Other surfaces can trap descent locally. Compare noisy batches with the average slope and try a large rate. Fitting p requires observations.
Torx parameter-shift gradients|Instead of committing to a fraction, randomize whether to reserve capacity. A second coin represents demand. Learn how the slope of expected cost differs from the slope of a single decision.|g=q(1−q)(1−p−rp)|Reserve with probability q. A needless reservation costs 1 and an uncovered demand spike costs r. At q = 0.5, demand chance p = 0.2 and r = 2, what is the slope with respect to the logit?|Multiply .25 by (.8 − .4).|0.1|The slope of the expected loss equals the slope of the switch probability times the difference in branch costs. One discrete draw jumps and gives no useful ordinary derivative. The sample estimate averages demand draws. Torx uses parameter shift for the decision bit. Compare with the centered difference between nearby expected costs. Raise risk and find where the sign changes.
CPU performance|Measure equivalent binary switching events. Separate startup work from warm calls and check statistical accuracy before interpreting speed.|e=abs(q-p)|Observed fraction q estimates probability p. If q = .32 and p = .30 what is absolute error e?|Subtract and ignore the sign.|0.02|The full run compares a Bernoulli event to PSWAP moving 10 to 01. First calls include possible compilation. Repeats include setup and conversion. Seeds repeat within engines only. Compare sample sizes. CPU timings cannot establish hardware energy savings.
Synthetic ionosphere|Separate a simulated prior from a hypothetical sensor reading. TEC means total electron content. This anomaly is dimensionless. No measurements, calibration or operational predictions.|P(D∣+)=ph/(ph+(1-p)f)|D means final anomaly above threshold. For prior p = .5, hit h = .8 and false alarm f = .2, what is the updated probability?|Divide .4 by .4 plus .1.|0.8|Assumptions only. Quiet and active are synthetic solar categories. Flares occur only while active. Geomagnetic flag probability is .05 plus .25 if active plus .55 for a flare. It doubles noise and adds .6 daily drift. The sensor observes threshold status. Switch alert to zero and vary threshold. Proxy correlation establishes no causation or radiation guidance.""".splitlines()
lessons={}
for (key,f),line in zip(fields.items(),notes,strict=True):
    f=dict(**f,n=[1000,100,10000,1],seed=[42,0,2147483647,1])
    defaults={k:v[0] for k,v in f.items()}
    if key=="markov": defaults["matrix"]=[[.6,.1,.3],[.1,.7,.2],[.3,.2,.5]]
    if key=="gates_lab": defaults.update(gates=[["PSWAP",.3]],initial=2)
    if key in ("gates_lab","ising","gaussian","mixture","benchmark","gradient"): defaults["engine"]="NumPy"
    lessons[key]=dict(fields=f,defaults=defaults,text=line.replace("S|A","S∣A").replace("+|b","+∣b").replace("D|+","D∣+").split("|"))

import academy
archive={"space":lessons["space"]}
archive["space"].update(section="Capstone extension",engineName="NumPy",refs=academy.references("space"))
lessons=academy.build(lessons)

# Keep the API's positional text contract for saved clients.
from pathlib import Path

def tutor_rows(name):
    lines = Path(__file__).with_name(name + ".txt").read_text(encoding="utf-8-sig").splitlines()
    return {key: values for key, *values in (line.split("|") for line in lines)}

transfer = {**tutor_rows("transfer"), **tutor_rows("transfer_more")}
stories = tutor_rows("stories")
practice = tutor_rows("practice")
reading = tutor_rows("reading")
guidance = tutor_rows("guidance")
for key, row in {**lessons, **archive}.items():
    *exercises, first_hint, next_hint = transfer[key]
    row["transfer"] = exercises
    row["transferHints"] = [first_hint, next_hint]
    concept, example, hint, takeaway = stories[key]
    question, answer, solution = practice[key]
    row["reading"], row["task"] = reading[key]
    row["question"], row["codeGuide"], rule, start = guidance[key]
    row["hints"] = [hint, rule, start]
    row.update(concept=concept, example=example, takeaway=takeaway, solution=solution)
    row["text"] = [*row["text"][:3], question, hint, float(answer), row["text"][6]]
