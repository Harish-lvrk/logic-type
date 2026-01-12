const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../client'))); // Serve static files from client dir

// Database Setup
const db = new sqlite3.Database('./typing_app.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
        createTables();
    }
});

function createTables() {
    db.serialize(() => {
        // Folders (Lessons)
        db.run(`CREATE TABLE IF NOT EXISTS folders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            parent_id INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Migration for existing tables
        db.run("ALTER TABLE folders ADD COLUMN parent_id INTEGER", (err) => {
            // Ignore error if column already exists
        });

        // Files (Snippets) linked to folders
        db.run(`CREATE TABLE IF NOT EXISTS files (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            folder_id INTEGER,
            name TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(folder_id) REFERENCES folders(id)
        )`);

        // Keep old table for backward compat or just ignore it
        db.run(`CREATE TABLE IF NOT EXISTS custom_texts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            content TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
    });
}

// Routes

// --- FOLDERS ---
app.get('/api/folders', (req, res) => {
    db.all("SELECT * FROM folders ORDER BY created_at DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

app.post('/api/folders', (req, res) => {
    const { name, parent_id } = req.body;
    if (!name) return res.status(400).json({ error: "Name required" });

    db.run("INSERT INTO folders (name, parent_id) VALUES (?, ?)", [name, parent_id || null], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, name, parent_id });
    });
});

app.put('/api/folders/:id', (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Name required" });
    db.run("UPDATE folders SET name = ? WHERE id = ?", [name, req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Updated" });
    });
});

app.delete('/api/folders/:id', (req, res) => {
    // Cascade delete files? Or warn? For simple app, delete files too.
    db.serialize(() => {
        db.run("DELETE FROM files WHERE folder_id = ?", [req.params.id]);
        db.run("DELETE FROM folders WHERE id = ?", [req.params.id], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Deleted" });
        });
    });
});

// --- FILES ---
// Get files in a folder
app.get('/api/folders/:id/files', (req, res) => {
    db.all("SELECT * FROM files WHERE folder_id = ? ORDER BY created_at DESC", [req.params.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

app.post('/api/files', (req, res) => {
    const { folder_id, name, content } = req.body;
    if (!folder_id || !name || !content) return res.status(400).json({ error: "Missing fields" });

    db.run("INSERT INTO files (folder_id, name, content) VALUES (?, ?, ?)", [folder_id, name, content], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, folder_id, name, content });
    });
});

app.put('/api/files/:id', (req, res) => {
    const { name, content } = req.body;
    if (!name || !content) return res.status(400).json({ error: "Missing fields" });
    db.run("UPDATE files SET name = ?, content = ? WHERE id = ?", [name, content, req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Updated" });
    });
});

app.delete('/api/files/:id', (req, res) => {
    db.run("DELETE FROM files WHERE id = ?", [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Deleted", changes: this.changes });
    });
});


// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser to view the app.`);
});
