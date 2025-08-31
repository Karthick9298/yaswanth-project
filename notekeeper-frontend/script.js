// Configuration
const API_BASE_URL = 'http://localhost:8080/api';
const WS_URL = 'http://localhost:8080/ws';

// Global variables
let stompClient = null;
let notes = [];
let editingNoteId = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadNotes();
    connectWebSocket();
    setupFormHandler();
    requestNotificationPermission();
});

// WebSocket Connection
function connectWebSocket() {
    const socket = new SockJS(WS_URL);
    stompClient = Stomp.over(socket);
    
    stompClient.connect({}, function(frame) {
        console.log('Connected: ' + frame);
        
        // Subscribe to notifications
        stompClient.subscribe('/topic/notifications', function(notification) {
            const notificationData = JSON.parse(notification.body);
            showNotification(notificationData);
            playNotificationSound();
        });
    }, function(error) {
        console.error('WebSocket connection error:', error);
        // Retry connection after 5 seconds
        setTimeout(connectWebSocket, 5000);
    });
}

// Request notification permission
function requestNotificationPermission() {
    if ('Notification' in window) {
        Notification.requestPermission();
    }
}

// API Functions
async function apiCall(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
        headers: {
            'Content-Type': 'application/json',
        },
        ...options
    };
    
    try {
        const response = await fetch(url, config);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error('API call failed:', error);
        showError('Failed to communicate with server. Please try again.');
        throw error;
    }
}

async function loadNotes() {
    try {
        notes = await apiCall('/notes');
        renderNotes();
        updateStats();
    } catch (error) {
        console.error('Failed to load notes:', error);
    }
}

async function createNote(noteData) {
    try {
        const newNote = await apiCall('/notes', {
            method: 'POST',
            body: JSON.stringify(noteData)
        });
        notes.unshift(newNote);
        renderNotes();
        updateStats();
        showSuccess('Note created successfully!');
        return newNote;
    } catch (error) {
        console.error('Failed to create note:', error);
        throw error;
    }
}

async function updateNote(id, noteData) {
    try {
        const updatedNote = await apiCall(`/notes/${id}`, {
            method: 'PUT',
            body: JSON.stringify(noteData)
        });
        const index = notes.findIndex(note => note.id === id);
        if (index !== -1) {
            notes[index] = updatedNote;
        }
        renderNotes();
        updateStats();
        showSuccess('Note updated successfully!');
        return updatedNote;
    } catch (error) {
        console.error('Failed to update note:', error);
        throw error;
    }
}

async function deleteNote(id) {
    try {
        await apiCall(`/notes/${id}`, {
            method: 'DELETE'
        });
        notes = notes.filter(note => note.id !== id);
        renderNotes();
        updateStats();
        showSuccess('Note deleted successfully!');
    } catch (error) {
        console.error('Failed to delete note:', error);
        throw error;
    }
}

