"""Evidence from observable actions, never a diagnosis or a grade prediction."""
# Skill groups, not deck positions, link new examples to earlier practice.
GROUPS = {
    "axes": ("Axes and indexing", "arrays", "arrays shape index order"),
    "alignment": ("Aligning arrays", "broadcast", "broadcast expand calibrate"),
    "groups": ("Collecting values", "reduce", "reduce summaries reverse"),
    "products": ("Components and maps", "linear", "linear vectors maps products"),
    "slope": ("Change and slope", "calculus", "calculus rules derivatives gradients"),
    "mass": ("Probability and spread", "distributions", "distributions weights spread pairs"),
    "population": ("Conditioning on evidence", "conditioning", "conditioning inference tables signals"),
    "flow": ("Transition flow", "processes", "processes forecasts"),
    "sampling": ("Sampling uncertainty", "simulation", "simulation samples"),
    "repeat": ("Dependent sampling", "chains", "chains traces"),
    "factors": ("Joint weights", "energy", "energy potentials"),
    "program": ("Numerical operations", "compute", "compute programs"),
    "gates": ("Circuit paths", "circuits", "circuits wires"),
    "decision": ("Decisions and cost", "decisions", "decisions capstone plans"),
}

def group(key):
    return next(k for k,(_,_,sets) in GROUPS.items() if key in sets.split())


def pattern(key, slot, q, a):
    """Only name a specific error when the submitted structure identifies it."""
    b=q.board
    if key=="conditioning" and slot==0 and a==[1,1,0,0]:
        return "condition reversed"
    if key=="conditioning" and slot==0 and a==[1,0,0,0]:
        return "missing false alarms"
    if key=="tables" and slot==0 and a==[1,0,1,0]:
        return "condition reversed"
    if key=="index" and slot==0 and (not a[1] or not a[2]):
        return "zero-based upper limit"
    if key=="summaries" and slot==0 and a[1]:
        return "axis removed versus axis retained"
    if key=="expand" and slot==0 and a[2]:
        return "leading instead of trailing match"
    if key=="derivatives" and slot==0 and any(a[3:]):
        return "positive height versus falling slope"
    if key=="gradients" and slot==2 and a[3]:
        return "opposite point with unchanged loss"
    if key=="spread" and slot==0 and a[1]:
        return "zero spread"
    if key=="pairs" and slot==0 and not a[0]:
        return "two negative deviations"
    if key=="programs" and slot==0 and a[1]:
        return "key reuse"
    if key=="wires" and slot==0 and a==[1,1,0,0]:
        return "control and target reversed"
    if key=="inference" and slot==1:
        if any(a[i] for i in (2,3,6,7)):
            return "quiet cases included"
        if a[1]:
            return "false alarms in numerator"
        if a[0] and not a[5]:
            return "missing false alarms"
    if key=="chains" and slot==1 and not a[0] and not a[3]:
        return "repeats omitted"
    if key in ("broadcast","reduce") and slot==0 and a in ([1,1,1,0,0,0],[0,0,0,1,1,1]):
        return "row selected for column"
    if key=="arrays" and slot==1 and a==q.solution[::-1]:
        return "reversed dimensions"
    if b.get("view")=="mass" and sum(a)!=b["max"]:
        return "total mass"
    if b.get("transition") and any(sum(r)!=10 for r in (a[:2],a[2:])):
        return "incomplete transition row"
    if b.get("view")=="vector" and not any(a):
        return "zero direction"
    if b["kind"]=="grid" and not any(a):
        return "empty selection"
    return q.objective.lower()


def record_error(d, key, slot, q, a):
    code=pattern(key,slot,q,a)
    counts=d.setdefault("patterns",{})
    counts[code]=counts.get(code,0)+1
    d["recentError"]=code


def proof(d):
    # Old records contain aggregates. Never infer dates or specific past mistakes.
    return dict(patterns=d.get("patterns",{}),recentError=d.get("recentError",""),
                lastClean=d.get("lastClean",""),coached=d.get("coached",False),
                helpedRounds=d.get("helpedRounds",int(d["assisted"])),
                coachedTotal=d.get("coachedTotal",0))
