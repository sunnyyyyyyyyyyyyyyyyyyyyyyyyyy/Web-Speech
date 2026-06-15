@echo off
chcp 65001 >nul
title 语音工坊 - 启动中...

echo ==========================================
echo        语音工坊 VoiceForge
echo ==========================================
echo.
echo 正在启动服务器...
echo.

REM 启动 Vite 开发服务器（后台运行）
start /b npm run dev >nul 2>&1

echo 等待服务器就绪...
timeout /t 3 /nobreak >nul

REM 用 Edge 浏览器打开
start msedge http://localhost:5173

echo.
echo ==========================================
echo 服务器已启动！
echo 访问地址：http://localhost:5173
echo ==========================================
echo.
echo 按任意键停止服务器并退出...
pause >nul

REM 停止服务器
taskkill /f /im node.exe >nul 2>&1
echo 服务器已停止。
