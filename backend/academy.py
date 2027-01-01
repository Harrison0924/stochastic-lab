"""Ordered curriculum. Existing IDs retain their original numerical contracts."""
from pathlib import Path
import inspect
import re
import experiments as ex

SECTIONS={
 "Mathematical Foundations":"functions vectors matrices transform eigen exponential logits tangent direction integration landscape",
 "Probability and Stochastic Mathematics":"rain dice uniform moments conditional bayes station kernels markov rates convergence mc gibbs metropolis",
 "JAX Fundamentals":"arrays broadcast keys autodiff batches compiled scan trees",
 "Torx Fundamentals":"execution pbit dial pmode pnot pswap pcnot reset copy jump shift gates_lab",
 "Advanced Torx":"ising boltzmann diffusion reaction denoise convolution gaussian affine mixture hybrid filtering langevin factors block",
 "Learning and Optimization":"losses optimize estimators gradient contrast maxcut policy benchmark",
 "Capstone Project":"atmosphere",
}
PAGES=["01_introduction_to_parametrised_stochastic_circuits","02_random_walks_on_graphs","03_bunny_graph_diffusion","04_execution_interface_readouts","05_chemical_reaction_networks","06_ising_sampling_contrastive_divergence","07_discrete_diffusion","08_stochastic_convolutional_networks","09_stochastic_graph_networks","10_pmode_gaussian_gates","11_gaussian_hierarchical_ssm","12_langevin_graph_ising","13_regime_switching_diffusion","14_gaussian_bernoulli_clustering","15_intro_to_factors","16_gibbs_sampling_factor_graph","api-core","api-circuits","api-gates","api-simulators","api-visualization","api-additional"]
ROOT="https://extropic-torx.readthedocs-hosted.com/en/latest/"
JAX="https://docs.jax.dev/en/latest/"
GROUPS={
 1:"functions vectors matrices transform eigen exponential logits rain dice uniform conditional kernels markov pbit dial pmode pnot pswap pcnot reset copy jump shift gates_lab",
 2:"rates",3:"diffusion",4:"execution convergence mc arrays broadcast keys batches compiled benchmark",
 5:"reaction",6:"ising contrast boltzmann metropolis",7:"bayes station denoise",
 8:"convolution tangent direction autodiff trees losses estimators gradient",
 9:"landscape optimize maxcut policy",10:"gaussian affine integration moments",
 11:"filtering",12:"langevin",13:"scan hybrid atmosphere",14:"mixture",15:"factors",16:"gibbs block"}
GATES={
 "pbit":("PNOT","Pbits","A pbit occupies zero or one on a draw. Its probability is a property of an ensemble. Starting from a basis state, watch the first five samples and compare them with the measured mean.","What is the mean of 0, 1, 1, 0?",.5,"Two ones divided by four draws give one half."),
 "pnot":("PNOT","PNOT","A controlled source of random flips can perturb a binary configuration. The active branch exchanges 0 and 1. Both diagonal entries are 1 − p and both off-diagonals are p.","From input 1 and p = 0.2, what is the probability of 0?",.2,"Only the active branch reaches zero."),
 "pswap":("PSWAP","PSWAP","Exchange two wires without changing their total. In basis order 00, 01, 10, 11 the outer columns remain identity. The middle columns exchange probability p.","From 11 with p = 0.7, what is the probability of staying 11?",1,"Both the active and idle branches produce 11."),
 "pcnot":("PCNOT","PCNOT","Use a control to route uncertainty. The first bit controls a flip of the second. Columns 00 and 01 stay fixed. The other columns mix 10 and 11.","From 10 with p = 0.3 what is the probability of 11?",.3,"Control one enables a flip of the target."),
 "reset":("PReset","PReset","Erase a stored flag. Both possible inputs map to zero in the active branch. The first column is fixed and the second puts mass p on zero. Erasure loses information about the input.","Starting at one with p = 0.4 what is the chance of remaining one?",.6,"The idle branch alone preserves a one."),
 "copy":("PCopy","PCopy","Overwrite the second wire with the first. The active destinations for 00, 01, 10, 11 are 00, 00, 11, 11. Matching inputs therefore stay fixed.","From 01 with p = 0.6 what is the chance of 00?",.6,"The first bit is zero and the copy branch overwrites the second."),
 "jump":("PJUMP","PJUMP","Transfer one occupied site into an empty neighbor. Only column 10 sends mass p to 01. The reverse transition is absent so this is not a swap.","From 01 with p = 0.8 what is the chance of 10?",0,"This jump moves in the other direction only.")}
