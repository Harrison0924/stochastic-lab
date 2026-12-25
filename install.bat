@echo off
setlocal
cd /d "%~dp0"
where node >nul || goto fail
where npm.cmd >nul || goto fail
if not exist ".venv\Scripts\python.exe" python -m venv .venv
set "PY=.venv\Scripts\python.exe"
if /i "%~1"=="--frontend" goto frontend
"%PY%" -c "import sys; assert sys.version_info[:2] in [(3,12),(3,13)], 'Use Python 3.12 or 3.13'" || goto fail
node -e "if(parseInt(process.versions.node)<20) process.exit(1)" || goto fail
"%PY%" -m pip install --upgrade pip setuptools wheel || goto fail
"%PY%" -m pip install -r requirements-full.lock || goto fail
"%PY%" -m pip check || goto fail
:frontend
if not exist frontend\package-lock.json (
 call npm.cmd --prefix frontend install --package-lock-only --legacy-peer-deps || goto fail
)
call npm.cmd --prefix frontend ci --legacy-peer-deps || goto fail
call npm.cmd --prefix frontend run build || goto fail
if /i "%~1"=="--frontend" exit /b 0
"%PY%" backend\manage.py migrate --noinput || goto fail
"%PY%" backend\manage.py check || goto fail
"%PY%" -m playwright install chromium || echo Chromium download failed. Browser tests will try installed Microsoft Edge.
"%PY%" backend\smoke.py || goto fail
"%PY%" backend\manage.py test lab.test_native -v 2 || goto fail
echo Installation complete. Run test.bat for verification.
exit /b 0
:fail
echo Installation incomplete. Check Python 3.13, Node 22, npm and the error above.
pause
exit /b 1
