"""Generate the academy index from the same definitions served by Django."""
from pathlib import Path
from catalog import lessons
from academy import SECTIONS

prerequisites = {
    'functions':'Basic arithmetic',
    'vectors':'Numbers and multiplication', 'matrices':'Dot products', 'transform':'Matrix products',
    'eigen':'Matrix-vector multiplication', 'exponential':'Scalar functions', 'logits':'Natural logs',
    'tangent':'Functions and powers', 'direction':'Slopes and vectors', 'integration':'Functions and sums',
    'landscape':'Derivatives', 'rain':'Counting and averages', 'dice':'Chance and counting',
    'uniform':'Integration and probability', 'moments':'Means and vectors', 'conditional':'Events and fractions',
    'bayes':'Conditional probability', 'station':'Likelihood and density', 'kernels':'Matrices and conditionals',
    'markov':'Kernel composition', 'rates':'Exponentials and kernels','convergence':'Variance and averages',
    'mc':'Independent sampling and standard errors','gibbs':'Conditional kernels','metropolis':'Transition probabilities and long-run shares',
    'arrays':'Functions and vectors','broadcast':'Array shape','keys':'Distributions and arrays',
    'autodiff':'Chain rule and pure functions','batches':'Keys and rows of numbers','compiled':'Array shapes',
    'scan':'Pure updates and keys','trees':'Gradients and arrays','execution':'Logits, kernels and keys',
    'pbit':'Binary outcomes','dial':'Probabilities for several outcomes','pmode':'Density, means and spread',
    'shift':'Dial positions','gates_lab':'PNOT, PSWAP and PCNOT',
    'ising':'Binary states, Gibbs updates and generators','boltzmann':'Spin energies',
    'diffusion':'Matrix exponentials','reaction':'PJUMP and rates','denoise':'Bayes and PNOT',
    'convolution':'Local averages and logits','gaussian':'Covariance and linear maps',
    'affine':'Gaussian transformations','mixture':'Pdits and Gaussian gates',
    'hybrid':'Markov switching and Gaussian noise','filtering':'Hidden states and Bayes',
    'langevin':'Gradients and diffusion','factors':'Conditional dependencies and circuits',
    'block':'Gibbs and factor graphs','losses':'Logs and expectation','optimize':'Loss and slope',
    'estimators':'Expected loss and derivatives','gradient':'Parameter learning and binary gates',
    'contrast':'Gibbs sampling and likelihood','maxcut':'Graphs and energy functions',
    'policy':'Monte Carlo and losses','benchmark':'JIT, PSWAP and sampling error',
    'atmosphere':'Bayes, regime switching, covariance and Monte Carlo'
}
def generate():
    lines=['# Stochastic Lab curriculum map','',
           'Follow the sections in order. Notebook references indicate related applications. The engine column identifies the implementation used here.','']
    lines.extend([
        "## Interactive labs",
        "",
        "Use the lab immediately after its prerequisite. The numbered lessons retain their original order.",
        "",
        "After lesson | Lab route | Activities",
        "---|---|---",
        "vectors | `#/vector-lab` | Displacement, alignment and projection",
        "moments | `#/probability-lab` | Pegs, delivery times and normal curves",
        "bayes | `#/bayes-lab` | Faults, weather clues and reversed conditions",
        "markov | `#/markov-lab` | Weather, flows, equilibrium and row checks",
        "mc | `#/monte-lab` | Area, repeated sampling and trip deadlines",
        "metropolis | `#/sampling-lab` | Fresh draws, interacting bits, acceptance and burn-in",
        "trees | `#/playground-lab` | Arrays, vectorization, derivatives, compilation and key reuse",
        "gates_lab | `#/builder-lab` | Random bits, gates, composition and propagation",
        "maxcut | `#/energy-lab` | Valleys, descent, annealing, spins and cuts",
        "benchmark | `#/budget-lab` | Sample counts, errors, stratification and cost",
        "",
        "Append `?activity=2&mode=sandbox` to open the second activity in a lab with multiple activities.",
        "",
    ])
    for section,keys in SECTIONS.items():
        lines.extend(['## '+section,'','Lesson | Prerequisites | Objective | Exercise | Engine | References',
                      '---|---|---|---|---|---'])
        for key in keys.split():
            spec=lessons[key]
            title=spec['text'][0]
            refs=' · '.join(f'[{label}]({link})' for label,link in spec['refs'].items())
            lines.append(' | '.join([f'[{title}](http://127.0.0.1:8000/#/{key})',
                       prerequisites.get(key,'Pbits and branch matrices'), spec['concept'],
                       spec['task'],spec['engineName'],refs]))
        lines.append('')
    return '\n'.join(lines)

if __name__ == '__main__':
    (Path(__file__).resolve().parents[1]/'CURRICULUM_MAP.md').write_text(generate(),encoding='utf-8')