# A fixed example for each rule. The live column in the chart uses the learner's own p.
GATE_EXAMPLES={
 "pbit":"A single trial gives a 0 or a 1. Start at 0 and set the flip chance p to 0.3. In 100 trials expect about 30 ones. Adding the bits counts those ones, so their average estimates the chance of a 1. Starting at 1 changes that chance to 1 − p.",
 "pnot":"Choose the column for the starting bit. If it starts at 1 and p = 0.3, the row for 0 gets 0.3 and the row for 1 gets 1 − 0.3 = 0.7. Change the start to 0 and the flip now ends at 1. Each input column adds to 1.",
 "pswap":"The two bits are written left to right. Input number 2 means 10. With p = 0.3, the chance of 01 is 0.3 and the chance of 10 is 0.7. Now start with 11. Swapping equal bits gives 11 again. Both ways of getting 11 count, so its chance is 0.3 + 0.7 = 1.",
 "pcnot":"The left bit gives permission to flip the right bit. With p = 0.3 and input 10, the chance of 11 is 0.3. With input 00, the left bit blocks the flip. Even if the gate activates, the output stays 00. The chance of a change depends on the input.",
 "reset":"A reset writes 0. With p = 0.3, a starting 1 has a 0.3 chance to become 0. A starting 0 stays 0 whether the gate activates or stays idle. Seeing a final 0 alone cannot tell you which bit the circuit started with.",
 "copy":"Read the source bit on the left and the destination on the right. With p = 0.3 and input 10, copying produces 11 with chance 0.3. The other 0.7 stays at 10. Starting with 11 gives 11 either way. Copying leaves the source in place.",
 "jump":"Read 10 as one token on the left and an empty place on the right. With p = 0.3, the token moves right to make 01 with chance 0.3. Start in 01 and there is no move to the left. In 11 the destination is already full. Only the column for 10 can split."
}
UNITS={
 "w2":[1,-4,4,.1],"p":[.3,.01,.99,.01],"x":[1,-3,3,.1],"y":[2,-3,3,.1],"gain":[2,-4,4,.1],"bias":[1,-4,4,.1],
 "a":[1,-3,3,.1],"b":[.5,-3,3,.1],"c":[0,-3,3,.1],"d":[1,-3,3,.1],
 "theta":[0,-6,6,.1],"steps":[16,1,60,1],"rate":[.1,.01,.8,.01],"tilt":[.3,-1,1,.1],
 "limit":[2,.1,5,.1],"rho":[.5,-.99,.99,.01],"noise":[1,.1,3,.1],"spread":[.5,.1,3,.1],
 "hit":[.8,.01,.99,.01],"false":[.2,.01,.99,.01],"up":[1,.1,3,.1],"down":[.5,.1,3,.1],
 "duration":[1,.1,4,.1],"beta":[1,0,4,.1],"burn":[50,0,500,1],"index":[2,0,5,1],
 "delta":[.01,.00001,.5,.00001],"size":[1024,64,65536,1],"initial":[0,0,1,1],"repeats":[3,1,12,1],
 "position":[0,0,4,1],"back":[.4,.01,.99,.01],"offset":[0,-4,4,.1],"h":[0,-2,2,.1],"J":[.6,-2,2,.1],
 "order":[0,0,1,1],"depth":[2,1,2,1],"risk":[1,0,5,.1],"prior":[.3,.01,.99,.01],
 "enter":[.2,.01,.99,.01],"leave":[.3,.01,.99,.01],"alert":[1,0,1,1],
 "seed":[42,0,2147483647,1],"n":[1000,100,10000,1]}
