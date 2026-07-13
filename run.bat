@echo off
powershell -NoProfile -Command "$proc = Start-Process python -ArgumentList '-m', 'http.server', '8080', '-d', '\"%~dp0source\"' -PassThru -NoNewWindow; Start-Sleep -Seconds 1; Start-Process 'http://localhost:8080/'; Read-Host 'Press ENTER to close'; $proc.Kill()"
