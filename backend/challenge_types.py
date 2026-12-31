"""Small, reproducible mathematical tasks. Solutions and predicates stay on the server."""
from dataclasses import dataclass
from typing import Callable


Answer = list[int]
Rule = Callable[[Answer], str]
VARIANTS = 3

@dataclass
class Puzzle:
    objective: str
    prompt: str
    board: dict
    solution: Answer
    misconception: str
    hints: tuple[str, str, str]
    worked: str
    application: str
    rule: Rule | None = None
    explain: Callable[[Answer], str] | None = None

    def valid(self, a):
        b = self.board
        if type(a) is not list or any(type(v) is not int for v in a):
            return False
        if b["kind"] == "pick":
            return len(a) == 1 and 0 <= a[0] < len(b["labels"])
        if b["kind"] == "align":
            return sorted(a) == sorted(b["tiles"])
        return len(a) == len(b["initial"]) and all(b["min"] <= v <= b["max"] for v in a)

    def check(self, a):
        if not self.valid(a):
            return "Finish the construction before checking."
        if self.rule:
            return self.rule(a)
        if a == self.solution:
            return ""
        if self.board["kind"] in ("grid","flow","product"):
            if not any(a):
                return "Select the observations or entries that belong to your calculation."
            if all(x <= y for x,y in zip(a,self.solution)):
                return "Your selected entries fit. At least one contributor is still missing."
        return self.misconception

    def marks(self, a):
        kind = self.board["kind"]
        if kind == "pick":
            return a
        if kind in ("grid","flow","product"):
            return [i for i,x in enumerate(a) if x and x != self.solution[i]]
        if self.rule:
            return list(range(len(a)))
        return [i for i,x in enumerate(a) if x != self.solution[i]]

def pick(labels, **extra):
    return dict(kind="pick", labels=labels, initial=[-1], **extra)

def grid(cells, columns, **extra):
    return dict(kind="grid", cells=cells, columns=columns, initial=[0]*len(cells), min=0, max=1, **extra)

def adjust(labels, values, lo, hi, **extra):
    return dict(kind="adjust", labels=labels, initial=values, min=lo, max=hi, **extra)

def mask(n, ids):
    return [int(i in ids) for i in range(n)]

def rotated(values, v):
    return values[v:]+values[:v]

def choice(objective, prompt, v, options, reasons, hints, worked, use, **extra):
    # options[0] is the relationship demonstrated by the worked example.
    # Stable across processes, without a common answer position across a round.
    items = rotated(options, (sum(map(ord,objective))+v) % len(options))
    feedback = dict(zip(options, [""]+reasons))
    return Puzzle(objective,prompt,pick(items,**extra),[items.index(options[0])],reasons[0],hints,worked,use,
                  lambda a: feedback[items[a[0]]])
