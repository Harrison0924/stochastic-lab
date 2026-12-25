import subprocess,sys,os
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
def manage(*args):
    subprocess.run([sys.executable,"backend/manage.py",*args],check=True)
try:
    manage("migrate","--noinput")
    if not Path("frontend/dist/index.html").exists() or "--build" in sys.argv:
        subprocess.run(["node","node_modules/vite/bin/vite.js","build"],cwd="frontend",check=True)
    manage(*(["serve"] if "--serve" in sys.argv else ["runserver","127.0.0.1:8000","--noreload"]))
except KeyboardInterrupt: pass
