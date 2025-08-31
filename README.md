# NoteKeeper Application

A modern note-taking application with time-based reminders and notifications.

## Features

- ✨ Create, edit, and delete notes
- ⏰ Set time-based reminders for notes
- 🔔 Real-time notifications via WebSocket
- 🔍 Search through your notes
- 📱 Responsive design for mobile and desktop
- 💾 Data persistence with H2 database
- 🎨 Modern, beautiful UI with animations

## Technology Stack

### Backend
- **Spring Boot 3.2.0** - Java framework
- **Spring Data JPA** - Data persistence
- **H2 Database** - In-memory database
- **WebSocket** - Real-time notifications
- **Maven** - Build tool

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling with modern features
- **Vanilla JavaScript** - Interactivity
- **WebSocket (STOMP)** - Real-time communication
- **Font Awesome** - Icons

## Project Structure

```
notekeeper/
├── notekeeper-backend/
│   ├── src/main/java/com/notekeeper/
│   │   ├── NotekeeperApplication.java
│   │   ├── model/
│   │   │   └── Note.java
│   │   ├── repository/
│   │   │   └── NoteRepository.java
│   │   ├── service/
│   │   │   └── NoteService.java
│   │   ├── controller/
│   │   │   └── NoteController.java
│   │   └── config/
│   │       └── WebSocketConfig.java
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
└── notekeeper-frontend/
    ├── index.html
    ├── styles.css
    └── script.js
```

## How to Run

### Prerequisites
- Java 17 or higher (tested with Java 24)
- Maven 3.6+
- Modern web browser

### Quick Start (Recommended)

The easiest way to run the application is using the provided scripts:

```bash
# Clone the repository
git clone <your-repository-url>
cd notekeeper-app

# Start both backend and frontend
./start.sh
```

This will:
- Build and start the backend on `http://localhost:8080`
- Start the frontend on `http://localhost:3000`
- Automatically handle Java 24 compatibility issues

To stop the application:
```bash
./stop.sh
```

### Manual Setup

#### Backend Setup

1. Navigate to the backend directory:
```bash
cd notekeeper-backend
```

2. Install dependencies and run:
```bash
# For Java 24, add experimental flag for Mockito/Byte Buddy compatibility
export MAVEN_OPTS="-Dnet.bytebuddy.experimental=true"
mvn clean install
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

#### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd notekeeper-frontend
```

2. Serve the files using a simple HTTP server:

**Option 1: Using Python 3**
```bash
python -m http.server 3000
```

**Option 2: Using Node.js (if you have it)**
```bash
npx http-server -p 3000
```

**Option 3: Using PHP (if you have it)**
```bash
php -S localhost:3000
```

The frontend will be available at `http://localhost:3000`

### Database Access (Optional)
- H2 Console: `http://localhost:8080/h2-console`
- JDBC URL: `jdbc:h2:mem:notekeeper`
- Username: `sa`
- Password: `password`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notes` | Get all notes |
| GET | `/api/notes/{id}` | Get note by ID |
| POST | `/api/notes` | Create new note |
| PUT | `/api/notes/{id}` | Update note |
| DELETE | `/api/notes/{id}` | Delete note |

## Usage

1. **Create a Note**: Click "Add New Note" button
2. **Set Reminder**: Choose a date and time for the reminder
3. **Get Notified**: When the time comes, you'll receive:
   - Browser notification (if permissions granted)
   - In-app notification with sound
   - WebSocket real-time alert

4. **Manage Notes**: Edit or delete notes using the action buttons
5. **Search**: Use the search bar to find specific notes

## Features in Detail

### Reminders
- Set future date/time for any note
- Automatic notification when time arrives
- Visual indicators for notes with active reminders
- Overdue reminders highlighted in red

### Real-time Notifications
- WebSocket connection for instant alerts
- Browser notifications (with permission)
- Audio notification sound
- Persistent in-app notifications

### Search
- Real-time search through note titles and content
- Case-insensitive matching
- Instant results as you type

## Customization

### Backend Configuration
Edit `application.properties` to customize:
- Server port
- Database settings
- Logging levels

### Frontend Styling
Modify `styles.css` to change:
- Colors and themes
- Layout and spacing
- Animations and transitions

## Browser Compatibility

- Chrome/Edge 88+
- Firefox 85+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Troubleshooting

### Common Issues

1. **CORS Errors**: Make sure backend is running on port 8080
2. **WebSocket Connection Failed**: Check if backend is accessible
3. **Notifications Not Working**: Grant browser notification permissions
4. **Port Already in Use**: Change ports in configuration

### Java 24 Compatibility

If you're using Java 24, you might encounter Mockito/Byte Buddy compatibility issues during tests. The provided `start.sh` script handles this automatically, but for manual builds, use:

```bash
export MAVEN_OPTS="-Dnet.bytebuddy.experimental=true"
mvn clean install
```

Or run tests with:
```bash
mvn test -Dnet.bytebuddy.experimental=true
```

### Checking Logs
- Backend logs appear in the terminal running Spring Boot
- Frontend logs available in browser console (F12)
- Log files: `backend.log` and `frontend.log` (gitignored)

## Future Enhancements

- User authentication and authorization
- Note categories and tags
- Rich text editor
- Export/import functionality
- Email/SMS notifications
- Dark mode theme
- Mobile app (React Native/Flutter)
