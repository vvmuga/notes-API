// server.js
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware: parse JSON
app.use(express.json());

// Custom logger middleware
app.use((req, res, next) => {
  const now = new Date().toISOString();
  console.log(`[${req.method}] Request made to ${req.originalUrl} at ${now}`);
  next();
});

// In-memory notes store
let notes = [];
let nextId = 1;

// Helper: find note index by id
function findNoteIndex(id) {
  return notes.findIndex(n => n.id === id);
}

// Routes

// GET /notes - get all notes
app.get('/notes', (req, res) => {
  res.json(notes);
});

// GET /notes/:id - get note by id
app.get('/notes/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const note = notes.find(n => n.id === id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
});

// POST /notes - create note (requires title and content)
app.post('/notes', (req, res) => {
  const { title, content } = req.body;
  // Bonus validation: title and content required
  if (!title || !content) {
    return res.status(400).json({ error: 'Both title and content are required.' });
  }
  const newNote = { id: nextId++, title, content, createdAt: new Date().toISOString() };
  notes.push(newNote);
  res.status(201).json(newNote);
});

// PUT /notes/:id - update note by id
app.put('/notes/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const idx = findNoteIndex(id);
  if (idx === -1) return res.status(404).json({ error: 'Note not found' });

  const { title, content } = req.body;
  // If you want validation on update, require both fields too:
  if (!title || !content) {
    return res.status(400).json({ error: 'Both title and content are required.' });
  }

  notes[idx] = {
    ...notes[idx],
    title,
    content,
    updatedAt: new Date().toISOString()
  };
  res.json(notes[idx]);
});

// DELETE /notes/:id - delete note by id
app.delete('/notes/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const idx = findNoteIndex(id);
  if (idx === -1) return res.status(404).json({ error: 'Note not found' });

  const deleted = notes.splice(idx, 1)[0];
  res.json({ message: 'Note deleted', note: deleted });
});

// Start server
app.listen(PORT, () => {
  console.log(`Notes API listening on port ${PORT}`);
});
