@echo off
echo Starting Backend Server on port 8001...
uvicorn backend.main:app --reload --port 8001
pause