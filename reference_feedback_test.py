"""Check server-backed explanations across the priority reference lessons."""
from learning_server import server, url, sync_playwright, expect

lessons = ('functions vectors matrices transform exponential tangent direction '
           'arrays broadcast autodiff compiled keys batches uniform rain dice '
           'moments conditional bayes').split()
with sync_playwright() as pw:
    browser = pw.webkit.launch()
    p = browser.new_page(has_touch=True, viewport=dict(width=390,height=844))
    errors = []
    p.on("pageerror", lambda e:errors.append(str(e)))
    p.set_default_timeout(45000)
    for name in lessons:
        with p.expect_response('**/runs') as initial:
            p.goto(url+'#/'+name+'?view=reference')
        baseline=initial.value.json()
        assert baseline.get('lesson')==name, (name,baseline.get('error'))
        expect(p.get_by_text('Read the numbers',exact=True).first).to_be_visible()
        slider=p.locator('main .panel input[type=range]').first
        direction=slider.evaluate("el=>+el.value >= +el.max ? 'ArrowLeft' : 'ArrowRight'")
        with p.expect_response('**/runs') as changed:
            slider.press(direction)
        result=changed.value.json()
        assert result.get('lesson')==name, (name,result.get('error'))
        delta=[key for key,v in result['config'].items() if v!=baseline['config'][key]]
        assert len(delta)==1,(name,delta)
        trace=p.locator('.reference-trace')
        expect(trace).to_contain_text(delta[0]+' ',timeout=5000)
        text=trace.inner_text()
        assert 'undefined' not in text and 'NaN' not in text,(name,text)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),name
        print(name,delta[0],flush=True)
    assert not errors,errors
    browser.close()
server.shutdown()
server.server_close()
print('All reference changes passed')
