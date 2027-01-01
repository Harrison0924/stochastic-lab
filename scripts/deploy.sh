#!/usr/bin/env bash
set -Eeuo pipefail
umask 077
app=/srv/stochastic-lab/app
py=/srv/stochastic-lab/venv-phase2/bin/python
db=/var/lib/stochastic-lab/lab.sqlite3
unit=stochastic-lab.service
store=/srv/stochastic-lab/releases
dist=$app/frontend/dist
phase=preflight
stage=
stopped=0
unsafe=0
die(){ echo "Failed at $phase: $*" >&2; exit 1; }
service(){
    # Read the unit's actual environment through stdin, never argv or a shell.
    sudo -u "$account" "$py" -c '
import os,sys
env=dict(x.split(b"=",1) for x in sys.stdin.buffer.read().split(b"\0") if x)
if len(env.get(b"LAB_PROXY_TOKEN",b"").strip())<32 or not env.get(b"LAB_OWNER"):
    sys.exit("Missing protected environment")
env={k:v for k,v in env.items() if not k.startswith((b"NOTIFY_",b"WATCHDOG_",b"LISTEN_"))}
os.execve(sys.argv[1],sys.argv[1:],env)' "$py" "$@" < "$backup/environment"
}
check_live(){
    sudo systemctl is-active --quiet "$unit"
    local main
    main=$(systemctl show -p MainPID --value "$unit")
    [[ $main =~ ^[1-9][0-9]*$ ]] || return 1
    sudo cat "/proc/$main/cmdline" | "$py" -c "$helper" runtime "$py"
    service -c "$helper" verify "$dist"
    sudo nginx -t
}
finish(){
    rc=$?
    trap - EXIT
    set +e
    if ((rc)); then
        echo "Deployment failed at $phase. See private log in $store."
        if ((stopped)); then
            sudo journalctl -u "$unit" -n 60 --no-pager > "$backup/journal"
            if ((unsafe)); then
                echo "Migration boundary crossed. Inspect service and schema before recovery."
            else
                echo "Attempting previous code and assets. Database untouched."
                ( set -e
                  sudo systemctl stop "$unit"
                  (umask 022; git switch --detach --no-overwrite-ignore "$old")
                  if [[ -d $backup/dist ]]; then
                      if [[ -d $dist ]]; then mv "$dist" "$backup/failed-dist"; fi
                      cp -a "$backup/dist" "$dist"
                  fi
                  sudo systemctl start "$unit"
                  check_live
                )
                echo "Recovery exit status $?"
            fi
        fi
    fi
    if [[ $stage == "$store"/stage.* ]]; then rm -rf -- "$stage"; fi
    exit "$rc"
}
run_release(){
    local mode=deploy dry=0
    for arg in "$@"; do
        case $arg in --dry-run) dry=1;; --rollback) mode=rollback;; *) die 'Use --dry-run or rollback.sh';; esac
    done
    [[ $EUID != 0 && -d $app && -x $py && -s $db && -s $dist/index.html && ! -L $dist ]] || die 'Check deploy user, app, venv, database and dist'
    cd "$app"
    for cmd in git sudo npm node flock tar df curl; do command -v "$cmd" >/dev/null || die "Missing $cmd"; done
    [[ -O $store && ! -L $store ]] || die 'Prepare private releases directory'
    chmod 700 "$store"
    exec 9>"$store/lock"
    flock -n 9 || die 'Another deployment is running'
    stamp=$(date -u +%Y%m%dT%H%M%SZ)
    exec > >(tee -a "$store/$stamp.log") 2>&1
    trap finish EXIT
    trap 'exit 130' INT TERM
    helper=$(cat "$(dirname "$(realpath "$script")")/release.py")
    sudo -v
    sudo test -f "$(systemctl show -p FragmentPath --value "$unit")"
    sudo nginx -t
    sudo systemctl is-active --quiet "$unit"
    account=$(systemctl show -p User --value "$unit")
    pid=$(systemctl show -p MainPID --value "$unit")
    [[ -n $account && $account != root && $pid -gt 1 ]] || die 'Check unit user and PID'
    [[ $(git rev-parse --show-toplevel) == "$app" ]] || die 'Wrong checkout'
    status=$(git status --porcelain)
    [[ -z $status ]] || die 'Review local changes first'
    origin=$(git remote get-url origin)
    [[ $origin =~ ^(git@github.com:|https://github.com/)Harrison0924/stochastic-lab(\.git)?$ ]] || die 'Unexpected Git origin'
    old=$(git rev-parse HEAD)
    target=$old
    if [[ $mode == deploy ]]; then
        git fetch origin main
        target=$(git rev-parse FETCH_HEAD)
    fi
    if [[ $mode == deploy && -n ${LAB_RELEASE_SHA:-} ]]; then
        [[ $LAB_RELEASE_SHA =~ ^[0-9a-f]{7,40}$ ]] || die "Supply a Git SHA"
        pinned=$(git rev-parse --verify "$LAB_RELEASE_SHA^{commit}")
        git merge-base --is-ancestor "$pinned" "$target"
        target=$pinned
    fi
    if [[ $mode == rollback ]]; then
        ls -d "$store"/backup-* || die 'No backups'
        prev=$(cat "$store/previous")
        [[ $prev == "$store"/backup-* && -f $prev/complete ]] || die 'Missing verified predecessor'
        target=$(cat "$prev/commit")
        [[ $(cat "$prev/replaced-by") == "$old" ]] || die 'Unexpected current revision'
    else
        git merge-base --is-ancestor "$old" "$target"
    fi
    echo "Current $old, target $target"
    for path in "$store" "$dist" "$(dirname "$db")"; do
        free=$(df -Pk "$path" | awk 'END {print $4}')
        ((free > 1048576 + $(stat -Lc %s "$db")/1024)) || die "Low disk space on $path"
    done
    stage=$(mktemp -d "$store/stage.XXXXXXXX")
    backup=$stage
    sudo cat "/proc/$pid/environ" > "$backup/environment"
    cd "$app/backend"
    service -c "$helper" db "$db"
    check_live
    cd "$app"
    if [[ $mode == deploy && $target == "$old" && -f $store/current && $(cat "$store/current") == "$target" ]]; then
        cmp "$store/index" "$dist/index.html"
        if [[ -f $store/fingerprint ]]; then
            [[ $(cat "$store/fingerprint") == "$("$py" -c "$helper" fingerprint "$dist")" ]] || die 'Published asset drift'
        fi
        (cd "$app/backend"; service -c "$helper" native)
        echo 'Already deployed'; return 0
    fi
    phase=stage
    git archive "$target" | tar -xf - -C "$stage"
    "$py" -m pip check
    "$py" - "$stage" <<'PY'
import importlib.metadata as m,sys,pathlib
root=pathlib.Path(sys.argv[1])
for f in ('requirements.txt','requirements-full.lock'):
    for line in (root/f).read_text().splitlines():
        if '==' not in line: continue
        name,pin=line.split('==')
        if f.endswith('lock') and name not in ('jax','jaxlib','extro-torx'): continue
        if m.version(name)!=pin: sys.exit('Review dependency drift before switching: '+name)
PY
    (cd "$stage/backend"; "$py" manage.py check)
    if [[ $mode == rollback ]]; then
        git diff --quiet "$old" "$target" -- '*/migrations/*' || die 'Schema review required'
        cp -a "$prev/dist" "$stage/frontend/dist"
        if (( !dry )); then
            read -rp "Type ROLLBACK to return to $target and keep current data: " reply
            [[ $reply == ROLLBACK ]] || die 'Cancelled'
        fi
    else
        (cd "$stage/frontend"; umask 022; npm ci --ignore-scripts --no-audit; npm run build)
    fi
    built=$(date -u +%FT%TZ)
    "$py" -c "$helper" bundle "$stage/frontend/dist" >/dev/null
    if ((dry)); then
        (cd "$stage/backend"; "$py" -c "$helper" native)
        echo 'Preflight build passed. No switch.'
        return 0
    fi
    phase=backup
    backup=$store/backup-$stamp
    mkdir "$backup"
    cp "$stage/environment" "$backup/environment"
    echo "$old" > "$backup/commit"
    echo "$target" > "$backup/replaced-by"
    "$py" -m pip freeze > "$backup/packages"
    sudo systemctl cat "$unit" > "$backup/unit"
    git archive -o "$backup/code.tar" "$old"
    cp -a "$dist" "$backup/dist"
    [[ $(git rev-parse HEAD) == "$old" ]] || die 'HEAD changed'
    git diff --exit-code --quiet HEAD
    cd "$app/backend"
    service manage.py migrate --check
    sudo systemctl stop "$unit"
    stopped=1
    tmpdb=$(sudo -u "$account" mktemp "$(dirname "$db")/.release.XXXXXXXX")
    sudo -u "$account" "$py" -c "$helper" snapshot "$db" "$tmpdb"
    sudo cat "$tmpdb" > "$backup/lab.sqlite3"
    sudo -u "$account" unlink "$tmpdb"
    cd "$app"
    phase=switch
    (umask 022; git switch --detach --no-overwrite-ignore "$target")
    cd backend
    service -c "$helper" db "$db"
    service manage.py check
    phase=native
    service -c "$helper" native
    phase=migrations
    if [[ $mode == deploy ]]; then
        service manage.py migrate --plan
        if ! service manage.py migrate --check; then unsafe=1; fi
        service manage.py migrate --noinput
    else
        git diff --quiet "$old" "$target" -- '*/migrations/*' || die 'Schema review required'
        service manage.py migrate --check
    fi
    phase=assets
    if [[ $mode == deploy ]]; then
        version=5.3
        if [[ -f $stage/frontend/Elementary.tsx ]]; then version=5.4-preview; fi
        "$py" -c "$helper" version "$stage/frontend/dist" "$target" "$built" "$version"
    fi
    expected=$("$py" -c "$helper" fingerprint "$stage/frontend/dist")
    chmod -R a+rX "$stage/frontend/dist"
    mv "$dist" "$stage/outgoing"
    mv "$stage/frontend/dist" "$dist"
    phase=restart
    sudo systemctl restart "$unit"
    check_live
    [[ $expected == "$("$py" -c "$helper" fingerprint "$dist")" ]] || die 'Published assets differ from stage'
    code=$(curl -sS --max-time 10 --resolve lab.leventhal.cloud:443:127.0.0.1 -o /dev/null -w '%{http_code}' https://lab.leventhal.cloud/)
    [[ $code =~ ^(401|403|302|303)$ ]] || die 'Unexpected anonymous Nginx response'
    touch "$backup/complete"
    cp "$dist/index.html" "$store/index"
    echo "$expected" > "$store/fingerprint"
    echo "$backup" > "$store/previous"
    echo "$target" > "$store/current"
    stopped=0
    echo "Verified $target at $(date -u +%FT%TZ)"
}
script=$(realpath "$0")
run_release "$@"
