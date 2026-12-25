import katex from 'katex'
import 'katex/dist/katex.min.css'
const tex = {
 'E[X]=dp':String.raw`\mathbb{E}[X]=d\,p`,
 'q=(1-p)/5':String.raw`q=\frac{1-p}{5}`,
 'P(S∣A)=ph/(ph+(1-p)f)':String.raw`P(S\mid A)=\frac{ph}{ph+(1-p)f}`,
 'P(D∣+)=ph/(ph+(1-p)f)':String.raw`P(D\mid +)=\frac{ph}{ph+(1-p)f}`,
 'm=(a+h)/(a+b+h+k)':String.raw`m=\frac{a+h}{a+b+h+k}`,
 'p=1/(1+exp(-θ))':String.raw`p=\frac{1}{1+\exp(-\theta)}`,
 'P(+∣b)=1/(1+exp(-2Jb))':String.raw`P(+\mid b)=\frac{1}{1+\exp(-2Jb)}`,
 'SE=√(p(1-p)/N)':String.raw`\mathrm{SE}=\sqrt{\frac{p(1-p)}{N}}`,
 'm=Σwᵢμᵢ':String.raw`m=\sum_i w_i\mu_i`,
 'E=-Jab-h₁a-h₂b':'E=-Jab-h_1a-h_2b',
 'e=abs(q-p)':'e=|q-p|'
}
export default e=>katex.renderToString(tex[e]??e.replaceAll('²','^2').replaceAll('−','-').replace('ε','\\varepsilon'),{throwOnError:false})
