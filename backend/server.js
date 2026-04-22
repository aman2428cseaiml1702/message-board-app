const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Allow requests from any frontend
app.use(express.json()); // Parse JSON bodies

// In-memory database for demonstration
let messages = [
    { id: 1, name: "Alice", text: "Hello! This is the first test message.", date: new Date().toISOString() },
    { id: 2, name: "Bob", text: "The API is working perfectly.", date: new Date().toISOString() }
];

// --- API ENDPOINTS ---

// GET: Retrieve all messages
app.get('/api/messages', (req, res) => {
    res.status(200).json({
        success: true,
        count: messages.length,
        data: messages
    });
});

// POST: Add a new message
app.post('/api/messages', (req, res) => {
    const { name, text } = req.body;

    // Basic validation
    if (!name || !text) {
        return res.status(400).json({
            success: false,
            error: "Please provide both 'name' and 'text' in the request body."
        });
    }

    const newMessage = {
        id: messages.length > 0 ? messages[messages.length - 1].id + 1 : 1,
        name: name,
        text: text,
        date: new Date().toISOString()
    };

    messages.push(newMessage);

    res.status(201).json({
        success: true,
        data: newMessage
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Test GET endpoint via browser or Postman at: http://localhost:${PORT}/api/messages`);
});
