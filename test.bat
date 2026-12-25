@echo off
cd /d "%~dp0"
".venv\Scripts\python.exe" verify.py
if errorlevel 1 (
 echo test failed. See the error above.
 if "%~1"=="" pause
 exit /b 1
)
if "%~1"=="" pause