NATIVE=set(GATES)|set("execution dial shift pmode affine reaction denoise convolution factors".split())
JAX_IDS=set(SECTIONS["JAX Fundamentals"].split())
def references(key):
    number=next((i for i,keys in GROUPS.items() if key in keys.split()),13)
    api=21 if key in ("factors","block") else 24 if number==4 else 22 if key in ("execution","gates_lab") else 23
    return {"JAX concepts" if key in JAX_IDS else "JAX quickstart":JAX+("key-concepts.html" if key in JAX_IDS else "quickstart.html"),
            "Torx API":ROOT+PAGES[api-5]+".html",f"Notebook {number:02}":ROOT+PAGES[number-1]+".html",
            "Framework paper":"https://arxiv.org/abs/2608.01612"}

def build(legacy):
    records={}
    for line in Path(__file__).with_name("academy.txt").read_text(encoding="utf8").splitlines():
        if not line.strip():continue
        key,title,why,plain,formula,terms,task,question,answer,reason=line.split("|")
        records[key]=(title,why,plain,formula,terms,task,question,float(answer.replace("−","-")),reason)
    for key,(gate,title,why,question,answer,reason) in GATES.items():
        records[key]=(title,why,GATE_EXAMPLES[key],
         "G=(1-p)I+pB","G:transition matrix of "+gate+",p:chance the gate activates. A sigmoid turns its logit score into this chance,I:identity matrix that keeps the input unchanged,B:matrix showing the result of activating "+gate,
         "Predict the nonzero rows before running. Change the input, then compare sampled counts with the selected column.",question,answer,reason)
    result={}
    for section,ids in SECTIONS.items():
        for key in ids.split():
            if key in legacy:
                row=legacy[key]
                engine="NumPy"
                if "engine" in row["defaults"]:engine="NumPy or Torx"+(" matrix with NumPy sampling" if key=="ising" else " + JAX")
                if key=="mixture":row["text"]=list(row["text"]);row["text"][6]+=" For a Gaussian–categorical energy model, assign each pair a cost equal to minus the log of its category weight times density, with the product inside the log. Exponentiating negative cost recovers the joint density. For a given observation, normalize these products across labels to infer membership."
                if key=="benchmark":engine="Python, NumPy, optional JAX and Torx"
            else:
                title,why,plain,formula,terms,task,question,answer,reason=records[key]
                fn=ex.binary if key in GATES else getattr(ex,key)
                fields={k:UNITS[k] for k in inspect.signature(fn).parameters if k not in ("gate","rng")}
                if "rng" in inspect.signature(fn).parameters:fields["seed"]=UNITS["seed"]
                if key in GATES:fields["initial"]=[1,0,1,1] if key in ("pbit","pnot","reset") else [2,0,3,1]
                if key=="arrays":fields["gain"]=[4,-4,4,.1]
                if key=="vectors":fields.update(x=[3,-3,3,.1],y=[2,-3,3,.1])
                if key=="atmosphere":fields["bias"]=[18,-10,35,.5]
                if key=="landscape":fields["x"]=[1,-2,2,.1]
                if key=="scan":fields["gain"]=[.8,-1.1,1.1,.05]
                if key=="reaction":fields["steps"]=[4,1,12,1]
                engine="Native Torx + JAX" if key in NATIVE else "JAX CPU" if key in JAX_IDS else "SciPy + NumPy" if key in ("rates","diffusion") else "NumPy" if "rng" in inspect.signature(fn).parameters else "Analytical · NumPy"
                row=dict(fields=fields,defaults={k:v[0] for k,v in fields.items()},new=True,
                         text=[title,why,formula,question,plain,answer,reason],simple=plain,task=task,
                         symbols=dict(pair.split(":",1) for pair in terms.split(",")))
            row.update(section=section,engineName=engine,refs=references(key))
            result[key]=row
    return result

