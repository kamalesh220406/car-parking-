@echo off
setlocal enabledelayedexpansion
title AutoPark Loader

echo ==========================================
echo       AutoPark System Initializer
echo ==========================================
echo.

rem 1. Check SQLite JDBC Driver
set "JAR_NAME=sqlite-jdbc-3.42.0.0.jar"
set "JAR_URL=https://repo1.maven.org/maven2/org/xerial/sqlite-jdbc/3.42.0.0/sqlite-jdbc-3.42.0.0.jar"

if exist "%JAR_NAME%" (
    echo SQLite JDBC Driver already exists.
    goto check_java
)

echo Downloading SQLite JDBC Driver...
curl.exe -L "%JAR_URL%" -o "%JAR_NAME%" 2>nul
if not exist "%JAR_NAME%" (
    powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $ProgressPreference = 'SilentlyContinue'; Invoke-WebRequest -Uri '%JAR_URL%' -OutFile '%JAR_NAME%' -UseBasicParsing"
)
if not exist "%JAR_NAME%" (
    echo [ERROR] Failed to download SQLite JDBC Driver. Please check your internet connection.
    pause
    exit /b 1
)
echo SQLite JDBC Driver downloaded successfully.

:check_java
echo.
rem 2. Check/Setup Portable JDK
set "LOCAL_JDK_DIR=%~dp0jdk-17"
set "JDK_ZIP=jdk.zip"
set "JDK_URL=https://github.com/adoptium/temurin17-binaries/releases/download/jdk-17.0.10+7/OpenJDK17U-jdk_x64_windows_hotspot_17.0.10_7.zip"

if exist "%LOCAL_JDK_DIR%\bin\javac.exe" (
    echo Portable Java JDK already configured.
    set "PATH=%LOCAL_JDK_DIR%\bin;%PATH%"
    goto compile_app
)

rem Check if system already has javac
javac -version >nul 2>&1
if %errorlevel% equ 0 (
    echo System Java JDK detected.
    goto compile_app
)

if not exist "%JDK_ZIP%" (
    echo Portable Java JDK not found. Downloading JDK 17...
    curl.exe -L "%JDK_URL%" -o "%JDK_ZIP%"
    if errorlevel 1 (
        powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $ProgressPreference = 'SilentlyContinue'; Invoke-WebRequest -Uri '%JDK_URL%' -OutFile '%JDK_ZIP%' -UseBasicParsing"
    )
)

if not exist "%JDK_ZIP%" (
    echo [ERROR] Failed to download JDK zip.
    pause
    exit /b 1
)

echo Extracting JDK zip...
if exist "%~dp0temp_jdk" rmdir /s /q "%~dp0temp_jdk"
powershell -Command "$ProgressPreference = 'SilentlyContinue'; Expand-Archive -Path '%JDK_ZIP%' -DestinationPath '%~dp0temp_jdk' -Force"
if errorlevel 1 (
    echo [ERROR] Failed to extract portable JDK zip.
    pause
    exit /b 1
)

echo Configuring JDK path...
for /d %%d in ("%~dp0temp_jdk\jdk-*") do (
    move "%%d" "%LOCAL_JDK_DIR%" >nul
)

if exist "%JDK_ZIP%" del /f /q "%JDK_ZIP%"
if exist "%~dp0temp_jdk" rmdir /s /q "%~dp0temp_jdk"

set "PATH=%LOCAL_JDK_DIR%\bin;%PATH%"
echo Portable Java JDK set up successfully.

:compile_app
echo.
rem 3. Compile Java Source Files
echo Compiling Java source files...
javac -cp "%JAR_NAME%" DatabaseManager.java ParkingApp.java
if errorlevel 1 (
    echo [ERROR] Compilation failed. Please check the Java files for errors.
    pause
    exit /b 1
)
echo Compilation successful.
echo.

rem 4. Run the Application
echo Starting AutoPark Application...
java -cp ".;%JAR_NAME%" ParkingApp
echo.
pause

