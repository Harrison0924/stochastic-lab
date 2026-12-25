"""Manage only the server instance started from this directory."""
import json, os, secrets, subprocess, sys, time, urllib.request, webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
STATE = ROOT / ".lab-server.json"
URL = "http://127.0.0.1:8000"
PY = sys.executable


def running():
    try:
        info = json.loads(STATE.read_text())
        with urllib.request.urlopen(URL + "/api/v1/health", timeout=2) as response:
            return info if json.load(response) == info else None
    except (ValueError, OSError):
        return None


def start():
    info = running()
    if not info:
        import socket
        with socket.socket() as probe:
            if probe.connect_ex(("127.0.0.1",8000))==0:
                raise SystemExit("Port 8000 is occupied by another server. Nothing stopped.")
        subprocess.run([PY, "backend/manage.py", "migrate", "--noinput"], check=True)
        if not Path("frontend/dist/index.html").exists():
            subprocess.run(["node", "node_modules/vite/bin/vite.js", "build"], cwd="frontend", check=True)
        token = secrets.token_hex(16)
        with open("server.log", "a") as log:
            proc = subprocess.Popen([PY, "-u", "backend/manage.py", "managed"],
                env={**os.environ, "LAB_INSTANCE":token}, stdout=log, stderr=log,
                stdin=subprocess.DEVNULL, creationflags=getattr(subprocess,"CREATE_NO_WINDOW",0))
        for _ in range(100):
            if proc.poll() is not None:
                raise SystemExit("Startup failed. Check server.log and port 8000.")
            info = running()
            if info and info["instance"] == token:
                break
            time.sleep(.2)
        else:
            proc.terminate()
            raise SystemExit("Startup timeout. See server.log.")
    print("Ready",URL,info["pid"])
    if "--quiet" not in sys.argv:
        webbrowser.open(URL)


def stop():
    info=running()
    if not info:
        print("No matching managed server. No processes stopped.")
        return
    # The server watches this per-instance file. No external PID is ever killed.
    (ROOT / (".stop-" + info["instance"])).touch()
    for _ in range(60):
        time.sleep(.2)
        if not running():
            print("Stopped",info["pid"])
            return
    raise SystemExit("Server still responding. See server.log.")


if __name__=="__main__":
    {"start":start,"stop":stop}[sys.argv[1]]()
