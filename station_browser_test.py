"""Run from the repository root after building frontend/dist."""
import os
import sys
from tempfile import TemporaryDirectory
from threading import Thread
from pathlib import Path
from wsgiref.simple_server import make_server, WSGIRequestHandler
from django.core.wsgi import get_wsgi_application
from django.core.management import call_command
from playwright.sync_api import sync_playwright, expect

class Quiet(WSGIRequestHandler):
    def log_message(self,*args):
        pass

sys.path.insert(0,str(Path("backend").resolve()))
tmp = TemporaryDirectory(ignore_cleanup_errors=True)
os.environ.update(DJANGO_SETTINGS_MODULE="settings",LAB_TEST_DATABASE=str(Path(tmp.name)/"test.sqlite3"),
                  LAB_PROXY_TOKEN="",LAB_OWNER="",DJANGO_ALLOWED_HOSTS="127.0.0.1")
application=get_wsgi_application()
call_command("migrate",verbosity=0)
server=make_server("127.0.0.1",0,application,handler_class=Quiet)
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
with sync_playwright() as pw:
    browser = pw.webkit.launch()
    page = browser.new_page(has_touch=True, viewport={"width":1024,"height":768})
    page.set_default_timeout(4000)
    page.on("pageerror",lambda e:print(e))
    assert page.request.get(url+"api/v1/station").json()["plans"] == []
    page.goto(url)
    root = page.locator("main.station")

    def tap(s):
        root.get_by_text(s,exact=False).first.tap()

    def check():
        tap("Check decision")
        expect(root.get_by_text("Continue",exact=False)).to_be_visible()
        tap("Continue")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")

    tap("$12/crate")
    root.locator(".dispatch").first.tap()
    check()
    for n in [0,4,8]:
        root.locator(".bars button").nth(n).tap()
    check()
    tap("Storm · warning")
    tap("Check decision")
    expect(root).to_contain_text("false alarms")
    tap("Calm · warning")
    expect(root).to_contain_text("16/24")
    root.locator(".dispatch").last.tap()
    check()
    tap("Calm → storm")
    tap("Storm → storm")
    expect(root).to_contain_text("43.3%")
    page.get_by_label("Forecast day").press("ArrowRight")
    root.locator(".dispatch").nth(1).tap()
    check()
    tap("Stress case 90%")
    tap("Baseline 96%")
    tap("625")
    for label in ["Success","Failure"]:
        root.get_by_text(label,exact=True).tap()
        root.locator("button").filter(has_text="#").first.tap()
    tap("Worst-case SE meets")
    tap("Check decision")
    expect(root).to_contain_text("SAVED · MISSION 5")
    page.reload()
    expect(root).to_contain_text("Can we trust")
    for method in ["Independent","Gibbs","Metropolis-Hastings"]:
        root.get_by_text(method,exact=True).tap()
        tap("Next draw")
        tap("Compare "+method)
    tap("Refine to 9")
    root.locator(".posterior button").nth(5).tap()
    tap("Discard 50")
    tap("Fresh table draw")
    tap("Dropping repeats")
    check()
    tap("Measure all budgets")
    expect(root.locator("button.dispatch:enabled").filter(has_text="projected").first).to_be_visible(timeout=45000)
    tap("1000 draws")
    root.get_by_text("100 calls",exact=True).tap()
    import re
    methods=root.locator(".bench section").last.locator("button.dispatch:enabled")
    times=[float(re.search(r"projected ([0-9.]+)",v).group(1)) for v in methods.all_inner_texts()]
    methods.nth(times.index(min(times))).tap()
    check()
    tap("Enumerate 180")
    root.get_by_role("button",name=re.compile("Global minimum")).tap()
    tap("Run 100 steps")
    check()
    tap("12 rough")
    tap("Issue outlook")
    tap("Process batches")
    tap("1000 trials")
    tap("Test fleet")
    tap("Launch")
    tap("More trials reduce")
    tap("Buoy accuracy")
    tap("Check decision")
    expect(root).to_contain_text("Project complete")
    page.reload()
    expect(root).to_contain_text("8/8 saved + capstone")
    other = browser.new_page(has_touch=True,viewport={"width":768,"height":1024})
    other.goto(url)
    expect(other.locator("main")).to_contain_text("Project complete")
    assert other.evaluate("document.documentElement.scrollWidth<=innerWidth")
    data=page.request.get(url+"api/v1/station").json()
    assert page.request.post(url+"api/v1/station",data=dict(data,revision=0)).status==409
    tap("Price the shipment")
    tap("$12/crate")
    root.get_by_text("5",exact=True).tap()
    tap("Check decision")
    expect(root).to_contain_text("ALTERNATE")
    assert page.request.get(url+"api/v1/station").json()==data
    tap("Save as comparison")
    expect(root).to_contain_text("Saved comparison")
    saved=page.request.get(url+"api/v1/station").json()
    assert saved["plans"]==data["plans"] and saved["alternate"][0]["load"]==5
    legacy=page.request.get(url+"api/v1/lessons").json()["lessons"]
    for route,title in [("station",legacy["station"]["text"][0]),("reference","Mathematical Reference"),("vectors","Vectors"),("bayes-lab","Bayesian"),("sampling-lab","Sampling"),("sandbox","Simulation sandbox")]:
        other.goto(url+"#/"+route)
        expect(other.locator("h1").first).to_contain_text(title)
    other.goto(url+"#/sampling-lab")
    other.get_by_role("button",name="Pin A",exact=True).tap()
    other.get_by_role("button",name="Aim lower").tap()
    expect(other.get_by_text("Goal not yet met")).to_be_disabled()
    other.get_by_label("Wait probability").press("ArrowRight")
    other.get_by_text("Save verified result").tap()
    expect(other.get_by_text("Solved",exact=False).last).to_be_visible()
    print("Touch workflow passed")
    browser.close()

server.shutdown()
server.server_close()
