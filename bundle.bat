@echo off
setlocal

REM Always run at the folder where this .bat is located
cd /d "%~dp0"

set "OUT=src.zip"
set "EXCLUDE=zip-exclude.txt"

REM --- Check exclude file
if not exist "%EXCLUDE%" goto :MISSING_EXCLUDE

REM --- Resolve 7z path (PATH -> ProgramW6432 -> ProgramFiles -> ProgramFiles(x86))
set "SEVENZ="
for %%X in (7z.exe) do set "SEVENZ=%%~$PATH:X"
if defined SEVENZ goto :HAVE_7Z

if exist "%ProgramW6432%\7-Zip\7z.exe" set "SEVENZ=%ProgramW6432%\7-Zip\7z.exe"
if defined SEVENZ goto :HAVE_7Z

if exist "%ProgramFiles%\7-Zip\7z.exe" set "SEVENZ=%ProgramFiles%\7-Zip\7z.exe"
if defined SEVENZ goto :HAVE_7Z

if exist "%ProgramFiles(x86)%\7-Zip\7z.exe" set "SEVENZ=%ProgramFiles(x86)%\7-Zip\7z.exe"
if defined SEVENZ goto :HAVE_7Z

goto :NO_7Z

:HAVE_7Z
if exist "%OUT%" del /f /q "%OUT%" >nul 2>nul

echo [INFO] CWD=%CD%
echo [INFO] Using 7z: "%SEVENZ%"
echo [INFO] Creating "%OUT%" ...

"%SEVENZ%" a -tzip "%OUT%" . "-xr@%EXCLUDE%"
if errorlevel 1 goto :FAIL

echo [OK] Done: %CD%\%OUT%
pause
exit /b 0

:MISSING_EXCLUDE
echo [ERROR] Missing "%EXCLUDE%" in %CD%
echo Put zip-exclude.txt next to bundle.bat (repo root).
pause
exit /b 1

:NO_7Z
echo [ERROR] 7z not found.
echo Install: winget install --id 7zip.7zip -e
pause
exit /b 1

:FAIL
echo [ERROR] 7z failed.
pause
exit /b 1
