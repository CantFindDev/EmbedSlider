@echo off
echo Killing any leftover processes listening on port 8080...
FOR /F "tokens=5" %%T IN ('netstat -a -n -o ^| findstr :8080') DO (
    taskkill /PID %%T /F
)
echo Done!
pause
