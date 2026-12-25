@echo off
cd /d "%~dp0"
".venv\Scripts\python.exe" launcher.py start %*
if errorlevel 1 (
 echo start failed. See the error above.
 pause
 exit /b 1
)
