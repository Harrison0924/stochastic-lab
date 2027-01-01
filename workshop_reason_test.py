"""A valid configuration alone cannot finish a native JAX investigation."""
from learning_server import url, server, sync_playwright, expect

cases = [
    ('min="-4"', "Home", 1, 1, "Its replacement changes the total"),
    ('max="0.99"', "ArrowRight", 1, 0, "identical inputs"),
    ('min="-3"', "ArrowLeft", 10, 1, "negative change in height"),
    ('max="65536"', "ArrowRight", 1, 0, "Estimated total"),
    ('max="9999"', "ArrowRight", 1, 1, "duplicates the draws"),
]
with sync_playwright() as pw:
    browser = pw.webkit.launch()
    page = browser.new_page(has_touch=True, viewport=dict(width=820, height=1180))
    page.set_default_timeout(35000)
    for number, (attr, key, repeats, correct, detail) in enumerate(cases, 1):
        page.goto(url + "#/playground-lab?activity=" + str(number))
        objective = page.locator('[aria-label="Activity objective"]')
        pin = page.get_by_role("button", name="Pin A", exact=True)
        expect(pin).to_be_enabled(timeout=35000)
        pin.tap()
        field = page.locator('.vl-stack input[' + attr + ']').first
        for _ in range(repeats):
            field.press(key)
        expect(objective).to_contain_text("Explain your prediction", timeout=35000)
        answers = objective.locator("button[aria-pressed]")
        answers.nth(1 - correct).tap()
        expect(objective).to_contain_text("Follow the same inputs through the calculation")
        expect(objective.get_by_text("Goal not yet met")).to_be_disabled()
        expect(objective).to_contain_text(detail)
        assert "NaN" not in page.locator(".vl-stack").inner_text()
        answers.nth(correct).tap()
        objective.get_by_text("Save verified result").tap()
        expect(objective.get_by_text("✓ Solved", exact=True)).to_be_visible()
        print("Reasoning checked", number, flush=True)
    browser.close()
server.shutdown()
server.server_close()
