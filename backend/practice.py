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
            return (f"How much will the van trip cost in dollars? We pay $4 for each of {k} boxes and $2 for each of 3 bags.",
                    4*k+6, "Pair each quantity with its own price.", "Add the prices before multiplying by all items.",
                    "Keep boxes and bags separate until both products are in dollars.",
                    f"[{k}, 3] · [4, 2] = {4*k} + 6 = {4*k+6} dollars.")
        return (f"One courier charges $18 plus $3 per parcel. The other charges $8 plus $4 per parcel. How many dollars do we save by using the cheaper one for {k} parcels?",
                10-k, "Include both booking charges once.", "Only the per-item rates matter.",
                "Evaluate both quotes for the same load before subtracting.",
                f"The quotes are {18+3*k} and {8+4*k} dollars. The smaller quote saves {10-k} dollars.")
    if chapter == 'distributions':
        if not second:
            return (f"Three days out of four have no delay. On the fourth, we wait {4*k} minutes. What is the mean delay per day in minutes?",
                    k, "Weight each delay by its frequency.", "Average the two possible delays equally.",
                    "Imagine four representative days.",f"(0 + 0 + 0 + {4*k}) / 4 = {k} minutes.")
        return (f"A wire is equally likely to be {10-k} or {10+k} cm long. What is the average squared distance from the mean, in cm²? This is the variance.",
                k*k, "Average squared distances from the mean.", "The signed differences cancel, so there is no variability.",
                "Both lengths are equally far from 10.",f"Each distance is {k} cm. The mean square is ({k*k} + {k*k}) / 2 = {k*k} cm².")
    if chapter == 'conditioning':
        if not second:
            return (f"Only 20 of 50 shifts were cold. A valve stuck on {k} of those 20 shifts. What percent of cold shifts had a stuck valve?",
                    5*k, "Use only the cold shifts as the total.", "Every shift belongs in the denominator.",
                    "Which shifts could answer the question?",f"{k}/20 × 100 = {5*k}%.")
        return (f"Of 40 parts, 10 fail. A scanner flags {k} failed parts and 4 good ones. What percent of the failed parts did it catch?",
                10*k, "Start with all failed parts.", "Start with all flags.",
                "Detection asks about the fate of a failure, not the quality of a flag.",f"{k}/10 = {10*k}%. The reverse question would use {k+4} flags.")
    if chapter == 'inference':
        if not second:
            return (f"An alarm sounded for {k} of 12 rainy mornings and {10-k} of 88 dry mornings. What percent of mornings with an alarm were rainy?",
                    10*k, "Include every alarm, even a false alarm.", "Divide by the total number of wet mornings.",
                    "Build the alarm group first.",f"{k} true plus {10-k} false alarms. The posterior is {k}/10 = {10*k}%.")
        return (f"We start with a fault probability of {10*k}%. A light comes on 20% of the time with a fault and 20% without one. After it lights up, what is the chance of a fault in percent?",
                10*k, "The light is equally likely with and without a fault.", "A light always makes a fault more probable.",
                "Multiply both groups by 0.2 before dividing.",f"Both shares shrink by the same factor. It cancels, leaving {10*k}%.")
    if chapter == 'processes':
        if not second:
            return (f"Today {10*k}% of sites are wet. Wet sites have a 60% chance of staying wet. Dry sites have a 10% chance of turning wet. What percent do we expect to be wet tomorrow?",
                    10+5*k, "Count both sites that stay wet and sites that turn wet.", "Use only the chance of staying wet.",
                    "Include newly wet sites.",f"0.6 × {10*k} + 0.1 × {100-10*k} = {10+5*k}%.")
        return (f"Of 100 machines, {10*k} have stopped. Half of those start working again. One in five of the machines that were working stops. How many are down now?",
                20+3*k,"Count remaining outages and new failures.","Count repairs as additional outages.",
                "Subtract repairs from the down group first.",f"{5*k} stay down and {20-2*k} fail. Expect {20+3*k} outages.")
    if chapter == 'simulation':
        if not second:
            return (f"The average score from 100 independent trials has a standard error of {2*k} points. With the same spread per trial, what is the standard error in points for 400 trials?",
                    k,"Divide the old error by the square root of the increase factor.","Error always falls in proportion to the trial count.",
                    "Four times the sample size gives twice the square root.",f"{2*k} / √4 = {k} points. A particular run can still miss by more.")
        return (f"A stress test raises the failure chance from {k}% to 50%. We saw 50 failures in 100 trials. After weighting each failure by {k}/50, what percent do we estimate for normal use?",
                k,"Give each failure less weight because we made failures more common.","Report the stress frequency unchanged.",
                "Each oversampled failure represents only a fraction of an ordinary one.",f"50% × ({k}/50) = {k}%. This requires the stated model probabilities.")
    if chapter == 'chains':
        if not second:
            return (f"Start at A. Reject {k} moves, then move to B. Record the state after each try. How many times do you record A?",
                    k,"A rejection records another stay.","Only accepted moves enter the history.",
                    "Exclude the initial state, include every attempted update.",f"The {k} rejections all leave A in place. The last record is B.")
        return (f"Hold one bit still. For the other bit, 0 has weight {10-k} and 1 has weight {k}. In a Gibbs draw, what percent chance does 1 get?",
                10*k,"Divide by the total weight of the two choices left.","Include configurations that change the fixed bit too.",
                "Which candidates are legal in this conditional update?",f"{k} / ({10-k} + {k}) = {10*k}%.")
    if chapter == 'energy':
        if not second:
            return (f"Three states have weights 1, {2*k} and {20-2*k-1}. What percent of the total weight belongs to the middle state?",
                    10*k,"Divide the weight by the sum of weights.","Take another exponential of each weight.",
                    "The weights are ready to add. You only need the middle one and their total.",f"The total is 20. {2*k} / 20 = {10*k}%.")
        return (f"All {k} states have the same energy. Two count as working. At a temperature above zero, what goes under 2 in the fraction for the chance of working? Leave it unsimplified.",
                k,"Each state has equal Boltzmann weight.","Only working states enter the normalization.",
                "Count configurations, not labels.",f"Each of the {k} states has the same weight. It cancels, leaving 2/{k}.")
    if chapter == 'compute':
        if not second:
            return (f"A sensor table has {k} rows and 3 columns. Add the same three corrections to every row. How many cells use the second correction?",
                    k,"Each column uses the same correction on every row.","The offset is applied to all three entries of just one row.",
                    "Draw one column through all records.",f"Each of the {k} rows contributes exactly one such cell.")
        return (f"Start at x = {k}. Compute a = x × x, then loss = a + x. How fast does loss change with x? Give the slope at that point.",
                2*k+1,"Add contributions from both uses in the product and the direct path.","Only the last addition affects the derivative.",
                "The product uses x twice.",f"The two product paths each give {k}. The direct path gives 1, totaling {2*k+1}.")
    if chapter == 'circuits':
        if not second:
            return (f"A bit starts at 1 in {10*k}% of runs. It flips with a 20% chance, whatever its start. What percent of runs should end at 1?",
                    20+6*k,"Combine retained ones and flipped zeros.","A flip always sets the output to one.",
                    "What happens when a one flips?",f"0.8 × {10*k} + 0.2 × {100-10*k} = {20+6*k}%.")
        return (f"We start {10*k}% of runs at 10 and the rest at 00. If the left bit is 1, flip the right bit. What percent of runs end at 11?",
                10*k,"Only 10 moves to 11.","Treat the two output bits as independent.",
                "Trace both input strings separately.",f"10 → 11 and 00 → 00. The joint mass on 11 is {10*k}%.")
    if chapter == 'decisions':
        if not second:
            return (f"Start at 20. The slope is {2*k}. Take one step downhill using a step size of 0.5. What is the new setting?",
                    20-k,"Subtract the scaled slope.","Add the scaled slope.",
                    "Positive slope means a small move left lowers the objective.",f"20 − 0.5 × {2*k} = {20-k}. A long step could still overshoot.")
        return (f"The $10 route arrives on time 70% of the time, the ${20+k} route 94% and the $40 route 98%. What is the lowest cost in dollars that meets a 90% target?",
                20+k,"Check the deadline goal first. Then compare prices.","Always maximize reliability regardless of cost.",
                "Which routes meet the hard requirement?",f"70% fails. Of the other two, ${20+k} costs less than $40.")
    if chapter == 'capstone':
        if not second:
            return (f"On {k} of 20 mornings like this one, rain caused $40 in damage. On the other mornings there was no loss. What was the average loss in dollars without cover?",
                    2*k,"Divide the total damage by all 20 mornings.","Use the full damage on every morning.",
                    "Include dry days with zero damage.",f"40 × {k}/20 = ${2*k}. Compare that amount with a guaranteed cover cost.")
        return (f"Cover costs ${2*k} and prevents all damage. Without it, rain costs $40 and dry weather costs nothing. At what chance of rain, in percent, do both choices cost the same on average?",
                5*k,"Set certain cover cost equal to expected damage.","The decision threshold is always 50%.",
                "Multiply $40 by the chance of rain as a decimal. When does that equal the price of cover?",f"{2*k} / 40 × 100 = {5*k}%. Above this threshold, covering costs less on average.")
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
            else "Your reason fits. Follow the numbers below. " if reason_ok else "Start here. ")
    return JsonResponse(dict(correct=correct, feedback=lead+worked+" "+public['reasons'][reason], practice=progress()))
