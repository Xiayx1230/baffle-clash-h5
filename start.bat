@echo off
cd /d "%~dp0"

echo.
echo  ========================================
echo   弹珠编队对冲 H5
echo   请保持本窗口开启，勿直接双击 index.html
echo  ========================================
echo.

where powershell >nul 2>&1
if errorlevel 1 goto TRY_PYTHON

echo [1] Starting with PowerShell...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-server.ps1" -Port 5180
if errorlevel 1 goto TRY_PYTHON
goto END

:TRY_PYTHON
echo [2] Trying Python...
where python >nul 2>&1
if errorlevel 1 goto FAIL

start "" "http://127.0.0.1:5180/"
python -m http.server 5180
goto END

:FAIL
echo.
echo [!] Launch failed. Install Python or use PowerShell.
echo.
pause
exit /b 1

:END
echo.
pause
