"""Touch regression checks using Edge's emulated touch input on the disposable test server."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv("LAB_BROWSER","msedge"))
    page = browser.new_page(has_touch=True,is_mobile=True,viewport=dict(width=390,height=844))
    page.set_default_timeout(6000)
    cdp = page.context.new_cdp_session(page)
    base = os.getenv("LAB_TEST_URL","http://127.0.0.1:18764/")
    def visit(path):
        page.goto(base+"#/"+path)
        page.locator("header").wait_for()
        page.wait_for_timeout(450)
    def tap(label):
        page.get_by_role("button",name=label,exact=True).tap()
    def drag(selector,dx):
        el=page.locator(selector).first
        el.evaluate("e=>e.scrollIntoView({block:'center'})")
        box=el.bounding_box()
        x,y=box["x"]+box["width"]/2,box["y"]+box["height"]/2
        svg=el.locator("xpath=ancestor::*[local-name()='svg']")
        top=svg.bounding_box()["y"]
        before=page.locator(".numeric").inner_text()
        for i in range(7):
            cdp.send("Input.dispatchTouchEvent",dict(type="touchStart" if i==0 else "touchMove",
                touchPoints=[dict(x=x+dx*i/6,y=y+i*3)]))
        cdp.send("Input.dispatchTouchEvent",dict(type="touchEnd",touchPoints=[]))
        page.wait_for_timeout(120)
        print("chart shift",svg.bounding_box()["y"]-top)
        assert abs(svg.bounding_box()["y"]-top)<2,selector
        assert before!=page.locator(".numeric").inner_text(),selector
        print("drag",selector)
    visit("vector-lab")
    drag('circle[aria-label^="Drag"]',-54)
    page.set_viewport_size(dict(width=320,height=568))
    visit("probability-lab?activity=2")
    drag("g[style*=ew-resize] circle",45)
    visit("probability-lab?activity=3&mode=sandbox")
    drag("g[style*=ew-resize] circle",-20)
    page.get_by_label("Curve challenge").select_option(index=3)
    drag("g[style*=ew-resize]:has(text) circle",-24)
    visit("monte-lab")
    tap("+100")
    page.get_by_text("Total 100",exact=True).wait_for()
    visit("bayes-lab")
    for label in ("Separate A","Separate B","Pool faults"):
        tap(label)
    visit("markov-lab")
    tap("+1 day")
    visit("markov-lab?activity=2")
    arrow=page.locator('svg g[role="button"]').nth(1)
    arrow.locator('rect').tap(force=True)
    assert arrow.get_attribute("aria-pressed")=="true"
    page.locator('[data-cell="0"]').tap()
    tap("0.6")
    assert page.locator('[data-cell="0"]').inner_text()=="0.60"
    page.goto(base)
    page.reload()
    tap("Toggle curriculum")
    assert page.locator(".resume").get_attribute("href")=="#/markov-lab?activity=2"
    page.locator(".resume").tap()
    page.wait_for_url("**/#/markov-lab?activity=2")
    for width,height in [(768,1024),(820,1180),(1024,768),(1180,820),(1366,1024),(1440,900)]:
        page.set_viewport_size(dict(width=width,height=height))
        visit("builder-lab?activity=3")
        page.locator(".formula button").first.tap()
        assert page.locator(".meaning").is_visible()
        tap("Restart activity")
        tap("Add gate")
        assert page.locator("select[aria-label^=Gate]").count()==3
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    print("Touch and resume passed")
    browser.close()
