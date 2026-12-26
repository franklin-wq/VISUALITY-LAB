@echo off
setlocal
cd /d "%~dp0backend"
if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo Created backend\.env. Fill in GEMINI_API_KEY and SUPABASE_SECRET_KEY, save, then close Notepad.
  notepad ".env"
)
python check_env.py
if errorlevel 1 (
  echo.
  echo Fix the .env file above, then run start.bat again.
  pause
  exit /b 1
)
echo.
echo Open http://localhost:8000 in your browser. Keep this window open.
python -m uvicorn main:app --port 8000
pause
