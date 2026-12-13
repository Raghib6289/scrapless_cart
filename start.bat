@echo off
title SCRAPLESS-CART Full-Stack Server
cd /d "%~dp0"
echo ========================================================
echo   Building React client and starting SCRAPLESS-CART
echo   URL: http://localhost:5000
echo ========================================================
call npm run build
start http://localhost:5000
call npm start
pause
