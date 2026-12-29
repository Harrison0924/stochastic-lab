"""Run from the repository root after building frontend/dist."""
import os
import sys
from tempfile import TemporaryDirectory
from threading import Thread
from pathlib import Path
from wsgiref.simple_server import make_server, WSGIRequestHandler
from django.core.wsgi import get_wsgi_application
from django.core.management import call_command
from playwright.sync_api import sync_playwright, expect

class Quiet(WSGIRequestHandler):
    def log_message(self,*args):
        pass

sys.path.insert(0,str(Path("backend").resolve()))
tmp = TemporaryDirectory(ignore_cleanup_errors=True)
os.environ.update(DJANGO_SETTINGS_MODULE="settings",LAB_TEST_DATABASE=str(Path(tmp.name)/"test.sqlite3"),
                  LAB_PROXY_TOKEN="",LAB_OWNER="",DJANGO_ALLOWED_HOSTS="127.0.0.1")
application=get_wsgi_application()
call_command("migrate",verbosity=0)
server=make_server("127.0.0.1",0,application,handler_class=Quiet)
Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/"
