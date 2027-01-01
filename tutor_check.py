"""Check each full reference on a running lab or the local, disposable test server."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

base = os.getenv("LAB_URL")
if not base:
    from learning_server import url
    base = url.rstrip("/")
with sync_playwright() as pw:
    channel = os.getenv("LAB_BROWSER")
    if not channel and os.name == "nt" and not Path(pw.chromium.executable_path).exists():
        channel = "msedge"
    browser = pw.webkit.launch() if channel == "webkit" else pw.chromium.launch(channel=channel)
    page = browser.new_page(has_touch=True, viewport={"width": 390, "height": 844})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    data = page.request.get(base + "/api/v1/lessons").json()
    lessons = {**data["lessons"], **data["archive"]}
    for key, spec in lessons.items():
        with page.expect_response("**/runs", timeout=90000) as response:
            page.goto(base + "/#/" + key + "?view=reference")
        assert response.value.ok, key
        expect(page.locator("h1")).to_have_text(spec["text"][0])
        expect(page.get_by_text("Read the numbers", exact=True)).to_be_visible()
        expect(page.locator(".katex-error")).to_have_count(0)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), key
        page.locator("header .tiny-open").first.tap()
        dialog=page.get_by_role("dialog",name="Simple example")
        expect(dialog.locator(".tiny-live")).to_be_visible(timeout=5000)
        assert dialog.evaluate("e=>e.scrollWidth<=e.clientWidth+1"),key
        assert not any(v in dialog.locator(".tiny-live").inner_text() for v in ("[object Object]", "NaN")),key
        dialog.get_by_role("button",name="Return to work").tap()
        expect(dialog).not_to_be_visible()
        expect(page.locator(".control")).to_have_count(len(spec["fields"]))
        symbols = page.locator(".expression").first.locator("[data-symbol]")
        expect(symbols.first).to_have_attribute("tabindex", "0")
        expect(symbols.first).to_have_attribute("role", "button")
        assert symbols.evaluate_all("""els=>els.every(el=>el.tabIndex===0 && el.getAttribute('aria-label'))"""), key
        page.mouse.move(0, 0)
        symbols.first.focus()
        expect(page.get_by_role("tooltip")).to_be_visible()
        page.keyboard.press("Escape")
        expect(page.get_by_role("tooltip")).to_have_count(0)
        if key == "gates_lab":
            page.get_by_role("button", name="Play steps").click()
            expect(page.locator(".flow button").last).to_have_attribute("aria-pressed", "true", timeout=12000)
        if key == "vectors":
            symbols = page.locator('[data-symbol="orangePrice"]')
            symbols.tap()
            expect(page.get_by_role("tooltip")).to_contain_text("second weight")
            expect(page.locator(".control.related")).to_contain_text("w₂")
            symbols.tap()
        page.get_by_text("Optional foundational exercises", exact=True).tap()
        check = page.locator("section.practice")
        answer = spec["text"][5]
        expect(check.locator("details")).to_have_count(0)
        assert spec["solution"] not in check.inner_text(), key
        check.get_by_label("Prediction").fill(str(answer + 2))
        check.get_by_role("button").click()
        expect(check.get_by_role("status")).to_contain_text(spec["text"][4])
        assert spec["solution"] not in check.inner_text(), key
        for step, label in enumerate(["Show the rule", "Start the calculation"], 1):
            check.get_by_role("button", name=label, exact=True).tap()
            expect(check.get_by_role("status")).to_contain_text(spec["hints"][step])
        check.locator("summary").click()
        expect(check.locator("details")).to_contain_text(spec["solution"])
        check.get_by_label("Prediction").fill(str(answer))
        check.get_by_label("Prediction").press("Enter")
        expect(check.get_by_role("status")).to_contain_text("Correct.")
        page.get_by_text('Apply · two more challenges').click()
        expect(check).to_have_count(3)
        for i, expected in enumerate(spec['transfer'][1::3], 1):
            item = check.nth(i)
            item.get_by_label('Prediction').fill(expected.replace('−','-'))
            item.get_by_label('Prediction').press('Enter')
            expect(item.get_by_role('status')).to_contain_text('Correct.')
        assert not errors, (key, errors)
        print(key, flush=True)
    browser.close()
    print(len(lessons), "lesson checks passed")
