"""Run after npm run build. The server uses only a temporary local database."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

from learning_server import url as base,server
root = Path("frontend/dist")
assets = list((root/"assets").glob("*.js")) + list((root/"assets").glob("*.css"))
assert assets
with sync_playwright() as pw:
    client = pw.request.new_context(base_url=base)
    for asset in [root/"index.html", *assets, *root.glob("assets/*.png"), root/"assets/academy.webmanifest"]:
        path = "/" if asset.name == "index.html" else asset.relative_to(root).as_posix()
        response = client.get(path)
        assert response.ok and response.body() == asset.read_bytes(), path
        mime = {".html":"text/html", ".css":"text/css", ".js":"text/javascript",
                ".png":"image/png", ".webmanifest":"application/manifest+json"}[asset.suffix]
        assert response.headers["content-type"].startswith(mime), path
        assert ("immutable" if asset in assets else "no-cache") in response.headers["cache-control"], path
        assert b"LAB_PROXY_TOKEN" not in response.body() and b"local-build-canary-" not in response.body()
    for name in ("lessons","progress","scenarios","health","weather","learning","practice?chapter=compute&part=0"):
        response = client.get("api/v1/"+name)
        assert response.ok and "no-store" in response.headers["cache-control"]
    print("Build assets and API headers passed",flush=True)
    browser = pw.webkit.launch()
    page = browser.new_page(has_touch=True)
    errors, runs = [], []
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("request",lambda r:runs.append(r.url) if r.url.endswith("/runs") else None)
    page.goto(base)
    expect(page.locator('main.screen53 h1')).to_have_text("Mathematical foundations")
    page.get_by_label("Toggle curriculum").tap()
    page.get_by_role("dialog",name="Curriculum").get_by_role("link",name="Reference",exact=True).tap()
    expect(page.locator(".dashboard .track")).to_have_count(17)
    assert not runs
    for width,height in [(390,844),(768,1024),(820,1180),(1024,768),(1180,820),(1366,1024),(1440,900)]:
        page.set_viewport_size(dict(width=width,height=height))
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), width
    for key in ("vector","probability","bayes","markov","monte","sampling","playground","builder","energy","budget"):
        page.goto(base+"#/"+key+"-lab")
        page.locator(".vl h1").wait_for()
        expect(page.locator(".vl .formula").first).to_be_visible()
    page.goto(base+"#/vectors")
    page.get_by_role("link",name="Full reference").tap()
    page.wait_for_url("**/#/vectors?view=reference")
    page.reload()
    page.locator('[data-symbol="orangePrice"]').first.tap()
    expect(page.get_by_role("tooltip")).to_be_visible()
    page.get_by_role("spinbutton",name="w₂ · $ per orange").fill("3")
    expect(page.locator(".substitution")).to_contain_text("12")
    assert not errors,errors
    browser.close()
    print("WebKit dashboard, lab routes, refresh, symbol tap and numeric input passed")
server.shutdown()
server.server_close()

