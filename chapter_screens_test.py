"""Exercise the lesson routes in the production bundle on a disposable server."""
from learning_server import sync_playwright, server, url, expect
with sync_playwright() as play:
    b=play.webkit.launch()
    p=b.new_page(viewport={"width":1024,"height":768},has_touch=True)
    p.set_default_timeout(18000)
    errors=[]
    p.on("pageerror",lambda e: (errors.append(str(e)),print(e,e.stack,flush=True)))
    p.on("response",lambda r: errors.append((r.status,r.url)) if r.status>=400 else None)
    p.goto(url)
    chapter=p.get_by_label("Chapter",exact=True)
    chapters=chapter.locator("option")
    expect(chapters).to_have_count(12)
    topics=chapters.evaluate_all("opts=>opts.map(o=>o.value)")
    for topic in topics:
        chapter.select_option(topic)
        expect(chapter).to_have_value(topic)
        for i,key in enumerate(["understand","visualize","calculate","compare","apply"]):
            p.locator(".s53-steps a").nth(i).tap()
            expect(p.locator(".screen53")).to_have_attribute("data-stage",key)
            if key=="visualize" and topic=="foundations":
                p.get_by_text("Include spare",exact=True).tap()
            if key=="calculate" and topic=="foundations":
                expect(p.locator(".s53-line")).to_contain_text("5 crates")
            if key=="calculate":
                expect(p.locator(".s53-line")).to_be_visible()
                p.get_by_role("button",name="Explain it like I'm 7",exact=True).first.tap()
                dialog=p.get_by_role("dialog",name="Simple example")
                expect(dialog.locator(".tiny-live")).to_be_visible(timeout=5000)
                assert dialog.locator(".tiny-live").inner_text().strip()!="Your model ·"
                assert dialog.evaluate("d=>d.scrollWidth<=d.clientWidth+1"),topic
                dialog.get_by_role("button",name="Return to work").tap()
                expect(dialog).not_to_be_visible()
            if key=="compare":
                expect(p.locator(".s53-columns")).to_be_visible()
            if key=="apply":
                expect(p.locator(".dispatch").first).to_be_visible()
            assert p.evaluate("() => document.documentElement.scrollWidth<=innerWidth+1 && document.documentElement.scrollHeight<=innerHeight+1"),(key,topic)
        p.locator(".s53-next").tap()
        p.locator(".cq-top a").first.tap()
        expect(p.locator(".screen53")).to_have_attribute("data-stage","apply")
        expect(chapter).to_have_value(topic)
        print(topic,"ok",flush=True)
    p.get_by_label("Toggle curriculum").tap()
    expect(p.get_by_role("dialog",name="Curriculum")).to_be_visible()
    p.keyboard.press("Escape")
    with p.expect_response("**/runs") as initial:
        p.goto(url+"#/markov?stage=visualize")
    assert initial.value.ok
    expect(p.locator(".s53-experiment .panel")).to_be_visible()
    expect(p.get_by_role("button",name="Run experiment")).to_be_enabled()
    expect(p.locator(".s53-experiment>div").first).to_contain_text("ms")
    calls=[]
    p.on("request",lambda req: calls.append(req.url) if "/runs" in req.url else None)
    p.locator(".s53-next").tap()
    expect(p.locator(".s53-line")).to_be_visible()
    picker=p.locator(".symbol-picker").first
    picker.select_option(index=1)
    symbol=picker.input_value()
    assert symbol
    p.locator(".s53-next").tap()
    p.get_by_text("Pin for comparison",exact=True).tap()
    p.go_back()
    expect(p.locator(".s53-line")).to_be_visible()
    expect(picker).to_have_value(symbol)
    p.go_forward()
    expect(p.get_by_text("Copy A to B",exact=True)).to_be_visible()
    assert not calls,calls
    p.locator(".s53-steps a").nth(1).tap()
    p.locator(".s53-steps a").last.tap()
    p.locator(".cq-top a").first.tap()
    expect(p.locator(".screen53")).to_have_attribute("data-stage","visualize")
    assert not errors,errors
    b.close()
server.shutdown()
server.server_close()
