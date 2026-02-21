// server.js
const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'portfolio.db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname))); // serve static files (index.html, assets, css, js)

// initialize DB
const dbExists = fs.existsSync(DB_PATH);
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Failed to open DB:', err);
  } else {
    console.log('Connected to SQLite DB.');
  }
});

// create table if not exists
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

// API endpoint to receive contact form
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  const stmt = db.prepare(`INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)`);
  stmt.run(name, email, message, function(err) {
    if (err) {
      console.error('DB insert error:', err);
      return res.status(500).json({ error: 'DB error' });
    }
    res.json({ success: true, id: this.lastID });
  });
  stmt.finalize();
});

// optional: endpoint to list contacts (for dev only)
// NOTE: remove or protect in production
app.get('/api/contacts', (req, res) => {
  db.all(`SELECT id, name, email, message, created_at FROM contacts ORDER BY created_at DESC`, (err, rows) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json({ contacts: rows });
  });
});

// serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
