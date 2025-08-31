package com.notekeeper.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.notekeeper.model.Note;
import com.notekeeper.service.NoteService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(NoteController.class)
public class NoteControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private NoteService noteService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    public void testGetAllNotes() throws Exception {
        Note note1 = new Note("Test Note 1", "Content 1", null);
        Note note2 = new Note("Test Note 2", "Content 2", LocalDateTime.now().plusHours(1));
        
        when(noteService.getAllNotes()).thenReturn(Arrays.asList(note1, note2));

        mockMvc.perform(get("/api/notes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].title").value("Test Note 1"))
                .andExpect(jsonPath("$[1].title").value("Test Note 2"));
    }

    @Test
    public void testCreateNote() throws Exception {
        Note note = new Note("New Note", "New Content", LocalDateTime.now().plusHours(2));
        
        when(noteService.saveNote(any(Note.class))).thenReturn(note);

        mockMvc.perform(post("/api/notes")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(note)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("New Note"))
                .andExpect(jsonPath("$.content").value("New Content"));
    }

    @Test
    public void testGetNoteById() throws Exception {
        Note note = new Note("Test Note", "Test Content", null);
        
        when(noteService.getNoteById(1L)).thenReturn(Optional.of(note));

        mockMvc.perform(get("/api/notes/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Test Note"))
                .andExpect(jsonPath("$.content").value("Test Content"));
    }

    @Test
    public void testDeleteNote() throws Exception {
        mockMvc.perform(delete("/api/notes/1"))
                .andExpect(status().isOk());
    }
}
