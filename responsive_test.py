"""Run against a local build served with a disposable LAB_TEST_DATABASE."""
import os
from playwright.sync_api import sync_playwright

url = os.getenv("LAB_TEST_URL", "http://127.0.0.1:18764/")
sizes = [(320,568),(390,844),(430,932),(768,1024),(820,1180),(1024,768),(1180,820),(1366,1024),(1440,900)]
# A focused device run uses the same assertions as the nine-size matrix.
if os.getenv("LAB_WIDTHS"):
    selected = {int(v) for v in os.environ["LAB_WIDTHS"].split(",")}
    sizes = [(w, h) for w, h in sizes if w in selected]
    assert selected == {w for w, _ in sizes}, "Unsupported viewport width"
with sync_playwright() as pw:
    engine = os.getenv("LAB_ENGINE", "chromium")
    browser = getattr(pw, engine).launch(channel=os.getenv("LAB_BROWSER") or None)
    for width,height in sizes:
        if width < int(os.getenv("MIN_WIDTH","0")):
            continue
        print(width,flush=True)
        mobile = width <= 1080
        page = browser.new_page(viewport=dict(width=width,height=height),has_touch=mobile)
        page.set_default_timeout(8000)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url+'#/reference')
        menu = page.locator("header button").first
        menu.wait_for()
        if mobile:
            menu.tap()
            page.keyboard.press("Escape")
            page.wait_for_selector(".drawer",state="hidden")
            menu.tap()
            page.touchscreen.tap(width-2,150)
            page.wait_for_selector(".drawer",state="hidden")
            menu.tap()
        else:
            menu.click()
            assert not page.locator("nav").count()
            menu.click()
        chapters = page.locator(".chapter button")
        assert chapters.count()==7
        for chapter in chapters.all():
            if chapter.get_attribute("aria-expanded")=="true":
                chapter.click()
            chapter.click()
            assert chapter.get_attribute("aria-expanded")=="true"
        links = page.locator(".chapter a").evaluate_all("a=>a.map(x=>x.hash)")
        assert len(set(links))==79
        page.locator(".chapter a").last.click()
        page.wait_for_url("**/#/space")
        if mobile:
            page.wait_for_selector(".drawer",state="hidden")
        issues = page.evaluate("""async links=>{
          const $=s=>document.querySelector(s), issues=[]
          const tick=()=>new Promise(resolve=>setTimeout(resolve,15))
          async function visit(hash,action){
            action()
            for(let i=0;i<150;i++){
              await tick()
              if(hash.includes('?activity=') && $('.activity-picker select')?.selectedIndex!==Number(hash.split('=')[1])-1)continue
              if(location.hash===hash && $('nav [aria-current]')?.hash===hash.split('?')[0] && !$('.drawer[open]'))break
            }
            if(location.hash!==hash || $('nav [aria-current]')?.hash!==hash.split('?')[0] || $('.drawer[open]'))throw Error([hash,location.hash,$('nav [aria-current]')?.hash,$('.steps a:last-child')?.href])
            // Route state precedes the lazy component. Playground additionally
            // debounces its native request before rendering the live formula.
            const workshop=hash.split('?')[0].endsWith('-lab')
            if(!workshop){
              for(let n=0;n<1200 && !$('.s53-actions a');n++)await tick()
              $('.s53-actions a').click()
            }
            const ready=workshop?'.vl .math-key':'main .interactive-math .eq'
            for(let n=0;n<1200 && !$(ready);n++)await tick()
            if(!$(ready))throw Error(hash+' missing '+ready)
            if(!workshop){
              for(let n=0;n<1200 && !$('article>button') && !$('main [role=alert]');n++)await tick()
              if(!$('article>button'))issues.push([hash,'run', $('main [role=alert]')?.textContent])
              await tick()
            }
            const math=$('.vl .math-key')||$('.interactive-math .eq')
            if(!math||parseFloat(getComputedStyle(math).fontSize)<16)issues.push([hash,'math'])
            if(document.documentElement.scrollWidth>innerWidth+1)
             issues.push([hash,document.documentElement.scrollWidth,[...document.querySelectorAll('main *, .vl *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,4).map(e=>e.tagName+'.'+e.className)])
          }
          for(const hash of links){
            if($('.drawer')){$('header button').click();await tick()}
            await visit(hash,()=>$('.chapter a[href="'+hash+'"]').click())
            if($('.vl')){
              const count=$('.activity-picker select').length
              for(let i=1;i<=count;i++){
                if(i>1)await new Promise(done=>setTimeout(done,120))
                if(i>1)await visit(hash+'?activity='+i,()=>$('.steps a:last-child').click())
                $('.formula button:last-of-type')?.click()
                await tick()
                if(!$('.live-math .meaning'))issues.push([hash,i,'term'])
              }
            }
            const index=links.indexOf(hash)
            const next=$('.steps a:last-child')
            if(index<links.length-1 && next?.hash!==links[index+1])issues.push([hash,'next',next?.hash])
            if(index>0 && !$('.vl') && $('.steps a:first-child')?.hash.split('?')[0]!==links[index-1])issues.push([hash,'previous'])
          }
          return issues
        }""",links)
        print("issues",ascii(issues),flush=True)
        assert not issues and not errors, (issues,errors)
        page.locator(".steps a").first.click()
        page.wait_for_url("**/#/atmosphere")
        page.go_back()
        page.wait_for_url("**/#/space?view=reference")
        page.go_forward()
        page.wait_for_url("**/#/atmosphere")
        # Immersive lessons use the curriculum drawer at every width.
        menu.click()
        search=page.get_by_label("Search curriculum")
        search.wait_for(state="visible")
        for concept in ["Dot product","Vectors","Probability","Variance","Bayesian inference","Markov chains","Monte Carlo","Gradients","JAX","Torx"]:
            search.fill(concept)
            page.locator("nav [role=status] ~ a").first.wait_for()
        search.fill("Monte Carlo")
        page.locator('nav a[href="#/monte-lab"]').click()
        page.wait_for_url("**/#/monte-lab")
        page.close()
    browser.close()
