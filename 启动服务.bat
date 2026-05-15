@echo off
chcp 65001 >nul
title 结义口号录音 - 一键启动

echo ========================================
echo    结义口号录音管理系统 - 一键启动
echo ========================================
echo.

cd /d "%~dp0"

:: 1. 启动后端（含内嵌前端）
echo [1/2] 启动后端服务...
start "后端服务" /B python backend\app.py
timeout /t 3 /nobreak >nul

:: 2. 启动内网穿透
echo [2/2] 启动内网穿透...
echo.
echo   注意：你需要先完成以下配置:
echo.
echo   方案A（推荐 - ngrok，稳定）:
echo   1. 打开 https://ngrok.com/signup 注册免费账号
echo   2. 登录后在 Getting Started 页面复制你的 authtoken
echo   3. 打开命令行执行: ngrok config add-authtoken 你的token
echo   4. 把下面这行的 ngrok 改成你的实际路径
echo.
echo   方案B（无需注册，但不稳定）:
echo   直接运行下面的 serveo 命令
echo.

:: === 方案A: ngrok（取消注释并填入你的 ngrok 路径） ===
:: ngrok http 8900

:: === 方案B: serveo（免费无需注册，但可能不稳定） ===
ssh -o StrictHostKeyChecking=no -R 80:localhost:8900 serveo.net

pause
