"""Render against this checkout with a temporary database, even if port 8000 is busy."""
import os
import subprocess
from learning_server import server, url

try:
    subprocess.run(["node", "render-test.mjs"], cwd="frontend", check=True,
                   env={**os.environ, "LAB_API": url + "api/v1/"})
finally:
    server.shutdown()
    server.server_close()
