@echo off
title JCDPROGRAMERPAY Launcher
echo =======================================================
echo     INICIANDO JCDPROGRAMERPAY (NODE.JS + EXPRESS)
echo =======================================================
echo.

if not exist "backend\node_modules" (
  echo Instalando dependencias del backend...
  cd backend
  call npm install
  cd ..
  echo.
)

echo Iniciando servidor (API + Frontend)...
start "JCDPROGRAMERPAY.Server" cmd /k "cd backend && npm run dev"

echo.
echo =======================================================
echo   PROCESO LANZADO CON EXITO
echo   - App UI:  http://localhost:5000
echo   - API:     http://localhost:5000/api/v1/payments
echo =======================================================
echo.
pause
