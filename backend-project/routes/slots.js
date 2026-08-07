const express = require('express');
const db = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM ParkingSlot ORDER BY slot_number');
  res.json(rows);
});

router.post('/', async (req, res) => {
  try {
    const { slot_number, slot_status } = req.body;
    await db.query('INSERT INTO ParkingSlot (slot_number, slot_status) VALUES (?, ?)', [slot_number, slot_status || 'Available']);
    res.status(201).json({ message: 'Slot created' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:slot_number', async (req, res) => {
  try {
    await db.query('DELETE FROM ParkingSlot WHERE slot_number = ?', [req.params.slot_number]);
    res.json({ message: 'Slot deleted' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

module.exports = router;
