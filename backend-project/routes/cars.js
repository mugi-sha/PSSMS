const express = require('express');
const db = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM Car ORDER BY plate_number');
  res.json(rows);
});

router.post('/', async (req, res) => {
  try {
    const { plate_number, driver_name, phone_number } = req.body;
    await db.query('INSERT INTO Car (plate_number, driver_name, phone_number) VALUES (?, ?, ?)',
      [plate_number, driver_name, phone_number]);
    res.status(201).json({ message: 'Car registered' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:plate', async (req, res) => {
  try {
    await db.query('DELETE FROM Car WHERE plate_number = ?', [req.params.plate]);
    res.json({ message: 'Car deleted' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

module.exports = router;
