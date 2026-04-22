const router = require('express').Router();
const { getDb, get, all, run } = require('../db');
const auth = require('../middleware');

// POST /api/swipes
router.post('/', auth, async (req, res) => {
  const { swiped_id, direction } = req.body;
  if (!swiped_id || !direction) return res.status(400).json({ error: 'swiped_id and direction required' });
  if (!['left', 'right', 'super'].includes(direction)) return res.status(400).json({ error: 'direction must be left, right, or super' });

  await getDb();
  const existing = get('SELECT id FROM swipes WHERE swiper_id = ? AND swiped_id = ?', [req.user.id, swiped_id]);
  if (existing) {
    run('UPDATE swipes SET direction = ? WHERE swiper_id = ? AND swiped_id = ?', [direction, req.user.id, swiped_id]);
  } else {
    run('INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES (?, ?, ?)', [req.user.id, swiped_id, direction]);
  }

  const isMatch = direction !== 'left' && get(
    `SELECT 1 as matched FROM swipes WHERE swiper_id = ? AND swiped_id = ? AND direction != 'left'`,
    [swiped_id, req.user.id]
  );

  res.json({ matched: !!isMatch });
});

// GET /api/swipes/matches
router.get('/matches', auth, async (req, res) => {
  await getDb();
  const matches = all(`
    SELECT p.*, u.email FROM profiles p
    JOIN users u ON u.id = p.id
    WHERE p.id IN (
      SELECT s1.swiped_id FROM swipes s1
      JOIN swipes s2 ON s1.swiper_id = s2.swiped_id AND s1.swiped_id = s2.swiper_id
      WHERE s1.swiper_id = ? AND s1.direction != 'left' AND s2.direction != 'left'
    )
  `, [req.user.id]);
  res.json(matches.map(m => ({ ...m, tags: JSON.parse(m.tags || '[]') })));
});

module.exports = router;
