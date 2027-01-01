"""Exercise every authored walkthrough against the disposable preview."""
from learning_server import url, server, sync_playwright, expect

try:
    with sync_playwright() as pw:
        browser = pw.webkit.launch()
        page = browser.new_page(has_touch=True, viewport=dict(width=768,height=1024))
        errors = []
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.goto(url+"#/arrays?stage=understand")
        dialog = page.get_by_role("dialog",name="Simple example")
        for dark in [False, True]:
            if dark:
                page.get_by_label("Dark mode",exact=True).tap()
                page.set_viewport_size(dict(width=390,height=844))
            page.locator("header .tiny-open").first.tap()
            choices = dialog.get_by_label("Choose an idea")
            expect(choices.locator("option")).to_have_count(27)
            for i in range(27):
                choices.select_option(str(i))
                dialog.get_by_text("Walk me through",exact=True).click()
                for step in range(1,8):
                    expect(dialog.locator("section")).to_contain_text(str(step)+" / 7")
                    if step==3:
                        demo=dialog.locator(".tiny-demo")
                        expect(demo).to_be_visible()
                        demo.get_by_role("button").nth(1).click()
                    assert dialog.evaluate("e=>e.scrollWidth<=e.clientWidth+1"),(dark,i,step)
                    if step<7:
                        dialog.get_by_role("button",name="Next",exact=True).click()
                dialog.locator("summary").click()
                expect(dialog.locator("details p")).to_be_visible()
                dialog.get_by_text("All levels",exact=True).click()
                assert not errors,(i,errors)
            dialog.get_by_text("Return to work",exact=True).tap()
            print("All 27 walkthroughs passed",page.viewport_size,flush=True)
        browser.close()
finally:
    server.shutdown()
    server.server_close()
