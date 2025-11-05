@echo off
echo Starting SlotSwapper Frontend...
echo.
cd /d "C:\Users\Shruti Gugilwar\Desktop\Projects\servicehire\frontend"
echo Installing dependencies (if needed)...
call npm install
echo.
echo Starting React development server...
call npm start
pause
