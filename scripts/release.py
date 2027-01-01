"""Local release checks. Never print request headers or the service environment."""
import hashlib, json, os, re, sqlite3, sys, time
from contextlib import closing
from pathlib import Path
from urllib.request import Request, build_opener, ProxyHandler, HTTPRedirectHandler
from urllib.error import HTTPError

def snapshot(src, dst):
    with closing(sqlite3.connect(Path(src).as_uri()+'?mode=ro', uri=True)) as a, closing(sqlite3.connect(dst)) as b:
        if Path(dst).exists() and b.execute("pragma page_count").fetchone()[0]:
            raise ValueError("Destination must be empty")
        a.backup(b)
        if b.execute("pragma integrity_check").fetchall()!=[("ok",)]:
            raise ValueError("Invalid backup")

def bundle(root):
    root=Path(root)
    index=(root/'index.html').read_bytes()
    js=re.search(rb'src="(/assets/[\w.-]+\.js)"',index)
    if not js:
        raise ValueError("No Vite entry")
    path=js[1].decode()
    for item in re.findall(rb'(?:href|src)="(/assets/[\w.-]+)"',index):
        if not (root/item.decode()[1:]).stat().st_size:
            raise ValueError("Empty asset")
    return index,path,(root/path[1:]).read_bytes()

def fingerprint(root):
    index,path,entry=bundle(root)
    version=Path(root)/'assets/version.json'
    return hashlib.sha256(index + b'\0' + entry + b'\0' +
                          (version.read_bytes() if version.exists() else b'')).hexdigest()

def runtime(python, raw):
    # Compare bin directories before resolving any interpreter symlinks.
    exe=Path(os.fsdecode(raw.split(b'\0',1)[0]))
    if (not exe.is_absolute() or not re.fullmatch(r'python(?:3(?:\.\d+)?)?',exe.name)
            or not exe.parent.samefile(Path(python).parent) or not exe.samefile(python)):
        raise SystemExit("Cannot confirm phase2 interpreter from service MainPID")

def native():
    os.environ.setdefault("DJANGO_SETTINGS_MODULE","settings")
    import django
    django.setup()
    import readiness
    for name in readiness.names:
        result=readiness.exercise(name,lambda _:None)
        if name=='Torx' and not 0 < result['ones'] < result['draws']:
            raise ArithmeticError("Degenerate Torx draws")
        print(name,"execution passed")

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args):
        return None

def verify(root):
    index,path,js=bundle(root)
    client=build_opener(ProxyHandler({}),NoRedirect())
    def read(route,auth=True):
        h={'Host':'lab.leventhal.cloud'}
        if auth:
            h.update({'X-Lab-Token':os.environ['LAB_PROXY_TOKEN'],'X-Lab-User':os.environ['LAB_OWNER']})
        with client.open(Request('http://127.0.0.1:8000'+route,headers=h),timeout=4) as resp:
            return resp.read()
    version=Path(root)/'assets/version.json'
    for _ in range(20):
        try:
            if json.loads(read('/api/v1/health'))['pid'] and read('/')==index and read(path)==js:
                if version.exists() and read('/assets/version.json')!=version.read_bytes():
                    raise SystemExit("Served build record differs from disk")
                try:
                    read('/',False)
                except HTTPError as e:
                    if e.code==403:
                        print('Verified protected backend',path,hashlib.sha256(js).hexdigest())
                        return
                raise SystemExit('Anonymous request was not denied')
        except (OSError,ValueError,KeyError):
            pass
        time.sleep(1)
    raise SystemExit('Health or bundle mismatch')

if __name__=='__main__':
    action,*args=sys.argv[1:]
    if action=='runtime':
        runtime(args[0],sys.stdin.buffer.read())
    elif action=='native':
        native()
    elif action=='fingerprint':
        print(fingerprint(*args))
    elif action=='db':
        sys.path.insert(0,os.getcwd())
        import settings
        if not os.path.samefile(settings.DATABASES['default']['NAME'],args[0]):
            raise SystemExit('Database binding mismatch')
    elif action=='version':
        root,rev,built,version=args
        bundle(root)
        record=dict(version=version,commit=rev,built=built,deployed=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()))
        (Path(root)/'assets/version.json').write_text(json.dumps(record))
    else:
        {'snapshot':snapshot,'verify':verify,'bundle':bundle}[action](*args)
