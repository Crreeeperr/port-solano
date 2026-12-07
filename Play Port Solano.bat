@echo off
rem Opens Port Solano in its own borderless fullscreen window (no tabs, no address bar).
setlocal
set "GAME=%~dp0Port Solano 2.html"
set "URL=file:///%GAME:\=/%"

where msedge >nul 2>nul && (start "" msedge --app="%URL%" --start-fullscreen --autoplay-policy=no-user-gesture-required & exit /b)
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app="%URL%" --start-fullscreen --autoplay-policy=no-user-gesture-required & exit /b)
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --app="%URL%" --start-fullscreen --autoplay-policy=no-user-gesture-required & exit /b)
start "" "%GAME%"
