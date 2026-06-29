@echo off
title AutoPark Frontend Dashboard
cd /d "%~dp0client"
echo Starting Frontend React App...
call npm.cmd install
call npm.cmd run dev
pause
