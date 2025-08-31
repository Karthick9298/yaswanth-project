#!/bin/bash

echo "🚀 Starting NoteKeeper Application..."

# Function to check if port is available
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo "❌ Port $1 is already in use"
        return 1
    else
        echo "✅ Port $1 is available"
        return 0
    fi
}

# Check Java installation
if ! command -v java &> /dev/null; then
    echo "❌ Java is not installed. Please install Java 17 or higher."
    exit 1
fi

# Check Maven installation
if ! command -v mvn &> /dev/null; then
    echo "❌ Maven is not installed. Please install Maven."
    exit 1
fi

# Check ports
check_port 8080 || exit 1
check_port 3000 || exit 1

echo ""
echo "📦 Building and starting backend..."

# Navigate to backend directory and start Spring Boot
cd notekeeper-backend
mvn clean install -q -Dnet.bytebuddy.experimental=true
if [ $? -ne 0 ]; then
    echo "❌ Backend build failed"
    exit 1
fi

# Start backend in background
nohup mvn spring-boot:run -Dnet.bytebuddy.experimental=true > backend.log 2>&1 &
BACKEND_PID=$!
echo "✅ Backend started (PID: $BACKEND_PID) on http://localhost:8080"

# Wait for backend to be ready
echo "⏳ Waiting for backend to start..."
for i in {1..30}; do
    if curl -s http://localhost:8080/api/notes > /dev/null 2>&1; then
        echo "✅ Backend is ready!"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "❌ Backend failed to start within 30 seconds"
        kill $BACKEND_PID 2>/dev/null
        exit 1
    fi
    sleep 1
done

echo ""
echo "🌐 Starting frontend..."

# Navigate to frontend directory and start HTTP server
cd ../notekeeper-frontend

# Try different HTTP servers
if command -v python3 &> /dev/null; then
    echo "✅ Using Python HTTP server"
    nohup python3 -m http.server 3000 > frontend.log 2>&1 &
    FRONTEND_PID=$!
elif command -v python &> /dev/null; then
    echo "✅ Using Python HTTP server"
    nohup python -m http.server 3000 > frontend.log 2>&1 &
    FRONTEND_PID=$!
elif command -v php &> /dev/null; then
    echo "✅ Using PHP HTTP server"
    nohup php -S localhost:3000 > frontend.log 2>&1 &
    FRONTEND_PID=$!
else
    echo "❌ No HTTP server available. Please install Python or PHP."
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

# Wait for frontend to be ready
sleep 2
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend started (PID: $FRONTEND_PID) on http://localhost:3000"
else
    echo "❌ Frontend failed to start"
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit 1
fi

echo ""
echo "🎉 NoteKeeper is now running!"
echo "📱 Frontend: http://localhost:3000"
echo "⚙️  Backend API: http://localhost:8080/api"
echo "🗄️  H2 Console: http://localhost:8080/h2-console"
echo ""
echo "🛑 To stop the application, run: ./stop.sh"
echo ""

# Save PIDs for stop script
echo $BACKEND_PID > .backend.pid
echo $FRONTEND_PID > .frontend.pid

# Open browser if available
if command -v xdg-open &> /dev/null; then
    xdg-open http://localhost:3000
elif command -v open &> /dev/null; then
    open http://localhost:3000
fi

echo "📝 Logs:"
echo "   Backend: notekeeper-backend/backend.log"
echo "   Frontend: notekeeper-frontend/frontend.log"
