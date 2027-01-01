import importlib.util, subprocess, sys, os
from pathlib import Path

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
    # A pre-existing launcher on 8000 may be serving a different checkout.
    check("Render",[sys.executable,"render_local.py"])
    optional("playwright","Browser","browser_test.py")
    if "--preview" in sys.argv:
        os.environ["PYTHON"]=sys.executable
        for name in ("array","curriculum","station","equipment","trials","forecast","pathway","studio","instruction","elementary"):
            check(name,["node",name+"-test.mjs"],"frontend")
        for script in ("release_test","hosted_preview_test","academy_test","preview_review","journey_browser_test",
                       "equipment_browser_test","station_browser_test","mastery_browser_test",
                       "challenge_browser_test","challenge_catalog_test","adaptive_browser_test","transfer_browser_test","studio_browser_test",
                       "foundations_browser_test","reference_feedback_test","instruction_browser_test","elementary_browser_test","quality_browser_test",
                       "compute_browser_test","workshop_reason_test","explore_browser_test","weather_browser_test"):
            optional("playwright",script,script+".py")
        optional("torx","Studio code examples","studio_code_test.py")
        if os.name=="nt":
            optional("playwright","Touch and responsive","isolated_ui.py")
print("Failed:",failed,"Skipped:",skipped)
sys.exit(1 if failed else 0)
