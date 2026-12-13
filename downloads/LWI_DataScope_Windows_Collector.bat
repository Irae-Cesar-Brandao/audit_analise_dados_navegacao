@echo off
setlocal EnableExtensions
title LWI DataScope - Windows Collector
color 1F
chcp 65001 >nul

cls
echo ============================================================
echo                  LWI DATASCOPE
echo             WINDOWS COLLECTOR - LWI INFORMATICA
echo ============================================================
echo.
echo Este assistente coleta informacoes tecnicas locais do Windows.
echo Os dados nao sao enviados pela internet.
echo.
echo IMPORTANTE:
echo - Nao coleta historico de navegacao nem conteudo de redes sociais.
echo - Nao classifica automaticamente paginas ou publicacoes.
echo - Execute somente no computador que voce tem autorizacao para analisar.
echo.
pause

echo.
echo Informe a data e o periodo que deseja registrar.
echo Use os formatos indicados.
echo.

set /p AUDIT_DATE=Data da auditoria (AAAA-MM-DD): 
if "%AUDIT_DATE%"=="" (
  echo Data obrigatoria.
  pause
  exit /b 1
)

set /p START_DATE=Inicio do periodo (AAAA-MM-DD): 
if "%START_DATE%"=="" set "START_DATE=%AUDIT_DATE%"

set /p START_TIME=Horario inicial (HH:MM): 
if "%START_TIME%"=="" set "START_TIME=00:00"

set /p END_DATE=Fim do periodo (AAAA-MM-DD): 
if "%END_DATE%"=="" set "END_DATE=%AUDIT_DATE%"

set /p END_TIME=Horario final (HH:MM): 
if "%END_TIME%"=="" set "END_TIME=23:59"

echo.
echo Responsavel pela coleta (opcional):
set /p OPERATOR=Nome ou identificacao: 

echo.
echo A coleta tecnica sera iniciada agora.
echo.

set "SCRIPT=%~dp0LWI_DataScope_Collector.ps1"
if not exist "%SCRIPT%" (
  echo ERRO: O arquivo LWI_DataScope_Collector.ps1 nao foi encontrado.
  echo Mantenha o BAT e o PS1 na mesma pasta.
  pause
  exit /b 2
)

powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT%" -AuditDate "%AUDIT_DATE%" -StartDate "%START_DATE%" -StartTime "%START_TIME%" -EndDate "%END_DATE%" -EndTime "%END_TIME%" -Operator "%OPERATOR%"

echo.
echo ============================================================
echo Coleta finalizada. Verifique a pasta Relatorios_DataScope.
echo ============================================================
pause
endlocal
