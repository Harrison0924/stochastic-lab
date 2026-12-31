import React from 'react'

// Most plot titles already give horizontal and vertical quantities in order.
// These plots use a topic, unit or interval in the title instead.
const axes:Record<string,string[]>={
 'rain/2':['Trials','Running fraction of flips showing heads'],
 'bayes/0':['Matching observations','Chance of a fault'],
 'bayes/1':['Condition and reading','Device count'],
 'markov/2':['Day','State code (0 A, 1 B, 2 C)'],
 'ising/1':['Final pair','Probability starting from −−'],
 'ising/2':['Cooling step','Average cost'],
 'space/4':['Day','Fraction of simulated paths'],
 'space/5':['Before or after report','Event chance'],
 'space/6':['Threshold change','Updated chance'],
 'gibbs/0':['Iteration including warm-up','First sign'],
 'benchmark/0':['Method','Time in milliseconds'],
 'benchmark/1':['Method','Absolute error in probability'],
 'losses/1':['Scoring rule','Cost at selected forecast'],
 'langevin/0':['Update','Sample mean and variance'],
 'reaction/0':['Token location','Chance of occupancy'],
 'convolution/0':['Pixel position','Brightness or activation chance'],
 'moments/0':['X reading','Y reading']
}
export function AxisGuide({r,index}:any){
 const plot=r.charts[index]
 const [x,y]=axes[r.lesson+'/'+index]??(plot.kind==='scatter'?['First coordinate','Second coordinate']:plot.title.split(' · '))
 return <div className="axes"><span>→ {x}</span><span>↑ {y||Object.keys(plot.series).join(" / ")}</span></div>
}
