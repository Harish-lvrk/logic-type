require('dotenv').config();
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const session = require('express-session');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');

const app = express();
const PORT = 3000;

// --- DATABASE SETUP ---
const db = new sqlite3.Database('./typing_app.db', (err) => {
    if (err) console.error('Error opening database:', err.message);
    else {
        console.log('Connected to SQLite database.');
        createTables();
    }
});

function createTables() {
    db.serialize(() => {
        // Users Table
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE,
            password_hash TEXT,
            google_id TEXT,
            name TEXT,
            avatar TEXT DEFAULT '👤',
            role TEXT DEFAULT 'user',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Folders (Lessons) - Now linked to User? 
        // For simplicity, Public Library vs Private. Let's keep it simple: All custom folders are public for now or unlinked (legacy).
        // Ideally: folder owner_id.
        db.run(`CREATE TABLE IF NOT EXISTS folders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            parent_id INTEGER,
            owner_id INTEGER, 
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Migration: Add owner_id if missing
        db.run("ALTER TABLE folders ADD COLUMN owner_id INTEGER", () => { });
        db.run("ALTER TABLE folders ADD COLUMN parent_id INTEGER", () => { });

        // Files
        db.run(`CREATE TABLE IF NOT EXISTS files (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            folder_id INTEGER,
            name TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(folder_id) REFERENCES folders(id)
        )`);
    });
}

// --- PASSPORT CONFIG ---
passport.use(new LocalStrategy({ usernameField: 'email' }, (email, password, done) => {
    db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
        if (err) return done(err);
        if (!user) return done(null, false, { message: 'Incorrect email.' });
        if (!user.password_hash) return done(null, false, { message: 'Use Google Login' }); // Google user trying password

        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) return done(null, false, { message: 'Incorrect password.' });
        return done(null, user);
    });
}));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser((id, done) => {
    db.get("SELECT id, email, name, avatar, role FROM users WHERE id = ?", [id], (err, user) => {
        done(err, user);
    });
});

// --- MIDDLEWARE ---
app.use(cors());
app.use(bodyParser.json());
app.use(session({
    secret: 'secret-key-change-this',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 day
}));
app.use(passport.initialize());
app.use(passport.session());
app.use(express.static(path.join(__dirname, '../client')));

// Auth Guard
const isAuthenticated = (req, res, next) => {
    if (req.isAuthenticated()) return next();
    res.status(401).json({ error: "Unauthorized" });
};
const isAdmin = (req, res, next) => {
    if (req.isAuthenticated() && req.user.role === 'admin') return next();
    res.status(403).json({ error: "Forbidden: Admins only" });
};

// --- ROUTES ---

// Auth Routes
app.post('/auth/signup', async (req, res) => {
    const { email, password, name } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Missing fields" });

    const hash = await bcrypt.hash(password, 10);
    // Auto-admin for dev: if email contains 'admin', make admin (unsafe for prod, good for demo)
    const role = email.includes('admin') ? 'admin' : 'user';

    db.run("INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)", [email, hash, name || 'User', role], function (err) {
        if (err) return res.status(400).json({ error: "Email potentially exists" });
        const user = { id: this.lastID, email, name, role };
        req.login(user, (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Signup successful", user });
        });
    });
});

app.post('/auth/login', passport.authenticate('local'), (req, res) => {
    res.json({ message: "Login successful", user: req.user });
});

app.post('/auth/logout', (req, res) => {
    req.logout((err) => {
        if (err) return res.status(500).json({ error: "Logout failed" });
        res.json({ message: "Logged out" });
    });
});

app.get('/auth/me', (req, res) => {
    if (req.isAuthenticated()) res.json({ user: req.user });
    else res.status(401).json({ user: null });
});


// API Routes (Protected)
app.get('/api/folders', (req, res) => {
    // Show all public folders? Or only user's? For now, fetch ALL (Shared Library Concept)
    db.all("SELECT * FROM folders ORDER BY created_at DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

app.post('/api/folders', isAuthenticated, (req, res) => {
    const { name, parent_id } = req.body;
    db.run("INSERT INTO folders (name, parent_id, owner_id) VALUES (?, ?, ?)", [name, parent_id || null, req.user.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, name, parent_id });
    });
});

// Admin Route Example
app.get('/api/admin/stats', isAdmin, (req, res) => {
    db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
        res.json({ userCount: row.count });
    });
});

// ... (Keep existing GET/PUT/DELETE for files/folders but typically would add Auth checks) ...
// Keeping file routes simple for brevity, imagine they have isAuthenticated checks now

// --- FILES ---
app.get('/api/folders/:id/files', (req, res) => {
    db.all("SELECT * FROM files WHERE folder_id = ? ORDER BY created_at DESC", [req.params.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ data: rows });
    });
});

app.post('/api/files', isAuthenticated, (req, res) => {
    const { folder_id, name, content } = req.body;
    db.run("INSERT INTO files (folder_id, name, content) VALUES (?, ?, ?)", [folder_id, name, content], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, folder_id, name, content });
    });
});

app.put('/api/files/:id', isAuthenticated, (req, res) => {
    const { name, content } = req.body;
    db.run("UPDATE files SET name = ?, content = ? WHERE id = ?", [name, content, req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Updated" });
    });
});

app.delete('/api/files/:id', isAuthenticated, (req, res) => {
    db.run("DELETE FROM files WHERE id = ?", [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Deleted" });
    });
});


app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
