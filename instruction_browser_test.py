"""Check what a learner actually sees while asking for help. Uses a disposable DB."""
from learning_server import server, url, sync_playwright, expect
from api import registry


def check(page, key, viewport):
    spec = registry[key]
    page.set_viewport_size(viewport)
    page.goto(url + "#/" + key + "?view=reference")
    expect(page.get_by_text(spec["question"], exact=True).first).to_be_visible()
    page.get_by_text("Python · reproduce this run", exact=True).tap()
    expect(page.get_by_text(spec["codeGuide"], exact=True)).to_be_visible()
    page.get_by_text("Optional foundational exercises", exact=True).tap()
    first = page.locator("section.practice").first

    def submit(panel, value):
        panel.get_by_label("Prediction").fill(str(value))
        panel.get_by_role("button", name="Check", exact=True).tap()

    submit(first, 0.2 if key == "mc" else -99)
    status = first.get_by_role("status")
    if key == "mc":
        expect(status).to_contain_text("0.2 is the share of late trips")
        expect(status).not_to_contain_text("First find the late share")
    else:
        expect(status).to_contain_text(spec["hints"][0])
    expect(status).not_to_contain_text(spec["hints"][1])
    first.get_by_role("button", name="Show the rule").tap()
    expect(status).to_contain_text(spec["hints"][1])
    expect(status).not_to_contain_text(spec["hints"][2])
    first.get_by_role("button", name="Start the calculation").tap()
    expect(status).to_contain_text(spec["hints"][2])
    expect(first.get_by_text(spec["solution"], exact=True)).not_to_be_visible()
    submit(first, round(spec["text"][5], 3))
    expect(status).to_contain_text(spec["solution"])
    page.get_by_text("Apply · two more challenges", exact=True).tap()
    for i in range(2):
        panel = page.locator("section.practice").nth(i + 1)
        question, answer, worked = spec["transfer"][3*i:3*i+3]
        expect(panel).to_contain_text(question)
        submit(panel, 9999)
        expect(panel.get_by_role("status")).to_contain_text(spec["transferHints"][i])
        expect(panel.get_by_role("status")).not_to_contain_text(worked)
        submit(panel, answer)
        expect(panel.get_by_role("status")).to_contain_text(worked)
        expect(status).to_contain_text(spec["solution"])
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    print("Checked hints, arithmetic, code and independent answers", key)


with sync_playwright() as pw:
    browser = pw.webkit.launch()
    page = browser.new_page(has_touch=True)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(35000)
    try:
        check(page, "bayes", dict(width=820, height=1180))
        page.get_by_label("Dark mode", exact=True).tap()
        check(page, "autodiff", dict(width=390, height=844))
        check(page, "mc", dict(width=1180, height=820))
        check(page, "integration", dict(width=1440, height=900))
        for key, example in [
            ("moments", "Multiply the two differences within that pair"),
            ("pbit", "A single trial gives a 0 or a 1"),
            ("jump", "Only the column for 10 can split"),
            ("station", "Compare 4 hits and 1 miss with 16 hits and 4 misses"),
        ]:
            page.goto(url + "#/" + key + "?view=reference")
            page.get_by_text("Why this matters · further reading", exact=True).tap()
            if key == "station":
                page.get_by_text("Try a variation", exact=True).tap()
            expect(page.get_by_text(example, exact=False).first).to_be_visible()
            print("Checked optional example", key)
        assert not errors, errors
    finally:
        browser.close()
        server.shutdown()
        server.server_close()
