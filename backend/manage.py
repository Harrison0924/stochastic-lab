import os,sys
from pathlib import Path
if sys.prefix == sys.base_prefix:
    sys.path.append(str(Path(__file__).resolve().parents[1]/".packages"))
os.environ.setdefault("DJANGO_SETTINGS_MODULE","settings")
from django.core.management import execute_from_command_line
if sys.argv[1:]==["managed"]:
    from django.core.wsgi import get_wsgi_application
    from django.core.servers.basehttp import ThreadedWSGIServer, WSGIRequestHandler
    import json
    application=get_wsgi_application()
    from api import instance
    state=Path(".lab-server.json")
    stop=Path(".stop-"+instance["instance"])
    class LocalServer(ThreadedWSGIServer):
        allow_reuse_address = os.name != "nt"
    with LocalServer(("127.0.0.1",8000),WSGIRequestHandler) as server:
        server.set_app(application)
        server.timeout=.25
        state.write_text(json.dumps(instance))
        try:
            while not stop.exists():
                server.handle_request()
        finally:
            state.unlink(missing_ok=True)
            stop.unlink(missing_ok=True)
elif sys.argv[1:]==["serve"]:
    from django.core.wsgi import get_wsgi_application
    from waitress import serve
    serve(get_wsgi_application(),host="127.0.0.1",port=8000)
else:
    execute_from_command_line(sys.argv)
