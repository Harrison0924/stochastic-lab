"""Wrong denominator, same number/wrong reason, then an independent success."""
from pathlib import Path
import re
from learning_server import sync_playwright,server,url,expect

with sync_playwright() as pw:
    browser=pw.webkit.launch()
    p=browser.new_page(has_touch=True,viewport=dict(width=820,height=1180))
    p.goto(url+'#/learn?view=reference&chapter=inference')
    root=p.locator('main.journey')
    panel=root.locator('.independent')
    def tap(t):
        panel.get_by_text(t,exact=True).tap()
    expect(panel).to_contain_text('Viewed')
    tap('Case 1')
    def alarm_answer():
        count=int(re.search(r'for (\d+) of 12',panel.locator('legend').inner_text())[1])
        panel.get_by_label('Prediction').fill(str(count*10))
    alarm_answer()
    tap('Divide by the total number of wet mornings.')
    tap('Check prediction')
    expect(panel).to_contain_text('Revisit the reason')
    expect(panel).to_contain_text('Practiced')
    tap('Try different numbers')
    alarm_answer()
    tap('Include every alarm, even a false alarm.')
    tap('Check prediction')
    expect(panel).to_contain_text('Understood')
    tap('Case 2')
    value=re.search(r'probability of (\d+)%',panel.locator('legend').inner_text())[1]
    panel.get_by_label('Prediction').fill(value)
    tap('The light is equally likely with and without a fault.')
    tap('Check prediction')
    expect(panel).to_contain_text('Both cases are solved')
    expect(panel).not_to_contain_text('Mastered')
    panel.screenshot(path=Path('docs/preview/practice.png'))
    root.locator('.mass').first.tap()
    for t in ['Raises','Accept exposure','Check reasoning','Use the report once']:
        root.get_by_text(t,exact=True).first.tap()
    expect(panel).not_to_contain_text('Mastered')
    expect(root).to_contain_text('= $33.33')
    root.get_by_text('Pay for cover',exact=True).tap()
    root.get_by_text('Check reasoning',exact=True).first.tap()
    expect(panel).to_contain_text('Mastered')
    q=browser.new_page(viewport=dict(width=390,height=844),has_touch=True)
    q.goto(url+'#/learn?view=reference')
    expect(q.locator('.independent')).to_contain_text('Mastered')
    q.get_by_text('Concept map',exact=True).tap()
    expect(q.locator('.concept-map a[aria-current]')).to_contain_text('Mastered')
    assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    browser.close()
server.shutdown()
server.server_close()
print('Independent practice, misconception, proof, cross-context map passed')
