const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(__dirname));

// API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/profiles', require('./routes/profiles'));
app.use('/api/swipes', require('./routes/swipes'));
app.use('/api/messages', require('./routes/messages'));

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', app: 'Aura Dating API' }));

// Page routes
app.get('/login',     (_, res) => res.sendFile(path.join(__dirname, 'login.html')));
app.get('/dashboard', (_, res) => res.sendFile(path.join(__dirname, 'dashboard.html')));
app.get('/matches',   (_, res) => res.sendFile(path.join(__dirname, 'matches.html')));
app.get('/chat',      (_, res) => res.sendFile(path.join(__dirname, 'chat.html')));
app.get('/profile',   (_, res) => res.sendFile(path.join(__dirname, 'profile.html')));
app.get('/payment',   (_, res) => res.sendFile(path.join(__dirname, 'payment.html')));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Aura API running on http://localhost:${PORT}`));
