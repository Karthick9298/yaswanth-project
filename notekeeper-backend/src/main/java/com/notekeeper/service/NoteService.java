package com.notekeeper.service;

import com.notekeeper.model.Note;
import com.notekeeper.repository.NoteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class NoteService {
    
    @Autowired
    private NoteRepository noteRepository;
    
    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    
    public List<Note> getAllNotes() {
        return noteRepository.findByOrderByCreatedAtDesc();
    }
    
    public Optional<Note> getNoteById(Long id) {
        return noteRepository.findById(id);
    }
    
    public Note saveNote(Note note) {
        return noteRepository.save(note);
    }
    
    public void deleteNote(Long id) {
        noteRepository.deleteById(id);
    }
    
    public Note updateNote(Long id, Note updatedNote) {
        return noteRepository.findById(id)
                .map(note -> {
                    note.setTitle(updatedNote.getTitle());
                    note.setContent(updatedNote.getContent());
                    note.setReminderTime(updatedNote.getReminderTime());
                    note.setReminderSent(false); // Reset reminder status when updated
                    return noteRepository.save(note);
                })
                .orElseThrow(() -> new RuntimeException("Note not found with id: " + id));
    }
    
    @Scheduled(fixedRate = 60000) // Check every minute
    public void checkForReminders() {
        LocalDateTime now = LocalDateTime.now();
        List<Note> notesToRemind = noteRepository.findNotesForReminder(now);
        
        for (Note note : notesToRemind) {
            sendNotification(note);
            note.setReminderSent(true);
            noteRepository.save(note);
        }
    }
    
    private void sendNotification(Note note) {
        NotificationMessage notification = new NotificationMessage(
                note.getId(),
                note.getTitle(),
                note.getContent(),
                "Reminder: " + note.getTitle(),
                LocalDateTime.now()
        );
        
        // Send notification via WebSocket
        messagingTemplate.convertAndSend("/topic/notifications", notification);
        
        // Log the notification (you can implement email/SMS here)
        System.out.println("Notification sent for note: " + note.getTitle() + " at " + LocalDateTime.now());
    }
    
    public static class NotificationMessage {
        private Long noteId;
        private String title;
        private String content;
        private String message;
        private LocalDateTime timestamp;
        
        public NotificationMessage(Long noteId, String title, String content, String message, LocalDateTime timestamp) {
            this.noteId = noteId;
            this.title = title;
            this.content = content;
            this.message = message;
            this.timestamp = timestamp;
        }
        
        // Getters
        public Long getNoteId() { return noteId; }
        public String getTitle() { return title; }
        public String getContent() { return content; }
        public String getMessage() { return message; }
        public LocalDateTime getTimestamp() { return timestamp; }
    }
}
