/**
 * script.js
 * Handles fetching from and posting to the backend API.
 */

// Define the API URL. 
// When deploying to Render, change this to your Render Web Service URL.
// Example: const API_URL = 'https://my-backend.onrender.com/api/messages';
const API_URL = 'https://message-board-app-8931.onrender.com/api/messages';

const messagesContainer = document.getElementById('messages-container');
const messageForm = document.getElementById('message-form');
const submitBtn = document.getElementById('submit-btn');
const formStatus = document.getElementById('form-status');
const refreshBtn = document.getElementById('refresh-btn');

// --- Helper Functions ---

// Format date nicely
function formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
}

// Show a status message under the form
function showStatus(message, isError = false) {
    formStatus.textContent = message;
    formStatus.className = `form-status ${isError ? 'error' : 'success'}`;
    setTimeout(() => {
        formStatus.textContent = '';
        formStatus.className = 'form-status';
    }, 4000);
}

// --- API Calls ---

// Fetch messages from the backend (GET request)
async function fetchMessages() {
    try {
        messagesContainer.innerHTML = '<div class="loading">Loading messages...</div>';
        
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const json = await response.json();
        const messages = json.data;
        
        renderMessages(messages);
    } catch (error) {
        console.error('Error fetching messages:', error);
        messagesContainer.innerHTML = `
            <div class="error" style="color: red; text-align: center; padding: 2rem;">
                Failed to load messages. <br>
                Is your backend server running on port 3000?
            </div>
        `;
    }
}

// Render messages to the DOM
function renderMessages(messages) {
    messagesContainer.innerHTML = '';
    
    if (messages.length === 0) {
        messagesContainer.innerHTML = '<div class="no-messages">No messages yet. Be the first to post!</div>';
        return;
    }
    
    // Reverse to show newest first
    [...messages].reverse().forEach(msg => {
        const card = document.createElement('div');
        card.className = 'message-card';
        card.innerHTML = `
            <div class="message-header">
                <span class="message-author">${escapeHTML(msg.name)}</span>
                <span class="message-date">${formatDate(msg.date)}</span>
            </div>
            <div class="message-body">${escapeHTML(msg.text)}</div>
        `;
        messagesContainer.appendChild(card);
    });
}

// Submit a new message (POST request)
async function submitMessage(e) {
    e.preventDefault();
    
    const nameInput = document.getElementById('name');
    const textInput = document.getElementById('text');
    
    const messageData = {
        name: nameInput.value.trim(),
        text: textInput.value.trim()
    };
    
    if (!messageData.name || !messageData.text) return;

    // UI feedback
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(messageData)
        });

        if (!response.ok) {
            throw new Error('Failed to post message');
        }

        // Success
        showStatus('Message sent successfully!');
        messageForm.reset();
        
        // Refresh the list to show the new message
        fetchMessages();
        
    } catch (error) {
        console.error('Error posting message:', error);
        showStatus('Failed to send message. Is the server running?', true);
    } finally {
        submitBtn.textContent = 'Send Message';
        submitBtn.disabled = false;
    }
}

// Simple HTML escaper to prevent XSS (since we use innerHTML)
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', fetchMessages);
messageForm.addEventListener('submit', submitMessage);
refreshBtn.addEventListener('click', fetchMessages);
