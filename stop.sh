#!/bin/bash

echo "🛑 Stopping NoteKeeper Application..."

# Function to stop process by PID file
stop_process() {
    local pid_file=$1
    local service_name=$2
    
    if [ -f "$pid_file" ]; then
        local pid=$(cat "$pid_file")
        if ps -p $pid > /dev/null 2>&1; then
            echo "🛑 Stopping $service_name (PID: $pid)..."
            kill $pid
            sleep 2
            
            # Force kill if still running
            if ps -p $pid > /dev/null 2>&1; then
                echo "⚠️  Force killing $service_name..."
                kill -9 $pid
            fi
            echo "✅ $service_name stopped"
        else
            echo "ℹ️  $service_name was not running"
        fi
        rm -f "$pid_file"
    else
        echo "ℹ️  No PID file found for $service_name"
    fi
}

# Stop backend
stop_process ".backend.pid" "Backend"

# Stop frontend
stop_process ".frontend.pid" "Frontend"

# Alternative method - kill by port
echo ""
echo "🔍 Checking for any remaining processes..."

# Kill processes on port 8080
if lsof -ti:8080 > /dev/null 2>&1; then
    echo "🛑 Killing remaining processes on port 8080..."
    lsof -ti:8080 | xargs kill -9 2>/dev/null
fi

# Kill processes on port 3000
if lsof -ti:3000 > /dev/null 2>&1; then
    echo "🛑 Killing remaining processes on port 3000..."
    lsof -ti:3000 | xargs kill -9 2>/dev/null
fi

# Clean up log files (optional)
read -p "🗑️  Remove log files? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    rm -f notekeeper-backend/backend.log
    rm -f notekeeper-frontend/frontend.log
    echo "✅ Log files removed"
fi

echo ""
echo "✅ NoteKeeper application stopped successfully!"
