# Performance review

## What changed

Cold WebKit loads of the first chapter on local optimized Django-served assets reported **1,335,090 → 425,491 decoded JavaScript bytes**. This is a 68.1% reduction. Each of five fresh browser contexts reported the same total on each build. preview_review.py sums decodedBodySize on JavaScript resource entries. The application does not send the initial reference-only graph, equation, chart and teaching bundle when opening Learn. The original first-page screenshot and current screenshot are in [the browser audit](PRODUCTION_QUALITY_AUDIT.md). This measurement excludes CSS, images, API data, headers and compression. It cannot predict WAN load time or tablet responsiveness.

Vite output measured on the development machine.

|Asset|Bytes|Approximate gzip kB|
|---|---:|---:|
|Entry|281,862|94.35|
|Learn|53,020|19.23|
|Weather|29,710|11.59|
|Explore|12,526|5.50|
|Reference lesson|547,057|162.46|

Some chunks require shared modules. Do not sum the table to estimate a page. The original entry alone was 1,268,735 bytes. After route separation, the reference chunk measured 655,580 bytes. Replacing the only Material UI button with the native app button removed another 98,790 bytes and the direct MUI and Emotion dependencies. The reference chunk still exceeds Vite’s warning threshold. Measure chart-only splitting on reference visits before decomposing further. Preserve lazy CSS order. A portrait overlay regression during splitting was reproduced and fixed.

## Compute and memory

The weather example always sends 24 rows × 3 float inputs, 24 binary labels and 3 weights. It caches one lowered JAX program per process. A nonblocking shared native slot rejects competing calls. Browser forecasts cap the ensemble at 10,000 draws, cache the current run while selecting trials and thin the convergence path. The full history stays available for inspection. The server stores only the weather configuration and notes. Practice keeps at most two short records per chapter. Native cold setup, synchronized first execution and the five-call warm median are separate in the [native screenshot](docs/preview/native.png). Timings are illustrative local CPU measurements. There is no claim that vectorization wins for a small batch.

A Python process serving the native test suite reached roughly 1.38 GB working set on Windows during an observation. This was a process snapshot under test load, not an upper bound or an Ubuntu measurement. Multiple workers multiply the native runtime and cache. No extra service or worker was introduced. For a host shared with NOVA, measure resident memory and free headroom during sequential cold JAX and Torx checks on a comparable staging machine. Stop rollout if service latency or swap pressure increases. Avoid compiling additional shapes, running concurrent benchmarks or building the frontend on the live 2 GB host.

## Local timing sample

hosted_preview_test.py ran the built app under loopback Waitress with an ephemeral database. One WebKit run reached its first heading in 1,910 ms. The first weather CPU comparison spent 532.17 ms lowering and compiling, then 0.854 ms in its first synchronized evaluation and a median 0.0685 ms across five more. A second request reused the compiled model, with 0.1054 ms for the first evaluation and 0.0658 ms median thereafter. These compute times exclude import, array transfer, JSON and network time. Use comparable staging hardware for decisions. The final Learn measurements include the workshop refinement and MCMC exercise. The last change to the lazy Weather route added a paired-outcome shortcut. The asset table reflects that rebuild. A second Waitress rehearsal also reused the compiled workload.
