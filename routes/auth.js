const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb, get, insert } = require('../db');

const SECRET = process.env.JWT_SECRET || 'aura_secret_key';

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { email, password, name, age, city } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'email, password and name are required' });
  }
  await getDb();
  const existing = get('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const hash = bcrypt.hashSync(password, 10);
  try {
    const userId = insert('INSERT INTO users (email, password) VALUES (?, ?)', [email, hash]);
    insert('INSERT INTO profiles (id, name, age, city) VALUES (?, ?, ?, ?)', [userId, name, age || null, city || null]);
    const token = jwt.sign({ id: userId, email }, SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, userId });
  } catch (e) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  await getDb();
  const user = get('SELECT * FROM users WHERE email = ?', [email]);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id, email: user.email }, SECRET, { expiresIn: '7d' });
  res.json({ token, userId: user.id });
});

module.exports = router;
