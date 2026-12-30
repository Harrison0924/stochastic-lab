"""Two independent transfer tasks per chapter. Each attempt advances the worked numbers."""
from random import Random

from django.http import JsonResponse
from rest_framework.exceptions import ValidationError
from lab.models import Record
from station import CHAPTERS

PREFIX = 'practice5/'


def example(chapter, second, k):
    """Question, integer answer, sound reason, tempting error, hint, arithmetic."""
    if chapter == 'foundations':
        if not second:
            return (f"A van carries {k} boxes and 3 bags. Each box costs $4 and each bag $2. What is the total in dollars?",
                    4*k+6, "Pair each quantity with its own price.", "Add the prices before multiplying by all items.",
                    "Keep boxes and bags separate until both products are in dollars.",
                    f"[{k}, 3] · [4, 2] = {4*k} + 6 = {4*k+6} dollars.")
        return (f"One courier asks $18 plus $3 per parcel. Another asks $8 plus $4 per parcel. For {k} parcels, how many dollars does the cheaper one save?",
                10-k, "Include both booking charges once.", "Only the per-item rates matter.",
                "Evaluate both quotes for the same load before subtracting.",
                f"The quotes are {18+3*k} and {8+4*k} dollars. The smaller quote saves {10-k} dollars.")
    if chapter == 'distributions':
        if not second:
            return (f"A delay is zero on three days in four and {4*k} minutes otherwise. What is the expected delay in minutes?",
                    k, "Weight each delay by its frequency.", "Average the two possible delays equally.",
                    "Imagine four representative days.",f"(0 + 0 + 0 + {4*k}) / 4 = {k} minutes.")
        return (f"Two equally likely wire lengths are {10-k} and {10+k} cm. What is the population variance in square centimetres?",
                k*k, "Average squared distances from the mean.", "The signed differences cancel, so there is no variability.",
                "Both lengths are equally far from 10.",f"Each distance is {k} cm. The mean square is ({k*k} + {k*k}) / 2 = {k*k} cm².")
    if chapter == 'conditioning':
        if not second:
            return (f"In 50 shifts, 20 were cold. In {k} of those cold shifts a valve stuck. What percent of cold shifts had a stuck valve?",
                    5*k, "The condition restricts the denominator to cold shifts.", "Every shift belongs in the denominator.",
                    "Which shifts could answer the question?",f"{k}/20 × 100 = {5*k}%.")
        return (f"Of 40 parts, 10 fail. The scanner flags {k} failed parts and 4 good ones. What percent of failures does the scanner find?",
                10*k, "Start with all failed parts.", "Start with all flags.",
                "Detection asks about the fate of a failure, not the quality of a flag.",f"{k}/10 = {10*k}%. The reverse question would use {k+4} flags.")
    if chapter == 'inference':
        if not second:
            return (f"An alarm sounds for {k} of 12 wet mornings and {10-k} of 88 dry mornings. Given an alarm, what is the rain chance in percent?",
                    10*k, "Include every alarm, even a false alarm.", "Divide by the total number of wet mornings.",
                    "Build the alarm group first.",f"{k} true plus {10-k} false alarms. The posterior is {k}/10 = {10*k}%.")
        return (f"A fault has prior probability {10*k}%. A second sensor lights up 20% of the time with or without a fault. After a light, what is the fault chance in percent?",
                10*k, "Both explanations receive the same likelihood.", "A light always makes a fault more probable.",
                "Multiply both groups by 0.2 before dividing.",f"Both shares shrink by the same factor. It cancels, leaving {10*k}%.")
    if chapter == 'processes':
        if not second:
            return (f"Today {10*k}% of sites are wet. Tomorrow 60% of wet sites and 10% of dry sites will be wet in expectation. What percentage is expected wet tomorrow?",
                    10+5*k, "Add incoming mass from both starting groups.", "The wet persistence alone is tomorrow’s forecast.",
                    "Include newly wet sites.",f"0.6 × {10*k} + 0.1 × {100-10*k} = {10+5*k}%.")
        return (f"Of 100 machines, {10*k} are down. Half of those recover and one fifth of working machines fail. How many are expected down next?",
                20+3*k,"Count remaining outages and new failures.","Count repairs as additional outages.",
                "Subtract repairs from the down group first.",f"{5*k} stay down and {20-2*k} fail. Expect {20+3*k} outages.")
    if chapter == 'simulation':
        if not second:
            return (f"At 100 independent trials the standard error is {2*k} points. At 400 trials, what is the expected error scale in points?",
                    k,"Scale by the inverse square root of sample count.","Error always falls in proportion to the trial count.",
                    "Four times the sample size gives twice the square root.",f"{2*k} / √4 = {k} points. A particular run can still miss by more.")
        return (f"Under a stress simulation failures occur with probability 50%, compared with {k}% in the target model. Among 100 trials, 50 fail. Estimate the target failure percent.",
                k,"Multiply the sampled failure share by the target-to-proposal ratio.","Report the stress frequency unchanged.",
                "Each oversampled failure represents only a fraction of an ordinary one.",f"50% × ({k}/50) = {k}%. This requires the stated model probabilities.")
    if chapter == 'chains':
        if not second:
            return (f"A chain starts in A. It rejects {k} moves, then accepts one move to B. Recording the state after each attempt, how many A records are there?",
                    k,"A rejection records another stay.","Only accepted moves enter the history.",
                    "Exclude the initial state, include every attempted update.",f"The {k} rejections all leave A in place. The last record is B.")
        return (f"With the other bit fixed, the two possible configurations have weights {10-k} for zero and {k} for one. What percent chance of one does a Gibbs update use?",
                10*k,"Normalize only the alternatives compatible with the fixed bit.","Include configurations that change the fixed bit too.",
                "Which candidates are legal in this conditional update?",f"{k} / ({10-k} + {k}) = {10*k}%.")
    if chapter == 'energy':
        if not second:
            return (f"Three states have already been assigned weights 1, {2*k}, and {20-2*k-1}. What percent probability belongs to the middle state?",
                    10*k,"Divide the weight by the sum of weights.","Take another exponential of each weight.",
                    "The weights are already positive likelihoods up to one common scale.",f"The total is 20. {2*k} / 20 = {10*k}%.")
        return (f"A model has {k} states of equal energy, with 2 marked as working. At positive temperature, what denominator completes P(working) = 2 / ___ before simplification?",
                k,"Each state has equal Boltzmann weight.","Only working states enter the normalization.",
                "Count configurations, not labels.",f"Each of the {k} states has the same weight. It cancels, leaving 2/{k}.")
    if chapter == 'compute':
        if not second:
            return (f"An array of shape ({k}, 3) receives offsets of shape (3,). How many output cells use the second offset?",
                    k,"Trailing dimensions align, sharing each sensor offset down a column.","The offset is applied to all three entries of just one row.",
                    "Draw one column through all records.",f"Each of the {k} rows contributes exactly one such cell.")
        return (f"In a graph x = {k}, a = x × x, and loss = a + x. What is the derivative of loss with respect to x?",
                2*k+1,"Add contributions from both uses in the product and the direct path.","Only the last addition affects the derivative.",
                "The product uses x twice.",f"The two product paths each give {k}. The direct path gives 1, totaling {2*k+1}.")
    if chapter == 'circuits':
        if not second:
            return (f"A bit starts at 1 with probability {10*k}%. It flips independently 20% of the time. What percent chance of 1 comes out?",
                    20+6*k,"Combine retained ones and flipped zeros.","A flip always sets the output to one.",
                    "What happens when a one flips?",f"0.8 × {10*k} + 0.2 × {100-10*k} = {20+6*k}%.")
        return (f"Input mass is {10*k}% on 10 and the rest on 00. A controlled flip always toggles the right bit when the left is 1. What percent ends on 11?",
                10*k,"Only 10 moves to 11.","Treat the two output bits as independent.",
                "Trace both input strings separately.",f"10 → 11 and 00 → 00. The joint mass on 11 is {10*k}%.")
    if chapter == 'decisions':
        if not second:
            return (f"Current setting is 20. The local slope is {2*k}. With step size 0.5 where does one gradient descent update land?",
                    20-k,"Subtract the scaled slope.","Add the scaled slope.",
                    "Positive slope means a small move left lowers the objective.",f"20 − 0.5 × {2*k} = {20-k}. A long step could still overshoot.")
        return (f"Three routes cost $10, ${20+k} and $40 with reliability 70%, 94% and 98%. What is the cheapest cost meeting a 90% minimum?",
                20+k,"Discard infeasible routes before comparing cost.","Always maximize reliability regardless of cost.",
                "Which routes meet the hard requirement?",f"70% fails. Of the other two, ${20+k} costs less than $40.")
    if chapter == 'capstone':
        if not second:
            return (f"Twenty historical mornings match both readings. On {k} of them, rain damaged $40 of stock. Estimate average damage in dollars if uncovered.",
                    2*k,"Multiply damage by its conditional frequency.","Use the full damage on every morning.",
                    "Include dry days with zero damage.",f"40 × {k}/20 = ${2*k}. Compare that amount with a guaranteed cover cost.")
        return (f"A perfect cover costs ${2*k}. Uncovered rain damage costs $40. What rain probability in percent makes these two expected costs equal?",
                5*k,"Set certain cover cost equal to expected damage.","The decision threshold is always 50%.",
                "For indifference, 40 times the rain chance must equal the cover cost.",f"{2*k} / 40 × 100 = {5*k}%. Above this threshold, covering costs less on average.")
    raise ValueError("Unknown chapter")


