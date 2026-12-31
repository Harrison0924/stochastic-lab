"""Run from the repository root after building frontend/dist."""
import os
import sys
from tempfile import TemporaryDirectory
from threading import Thread
from pathlib import Path
from wsgiref.simple_server import make_server, WSGIRequestHandler, WSGIServer
from django.core.wsgi import get_wsgi_application
from django.core.management import call_command

# The isolated server is also used for non-browser rendering checks.
def __getattr__(name):
    if name in ("sync_playwright", "expect"):
        from playwright import sync_api
        return getattr(sync_api, name)
    raise AttributeError(name)

# WebKit opens parallel requests for the lazy lesson chunks and fonts.
# Keep SQLite work single-threaded but queue the whole initial burst.
class Preview(WSGIServer):
    request_queue_size = 64

class Quiet(WSGIRequestHandler):
    def log_message(self,*args):
        pass

sys.path.insert(0,str(Path("backend").resolve()))
tmp = TemporaryDirectory(ignore_cleanup_errors=True)
os.environ.update(DJANGO_SETTINGS_MODULE="settings",LAB_TEST_DATABASE=str(Path(tmp.name)/"test.sqlite3"),
                  LAB_PROXY_TOKEN="",LAB_OWNER="",DJANGO_ALLOWED_HOSTS="127.0.0.1")
application=get_wsgi_application()
call_command("migrate",verbosity=0)
server=make_server("127.0.0.1",0,application,server_class=Preview,handler_class=Quiet)
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
