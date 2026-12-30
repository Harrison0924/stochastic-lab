"""Production asset review. Use a fresh owner sandbox, never remote data."""
from pathlib import Path
import sys
from learning_server import server, url, sync_playwright

before = 'baseline' in sys.argv
out = Path("docs/preview")
out.mkdir(exist_ok=True)
sizes = [(1920,1080),(1366,768),(1180,820),(820,1180),(390,844)]
routes = ['learn?chapter=foundations','learn?chapter=inference','learn?chapter=compute',
          'laboratory','investigate','notebook','reference','broadcast','vector-lab']
if not before:
    routes += ['explore','explore?tool=linear','weather','weather?stage=6']
issues = []
with sync_playwright() as pw:
    browser = pw.webkit.launch()
    for w,h in sizes:
        p = browser.new_page(viewport=dict(width=w,height=h),has_touch=w<=1180)
        p.on('pageerror',lambda e:issues.append((w,p.url,str(e))))
        p.on('console',lambda m:issues.append((w,p.url,m.text[:140])) if m.type=='error' else None)
        p.on('response',lambda r:issues.append((w,r.url,r.status)) if r.status>=400 else None)
        p.on('requestfailed',lambda r:issues.append((w,r.url,r.failure)))
        for route in routes:
            p.goto(url+'#/'+route)
            p.wait_for_load_state('networkidle')
            p.locator('main,.playground-lab,.vl').first.wait_for(timeout=15000)
            p.wait_for_function("""() => {
                const area=document.querySelector('main,.playground-lab,.vl')
                return area && area.innerText.trim().length>90 && !area.innerText.trim().startsWith('Opening ')
            }""")
            p.wait_for_timeout(300)
            overflow, height, title=p.evaluate("""() => [document.documentElement.scrollWidth-innerWidth,
            document.documentElement.scrollHeight,document.querySelector('main,.playground-lab,.vl').innerText.trim().slice(0,22)]""")
            if overflow>1:issues.append((w,route,'overflow',overflow))
            if w==1366: print(route,height,title.replace('\n',' '),flush=True)
            if route=='weather?stage=6':
                p.get_by_role('button', name='Take one step').wait_for()
            if route==routes[0]:
                print(w,p.evaluate("""()=>performance.getEntriesByType('resource').filter(e=>e.name.split('?')[0].endsWith('.js')).reduce((n,e)=>n+e.decodedBodySize,0)"""),flush=True)
            if (w==1366 and route==routes[0]) or (w==390 and route=='broadcast') or overflow>1:
                p.screenshot(path=out/(('before' if before else 'after')+str(w)+route.split('?')[0]+'.png'))
        p.close()
    browser.close()
server.shutdown()
server.server_close()
print('Issues', issues,flush=True)
assert not issues
