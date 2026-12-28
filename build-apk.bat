@echo off
chcp 65001 >nul
echo ===================================================
echo   ورشة العيتمانية - بناء ملف APK محلياً على ويندوز
echo ===================================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo [خطأ] Node.js غير مثبت. ثبّت Node 22 LTS ثم أعد المحاولة.
  pause
  exit /b 1
)
call npm install --no-audit --no-fund
if errorlevel 1 goto err
call npm run build
if errorlevel 1 goto err
if not exist "android" (
  call npx cap add android
  if errorlevel 1 goto err
)
call npx cap sync android
if errorlevel 1 goto err
cd android
call gradlew.bat assembleDebug
if errorlevel 1 goto err
cd ..
copy /y "android\app\build\outputs\apk\debug\app-debug.apk" "AlOthmaniyah-Workshop-debug.apk" >nul
echo.
echo [تم بنجاح!] الملف الجاهز للمحاكي وللتابلت:
echo   AlOthmaniyah-Workshop-debug.apk
echo اسحبه مباشرة داخل محاكي LDPlayer 9 لتجربته!
pause
exit /b 0
:err
echo.
echo [فشل البناء] تأكد من وجود JDK 21 و Android SDK أو استخدم GitHub Actions السحابي.
pause
exit /b 1
