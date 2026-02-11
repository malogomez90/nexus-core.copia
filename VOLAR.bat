@echo off
title Servidor de Aplicacion - CULTURISMO APP
color 0A

echo.
echo ==================================================
echo  Iniciando Servidor de Aplicacion (Backend)... 
echo ==================================================
echo.

REM --- Iniciar el Backend en una nueva ventana con cmd /k para que no se cierre en caso de error ---
REM Asumiendo que el punto de entrada de la aplicación es mcp\main.py

start "Backend: CULTURISMO APP" cmd /k "set PYTHONPATH=.&& .\mcp\venv\Scripts\python.exe -m uvicorn mcp.main:app --reload"

echo.
echo Servidor de Aplicacion iniciado en una nueva ventana.
echo Puedes cerrar esta ventana de control.
echo.
pause
exit