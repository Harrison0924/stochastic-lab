"""Exercise authenticated sync with two isolated browser profiles and a temporary DB."""
import os
import secrets
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

url = "http://127.0.0.1:18765/"
token = secrets.token_hex(32)
with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
    env = dict(os.environ, LAB_TEST_DATABASE=str(Path(folder)/"test.sqlite3"), LAB_PROXY_TOKEN=token, LAB_OWNER="owner")
    manage = [sys.executable, "backend/manage.py"]
    subprocess.run([*manage, "migrate", "--noinput"], env=env, check=True)
    server = subprocess.Popen([*manage, "runserver", "127.0.0.1:18765", "--noreload"], env=env)
    try:
        for _ in range(100):
            if server.poll() is not None:
                raise RuntimeError("Server stopped")
            try:
                urllib.request.urlopen(urllib.request.Request(url+"api/v1/health",headers={"X-Lab-Token":token,"X-Lab-User":"owner"}), timeout=1).close()
                break
            except OSError:
                time.sleep(.2)
        browser = pw.chromium.launch(channel=os.getenv("LAB_BROWSER", "msedge" if os.name=="nt" else None))
        errors = []
        def device():
            page = browser.new_page(extra_http_headers={"X-Lab-Token":token,"X-Lab-User":"owner"}, has_touch=True)
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.set_default_timeout(20000)
            return page
        desktop = device()
        desktop.goto(url+"#/functions?view=reference")
        desktop.locator("#compare").wait_for()
        desktop.evaluate("localStorage.setItem('lab-goal:vector-activity-0','1')")
        desktop.get_by_role("button", name="Focus",exact=True).click()
        for label,selector in [("Understand","#understand"),("Visualize",".recharts-wrapper, .function-plot, article svg"),("Calculate",".interactive-math"),("Compare","#compare"),("Apply",".practice")]:
            # The reference links now open separate screens. Check both the link and its reference material.
            desktop.locator(".stages a").filter(has_text=label).click()
            expect(desktop.get_by_role("region",name=label+" ·",exact=False)).to_be_visible()
            desktop.get_by_role("link",name="Full reference",exact=True).click()
            if label=="Apply": desktop.get_by_text("Optional foundational exercises",exact=True).click()
            expect(desktop.locator(selector).first).to_be_visible()
        desktop.get_by_role("button", name="Exit focus",exact=True).click()
        desktop.get_by_text("Pin for comparison",exact=True).click()
        desktop.get_by_label("gain slider").press("ArrowRight")
        desktop.locator("#compare mark").wait_for()
        desktop.once("dialog",lambda d:d.accept("Rate change"))
        desktop.get_by_text("Save comparison",exact=True).click()
        expect(desktop.get_by_text("Open Rate change")).to_be_visible()
        desktop.wait_for_function("localStorage.length>=3")
        expect(desktop.locator("nav")).to_contain_text("Synced")
        desktop.wait_for_timeout(800)
        tablet = device()
        tablet.goto(url+"#/sampling-lab")
        tablet.wait_for_function("localStorage.getItem('lab-goal:vector-activity-0')==='1'")
        assert not tablet.evaluate("localStorage.getItem('lab-goal:sampling-activity-0')")
        tablet.get_by_role("button",name="Pin A",exact=True).tap()
        tablet.get_by_text("Aim lower").tap()
        tablet.get_by_label("Wait probability").press("ArrowRight")
        tablet.get_by_text("Save verified result",exact=True).tap()
        expect(tablet.get_by_text("✓ Solved",exact=True)).to_be_visible()
        tablet.wait_for_timeout(800)
        desktop.reload()
        desktop.wait_for_function("localStorage.getItem('lab-goal:sampling-activity-0')==='1'")
        tablet.goto(url+"#/reference")
        expect(tablet.locator(".dashboard .track")).to_have_count(17)
        expect(tablet.locator(".dashboard")).to_contain_text("Rate change")
        for width,height in [(390,844),(768,1024),(1180,820),(1440,900)]:
            tablet.set_viewport_size(dict(width=width,height=height))
            assert tablet.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        tablet.goto(url+"#/functions?view=reference")
        tablet.get_by_text("Open Rate change").click()
        expect(tablet.locator("#compare mark")).to_have_text("gain")
        assert tablet.request.get(url+"assets/academy.webmanifest").json()["display"]=="standalone"
        for key,field in [("gaussian","noise"),("moments","rho"),("conditional","hit"),("bayes","hit"),("landscape","x"),("mc","n"),("pnot","p")]:
            tablet.goto(url+"#/"+key+"?view=reference")
            tablet.locator('.chapter a[aria-current][href="#/'+key+'"]').wait_for(state='attached')
            tablet.locator("#compare > button").nth(1).click()
            expect(tablet.locator("#compare mark")).to_have_text(field,timeout=30000)
            expect(tablet.locator(".paired>div")).to_have_count(2)
        for lab,count in dict(sampling=4,playground=5,builder=4,energy=5,budget=4).items():
            for i in range(count):
                tablet.goto(url+"#/"+lab+"-lab?activity="+str(i+1))
                tablet.wait_for_function("i=>document.querySelector('.activity-picker select')?.selectedIndex===i",arg=i)
                tablet.locator(".workshop svg").first.wait_for()
                tablet.get_by_text("Run playback").tap()
                tablet.get_by_text("Pause",exact=True).tap()
                tablet.get_by_text("Sandbox",exact=True).tap()
                expect(tablet.get_by_label("Activity objective")).to_have_count(0)
                tablet.get_by_text("Guided",exact=True).tap()
                expect(tablet.get_by_label("Activity objective")).to_have_count(1)
        tablet.route("**/runs",lambda route:route.abort())
        tablet.goto(url+"#/playground-lab")
        expect(tablet.locator(".workshop")).to_contain_text("JAX execution unavailable")
        assert not errors, errors
        print("Two-device sync, comparison replay, manifest, 22 activities and native outage passed")
        browser.close()
    finally:
        server.terminate()
        server.wait()
