const router = require('express').Router();
const { getDb, get, all, insert } = require('../db');
const auth = require('../middleware');

// POST /api/messages
router.post('/', auth, async (req, res) => {
  const { receiver_id, content } = req.body;
  if (!receiver_id || !content?.trim()) return res.status(400).json({ error: 'receiver_id and content required' });

  await getDb();
  const isMatch = get(`
    SELECT 1 as matched FROM swipes s1
    JOIN swipes s2 ON s1.swiper_id = s2.swiped_id AND s1.swiped_id = s2.swiper_id
    WHERE s1.swiper_id = ? AND s1.swiped_id = ? AND s1.direction != 'left' AND s2.direction != 'left'
  `, [req.user.id, receiver_id]);

  if (!isMatch) return res.status(403).json({ error: 'You can only message your matches' });

  const id = insert('INSERT INTO messages (sender_id, receiver_id, content) VALUES (?, ?, ?)', [req.user.id, receiver_id, content.trim()]);
  res.status(201).json({ id, sender_id: req.user.id, receiver_id, content: content.trim() });
});

// GET /api/messages/:matchId
router.get('/:matchId', auth, async (req, res) => {
  await getDb();
  const messages = all(`
    SELECT * FROM messages
    WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
    ORDER BY created_at ASC
  `, [req.user.id, req.params.matchId, req.params.matchId, req.user.id]);
  res.json(messages);
});

module.exports = router;
