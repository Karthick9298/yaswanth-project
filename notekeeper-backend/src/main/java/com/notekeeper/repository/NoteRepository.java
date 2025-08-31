package com.notekeeper.repository;

import com.notekeeper.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {
    
    @Query("SELECT n FROM Note n WHERE n.reminderTime <= :currentTime AND n.isReminderSent = false")
    List<Note> findNotesForReminder(LocalDateTime currentTime);
    
    List<Note> findByOrderByCreatedAtDesc();
}
