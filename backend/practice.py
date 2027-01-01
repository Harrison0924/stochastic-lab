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
                    f"The boxes cost {k} × $4 = ${4*k}. The bags cost 3 × $2 = $6. Add the two costs to get ${4*k+6}.")
        return (f"One courier charges $18 plus $3 per parcel. The other charges $8 plus $4 per parcel. How many dollars do we save by using the cheaper one for {k} parcels?",
                10-k, "Include both booking charges once.", "Only the per-item rates matter.",
                "Use the same number of parcels for both couriers. Find the two bills before you subtract.",
                f"The bills are 18 + 3 × {k} = {18+3*k} dollars and 8 + 4 × {k} = {8+4*k} dollars. The saving is {18+3*k} − {8+4*k} = {10-k} dollars.")
    if chapter == 'distributions':
        if not second:
            return (f"Three days out of four have no delay. On the fourth, we wait {4*k} minutes. What is the mean delay per day in minutes?",
                    k, "Weight each delay by its frequency.", "Average the two possible delays equally.",
                    "Write all four waiting times in a row. Keep each zero.",f"In four days the delay totals 0 + 0 + 0 + {4*k} = {4*k} minutes. Divide by 4 to get {k} minutes per day.")
        return (f"A wire is equally likely to be {10-k} or {10+k} cm long. What is the average squared distance from the mean, in cm²? This is the variance.",
                k*k, "Average squared distances from the mean.", "The signed differences cancel, so there is no variability.",
                "Both lengths are equally far from 10.",f"The mean is ({10-k} + {10+k}) ÷ 2 = 10 cm. Each wire is {k} cm away from 10. Square the distances and average them to get ({k*k} + {k*k}) ÷ 2 = {k*k} cm².")
    if chapter == 'conditioning':
        if not second:
            return (f"Only 20 of 50 shifts were cold. A valve stuck on {k} of those 20 shifts. What percent of cold shifts had a stuck valve?",
                    5*k, "Use only the cold shifts as the total.", "Every shift belongs in the denominator.",
                    "Which shifts tell us how often the valve sticks in the cold?",f"Only 20 shifts were cold. The valve stuck on {k} of them. The share is {k} ÷ 20. Multiply by 100 to get {5*k}%.")
        return (f"Of 40 parts, 10 fail. A scanner flags {k} failed parts and 4 good ones. What percent of the failed parts did it catch?",
                10*k, "Start with all failed parts.", "Start with all flags.",
                "Imagine lining up just the failed parts. How many have a flag?",f"Of 10 failed parts, {k} have flags. That gives {k} ÷ 10 × 100 = {10*k}%. We would divide by {k+4} flags if we asked how often a flag means failure.")
    if chapter == 'inference':
        if not second:
            return (f"An alarm sounded for {k} of 12 rainy mornings and {10-k} of 88 dry mornings. What percent of mornings with an alarm were rainy?",
                    10*k, "Include every alarm, even a false alarm.", "Divide by the total number of wet mornings.",
                    "Build the alarm group first.",f"Count {k} + {10-k} = 10 alarms. Rain explains {k} of them. The updated chance, or posterior, is {k} ÷ 10 = {10*k}%.")
        return (f"We start with a fault probability of {10*k}%. A light comes on 20% of the time with a fault and 20% without one. After it lights up, what is the chance of a fault in percent?",
                10*k, "The light is equally likely with and without a fault.", "A light always makes a fault more probable.",
                "Multiply both groups by 0.2 before dividing.",f"In 100 cases, expect {10*k} × 0.2 = {2*k} lights with a fault and {100-10*k} × 0.2 = {20-2*k} without. Of 20 lights, {2*k} signal a fault. The share stays at {10*k}%.")
    if chapter == 'processes':
        if not second:
            return (f"Today {10*k}% of sites are wet. Wet sites have a 60% chance of staying wet. Dry sites have a 10% chance of turning wet. What percent do we expect to be wet tomorrow?",
                    10+5*k, "Count both sites that stay wet and sites that turn wet.", "Use only the chance of staying wet.",
                    "Include newly wet sites.",f"Picture 100 sites. We expect {10*k} × 0.6 = {6*k} to stay wet and {100-10*k} × 0.1 = {10-k} to turn wet. That gives {10+5*k} of 100, or {10+5*k}%.")
        return (f"Of 100 machines, {10*k} have stopped. Half of those start working again. One in five of the machines that were working stops. How many are down now?",
                20+3*k,"Count remaining outages and new failures.","Count repairs as additional outages.",
                "Subtract repairs from the down group first.",f"Of the stopped machines, {10*k} ÷ 2 = {5*k} stay down. Among the working machines, {100-10*k} ÷ 5 = {20-2*k} fail. Add the two counts to get {20+3*k}.")
    if chapter == 'simulation':
        if not second:
            return (f"The average score from 100 independent trials has a standard error of {2*k} points. With the same spread per trial, what is the standard error in points for 400 trials?",
                    k,"Divide the old error by the square root of the increase factor.","Error always falls in proportion to the trial count.",
                    "Four times the sample size gives twice the square root.",f"The new trial count is 400 ÷ 100 = 4 times as large. Divide the standard error by √4 = 2 to get {2*k} ÷ 2 = {k} points. One run can still miss by more.")
        return (f"A stress test raises the failure chance from {k}% to 50%. We saw 50 failures in 100 trials. After weighting each failure by {k}/50, what percent do we estimate for normal use?",
                k,"Give each failure less weight because we made failures more common.","Report the stress frequency unchanged.",
                "Each oversampled failure represents only a fraction of an ordinary one.",f"The test gave 50 ÷ 100 = 50% failures. Each counts for {k}/50 as much under normal use. The adjusted estimate is 50% × ({k}/50) = {k}%.")
    if chapter == 'chains':
        if not second:
            return (f"Start at A. Reject {k} moves, then move to B. Record the state after each try. How many times do you record A?",
                    k,"A rejection records another stay.","Only accepted moves enter the history.",
                    "Write down where you end up after each try. Start counting after the first try.",f"Each of the {k} rejected moves leaves you at A. The accepted move puts you at B. Count {k} visits to A in {k+1} steps.")
        return (f"Hold one bit still. For the other bit, 0 has weight {10-k} and 1 has weight {k}. In a Gibbs draw, what percent chance does 1 get?",
                10*k,"Divide by the total weight of the two choices left.","Include configurations that change the fixed bit too.",
                "With the first bit fixed, what are the two possible values of the other bit?",f"The weights add to {10-k} + {k} = 10. The value 1 gets {k} of these shares, so its chance is {k} ÷ 10 = {10*k}%.")
    if chapter == 'energy':
        if not second:
            return (f"Three states have weights 1, {2*k} and {20-2*k-1}. What percent of the total weight belongs to the middle state?",
                    10*k,"Divide the weight by the sum of weights.","Take another exponential of each weight.",
                    "The weights are ready to add. You only need the middle one and their total.",f"All three states count. Add 1 + {2*k} + {19-2*k} = 20. The middle state gets {2*k} ÷ 20 = {10*k}%.")
        return (f"All {k} states have the same energy. Two count as working. At a temperature above zero, what goes under 2 in the fraction for the chance of working? Leave it unsimplified.",
                k,"Each state has equal Boltzmann weight.","Only working states enter the normalization.",
                "Count every possible state, even if several count as working.",f"Equal energy gives equal weight here. Two of the {k} equally likely states work. Write 2/{k} before simplifying. The bottom number is {k}.")
    if chapter == 'compute':
        if not second:
            return (f"A sensor table has {k} rows and 3 columns. Add the same three corrections to every row. How many cells use the second correction?",
                    k,"Each column uses the same correction on every row.","The offset is applied to all three entries of just one row.",
                    "Follow the second column from the first row to the last.",f"Only the second column uses that correction. There is one cell in that column per row, giving 1 × {k} = {k} cells.")
        return (f"Start at x = {k}. Compute a = x × x, then loss = a + x. How fast does loss change with x? Give the slope at that point.",
                2*k+1,"Add contributions from both uses in the product and the direct path.","Only the last addition affects the derivative.",
                "The product uses x twice.",f"The slope of x × x is x + x. The extra x adds a slope of 1. At x = {k}, the total slope is {k} + {k} + 1 = {2*k+1}.")
    if chapter == 'circuits':
        if not second:
            return (f"A bit starts at 1 in {10*k}% of runs. It flips with a 20% chance, whatever its start. What percent of runs should end at 1?",
                    20+6*k,"Combine retained ones and flipped zeros.","A flip always sets the output to one.",
                    "What happens when a one flips?",f"In 100 runs, expect {10*k} × 0.8 = {8*k} ones to stay at 1. Another {100-10*k} × 0.2 = {20-2*k} zeros flip to 1. Together that gives {20+6*k}% ones.")
        return (f"We start {10*k}% of runs at 10 and the rest at 00. If the left bit is 1, flip the right bit. What percent of runs end at 11?",
                10*k,"Only 10 moves to 11.","Treat the two output bits as independent.",
                "Follow each starting pair through the gate once.",f"The left 1 lets 10 turn into 11. The left 0 leaves 00 alone. Only the {10*k}% starting at 10 end at 11.")
    if chapter == 'decisions':
        if not second:
            return (f"Start at 20. The slope is {2*k}. Take one step downhill using a step size of 0.5. What is the new setting?",
                    20-k,"Subtract the scaled slope.","Add the scaled slope.",
                    "A positive slope means a small step to the left lowers the cost.",f"The step is 0.5 × {2*k} = {k}. Subtract it from the starting value to get 20 − {k} = {20-k}. A large step could go past the low point.")
        return (f"The $10 route arrives on time 70% of the time, the ${20+k} route 94% and the $40 route 98%. What is the lowest cost in dollars that meets a 90% target?",
                20+k,"Check the deadline goal first. Then compare prices.","Always maximize reliability regardless of cost.",
                "Cross out any route below the 90% target first.",f"The $10 route misses the target. Both 94% and 98% pass. Of these two, ${20+k} costs less than $40.")
    if chapter == 'capstone':
        if not second:
            return (f"On {k} of 20 mornings like this one, rain caused $40 in damage. On the other mornings there was no loss. What was the average loss in dollars without cover?",
                    2*k,"Divide the total damage by all 20 mornings.","Use the full damage on every morning.",
                    "Include dry days with zero damage.",f"The damage totals $40 × {k} = ${40*k}. Share it over all 20 mornings. The average is ${40*k} ÷ 20 = ${2*k}.")
        return (f"Cover costs ${2*k} and prevents all damage. Without it, rain costs $40 and dry weather costs nothing. At what chance of rain, in percent, do both choices cost the same on average?",
                5*k,"Set certain cover cost equal to expected damage.","The decision threshold is always 50%.",
                "Multiply $40 by the chance of rain as a decimal. When does that equal the price of cover?",f"If the rain chance is p, expected damage is $40 × p. Set that equal to ${2*k}. Divide by 40 to get p = {2*k} ÷ 40 = {5*k}%. Above this chance, covering costs less on average.")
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
