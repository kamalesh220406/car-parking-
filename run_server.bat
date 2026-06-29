@echo off
title AutoPark Backend Server
cd /d "%~dp0server"
echo Starting Backend Server...
call npm.cmd install
node index.js
pause
