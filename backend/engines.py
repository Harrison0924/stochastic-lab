"""Optional backends. Never substitute engines after a failed request."""
import os
os.environ.setdefault("JAX_PLATFORMS", "cpu")


def torx_gradient(theta,n,seed):
    import equinox as eqx
    import jax
    import jax.numpy as jnp
    from torx.psc import BranchingSimulator, DiscretePCircuit, PNOT
    sim=BranchingSimulator(diff_method="param_shift_inf",num_samples=n)
    template=sim.build_circuit(DiscretePCircuit([PNOT(0)]),[jnp.zeros(1)])
    def indoor(t):
        compiled=eqx.tree_at(lambda c:c.thetas,template,t.reshape(1,1))
        return sim.expval_all(compiled,jnp.zeros(1,dtype=jnp.int32),jax.random.key(seed))[0]
    return float(jax.grad(indoor)(jnp.asarray(theta,dtype=float)))


def torx_samples(gates, n, seed, *, initial):
    import jax
    import jax.numpy as jnp
    from torx.psc import DiscretePCircuit, BranchingSimulator, PNOT, PSWAP, PCNOT
    # Only these branch gates accept a single switch logit.
    if not gates or any(name not in ("PNOT","PSWAP","PCNOT") or not 0 < p < 1 for name,p in gates):
        raise ValueError("Expected binary branch gates with 0 < p < 1")
    wiring = [PNOT(0) if name == "PNOT" else {"PSWAP":PSWAP,"PCNOT":PCNOT}[name]([0, 1]) for name, p in gates]
    params = [jnp.array([jnp.log(p / (1 - p))]) for name, p in gates]
    sim = BranchingSimulator(num_samples=n)
    circuit = sim.build_circuit(DiscretePCircuit(wiring), params)
    if (not isinstance(initial,(tuple,list)) or len(initial)!=circuit.num_pdits
            or any(type(bit) is not int or bit not in (0,1) for bit in initial)):
        raise ValueError(f"Expected exactly {circuit.num_pdits} binary digits")
    start = jnp.asarray(initial, dtype=jnp.int32)
    return sim.sample(circuit, start, jax.random.key(seed))


def torx_ising(params):
    import jax.numpy as jnp
    from torx.psc import PISING
    return PISING([0, 1]).get_matrix(jnp.array(params, dtype=float))

def torx_cloud(A,b,noise,n,seed):
    import jax
    import jax.numpy as jnp
    from torx.psc import AffineGaussianGate, HybridPCircuit
    gate=AffineGaussianGate(sites=[0,1],dims=(1,1))
    params=[gate.init_params(jax.random.key(0)),
            dict(A=jnp.asarray(A),b=jnp.asarray(b),log_var=jnp.full(2,jnp.log(noise**2)))]
    origin=dict(discrete=jnp.zeros(0,dtype=jnp.int32),continuous=jnp.zeros(2))
    return HybridPCircuit([gate,gate]).sample_multiple(jax.random.key(seed),origin,params,n_samples=n)["continuous"]


def torx_mix(weights,means,n,seed):
    import jax
    import jax.numpy as jnp
    from torx.psc import PditCycle, MixtureGaussianGate, HybridPCircuit
    circuit=HybridPCircuit([PditCycle(sites=0,dims=3),
        MixtureGaussianGate(sites=(0,0),dims=(2,),num_components=3)])
    params=[jnp.log(jnp.asarray(weights[1:])/weights[0]),
            dict(means=jnp.asarray(means),log_vars=jnp.zeros((3,2)))]
    origin=dict(discrete=jnp.zeros(1,dtype=jnp.int32),continuous=jnp.zeros(2))
    return circuit.sample_multiple(jax.random.key(seed),origin,params,n_samples=n)["continuous"]

