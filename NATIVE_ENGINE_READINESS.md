# Protected native readiness

Use Learn chapters 9 or 10. GET /api/v1/readiness reads a process-local snapshot. POST with a single engine name runs a bounded check when its cache has expired. The normal access middleware protects both. Only known names are accepted. No arbitrary code, package installation or caller-selected workload is supported.

| Engine | Check | Result |
|---|---|---|
| NumPy | Multiply a two-state distribution by the weather kernel | Storm mass 13/30 |
| JAX | Resolve a CPU device, lower and execute JIT value and gradient, wait for completion | Reserve loss 12.5 and slope 20 at x = 0.75 |
| Torx | Import torx.psc, build and sample two independent PNOT gates on zero, seed 43 | 512 binary samples, displayed beside exact 0.32 |

The Torx readiness predicate checks execution, shape cardinality and binary support. A separate regression checks the sampled frequency against a conservative tolerance. This is CPU software simulation. A package version in legacy interfaces is inventory only.

The check shares the existing native semaphore with runs and benchmarks. A concurrent request can see Busy, Initializing or Compiling. The checking browser polls while a request is outstanding. Fast stages can complete between polls. Available results expire in ten minutes, Not installed and Runtime error in one minute. Restarting a worker clears its cache. Dependencies missing inside an installed package are runtime failures. Server logs receive exceptions. Browser responses omit tracebacks. Connection unavailable is a transport-level UI state. Browser investigations remain usable if native calculations fail after the app loads. Initial load and saves still need Django.

Use one check at a time on a small host. A cold JAX import can allocate memory even for tiny inputs. The process-level lock does not bound other services or coordinate several independent workers. The owner reports that the existing service already uses /srv/stochastic-lab/venv-phase2/bin/python with JAX and JAXlib 0.8.2 and extro-torx 0.0.3. No package reinstalls, proxy edits or systemd changes were made. Production was not probed.
