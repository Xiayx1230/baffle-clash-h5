@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 提示：请先关闭 Excel/WPS 中的数值表再同步。
echo.
python tools\sync_balance.py
if errorlevel 1 (
  echo.
  echo 失败：请确认已安装 Python 和 openpyxl
  echo   pip install openpyxl
  pause
  exit /b 1
)
echo.
echo 完成。请刷新浏览器。
echo 若表结构要重建：python tools\sync_balance.py --reset
pause
