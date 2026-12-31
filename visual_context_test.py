"""Use the local production bundle with learning_server's isolated database."""
import sys
from pathlib import Path
from learning_server import sync_playwright, server, url, expect

BASELINE = "--baseline" in sys.argv
ROOT = Path("docs/visuals")
ROOT.mkdir(exist_ok=True)
sizes = [(1180,820),(820,1180),(390,844),(1440,900)]
# Ignore text, thin lines and point highlights. Check rendered panel backgrounds.
inspection = """() => {
 const nodes = [...document.querySelectorAll('body *')].filter(el => {
   const r=el.getBoundingClientRect()
   return r.width>95 && r.height>34 && el.getClientRects().length && getComputedStyle(el).visibility!='hidden'
 })
 const light=nodes.filter(el=>{
   const s=getComputedStyle(el),c=el instanceof SVGRectElement?s.fill:s.backgroundColor
   return /^rgb\\(/.test(c) && c.match(/\\d+/g).slice(0,3).every(v=>Number(v)>=225)
 })
 const names=light.map(e=>e.tagName+'.'+(e.getAttribute('class')||'').slice(0,70))
 return {light:[...new Set(names)],width:document.documentElement.scrollWidth-innerWidth}
}"""
with sync_playwright() as pw:
    b=pw.webkit.launch()
    p=b.new_page(has_touch=True, reduced_motion="reduce", viewport=dict(width=1180,height=820))
    p.set_default_timeout(20000)
    errors=[]
    p.on("pageerror",lambda e: errors.append(str(e)))
    p.on("response",lambda r: errors.append([r.status,r.url]) if r.status>=400 else None)
    def visit(route,selector):
        p.goto(url+"#/"+route)
        p.locator(selector).first.wait_for()
        p.wait_for_timeout(200)

    def check(label,dark=True):
        state=p.evaluate(inspection)
        if state['width']>1 or (dark and state['light']):
            print(label,state,flush=True)
            if not BASELINE:
                errors.append([label,state])
    def snap(tag):
        if BASELINE or "--capture" in sys.argv:
            p.screenshot(path=ROOT/(("before-" if BASELINE else "after-")+tag+".png"))
    def theme():
        with p.expect_response("**/progress"):
            p.get_by_label("Dark mode",exact=True).tap()
    visit("functions?stage=calculate",".s53-line")
    snap("line")
    theme()
    for slug,selector in [
        ("learn?chapter=simulation&stage=calculate",".s53-line"),
        ("learn?chapter=chains&stage=visualize",".bench"),
        ("learn?chapter=circuits&stage=visualize",".bench"),
        ("arrays?stage=visualize",".vm-split"),
        ("matrices?stage=visualize",".vm-pair"),
        ("bayes?stage=calculate",".s53-line"),
        ("tangent?stage=visualize",".vm-plane"),
        ("markov?stage=calculate",".s53-line"),
        ("rain?stage=visualize",".recharts-surface"),
        ("rain?view=reference",".recharts-surface"),
        ("reference",".dashboard"),
        ("investigate","main.station"),("notebook","main.station"),
        ("laboratory?view=4","main.pump"),("weather","main"),
        ("models","main"),("explore","main"),
        ("challenge?set=arrays",".cq-stage"),("challenge",".cq"),
    ]+[(k+"-lab",".vl-grid") for k in ["vector","probability","bayes","markov","monte","sampling","playground","builder","energy","budget"]]:
        print(slug,flush=True)
        visit(slug,selector)
        check(slug)
        if slug=="rain?stage=visualize":
            snap("rain")
        if slug=="markov?stage=calculate":
            snap("markov")
        if slug=="probability-lab":
            snap("lab")
        if slug=="vector-lab":
            p.locator(".math-lens").first.scroll_into_view_if_needed()
            snap("inspector")
    if not BASELINE:
        for w,h in sizes:
            print("testing", w,h,flush=True)
            p.set_viewport_size(dict(width=w,height=h))
            for dark in [True,False]:
                visit("rain?stage=visualize",".recharts-bar-rectangle path")
                bar=p.locator(".recharts-bar-rectangle path").first.element_handle()
                color=bar.evaluate("e=>getComputedStyle(e).fill")
                check("rain",dark)
                if dark:
                    theme()
                    expect(p.locator("#root>.dark")).to_have_count(0)
                    assert bar.evaluate("e=>e.isConnected && getComputedStyle(e).fill") not in (False,color)
                    theme()
                    expect(p.locator("#root>.dark")).to_have_count(1)
                visit("functions?stage=calculate",".s53-rule")
                line=p.locator(".vm-plane polyline").first
                old=line.get_attribute("points")
                g=p.get_by_label("Edit Multiplier g",exact=True)
                g.fill("-1")
                g.blur()
                expect(p.locator(".s53-rule")).to_contain_text("slope ≈ -1")
                expect(p.locator(".s53-line")).to_contain_text("= -1 × (1) + 1 = 0")
                assert old != line.get_attribute("points")
                check("slope",dark)
                g.fill("2")
                g.blur()
                visit("learn?chapter=inference&stage=calculate",".reading-bars")
                bars=p.locator(".reading-bars b")
                expect(bars.last).to_have_text("66.6667")
                p.locator(".reading-bars button").nth(2).tap()
                expect(p.locator(".reading-bars [role=status]")).to_contain_text("denominator")
                check("prior",dark)
                visit("learn?chapter=inference&stage=visualize",".bench")
                toggle=p.get_by_role("button",name="Start after one station warning")
                toggle.tap()
                visit("learn?chapter=inference&stage=calculate",".reading-bars")
                expect(bars.first).to_have_text("66.6667")
                expect(bars.last).to_have_text("94.1176")
                if dark and w==820:
                    snap("posterior")
                selected=p.locator('.reading-bars button[aria-pressed="true"]').last
                assert selected.evaluate("""e => {
                  function lum(css) {
                    const [r,g,b]=css.match(/\\d+/g).slice(0,3).map(s=>Number(s)/255)
                      .map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
                    return .2126*r+.7152*g+.0722*b
                  }
                  const s=getComputedStyle(e),a=lum(s.color),b=lum(s.backgroundColor)
                  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5
                }""")
                check("second warning",dark)
                visit("learn?chapter=inference&stage=visualize",".bench")
                toggle.tap()
                visit("vector-lab",".math-lens")
                check("inspector",dark)
                theme()
                expect(p.locator("#root>.dark")).to_have_count(int(not dark))
        visit("learn?chapter=chains&stage=calculate",".reading-bars")
        expect(p.locator(".reading-bars b")).to_have_text(["25","75"])
        visit("learn?chapter=chains&stage=visualize",".bench")
        p.get_by_role("button",name="Gibbs redraw",exact=True).tap()
        visit("learn?chapter=chains&stage=calculate",".reading-bars")
        expect(p.locator(".reading-bars b")).to_have_text(["20","80"])
        p.locator(".reading-bars button").first.tap()
        expect(p.locator(".reading-bars [role=status]")).to_contain_text("weight 1 out of 5")
        visit("learn?chapter=decisions&stage=visualize",".reading-plot")
        p.get_by_role("button",name="Reserve 50%",exact=True).tap()
        expect(p.locator(".reading-plot label")).to_contain_text("50 · 10 dollars")
        p.get_by_role("button",name="Damage $60",exact=True).tap()
        expect(p.locator(".reading-plot label")).to_contain_text("50 · 20 dollars")
    if "--catalog" in sys.argv:
        index=p.request.get(url+"api/v1/lessons").json()
        lessons={**index["lessons"],**index["archive"]}
        p.set_viewport_size(dict(width=1180,height=820))
        for slug,lesson in lessons.items():
            print("calculate",slug,flush=True)
            p.goto(url+"#/"+slug+"?stage=calculate")
            expect(p.locator(".screen53 h1")).to_have_text(lesson["text"][0])
            p.locator(".s53-line, .s53-page [role=alert]").first.wait_for(timeout=60000)
            alert=p.locator(".s53-page [role=alert]")
            if alert.count():
                errors.append([slug,alert.first.inner_text()])
                continue
            p.wait_for_timeout(150)
            check(slug)
            for chart in p.locator(".context-chart").all():
                select=chart.get_by_label("Visualization",exact=True)
                options=select.locator("option").count()
                for idx in range(max(1,options)):
                    if options:
                        select.select_option(index=idx)
                    if chart.locator(".recharts-wrapper").count():
                        expect(chart.locator(".recharts-surface").first).to_be_visible()
                        axes=chart.locator(".axes span").all_text_contents()
                        if len(axes)!=2 or any(len(a.strip())<2 for a in axes):
                            errors.append([slug,idx,axes])
                    if chart.evaluate("e=>e.scrollWidth>e.clientWidth+2"):
                        errors.append([slug,idx,"chart overflow"])
        print("calculation screens",len(lessons),flush=True)
    print("issues",errors,flush=True)
    if not BASELINE:
        assert not errors
    b.close()
server.shutdown()
server.server_close()
