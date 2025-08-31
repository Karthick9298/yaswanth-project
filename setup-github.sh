#!/bin/bash

# GitHub Setup Instructions for NoteKeeper

echo "🚀 Setting up NoteKeeper for GitHub..."

# Check if we're already in a git repository
if [ -d ".git" ]; then
    echo "Git repository already exists."
else
    echo "Initializing Git repository..."
    git init
fi

# Add all files (gitignore will handle exclusions)
echo "Adding files to Git..."
git add .

# Initial commit
echo "Creating initial commit..."
git commit -m "Initial commit: NoteKeeper application with Spring Boot backend and vanilla JS frontend

- Backend: Spring Boot 3.2.0 with REST API, WebSocket notifications, and H2 database
- Frontend: Modern HTML/CSS/JS with real-time features
- Features: Note CRUD, time-based reminders, search, responsive design
- Java 24 compatible with Mockito/Byte Buddy experimental flag
- Automated start/stop scripts for easy deployment"

echo "✅ Git repository initialized!"
echo ""
echo "📋 Next steps:"
echo "1. Create a new repository on GitHub (https://github.com/new)"
echo "2. Copy the repository URL"
echo "3. Run: git remote add origin <YOUR_REPOSITORY_URL>"
echo "4. Run: git branch -M main"
echo "5. Run: git push -u origin main"
echo ""
echo "🔧 Example commands:"
echo "git remote add origin https://github.com/yourusername/notekeeper-app.git"
echo "git branch -M main"
echo "git push -u origin main"
echo ""
echo "📖 Users can then clone with:"
echo "git clone https://github.com/yourusername/notekeeper-app.git"
echo "cd notekeeper-app"
echo "./start.sh"