// UI Functions
function renderNotes() {
    const notesGrid = document.getElementById('notesGrid');
    
    if (notes.length === 0) {
        notesGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-sticky-note"></i>
                <h3>No notes yet</h3>
                <p>Create your first note to get started!</p>
            </div>
        `;
        return;
    }
    
    notesGrid.innerHTML = notes.map(note => createNoteCard(note)).join('');
}

function createNoteCard(note) {
    const hasReminder = note.reminderTime;
    const reminderDate = hasReminder ? new Date(note.reminderTime) : null;
    const createdDate = new Date(note.createdAt);
    const now = new Date();
    const isOverdue = reminderDate && reminderDate < now && !note.reminderSent;
    
    return `
        <div class="note-card ${hasReminder ? 'has-reminder' : ''}">
            <div class="note-header">
                <h3 class="note-title">${escapeHtml(note.title)}</h3>
                <div class="note-actions">
                    <button class="edit-btn" onclick="editNote(${note.id})" title="Edit Note">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-btn" onclick="confirmDeleteNote(${note.id})" title="Delete Note">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            
            <div class="note-content">
                ${escapeHtml(note.content || '')}
            </div>
            
            <div class="note-footer">
                <small>Created: ${formatDate(createdDate)}</small>
                ${hasReminder ? `
                    <div class="reminder-info ${isOverdue ? 'overdue' : ''}">
                        <i class="fas fa-bell"></i>
                        ${formatDateTime(reminderDate)}
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

function updateStats() {
    document.getElementById('totalNotes').textContent = notes.length;
    const activeReminders = notes.filter(note => 
        note.reminderTime && !note.reminderSent && new Date(note.reminderTime) > new Date()
    ).length;
    document.getElementById('activeReminders').textContent = activeReminders;
}

// Modal Functions
function showAddNoteModal() {
    editingNoteId = null;
    document.getElementById('modalTitle').textContent = 'Add New Note';
    document.getElementById('noteForm').reset();
    document.getElementById('noteId').value = '';
    document.getElementById('noteModal').style.display = 'block';
    document.getElementById('noteTitle').focus();
}

function editNote(id) {
    const note = notes.find(n => n.id === id);
    if (!note) return;
    
    editingNoteId = id;
    document.getElementById('modalTitle').textContent = 'Edit Note';
    document.getElementById('noteId').value = note.id;
    document.getElementById('noteTitle').value = note.title;
    document.getElementById('noteContent').value = note.content || '';
    
    if (note.reminderTime) {
        // Convert to local datetime format
        const date = new Date(note.reminderTime);
        const localDateTime = new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
        document.getElementById('reminderTime').value = localDateTime;
    } else {
        document.getElementById('reminderTime').value = '';
    }
    
    document.getElementById('noteModal').style.display = 'block';
    document.getElementById('noteTitle').focus();
}

function closeNoteModal() {
    document.getElementById('noteModal').style.display = 'none';
    editingNoteId = null;
}

function confirmDeleteNote(id) {
    const note = notes.find(n => n.id === id);
    if (!note) return;
    
    if (confirm(`Are you sure you want to delete "${note.title}"?`)) {
        deleteNote(id);
    }
}

// Form Handler
function setupFormHandler() {
    document.getElementById('noteForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const title = document.getElementById('noteTitle').value.trim();
        const content = document.getElementById('noteContent').value.trim();
        const reminderTime = document.getElementById('reminderTime').value;
        
        if (!title) {
            showError('Please enter a title for your note.');
            return;
        }
        
        const noteData = {
            title,
            content,
            reminderTime: reminderTime ? new Date(reminderTime).toISOString() : null
        };
        
        try {
            if (editingNoteId) {
                await updateNote(editingNoteId, noteData);
            } else {
                await createNote(noteData);
            }
            closeNoteModal();
        } catch (error) {
            // Error is already handled in the API call
        }
    });
}

// Search Function
function searchNotes() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const filteredNotes = notes.filter(note => 
        note.title.toLowerCase().includes(query) ||
        (note.content && note.content.toLowerCase().includes(query))
    );
    
    const notesGrid = document.getElementById('notesGrid');
    if (filteredNotes.length === 0 && query) {
        notesGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <h3>No notes found</h3>
                <p>Try adjusting your search terms.</p>
            </div>
        `;
    } else {
        notesGrid.innerHTML = filteredNotes.map(note => createNoteCard(note)).join('');
    }
}

// Notification Functions
function showNotification(notificationData) {
    // Browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`Reminder: ${notificationData.title}`, {
            body: notificationData.content || 'Your scheduled note reminder',
            icon: '/favicon.ico'
        });
    }
    
    // In-app notification
    const container = document.getElementById('notificationContainer');
    const notificationEl = document.createElement('div');
    notificationEl.className = 'notification alarm';
    notificationEl.innerHTML = `
        <div class="notification-header">
            <div class="notification-title">
                <i class="fas fa-bell"></i> Reminder: ${escapeHtml(notificationData.title)}
            </div>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
        <div class="notification-content">
            ${escapeHtml(notificationData.content || 'Your scheduled note reminder')}
        </div>
        <div class="notification-time">
            ${formatDateTime(new Date())}
        </div>
    `;
    
    container.appendChild(notificationEl);
    
    // Auto-remove after 10 seconds
    setTimeout(() => {
        if (notificationEl.parentElement) {
            notificationEl.remove();
        }
    }, 10000);
    
    // Reload notes to update reminder status
    setTimeout(loadNotes, 1000);
}

function playNotificationSound() {
    // Create audio context for notification sound
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
        console.log('Could not play notification sound:', error);
    }
}

function showSuccess(message) {
    showToast(message, 'success');
}

function showError(message) {
    showToast(message, 'error');
}

function showToast(message, type = 'info') {
    const container = document.getElementById('notificationContainer');
    const toast = document.createElement('div');
    toast.className = `notification ${type}`;
    toast.innerHTML = `
        <div class="notification-header">
            <div class="notification-title">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                ${type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Info'}
            </div>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
        <div class="notification-content">${escapeHtml(message)}</div>
    `;
    
    container.appendChild(toast);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

// Utility Functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(date) {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    }).format(date);
}

function formatDateTime(date) {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date);
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('noteModal');
    if (event.target === modal) {
        closeNoteModal();
    }
}

// Handle keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Escape key to close modal
    if (e.key === 'Escape') {
        closeNoteModal();
    }
    
    // Ctrl+N or Cmd+N to add new note
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        showAddNoteModal();
    }
});
