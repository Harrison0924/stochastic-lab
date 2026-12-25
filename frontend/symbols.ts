import {definitions} from './definitions'
import {fmt} from './notation'

const op:Record<string,string>={
 '=':'Read “equals”. Both sides give the same value, as in 2 + 3 = 5.',
 '+':'Read “plus”. Add the next amount, as in 2 + 3 = 5.',
 '-':'Read “minus”. Subtract the next quantity, or reverse its sign when it comes first.',
 '/':'Read “divided by”. Split the left quantity into equal shares. 6 / 3 gives 2.',
 '≈':'Read “approximately equals”. The calculation on the right is an estimate.',
 '(':'Open parentheses. Start the group or the inputs to the rule just before it.',
 ')':'Close parentheses. Finish this group before applying the outside operation.',
 ',':'Separate the entries in this ordered group.',
 '∣':'Read “given”. Restrict the group to cases meeting the condition on the right.',
 '√':'Read “square root”. Find the nonnegative number that multiplies by itself to give the quantity inside. √9 = 3.',
 '∇':'Read “gradient”. Collect one slope for each input while holding the others fixed.',
 '∫':'Read “integral”. Add thin rectangles from the lower bound to the upper bound as their widths approach zero.',
 '16':'Each group has exactly 16 trials. Divide the count by 16 to turn it into a fraction.',
 '0':'Start counting area at the origin, where x equals zero.',
 '1':'One whole unit. In a probability difference, subtract a share from one to find what remains.',
 '2':'Multiply by two. For example, twice 3 is 6.',
 '3':'The power rule brings the exponent 3 down as a multiplier when differentiating x cubed.',
 '4':'The cost includes twice y squared. Its slope is twice 2y, giving 4y.'
}
const special:Record<string,Record<string,string>>={
 functions:{f:'Read f of x. The rule returns the output after multiplying and adding.',x:'The number you put in. Move it right by one and the output changes by g.',g:'Gain multiplies x. A negative gain makes the line fall as x increases.',b:'Bias is added after multiplication. Increase it by one to lift every output by one.'},
 vectors:{'1':'Begin with pair one, the apples.',n:'Stop after the second pair. A longer list would need one product per extra pair.',v:'Use the quantity at position i. One more item adds its matching price to the total.',w:'Multiply the quantity by its matching weight. Doubling a weight doubles just that contribution.',s:'Add both products. The result is a single number, called a scalar.'},
 matrices:{A:'Use rows [a,b] and [c,d] from the controls. Row i supplies the weights for output i.',B:'A fixed quarter turn. Its columns are [0,1] and [−1,0]. Apply B first.',k:'Take column k of A with row k of B. Use k = 1 then 2.'},
 exponential:{e:'Euler’s number is about 2.71828. Increasing the exponent by one multiplies the weight by this amount.'},
 logits:{θ:'Theta is the log of the success-to-failure ratio. Raising it increases the switch chance.',σ:'The sigmoid function converts any score to a probability. At score zero the chance is one half.'},
 integration:{d:'Read dx together as “a tiny width along x”. Multiply height by width to get a small area.',L:'The upper limit stops the sum. Moving right adds more area.'},
 direction:{L:'Height or cost is x² + 2y². Moving away from zero along either axis increases it.'},
 landscape:{'1':'Subtract one to place the two untilted valleys at −1 and +1.'},
 conditional:{A:'The source is active. Its chance is set by p.',B:'The sensor reports positive. Among active sources its chance is the hit rate.',',':'Here the comma means both events must happen together.'},
 rates:{Q:'Each column lists rates out of one state. Its negative entry balances the outgoing rate.'},
 scan:{'1':'Add one to the time label to select the next step.',a:'Multiply positive balances by the selected gain. For zero or negative balances use 0.5.'},
 execution:{r:'Repeat the whole transition r times. A later flip can undo an earlier flip.'},
 affine:{T:'Read “transpose”. Turn each row of A into a column before the second multiplication.'},
 convolution:{m:'Average the pixel and its neighbors with weights ¼, ½, ¼. The center counts twice.'},
 maxcut:{'2':'Divide by two because subtracting opposite signs’ product from one gives two.', '1':'Start with one and subtract the sign product. Matching signs cancel it.'},
 losses:{q:'The sigmoid turns the fitted score θ into a chance. Raising θ raises q.'},
 langevin:{'2':'The random kick has variance twice the step size. Its spread is the square root of that variance.'},
 block:{'2':'Flipping a sign changes each interaction from one sign to its opposite, doubling the difference.'}
}
export function explain(id:string,sym:string,name:string,previous:string,c:any){
 if(previous==='^'&&sym==='2')return 'Read “squared”. Multiply this whole quantity by itself. For example, 3² = 9.'
 if(sym==='Σ')return 'Read “sum”. '+name+'. Work out each matching term separately, then add.'
 if(sym==='p'&&c.initial!=null)return 'Chance of choosing the active rule. Raising p reduces the idle share, even when both paths have the same destination.'
 if(sym==='G'&&c.initial!=null&&id!=='execution')return 'Each column starts from a possible input. Combine the idle and active chances in each destination row to predict all outputs.'
 if(sym==='I'&&c.initial!=null)return 'Identity table. Follow this branch to keep the starting bits unchanged.'
 if(sym==='B'&&c.initial!=null)return name+'. Follow the active rule in the example for your starting bits.'
 if(id==='functions'&&sym==='f')return special.functions.f+' Current output = '+fmt(c.gain*c.x+c.bias)+'.'
 if(id==='vectors'&&['v','w'].includes(sym))return special.vectors[sym]+' Current list = ['+(sym==='v'?[c.x,c.y]:[c.gain,c.w2]).join(', ')+'].'
 return special[id]?.[sym]??definitions[id]?.[sym]??op[sym]??(name[0].toUpperCase()+name.slice(1)+'.')
}
