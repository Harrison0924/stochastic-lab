"""Focused lessons on disposable SQLite. WebKit emulation, no hardware assumptions."""
import re
from pathlib import Path
from learning_server import server, url, sync_playwright, expect

ROOT = Path("docs/screens")
ROOT.mkdir(exist_ok=True)
STAGES = ["understand", "visualize", "calculate", "compare", "apply"]
with sync_playwright() as pw:
    browser = pw.webkit.launch()
    p = browser.new_page(has_touch=True)
    errors, runs = [], []
    p.on("pageerror", lambda e: (errors.append(str(e)),print(e,e.stack,flush=True)))
    p.on("request", lambda r: runs.append(r.url) if "/runs" in r.url else None)
    p.set_default_timeout(23000)

    def stage(name):
        p.locator(".s53-steps a").nth(STAGES.index(name)).tap()
        expect(p.locator("main.screen53")).to_have_attribute("data-stage", name)
        expect(p.locator(".s53-page")).to_have_count(1)
        assert p.evaluate("""() => {
            const f=document.querySelector('.s53-footer a:last-child').getBoundingClientRect()
            return f.bottom<=innerHeight+1 && f.right<=innerWidth+1 &&
             document.documentElement.scrollWidth<=innerWidth+1 && document.documentElement.scrollHeight<=innerHeight+1
        }"""), (name,p.viewport_size)
        if name!="visualize":
            # Inline plots have their own editors. The full Visualize stage must unmount.
            expect(p.locator(".s53-page > .vm, .s53-page .vm-split")).to_have_count(0)

    for w,h in [(1024,768),(768,1024),(1194,834),(1366,768),(1920,1080),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.goto(url+"#/broadcast")
        p.locator(".s53-steps").wait_for()
        for name in STAGES:
            stage(name)
            if name=="visualize":
                print(w,p.evaluate("""() => ['.s53-page','.vm-board','.vm-side'].map(q=>{const e=document.querySelector(q);return [e.clientHeight,e.scrollHeight,e.scrollWidth-e.clientWidth]})"""),flush=True)
                if w==1024:
                    p.locator('.vm-grid button[aria-label="b[1] = 20"]').tap()
                    field=p.get_by_label("Edit b[1]",exact=True)
                    field.fill("25")
                    field.blur()
                    expect(p.locator('.vm-grid button[aria-label$="= 27"]')).to_be_visible()
            if name=="calculate":
                p.get_by_role("button", name="Calculation step 3").tap()
                expect(p.locator(".s53-line")).to_contain_text("27")
            if name=="visualize" and w>=768:
                assert p.locator('[aria-label=Y] button').last.evaluate("""el=>{
                    const rect=el.getBoundingClientRect()
                    return rect.bottom<=el.closest('.vm-board').getBoundingClientRect().bottom+1
                }"""),("output clipped",w)
            if name=="compare":
                expect(p.locator(".s53-columns")).to_contain_text("27")
            if w in (1024,768):
                p.screenshot(path=ROOT/f"{name}-{w}.png")
        if w in (1024,768):
            p.locator(".s53-next").tap()
            p.locator(".cq-top").wait_for()
            p.screenshot(path=ROOT/f"practice-{w}.png")
            p.locator(".cq-top a").first.tap()
            expect(p.locator("main.screen53")).to_have_attribute("data-stage","apply")
            p.go_back()
            p.locator(".cq-top").wait_for()
            p.go_forward()
            stage("visualize")
            p.reload()
            expect(p.locator('.vm-grid button[aria-label="b[1] = 25"]')).to_be_visible()
    stage("visualize")
    p.get_by_role("button",name="Reduce",exact=True).tap()
    stage("calculate")
    expect(p.locator('[aria-label=Result]')).to_contain_text("57")
    expect(p.locator(".s53-steps a").last).to_have_attribute("href",re.compile(r"set=reduce&"))
    stage("visualize")
    p.get_by_role("button",name="Broadcast",exact=True).tap()
    assert not runs,runs
    p.set_viewport_size(dict(width=1024,height=768))
    for lesson in ["arrays","matrices","tangent","direction","moments","bayes","vectors","transform","autodiff"]:
        p.goto(url+"#/"+lesson)
        p.wait_for_function("() => document.querySelector('main')?.dataset.stage==='understand'")
        for name in STAGES:
            stage(name)
            if name=="calculate":
                expect(p.locator(".s53-line")).to_be_visible()
            if name=="apply":
                p.locator(".s53-choice").first.tap()
                expect(p.locator(".s53-note")).to_be_visible()
        p.locator(".s53-next").tap()
        p.locator(".cq-top").wait_for()
        print(lesson,"ok",flush=True)
    assert not runs,runs
    assert not errors,errors
    browser.close()
server.shutdown()
server.server_close()
