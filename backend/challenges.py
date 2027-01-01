"""Owner-scoped, bounded assessment records, separate from earlier chapter proofs."""
from datetime import date, timezone, datetime
from functools import lru_cache
from django.http import JsonResponse
from rest_framework.exceptions import ValidationError
from lab.models import Record
from challenge_bank import DECKS, VARIANTS
from tutoring import GROUPS, group, proof, record_error

PREFIX = "visual51/"


def require(ok):
    if not ok:
        raise ValidationError({"error": "Check the challenge, revision and answer format."})


@lru_cache(maxsize=len(DECKS)*VARIANTS)
def deck(key, variant):
    return DECKS[key][3](variant)


def empty():
    return dict(revision=0, round=0, tries=0, hints=0, solved=False, answer=None,
                last="", first=None, firstAided=False, independent=False, assisted=False, streak=0,
                passes=0, clean=0, hintTotal=0, misses=0, priorReview=False)


def summary(d, today):
    review = d["priorReview"] or d["tries"] > 0 and not d["independent"] or d["hints"] > 0 or d.get("coached",False)
    gap = [1,3,7,14][min(d["streak"],3)]
    age = (today-date.fromisoformat(d["last"])).days if d["last"] else 0
    return dict(**proof(d),firstAided=d.get("firstAided",False),**{k:d[k] for k in ("tries","hints","solved","last","first","independent","assisted",
                                      "passes","clean","misses","hintTotal","revision","round")},
                review=review, due=bool(d["last"]) and age>=gap, interval=gap)


def catalog(today):
    records = {row.name:row.data for row in Record.objects.filter(name__startswith=PREFIX)}
    sets = []
    for key,(name,chapter,lesson,_) in DECKS.items():
        tasks = deck(key,0)
        items = [dict(objective=q.objective, transfer=i==len(tasks)-1,
                      **summary(records.get(f"{PREFIX}{key}/{i}",empty()),today))
                 for i,q in enumerate(tasks)]
        skill=group(key)
        sets.append(dict(id=key,title=name,chapter=chapter,lesson=lesson,items=items,
                         skill=skill,topic=GROUPS[skill][0],base=GROUPS[skill][1]))
    learned = Record.objects.filter(name__startswith="learn4/", name__endswith="/applied")
    return JsonResponse(dict(sets=sets, completed=[s.split("/")[1] for s in learned.values_list("name",flat=True)]))


def challenges(request):
    today = datetime.now(timezone.utc).date()
    reading = request.method == "GET"
    body = request.query_params if reading else request.data
    if reading and not body:
        return catalog(today)
    require(isinstance(body,dict))
    key, slot = body.get("set"), body.get("slot")
    require(isinstance(key,str) and key in DECKS)
    if reading:
        require(slot in [str(i) for i in range(len(deck(key,0)))])
        slot = int(slot)
    require(type(slot) is int and 0<=slot<len(deck(key,0)))
    name = f"{PREFIX}{key}/{slot}"
    row = Record.objects.filter(name=name).first()
    d = row.data if row else empty()
    q = deck(key,d["round"] % VARIANTS)[slot]
    conflict = JsonResponse(dict(error="Another device changed this question. Reload the saved attempt."),status=409)
    if not reading:
        require(set(body) == {"set","slot","revision","action","answer"})
        action, a, rev = body["action"],body["answer"],body["revision"]
        require(type(rev) is int and action in ("check","hint","again","coach","explain"))
        if rev != d["revision"]:
            return conflict
        if action=="again":
            require(d["solved"] and a is None)
            d.update(round=d["round"]+1, answer=None, tries=0, hints=0, solved=False,
                     assisted=False, independent=False, coached=False)
            q = deck(key,d["round"] % VARIANTS)[slot]
        else:
            require(not d["solved"])
            if action in ("coach","explain"):
                require(a is None and not d.get("coached") and (action=="explain" or d["tries"]>=2 or d["hints"]>=2))
                d["coached"]=True
                d["coachedTotal"]=d.get("coachedTotal",0)+1
            elif action=="hint":
                require(d["hints"]<4 and a is None)
                d["hints"]+=1
                d["hintTotal"]+=1
            else:
                require(q.valid(a))
                d["solved"]=not q.check(a)
                d["answer"]=a
                d["tries"]+=1
                d["misses"]+=int(not d["solved"])
                if not d["solved"]:
                    record_error(d,key,slot,q,a)
                aided=bool(d["hints"] or d.get("coached"))
                if d["first"] is None:
                    d["first"]=d["solved"]
                    d["firstAided"]=aided
                if d["solved"]:
                    d["passes"]+=1
                    d["helpedRounds"]=d.get("helpedRounds",0)+int(aided)
                    d["assisted"]=aided
                    d["independent"]=not d["assisted"] and d["tries"]==1
                    d["clean"]+=int(d["independent"])
                    d["priorReview"]=not d["independent"]
                    if not d["independent"]:
                        d["streak"]=0
                    elif d.get("lastClean")!=today.isoformat():
                        d["streak"]=min(3,d["streak"]+1)
                        d["lastClean"]=today.isoformat()
            d["last"]=today.isoformat()
        d["revision"]+=1
        if row:
            ok=Record.objects.filter(pk=row.pk,data__revision=rev).update(data=d)
        else:
            _,ok=Record.objects.get_or_create(name=name,defaults={"data":d})
        if not ok:
            return conflict

    reveal=d["solved"] or d["hints"]==4
    feedback=q.application if d["solved"] else q.check(d["answer"]) if d["answer"] is not None else ""
    item=dict(**summary(d,today), transfer=slot==len(deck(key,0))-1, variant=d["round"]%VARIANTS, objective=q.objective, prompt=q.prompt,
              board=q.board, answer=d["answer"], tips=q.hints[:min(3,d["hints"])], feedback=feedback,
              marks=q.marks(d["answer"]) if feedback and not d["solved"] else [],
              difficulty="Transfer" if slot==len(deck(key,0))-1 else "Recognize" if slot==0 else "Apply")
    if d["hints"]>=2 and q.board["kind"] in ("grid","product","flow","align"):
        # Draw attention to a relationship, never mark all and only the right choices.
        if q.board["kind"]=="product":
            first=q.solution.index(1)
            item["cue"]=[first, q.solution.index(1,6)]
        elif q.board["kind"]=="align":
            item["cue"]=[0]
        elif q.board.get("fraction"):
            item["cue"]=[4,5,6,7]
        elif q.board["kind"]=="flow":
            item["cue"]=[0,1]
        else:
            cols=q.board["columns"]
            first=q.solution.index(1)
            item["cue"]=list(range(first//cols*cols,first//cols*cols+cols)) if sum(q.solution)==1 else [first]
    if reveal:
        worked=q.explain(d["answer"]) if d["solved"] and q.explain else q.worked
        item.update(worked=worked,solution=q.solution)
    return JsonResponse(item)
