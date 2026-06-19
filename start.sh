#!/bin/bash
ROOT="$(cd "$(dirname "$0")" && pwd)"
echo "Starting Librarium..."

# Start backend
cd "$ROOT/backend/LibraryAPI"
dotnet run --urls "http://localhost:5000" &
BACKEND_PID=$!
echo "Backend started (PID $BACKEND_PID) at http://localhost:5000"

# Wait for backend to be ready
sleep 3

# Start frontend
cd "$ROOT/frontend"
npm run dev &
FRONTEND_PID=$!
echo "Frontend started (PID $FRONTEND_PID) at http://localhost:5173"

echo ""
echo "Librarium is running!"
echo "  App:     http://localhost:5173"
echo "  API:     http://localhost:5000"
echo "  Swagger: http://localhost:5000/swagger"
echo ""
echo "Press Ctrl+C to stop both servers."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
