@echo off
rem Node uygulamasini calistirir; uygulama kapanirsa 3 saniye sonra yeniden baslatir.
rem Windows Zamanlanmis Gorev (SYSTEM, sunucu acilisinda) tarafindan calistirilir.
cd /d %~dp0..
if not exist logs mkdir logs
:dongu
echo [%date% %time%] uygulama baslatiliyor >> logs\app.log
"C:\Program Files\nodejs\node.exe" "%CD%\server.js" >> logs\app.log 2>&1
echo [%date% %time%] uygulama kapandi, 3 sn sonra yeniden baslatilacak >> logs\app.log
ping -n 4 127.0.0.1 > nul
goto dongu
