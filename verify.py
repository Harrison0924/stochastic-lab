import importlib.util, subprocess, sys, os
from pathlib import Path
import launcher

failed=[]
skipped=[]
def check(name,cmd,cwd="."):
    ok=subprocess.run(cmd,cwd=cwd).returncode==0
    print("PASS" if ok else "FAIL",name,flush=True)
    if not ok: failed.append(name)
    return ok

def optional(module,name,script):
    if importlib.util.find_spec(module):
        check(name,[sys.executable,script])
    else:
        print("SKIP",name,"missing",module)
        skipped.append(name)

check("Backend",[sys.executable,"backend/manage.py","test","lab","-v","2"])
optional("torx","Torx sampling","backend/smoke.py")
if check("Frontend",["npm.cmd" if os.name=="nt" else "npm","run","build"],"frontend"):
    if not Path("frontend/node_modules/katex").exists():
        skipped.append("KaTeX (MathML fallback active)")
    owned=not launcher.running()
    if owned:
        check("Start",[sys.executable,"launcher.py","start","--quiet"])
    try:
        check("Render",["node","render-test.mjs"],"frontend")
        optional("playwright","Browser","browser_test.py")
    finally:
        if owned and launcher.running(): launcher.stop()
print("Failed:",failed,"Skipped:",skipped)
sys.exit(1 if failed else 0)
