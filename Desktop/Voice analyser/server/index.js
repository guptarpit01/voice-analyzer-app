import 'dotenv/config';
import express from 'express';
import sqlite3 from 'sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-apple-key';

// Middleware
const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({ origin: [frontendUrl, 'http://localhost:5173'] }));
app.use(express.json());

// Initialize SQLite DB
const dbPath = join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('Error opening database', err);
    else console.log('Connected to SQLite database');
});

// Create tables
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            email TEXT UNIQUE,
            password_hash TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS analysis_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            transcript TEXT,
            fluency_score INTEGER,
            clarity_score INTEGER,
            confidence_score INTEGER,
            filler_word_count INTEGER,
            strengths TEXT,
            improvement_areas TEXT,
            speaking_tips TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    `);
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Access denied' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token' });
        req.user = user;
        next();
    });
};

// --- AUTH ROUTES ---

app.post('/api/register', async (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        db.run(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, hashedPassword],
            function (err) {
                if (err) {
                    if (err.message.includes('UNIQUE constraint failed')) {
                        return res.status(400).json({ error: 'Username or email already exists' });
                    }
                    return res.status(500).json({ error: 'Database error' });
                }

                const token = jwt.sign({ id: this.lastID, username }, JWT_SECRET, { expiresIn: '7d' });
                res.status(201).json({ token, user: { id: this.lastID, username, email } });
            }
        );
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) return res.status(401).json({ error: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
    });
});

app.get('/api/me', authenticateToken, (req, res) => {
    db.get('SELECT id, username, email, created_at FROM users WHERE id = ?', [req.user.id], (err, user) => {
        if (err || !user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    });
});

// --- API ROUTES ---

app.post('/api/history', authenticateToken, (req, res) => {
    const { transcript, fluencyScore, clarityScore, confidenceScore, fillerCount, strengths, improvementAreas, speakingTips } = req.body;

    db.run(
        `INSERT INTO analysis_history 
        (user_id, transcript, fluency_score, clarity_score, confidence_score, filler_word_count, strengths, improvement_areas, speaking_tips) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.user.id, transcript, fluencyScore, clarityScore, confidenceScore, fillerCount,
        JSON.stringify(strengths), JSON.stringify(improvementAreas), JSON.stringify(speakingTips)],
        function (err) {
            if (err) return res.status(500).json({ error: 'Failed to save analysis' });
            res.status(201).json({ id: this.lastID });
        }
    );
});

app.get('/api/history', authenticateToken, (req, res) => {
    db.all(
        'SELECT * FROM analysis_history WHERE user_id = ? ORDER BY created_at DESC',
        [req.user.id],
        (err, rows) => {
            if (err) return res.status(500).json({ error: 'Failed to fetch history' });

            // Parse JSON strings back into arrays before sending to client
            const history = rows.map(row => ({
                id: row.id,
                date: new Date(row.created_at).toLocaleDateString(),
                transcript: row.transcript,
                fluencyScore: row.fluency_score,
                clarityScore: row.clarity_score,
                confidenceScore: row.confidence_score,
                fillerCount: row.filler_word_count,
                strengths: row.strengths ? JSON.parse(row.strengths) : [],
                improvementAreas: row.improvement_areas ? JSON.parse(row.improvement_areas) : [],
                speakingTips: row.speaking_tips ? JSON.parse(row.speaking_tips) : []
            }));

            res.json(history);
        }
    );
});

// --- AI ANALYSIS ROUTE (via OpenRouter) ---

app.post('/api/analyze', authenticateToken, async (req, res) => {
    const { transcript } = req.body;
    if (!transcript) return res.status(400).json({ error: 'Transcript is required' });

    const API_KEY = process.env.OPENROUTER_API_KEY;
    if (!API_KEY) return res.status(500).json({ error: 'OPENROUTER_API_KEY is not configured on the server.' });

    const limitedTranscript = transcript.substring(0, 3000);

    const prompt = `Analyze the speaking fluency of the following transcript.

Evaluate:
- fluency
- clarity
- filler word usage
- sentence structure
- confidence

Return ONLY a valid JSON object with this exact structure (no markdown, no extra text):
{
  "fluencyScore": number (0-10),
  "clarityScore": number (0-10),
  "confidenceScore": number (0-10),
  "strengths": [string],
  "improvementAreas": [string],
  "speakingTips": [string]
}

Transcript:
${limitedTranscript}`;

    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer ' + API_KEY,
                'Content-Type': 'application/json',
                'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:5173',
                'X-Title': 'Voice Fluency Analyzer',
            },
            body: JSON.stringify({
                model: 'anthropic/claude-3.5-haiku',
                max_tokens: 1024,
                messages: [{ role: 'user', content: prompt }],
            }),
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            const errMsg = errData?.error?.message || 'OpenRouter API Error ' + response.status;
            console.error('OpenRouter error:', errMsg);
            return res.status(502).json({ error: errMsg });
        }

        const data = await response.json();
        const text = data?.choices?.[0]?.message?.content;
        if (!text) return res.status(502).json({ error: 'Empty response from AI' });

        console.log('[OpenRouter raw response]:', text.substring(0, 500));

        // Strategy 1: Try direct JSON parse first
        let parsed = null;
        try {
            parsed = JSON.parse(text.trim());
        } catch (_) { }

        // Strategy 2: Strip markdown code fences (```json ... ```)
        if (!parsed) {
            const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (fenceMatch) {
                try { parsed = JSON.parse(fenceMatch[1].trim()); } catch (_) { }
            }
        }

        // Strategy 3: Grab first {...} block
        if (!parsed) {
            const braceMatch = text.match(/\{[\s\S]*\}/);
            if (braceMatch) {
                try { parsed = JSON.parse(braceMatch[0]); } catch (_) { }
            }
        }

        if (!parsed) {
            console.error('[Parse failure] Raw text was:', text);
            return res.status(502).json({ error: 'Could not parse JSON from AI response. Raw: ' + text.substring(0, 200) });
        }

        res.json(parsed);
    } catch (err) {
        console.error('Analyze route error:', err);
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
