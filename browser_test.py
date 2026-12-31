"""Playwright regression suite. Use a disposable database and a private test port."""
import os, sys, subprocess, tempfile, time, urllib.request, json, secrets
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base="http://127.0.0.1:18763"
shots=Path("screenshots")
shots.mkdir(exist_ok=True)
errors=[]
def launch(env):
    env={**env,"LAB_INSTANCE":secrets.token_hex(16)}
    server=subprocess.Popen([sys.executable,"backend/manage.py","runserver","127.0.0.1:18763","--noreload"],env=env)
    try:
        for _ in range(90):
            if server.poll() is not None: break
            try:
                with urllib.request.urlopen(base+"/api/v1/health",timeout=1) as req:
                    if json.load(req)["instance"]==env["LAB_INSTANCE"]:return server
            except OSError: pass
            time.sleep(.2)
        raise RuntimeError("Could not start isolated test server")
    except BaseException:
        server.terminate()
        server.wait()
        raise

def submit(page):
    with page.expect_response("**/runs",timeout=120000) as response:
        page.get_by_role("button",name="Run experiment").click()
    data=response.value.json()
    assert response.value.ok,data
    expect(page.get_by_text("Read the numbers")).to_be_visible()
    return data

def navigate(page,key):
    if not page.locator("nav").is_visible():
        page.get_by_label("Toggle curriculum").click()
    link=page.locator('.chapter a[href="#/'+key+'"]')
    if not link.count():
        for button in page.locator('.chapter button[aria-expanded=false]').all()[::-1]:
            button.click()
            if link.count():
                break
    link.click()
    page.get_by_role("link",name="Full reference",exact=True).click()

def check_learning(page):
    def lesson(key):
        navigate(page,key)
        page.wait_for_url("**/#/"+key+"?view=reference")
        page.locator('.chapter a[aria-current][href="#/'+key+'"]').wait_for(state="attached")
        page.get_by_text("Read the numbers").wait_for()
    def symbol(key):
        return page.locator('[data-symbol="'+key+'"]').first
    tip=page.get_by_role("tooltip")
    lesson("vectors")
    expect(page.get_by_text("w₂ is the price of one orange",exact=False).first).to_be_visible()
    expect(page.locator(".products tfoot")).to_contain_text("$8")
    symbol("orangePrice").hover()
    expect(tip).to_contain_text("price per orange")
    expect(page.locator(".control.related")).to_contain_text("w₂")
    symbol("applePrice").focus()
    expect(tip).to_contain_text("price per apple")
    page.keyboard.press("Escape")
    symbol("dot").tap()
    expect(tip).to_contain_text("v dot w")
    with page.expect_response("**/runs") as price_run:
        page.get_by_role("spinbutton",name="w₂ · $ per orange").fill("3")
        expect(page.locator(".substitution")).to_contain_text("12")
    assert price_run.value.json()["stats"]["Dot product"]==12
    expect(page.locator(".products tfoot")).to_contain_text("$12")
    lesson("matrices")
    page.get_by_role("button",name="C row 2 column 1").click()
    expect(page.locator(".matrix-demo p[aria-live]")).to_contain_text("Row 2 × column 1")
    lesson("logits")
    page.locator(".eq [data-symbol]").filter(has_text="σ").first.hover()
    expect(tip).to_contain_text("sigmoid")
    expect(page.locator(".substitution")).to_contain_text("0.5")
    lesson("factors")
    with page.expect_response("**/runs") as reversed_run:
        page.get_by_text("Reverse order",exact=True).click()
    assert abs(reversed_run.value.json()["stats"]["Output at zero"]-2)<1e-6, reversed_run.value.json()["config"]
    lesson("rain")
    for key,word in [("E","expected value"),("X","heads count"),("d","flips per trial"),("p","heads probability")]:
        symbol(key).hover()
        expect(tip).to_contain_text(word)
    expect(page.locator(".control.related")).to_contain_text("Probability p")
    symbol("d").focus()
    expect(tip).to_contain_text("flips per trial")
    page.keyboard.press("Enter")
    expect(tip).to_be_visible()
    page.keyboard.press("Escape")
    expect(tip).to_have_count(0)
    with page.expect_response("**/runs") as updated:
        page.get_by_label("days slider",exact=True).press("ArrowLeft")
        page.get_by_label("days slider",exact=True).press("ArrowLeft")
        expect(page.locator(".substitution")).to_contain_text("5 × 0.3 = 1.5")
    assert updated.value.json()["stats"]["Expected heads"]==1.5
    expect(page.locator(".read-chart").first).to_contain_text("heads")
    lesson("gaussian")
    symbol("X").hover()
    expect(tip).to_contain_text("input vector")
    symbol("mu").hover()
    expect(page.locator(".active-mean")).to_be_visible()
    symbol("sigma").hover()
    expect(tip).to_contain_text("standard deviation")
    expect(page.locator(".active-sigma")).to_be_visible()
    lesson("gates_lab")
    symbol("sigmoid").tap()
    expect(tip).to_contain_text("sigmoid function")
    symbol("sigmoid").tap()
    expect(tip).to_have_count(0)
    symbol("p").hover()
    expect(tip).to_contain_text("switch probability")
    expect(page.locator(".related-plot")).to_be_visible()
    page.mouse.move(0,0)
    page.get_by_text("Walk through the math").click()
    expect(page.locator(".walk li")).to_have_count(5)
    lesson("ising")
    symbol("J").hover()
    expect(page.locator(".coupled .spin-link")).to_be_visible()
    lesson("bayes")
    for node in page.locator('[data-symbol="p"]').all():
        node.hover()
        expect(tip).to_contain_text("prior fault chance")
    lesson("dice")

