# Contributing to NoteKeeper

Thank you for your interest in contributing to NoteKeeper! Here's how you can help:

## Getting Started

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/notekeeper-app.git
   cd notekeeper-app
   ```
3. Run the application using `./start.sh`
4. Make your changes
5. Test thoroughly
6. Submit a pull request

## Development Setup

### Prerequisites
- Java 17+ (tested with Java 24)
- Maven 3.6+
- Git

### Running Tests

```bash
cd notekeeper-backend
export MAVEN_OPTS="-Dnet.bytebuddy.experimental=true"
mvn test
```

## Project Structure

- `notekeeper-backend/` - Spring Boot REST API
- `notekeeper-frontend/` - HTML/CSS/JS frontend
- `start.sh` - Start both services
- `stop.sh` - Stop all services

## Coding Guidelines

### Backend (Java)
- Follow Spring Boot best practices
- Use proper REST conventions
- Add unit tests for new features
- Document API endpoints

### Frontend (JavaScript)
- Use modern ES6+ features
- Keep functions small and focused
- Add comments for complex logic
- Test in multiple browsers

## Pull Request Process

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes
3. Test thoroughly
4. Update README if needed
5. Commit with clear messages
6. Push and create a pull request

## Issues

- Use GitHub Issues to report bugs
- Include reproduction steps
- Provide browser/Java version info
- Label appropriately (bug, feature, enhancement)

## Questions?

Feel free to open an issue for questions or discussions!
