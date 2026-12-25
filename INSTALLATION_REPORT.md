# Stochastic Lab verification · December 21, 2026

Double-click **start.bat** for http://127.0.0.1:8000 and **stop.bat** to stop the managed instance. Run **test.bat** for regression checks. Test data lives in a separate temporary SQLite database.

## Native CPU verification

Windows x64, Python 3.13.1, Django 5.2.20, DRF 3.16.1, extro-torx 0.0.3, JAX and jaxlib 0.8.2, Equinox 0.13.8, SciPy 1.17.1, NumPy 2.4.6, Waitress 3.0.2 and Playwright 1.66.1. JAX reported CpuDevice(id=0). pip check passed. requirements-full.lock records installed Python versions.

Inspected installed constructors, sample and compilation signatures, binary gate parameters and compiled num_pdits. PNOT alone needs one binary digit. The composer preserves the second wire outside the one-site circuit. Mixed circuits use both input digits. The adapter rejects incorrect lengths and invalid values.

All 17 Django tests passed with no skips. Each gate has an individual test. The six native-capable endpoints invoked their Torx adapters and returned 503 on simulated native errors. The separate NumPy exercises remain available.

| Experiment | Result |
|---|---|
| PSWAP, PNOT, PCNOT | Each switched 2,989 times in 10,000 draws at p = 0.30 and seed 42. Widths 2, 1 and 2 respectively. |
| PISING | Native matrix agreed with SciPy within 6.98e−8 at defaults. The endpoint explicitly samples this matrix with NumPy. |
| PditCycle | Three- and five-category matrices matched cyclic transition probabilities. |
| AffineGaussianGate | Mean and covariance checks passed. Default sample mean [0.0032, 0.0019] against [0, 0]. |
| MixtureGaussianGate | Fixed component checks passed for 1D and 3D. Combined PditCycle and mixture mean [0.1682, 0.7421] against [0.18, 0.72]. |
| Gradient | Native switch derivative 0.25. Expected policy slope 0.025 versus finite difference 0.024999998. |
| CPU benchmark | NumPy, JAX and Torx calls executed. Timings include setup and are machine specific. |

## Browser and frontend

Node 22.14.0, npm 11.11.0, React and React DOM 19.0.0, React Router DOM 7.3.0, Material UI 6.4.7, Emotion 11.14.0, Recharts 2.15.1, TypeScript 5.8.2 and Vite 6.2.1. Build and server rendering passed for all 16 lessons.

Playwright used installed Microsoft Edge because the Chromium download was blocked. All 16 lessons loaded at 1920×1080, 1440×900, 1024×768, 820×1180 and 390×844. Navigation, input validation, chart changes, exercise feedback, saved settings across restart, progress, bookmarks, theme, exports and gate editing passed. Screenshots are under screenshots/, including native-pswap.png.

React → Django → Torx PSWAP, input 10, p = 0.30, 10,000 draws. Seed 42 returned 29.89% twice, absolute error 0.11 percentage points, with backend times 1469.1 ms and 62.8 ms. Seed 43 returned 29.55% in 66.6 ms. The browser checked the rendered sample bar against the response. The browser also executed PNOT on input 11, affine, hybrid, Ising, gradient and benchmark runs.

## KaTeX and standalone rendering

KaTeX 0.16.22 is installed and frontend/package-lock.json is present. The Node test resolves external CSS imports through esbuild's stylesheet loader while Vite bundles browser CSS and fonts unchanged. The standalone suite rendered all 16 lessons with KaTeX HTML and accessible MathML. Playwright verified visible equations, MathML, loaded KaTeX_Main fonts and no KaTeX errors at all five viewport sizes. The build includes 19 KaTeX WOFF2 assets.

The complete test.bat run passed Backend (17 tests), Torx sampling, Frontend, Render and Browser with no failures or skips. stop.bat and start.bat --quiet successfully stopped and restarted the managed instance.