def exercise(page,lessons,version):
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
    page.goto(base+'/#/functions?view=reference')
    page.locator('.chapter a[aria-current]').wait_for(state='attached')
    for width,height in [(1920,1080),(1440,900),(1024,768),(820,1180),(390,844)]:
        page.set_viewport_size({"width":width,"height":height})
        for key in lessons:
            navigate(page,key)
            expect(page.locator("h1")).to_have_text(lessons[key]["text"][0])
            if Path("frontend/node_modules/katex").exists():
                count=2 if key in ("gaussian","gradient","gates_lab","vectors") else 1
                expect(page.locator(".eq .katex")).to_have_count(count)
                expect(page.locator(".eq .katex-html").first).to_be_visible()
                expect(page.locator(".eq .katex-mathml math")).to_have_count(count)
                expect(page.locator(".eq [data-symbol]").first).to_be_visible()
                assert page.evaluate("""async () => {
                    await document.fonts.ready
                    const faces = await document.fonts.load('16px KaTeX_Main')
                    return faces.length > 0 && faces.every(face => face.status === 'loaded')
                }"""), (key,width)
                expect(page.locator(".katex-error")).to_have_count(0)
            else:
                expect(page.locator(".eq math")).to_have_count(1)
            expect(page.locator(".recharts-surface,.plane svg,.products,article svg[aria-label^=Function]").first).to_be_visible()
            expect(page.locator(".walk summary")).to_be_visible()
            expect(page.locator(".substitution")).to_be_visible()
            assert page.locator(".recharts-wrapper,.plane,.products,article svg[aria-label^=Function]").evaluate_all(
                "els => els.length>0 && els.every(el=>el.closest('section').querySelector('.read-chart')?.innerText.length>60)")
            expect(page.locator(".practice [role=status]")).to_have_count(1)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(key,width)
            if key in ("functions","vectors","rain","bayes","markov","gates_lab","atmosphere","direction"):
                page.screenshot(path=shots/f"{key}-{width}.png",full_page=True)
    page.set_viewport_size({"width":1440,"height":900})
    check_learning(page)
    navigate(page,"rain")
    page.get_by_text("Optional foundational exercises",exact=True).click()
    expect(page.get_by_text("Show the full solution")).to_have_count(0)
    page.get_by_label("Prediction").fill("0.7")
    page.get_by_text("Check",exact=True).click()
    expect(page.get_by_text("Show the full solution")).to_be_visible()
    page.get_by_label("Prediction").fill("0.65")
    page.get_by_text("Check",exact=True).click()
    expect(page.locator(".practice [role=status]")).to_contain_text("Correct")
    bar=page.locator(".recharts-bar-rectangle path").first
    before=bar.get_attribute("d")
    page.get_by_label("p slider",exact=True).press("ArrowRight")
    first=submit(page)
    assert first["config"]["p"]==.31
    expect(bar).not_to_have_attribute("d",before)
    assert submit(page)["charts"]==first["charts"]
    with page.expect_response("**/runs") as res:page.get_by_text("Resample").click()
    assert res.value.json()["config"]["seed"]!=42
    page.once("dialog",lambda dialog:dialog.accept("Browser check"))
    with page.expect_response("**/scenarios") as res:page.get_by_text("Save run").click()
    assert res.value.ok
    for label in ["Bookmark","Mark complete","Dark"]:
        with page.expect_response("**/progress"):page.get_by_role("button",name=label).click()
    for fmt in ["CSV","JSON"]:
        with page.expect_download() as dl:page.get_by_text(fmt,exact=True).click()
        assert dl.value.path().stat().st_size>0
    navigate(page,"gates_lab")
    page.get_by_text("+ Gate").click()
    page.get_by_text("↑",exact=True).last.click()
    assert page.get_by_label("Gate",exact=True).first.input_value()=="PNOT"
    page.get_by_text("×",exact=True).first.click()
    page.get_by_role("spinbutton",name="Switch probability",exact=True).fill("1")
    page.get_by_role("button",name="Run experiment").click()
    expect(page.get_by_role("alert")).to_be_visible()
    errors[:]=[e for e in errors if "400 (Bad Request)" not in e]
    page.get_by_role("spinbutton",name="Switch probability",exact=True).fill("0.3")
    if version:
        page.locator(".panel select").first.select_option("Torx")
        page.get_by_role("spinbutton",name="Samples").fill("10000")
        runs=[]
        for seed in [42,42,43]:
            page.get_by_role("spinbutton",name="Seed").fill(str(seed))
            r=submit(page)
            assert r["backend"]=="Torx"
            freq=r["charts"][0]["series"]["Sample"][1]
            print(version,seed,r["ms"],freq,abs(freq-.3))
            assert abs(freq-.3)<.03
            expect(page.locator("article small").filter(has_text="Torx").first).to_contain_text("Torx")
            chart=page.locator(".recharts-wrapper").first
            bars=chart.locator(".recharts-bar-rectangles")
            def height(i):
                # Recharts omits the two zero-height bars for 00 and 11.
                return bars.nth(i).locator("path").first.bounding_box()["height"]
            assert abs(height(1)/height(0)*.3-freq)<.002
            if seed==43:
                page.screenshot(path=shots/"native-pswap.png",full_page=True)
            runs.append(r["charts"])
        assert runs[0]==runs[1]
        page.get_by_label("Input bits").select_option("3")
        page.get_by_label("Gate",exact=True).select_option("PNOT")
        one=submit(page)
        assert one["backend"]=="Torx"
        sample=one["charts"][0]["series"]["Sample"]
        assert sample[0]==sample[2]==0 and abs(sample[1]-.3)<.03
        for key in ["gaussian","mixture","ising","gradient","benchmark"]:
            navigate(page,key)
            page.get_by_text("Read the numbers").wait_for()
            page.locator(".panel select").first.select_option("Torx")
            assert submit(page)["backend"].startswith("Torx")
    else:print("SKIP native browser exercises: Torx unavailable")

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    env={**os.environ,"LAB_TEST_DATABASE":str(Path(tmp)/"browser.sqlite3")}
    subprocess.run([sys.executable,"backend/manage.py","migrate","--noinput"],env=env,check=True)
    if not Path("frontend/node_modules/katex").exists():
        print("SKIP KaTeX unavailable, testing offline MathML")
    channel=os.getenv("LAB_BROWSER")
    if not channel and not Path(pw.chromium.executable_path).exists() and os.name=="nt":
        channel="msedge"
    print("Playwright browser:",channel or "Chromium")
    browser=pw.chromium.launch(channel=channel)
    page=browser.new_page(has_touch=True)
    server=launch(env)
    try:
        data=json.load(urllib.request.urlopen(base+"/api/v1/lessons"))
        exercise(page,data["lessons"],data["torx"])
        server.terminate()
        server.wait()
        server=launch(env)
        page.goto(base+"/#/rain?view=reference")
        page.reload()
        page.get_by_text("Browser check").click()
        expect(page.get_by_role("spinbutton",name="Probability p")).to_have_value("0.31")
        expect(page.get_by_text("Completed")).to_be_visible()
        expect(page.get_by_text("★ Saved")).to_be_visible()
        expect(page.locator("#root>.dark")).to_have_count(1)
        assert not errors,errors
    finally:
        server.terminate()
        server.wait()
        browser.close()
