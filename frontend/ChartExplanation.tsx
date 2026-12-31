import React from 'react'
import {fmt} from './notation'
const percent=(v:number)=>fmt(v*100)+'%'
function guides(r:any):string[]{
 const {config:c,stats:s,charts}=r
 const dist=charts[0].series
 const peak=(a:number[])=>charts[0].x[a.indexOf(Math.max(...a))]
 const walk=[
 'Days run left to right. Height is '+(r.lesson==='space'?'dimensionless synthetic TEC':'coordinate X in units')+'. Each thin path accumulates fresh changes. The mean averages '+c.n+' paths. Shading spans the middle 90% at each day. More noise widens the fan.',
 'At each day, height counts the fraction above '+c.threshold+'. The last fraction is '+percent(s['Final exceedance'])+'. Raising the threshold removes crossings. A path can fall back below it the next step.',
 'Each horizontal bin groups nearby final anomalies. Taller bars count more paths. Random increments accumulate, so more days usually spread the endpoints. Extra trials make the outline less jagged.',
 'Left to right, each estimate includes more independent paths. Height is the running share ending above the threshold. Early jumps shrink as each new path carries less weight. Change the seed to compare convergence.'
 ]
 switch(r.lesson){
 case 'rain':return [
 'Along the bottom are possible counts of heads. Height is probability. The theoretical peak is at '+peak(dist.Theory)+' because many flip sequences can give that count. The sample bars summarize '+c.n+' trials. Raise p to shift mass toward larger counts.',
 'At each count k, height adds all probabilities from zero through k. Both lines can only climb because each new chance is zero or positive. Steep jumps mark frequent counts. More samples usually bring the two curves closer.',
 'The horizontal labels show trials included, spaced more densely at small counts. Height compares the running fraction of heads with p = '+c.p+'. Later observations move the average less. A new seed changes the early swings.']
 case 'dice':return ['Faces run from one to six. Each bar gives a chance. The first five share the remaining chance equally, while face six receives '+percent(c.p)+'. Compare the theoretical bars with the frequencies from '+c.n+' rolls. Raising p lowers all five other bars.']
 case 'bayes':return [
 'The horizontal count tracks repeated '+(c.alert?'alerts':'quiet readings')+'. Height compares an unchanged prior with the updated fault probability, ending at '+percent(s.Posterior)+'. Each report favors the condition under which it is more likely. Equal sensor rates flatten the update.',
 'The four groups pair state with one sensor reading. Heights compare expected and simulated counts out of '+c.n+'. A large working population can produce many false alarms even at a low false alarm rate. Lower that rate and watch Working +.']
 case 'station':return ['Possible reliability runs from zero to one. Height is density, so probability comes from area. Prior weights combine with hits and misses to form the posterior. Its simulated draws cluster around '+fmt(s['Posterior mean'])+'. More verified readings usually narrow the peak.']
 case 'gates_lab':{
 const j=dist.Theory.findIndex((v,i)=>i!==(c.initial??2)&&v>0)
 return ['Each label is a final bit pair. Height compares exact probability with frequency in '+c.n+' trials. '+(j<0?'The selected branches leave this input unchanged. Try input 10.':'For '+charts[0].x[j]+', theory gives '+percent(dist.Theory[j])+' and samples give '+percent(dist.Sample[j])+'. Random branch choices cause small differences.')+' The first '+c.gates[0][0]+' branch fires with probability '+percent(c.gates[0][1])+'.',
 'Move right through the circuit. Each colored step tracks the exact probability of a bit pair after that gate. Each gate moves a share of the chance from one pair to another. Reorder gates to change which states reach the next control.']
 }
 case 'gaussian':return [
 'First coordinate increases to the right. Height is density per unit. The line marks μ = '+c.shift+' units and the shaded region spans one standard deviation on each side. Independent Gaussian noise broadens the bell. More draws smooth the sampled density.',
 'Each dot is one input pair, up to 500. Right means larger X and up means larger Y. Correlation '+c.rho+' controls the tilt. Change its sign to reverse the association.',
 'The same axes now show output first and second coordinates. The matrix stretches and rotates the cloud, and fresh noise blurs it. The measured covariance is '+fmt(s['Sample covariance'][0][1])+'. Rotate an unevenly stretched cloud to create a tilt.']
 case 'markov':return [
 'Each color tracks one state across days. Height is exact probability. Matrix multiplication mixes yesterday’s columns, often pulling the curves toward a steady split. Increase season to vary the transition rule.',
 'Day is horizontal and the fraction of '+c.n+' worlds in each state is vertical. Random transitions make these lines wobble around the exact curves. More paths usually reduce the wobble.',
 'Each line follows one world through days. Vertical levels are category codes, not amounts. Flat stretches mean the state persisted. Give the diagonal more weight to encourage longer stays.']
 case 'ising':return [
 'The four sign pairs are arranged across the axis. Height is energy. The lowest cost is '+fmt(Math.min(...s.Energy))+'. Positive J pulls matching spins down. Changing a field favors one sign.',
 'Starting at −−, each bar compares a kernel probability with a sampled fraction for that endpoint. Longer durations allow several flips, even reaching ++. Increase β to favor downhill moves.',
 'Each step increases inverse temperature toward '+c.beta+'. Height averages energy across chains. Uphill moves grow less likely as the system cools. Raise β and compare the end with the lowest bar above.']
 case 'mixture':return [
 'Horizontal position is first coordinate and height is density per unit. Each regime contributes a weighted bell. The sample follows their sum. Increase shift to pull the centers apart and reveal separate peaks.',
 'Each dot pairs coordinate X across and coordinate Y upward. Clusters share a discrete regime even when the two noise draws are independent. Raise p to put more dots in the outer groups.']
 case 'mc':return [...walk,'Trial count increases across the groups. Heights compare probability estimates, exact probability and typical sampling error. Four times as many trials approximately halves SE. Check how the threshold changes the exact tail.']
 case 'hybrid':return [...walk,'Days run across and second coordinate in units rises vertically. The ensemble mean smooths two sample paths’ sharp jumps. Active days add 2 units and yesterday contributes 60%. Lower leave to prolong gusts.']
 case 'space':return [...walk,
 'Across days, height is the simulated fraction active, flaring or disturbed. Flares are restricted to active worlds. Raise the flare chance to change both flare and disturbance rates. These are assumed links, not measured solar physics.',
 'Bars compare the simulated prior with belief after the selected reading. Both heights concern the final threshold. Change alert to silence to reverse the evidence when hits exceed false alarms.',
 'Horizontal offsets move the threshold on the same simulated paths. Height is the updated probability. A higher cutoff admits fewer paths, so the curve falls or stays level. Change sensor accuracy to see how the slope changes.']
 case 'gibbs':return [
 'Each step is one alternating sweep, showing up to 400 including burn-in. Height is the first spin’s sign. Long flat runs show persistence. Increase coupling to see how linked draws reduce useful information.',
 'Each pair has a target probability and a frequency after burn-in. Coupling weights equal and opposite signs differently. Slow mixing can leave large gaps even after many sweeps. Try J = 0 to reduce dependence.']
 case 'optimize':return [
 'The horizontal decision is time in reserve. Height is expected penalty. Squaring both mistakes makes a bowl with minimum at '+fmt(s.Optimum)+'. Increase fault risk to move the minimum right.',
 'The horizontal index counts updates. Height is the chosen reserved fraction. Exact steps follow the full slope while batch steps wobble with sampled spikes. A large learning rate can overshoot.',
 'Height now measures the expected cost at each update. Both lines use the same demand model. Noisy decisions can briefly increase cost. Lower the learning rate for smaller jumps.']
 case 'gradient':return [
 'Moving right increases the reserved logit. Height is average policy cost. Extreme logits nearly fix the choice, flattening the curve. Change risk to reverse which choice costs more.',
 'Each point includes more demand draws. Height compares the sampled slope with '+fmt(s['Exact slope'])+' from theory. Early batches overrepresent some outcomes. Increase samples to steady the estimate.']
 case 'benchmark':return [
 'Each group is an engine. Height is elapsed milliseconds. First use can include compilation, while Repeat averages three calls. Increase samples to see when the work outweighs setup.',
 'Height is absolute distance from the target probability for each engine. Distinct generators can give different errors with the same seed. Resample before drawing conclusions about accuracy.']
 default:throw Error('Missing chart guide')
 }
}
export function ChartExplanation({r,index}:{r:any,index:number}){
 const text=r.charts[index].guide??guides(r)[index]
 if(!text)throw Error('Missing chart guide for '+r.lesson)
 return <p className="read-chart" data-chart-guide={index}><strong>How to read it　</strong>{text}</p>
}
export function MatrixNote({name}:{name:string}){
 const notes:Record<string,string>={
 'Joint probabilities':'Rows split faulty and working devices. Columns split alerts and silence. All four cells together total one.',
 'Normalized matrix':'Columns are starting states and rows are destinations, ordered A, B, C. Each column sums to one.',
 'Fixed matrix power':'Each column gives the final distribution from one starting state if season is turned off.',
 'Circuit kernel':'Read down the input column to get probabilities of outputs 00, 01, 10 and 11. Reordering gates changes the matrix product.',
 Q:'Columns start at −−, −+, +− and ++. Off-diagonal entries are single-flip rates. Each negative diagonal balances the rates leaving that state.',
 Kernel:'Each column spreads one initial pair among possible destinations over the chosen duration. The probabilities sum to one.',
 PISING:'Torx computes this transition matrix from the same fields, coupling, inverse temperature and duration. Compare corresponding entries with Kernel.',
 'Transform A':'Rows produce coordinate X then coordinate Y. Columns specify how strongly each input contributes. Negative weights reverse direction.',
 'Conditional means':'Rows are central, positive and negative regimes. Columns show average first and second coordinates.'
 }
 return <small className="matrix-note">{notes[name]||(!/covariance/i.test(name)?(name==='Transition matrix'?'Each column distributes mass from one starting state across destination rows.':'Read across each row to compare components in the order used in the code.'):'Rows and columns follow coordinate X then coordinate Y. The diagonal shows variances and the matching off-diagonal entries show covariance. A negative sign means the readings tend to move apart.')} Stronger shading indicates greater magnitude, up to saturation.</small>
}
