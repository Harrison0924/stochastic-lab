"""Real Torx only. Fail visibly on missing or incompatible packages."""
import inspect, time, importlib.metadata as metadata
from engines import torx_samples
import jax
import numpy as np
import torx.psc as psc

for package in ["extro-torx","jax","jaxlib","equinox","scipy","numpy"]:
    print(package,metadata.version(package))
print(psc.__file__,jax.devices())
for name in "DiscretePCircuit HybridPCircuit BranchingSimulator PNOT PSWAP PCNOT PISING PditCycle AffineGaussianGate MixtureGaussianGate".split():
    print(name,inspect.signature(getattr(psc,name)))
for method in [psc.BranchingSimulator.build_circuit,psc.BranchingSimulator.sample,
               psc.BranchingSimulator.expval_all,psc.HybridPCircuit.sample_multiple]:
    print(method.__qualname__,inspect.signature(method))
for gate,bits,target in [("PSWAP",[1,0],[0,1]),("PNOT",[1],[0]),("PCNOT",[1,0],[1,1])]:
    start=time.perf_counter()
    samples=np.asarray(torx_samples([(gate,.3)],10000,42,initial=bits))
    elapsed=time.perf_counter()-start
    observed=np.all(samples==target,axis=1).mean()
    print(gate,samples.shape,"seed 42 expected .3 observed",observed,"error",abs(observed-.3),"seconds",elapsed)
    assert samples.shape==(10000,len(bits)) and abs(observed-.3)<.03
    np.testing.assert_array_equal(samples,torx_samples([(gate,.3)],10000,42,initial=bits))
    assert not np.array_equal(samples,torx_samples([(gate,.3)],10000,43,initial=bits))
