"""Exercise every published board with a witness. See test_challenges.py for independent oracles."""
from pathlib import Path
from learning_server import url,server,sync_playwright,expect
from challenge_bank import DECKS
from challenges import deck

shots=Path("docs/challenges")
shots.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.webkit.launch()
    p=browser.new_page(has_touch=True,viewport=dict(width=390,height=844))
    errors=[]
    p.on("pageerror",lambda error:errors.append(str(error)))
    p.set_default_timeout(12000)
    stage=p.locator(".cq-stage")
    def tap(label):
        p.get_by_role("button",name=label,exact=True).tap()
    def fit(key):
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),key
    def screenshot(name):
        p.evaluate("window.scrollTo(0,0)")
        p.screenshot(path=shots/(name+".png"),full_page=True)
    def solve(q):
        b,a=q.board,q.solution
        if b["kind"]=="pick":
            stage.locator(".cq-pick button").nth(a[0]).tap()
        elif b["kind"] in ("flow","grid","product"):
            cells=stage.locator(".cq-cells button")
            for i,n in enumerate(a):
                if n:
                    cells.nth(i).tap()
        elif b["kind"]=="align":
            for i,n in enumerate(a):
                tap("+"+str(n))
                tap("Offset slot "+str(i)+" empty")
        elif b["view"]=="gates":
            for i,n in enumerate(a):
                stage.get_by_role("group",name=b["labels"][i]).get_by_role("button").nth(n).tap()
        else:
            for name,x,y in zip(b["labels"],a,b["initial"]):
                for _ in range(abs(x-y)):
                    tap(("Increase " if x>y else "Decrease ")+name)

    p.goto(url+"#/challenge")
    expect(p.locator(".cq-list a")).to_have_count(len(DECKS))
    fit("catalog")
    p.get_by_role('link',name='Start practice').tap()
    expect(p.locator(".cq-top")).to_contain_text('Mixed practice')
    expect(stage).to_be_visible()
    assert "chains" not in p.url
    count=0
    for key in [k for k in DECKS if k!="capstone"]+["capstone"]:
        p.goto(url+"#/challenge?set="+key)
        questions=deck(key,0)
        for i,q in enumerate(questions):
            expect(p.locator('.cq h1')).to_have_text(q.prompt)
            fit((key,i))
            if (key,i) in (("distributions",0),("processes",0),("inference",1),("calculus",1)):
                screenshot(key+"-phone")
            if (key,i)==('chains',1):
                stage.locator('.cq-cells button').nth(1).tap()
                tap('Check answer')
                expect(p.locator('.cq-note')).to_contain_text('before that proposal')
                tap('Reset')
            solve(q)
            if (key,i)==("inference",1):
                expect(stage).to_contain_text("8 / 11")
                screenshot("inference-built")
            if (key,i)==("processes",0):
                screenshot("flows")
            tap("Check answer")
            expect(p.locator('.cq-note.success')).to_be_visible()
            if q.board.get("curve")=="cube":
                expect(p.get_by_role("img",name="Cubic cost",exact=False)).to_be_visible()
            fit(("solved",key,i))
            if key=="compute" and "jax" in q.board:
                tap("Compare with native JAX")
                expect(p.locator('.cq')).to_contain_text('value 4 · slope 10',timeout=45000)
                screenshot("native-slope")
            if key=="circuits" and i<2:
                p.get_by_text('Compare exact probabilities with native Torx').tap()
                tap("Run native Torx")
                expect(p.locator('.cq')).to_contain_text('Torx CPU',timeout=45000)
                fit("native")
                if i==1:
                    screenshot("circuit-phone")
            tap('Next question →' if i<len(questions)-1 else 'Review results')
            count+=1
        expect(p.locator('.cq-result')).to_have_count(len(questions))
        print(key,len(questions),flush=True)
    p.get_by_role('button',name='Try another version').last.tap()
    expect(p.locator('.cq')).to_contain_text('Version 2')
    expect(stage).to_be_visible()
    p.goto(url+"#/challenge")
    expect(p.locator('.cq-list')).to_contain_text('Review recommended')
    p.get_by_role('link',name='Start practice').tap()
    expect(p.locator('.cq')).to_contain_text('Make a defensible decision')
    expect(p.locator('.cq h1')).to_contain_text('$8')
    assert not errors,errors
    print(count,"first variants completed and repeat offered")
    browser.close()
server.shutdown()
server.server_close()
