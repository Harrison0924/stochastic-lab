"""Check the complete lesson index, then edit live models and inspect the results."""
from urllib.parse import urlparse,parse_qs
from learning_server import server,url,sync_playwright,expect
from challenge_bank import DECKS

with sync_playwright() as pw:
    b=pw.webkit.launch()
    p=b.new_page(has_touch=True,viewport=dict(width=1024,height=768))
    errors=[]
    p.on("pageerror",lambda error: (errors.append(str(error)),print(error,flush=True)))
    p.set_default_timeout(15000)
    index=p.request.get(url+"api/v1/lessons").json()
    catalog={**index["lessons"],**index["archive"]}
    assert len(catalog)==69
    for slug,spec in catalog.items():
        p.goto(url+"#/"+slug)
        expect(p.locator("main.screen53 h1")).to_have_text(spec["text"][0])
        target=p.locator(".s53-steps a").last.get_attribute("href")
        assert parse_qs(urlparse(target[1:]).query)["set"][0] in DECKS,(slug,target)
    print("All lessons and practice targets available",flush=True)
    def visit(slug):
        p.goto(url+"#/"+slug+"?stage=visualize")
        expect(p.locator(".screen53 h1")).to_have_text(catalog[slug]["text"][0])
        expect(p.locator(".vm-split")).to_be_visible()
        print(slug,p.evaluate("""() => Array.from(document.querySelectorAll('.vm-split>*')).map(x=>[x.clientHeight,x.scrollHeight,x.scrollWidth-x.clientWidth])"""),flush=True)
    def tap(name):
        p.get_by_role("button",name=name,exact=True).first.tap()
    def calc():
        p.locator(".s53-next").tap()
        expect(p.locator(".s53-line")).to_be_visible()
    visit("arrays")
    tap("Tensor stack")
    tap("3D view")
    tap("A[1, 1, 2] = 12")
    calc()
    tap("Calculation step 3")
    expect(p.locator(".s53-line")).to_contain_text("12")
    p.go_back()
    expect(p.get_by_role("button",name="3D view")).to_have_attribute("aria-pressed","true")
    visit("vectors")
    p.locator(".s53-steps a").nth(4).tap()
    expect(p.locator(".s53-choice").first).to_contain_text("$2")
    visit("matrices")
    tap("A[0, 0] = 2")
    tap("Increase A[0, 0]")
    calc()
    tap("Calculation step 5")
    expect(p.locator(".s53-line")).to_contain_text("$13")
    visit("tangent")
    p.get_by_label("Input x",exact=True).press("End")
    calc()
    expect(p.locator(".s53-line")).to_contain_text("x = 2")
    visit("moments")
    tap("Split log")
    tap("Variance")
    calc()
    tap("Calculation step 5")
    expect(p.locator(".s53-line")).to_contain_text("1 h²")
    visit("bayes")
    tap("Unknown")
    calc()
    tap("Calculation step 5")
    expect(p.locator(".s53-line")).to_contain_text("20%")
    assert not errors,errors
    b.close()
server.shutdown()
server.server_close()
