"""Exercise Django behind Waitress on loopback with ephemeral synthetic owner headers."""
from pathlib import Path
import os
import secrets
import sys
import tempfile
from threading import Thread
from time import perf_counter

from django.core.management import call_command
from django.core.wsgi import get_wsgi_application
from playwright.sync_api import sync_playwright, expect
from waitress import create_server

sys.path.insert(0,str(Path("backend").resolve()))
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as temp:
    token=secrets.token_urlsafe(48)
    owner=secrets.token_hex(16)
    os.environ.update(DJANGO_SETTINGS_MODULE="settings",LAB_OWNER=owner,LAB_PROXY_TOKEN=token,
                      LAB_TEST_DATABASE=str(Path(temp)/"hosted.sqlite3"),DJANGO_ALLOWED_HOSTS="127.0.0.1")
    app=get_wsgi_application()
    call_command("migrate",verbosity=0)
    call_command("makemigrations","lab",check=True,dry_run=True,verbosity=0)
    from lab.models import Record
    Record.objects.create(name="progress/vectors",data=3)
    server=create_server(app,host="127.0.0.1",port=0,threads=4)
    base=f"http://127.0.0.1:{server.effective_port}/"
    thread=Thread(target=server.run,daemon=True)
    thread.start()
    try:
        with sync_playwright() as pw:
            anon=pw.request.new_context(base_url=base)
            for route in ("","api/v1/weather","api/v1/practice?chapter=compute&part=1","api/v1/learning","api/v1/health"):
                response=anon.get(route)
                assert response.status==403 and 'no-store' in response.headers['cache-control']
            headers={"X-Lab-User":owner,"X-Lab-Token":token}
            assert anon.get('api/v1/learning',headers={**headers,"X-Lab-User":"someone-else"}).status==403
            assert anon.post('api/v1/learning',headers={**headers,"Origin":"https://cross-site.invalid"},
                             data={"id":"compute","event":"visited"}).status==403
            client=pw.request.new_context(base_url=base,extra_http_headers=headers)
            assert client.get('api/v1/learning').json()['events']==[]
            assert client.get('api/v1/progress').json()['vectors']==3
            browser=pw.webkit.launch()
            context=browser.new_context(has_touch=True,viewport=dict(width=1180,height=820))
            def route_local(route):
                r=route.request
                if r.url.startswith(base):
                    route.continue_(headers={**r.headers,**headers})
                else:
                    route.abort()
            context.route('**/*',route_local)
            page=context.new_page()
            start=perf_counter()
            page.goto(base)
            expect(page.locator('main.screen53 h1')).to_have_text('Mathematical foundations')
            print('Cold WebKit opening to first heading in ms',round((perf_counter()-start)*1000))
            page.get_by_label('Toggle curriculum').tap()
            page.get_by_role('dialog',name='Curriculum').get_by_role('link',name='investigate',exact=False).first.tap()
            page.get_by_text('Weather Intelligence Laboratory',exact=True).tap()
            page.get_by_label('Weather investigation').select_option('7')
            for _ in range(2):
                with page.expect_response('**/weather-native',timeout=45000) as result:
                    page.get_by_role('button',name='Check on native CPU').tap()
                report=result.value.json()
                assert result.value.ok and report['engine']=='JAX CPU'
                print('JAX CPU lower+compile, first, repeated median ms',
                      [None if v is None else round(v,4) for v in (report['compileMs'],report['firstMs'],report['repeatedMs'])])
            assert report['compileMs'] is None
            page.get_by_role('button',name='Save forecast').tap()
            expect(page.get_by_text('Saved version 1',exact=True)).to_be_visible()
            assert client.get('api/v1/weather').json()['config']['stage']==7
            assert client.get('api/v1/progress').json()['vectors']==3
            browser.close()
            print('Owner isolation, API origins, existing progress, Waitress, JIT reuse and weather save passed')
    finally:
        server.close()
        thread.join(timeout=3)
