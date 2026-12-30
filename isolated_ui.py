"""Run the historical touch or responsive suite against only this checkout."""
import os
import runpy
import sys
from learning_server import server, url

try:
    os.environ['LAB_TEST_URL'] = url
    if os.name == 'nt':
        os.environ.setdefault("LAB_BROWSER","msedge")
    for name in sys.argv[1:] or ["touch_test.py", "responsive_test.py"]:
        if name not in {"touch_test.py","responsive_test.py"}:
            raise ValueError("Unknown suite")
        runpy.run_path(name,run_name="__main__")
finally:
    server.shutdown()
    server.server_close()