def progress():
    return [r.name[len(PREFIX):]+('/pass' if r.data['passed'] else '/attempt')
            for r in Record.objects.filter(name__startswith=PREFIX)]


def task(chapter, part, attempt):
    rng = Random(f"{chapter}/{part}/{attempt}")
    k = 3 + (Random(chapter+str(part)).randrange(6)+attempt) % 6
    prompt, answer, why, misconception, hint, worked = example(chapter, part, k)
    correct = rng.randrange(2)
    reasons = [why, misconception] if not correct else [misconception, why]
    public = dict(prompt=prompt, reasons=reasons, hint=hint, attempt=attempt)
    return public, answer, correct, worked


def practice(request):
    body = request.data if request.method == "POST" else request.query_params
    if not isinstance(body, dict) or body.get('chapter') not in CHAPTERS or str(body.get('part')) not in ('0','1'):
        raise ValidationError({"error":"Select a chapter and task."})
    chapter, part = body['chapter'], int(body['part'])
    key = f"{PREFIX}{chapter}/{part}"
    record = Record.objects.filter(name=key).first()
    state = record.data if record else dict(attempt=0, passed=False)
    public, answer, reason, worked = task(chapter,part,state['attempt'])
    if request.method == 'GET':
        return JsonResponse(public)
    attempt = body.get("attempt")
    if (type(attempt) is not int or type(body.get('answer')) is not int or abs(body['answer'])>100000
            or type(body.get('reason')) is not int or body['reason'] not in (0,1)):
        raise ValidationError({"error":"Enter a whole number and choose a reason."})
    conflict = JsonResponse({"error":"This problem has changed. Load a new case."},status=409)
    if attempt != state['attempt']:
        return conflict
    number_ok, reason_ok = answer==body['answer'], reason==body['reason']
    correct = number_ok and reason_ok
    result = dict(attempt=attempt+1,passed=state['passed'] or correct)
    if record:
        saved = Record.objects.filter(pk=record.pk,data__attempt=attempt).update(data=result)
    else:
        _,saved = Record.objects.get_or_create(name=key, defaults={"data":result})
    if not saved:
        return conflict
    lead = ("Both checks agree. " if correct else "Your calculation works. Revisit the reason. " if number_ok
            else "Your reasoning fits. Check the arithmetic. " if reason_ok else "Start again from the relevant group or operation. ")
    return JsonResponse(dict(correct=correct, feedback=lead+worked+" "+public['reasons'][reason], practice=progress()))
