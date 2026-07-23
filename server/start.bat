@echo off
echo ========================================
echo   诂论 Gulun — 诗词社区服务器
echo ========================================
echo.
cd /d "%~dp0"
if not exist "node_modules" (
    echo [1/2] 正在安装依赖...
    call npm install
    echo.
)
echo [2/2] 启动服务器...
echo.
node server.js
pause
