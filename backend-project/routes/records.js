const express = require('express');
const db = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

const RATE_PER_HOUR = 500;

router.get('/', async (req, res) => {
  const [rows] = await db.query(`
    SELECT r.*, c.driver_name, c.phone_number,
      (SELECT amount_paid FROM Payment p WHERE p.record_id = r.record_id LIMIT 1) AS amount_paid
    FROM ParkingRecord r
    JOIN Car c ON c.plate_number = r.plate_number
    ORDER BY r.record_id DESC
  `);
  res.json(rows);
});

// Car entry
router.post('/entry', async (req, res) => {
  const conn = await db.getConnection();
  try {
    const { plate_number, slot_number } = req.body;
    await conn.beginTransaction();

    const [slot] = await conn.query('SELECT * FROM ParkingSlot WHERE slot_number = ? FOR UPDATE', [slot_number]);
    if (slot.length === 0) throw new Error('Slot not found');
    if (slot[0].slot_status === 'Occupied') throw new Error('Slot already occupied');

    const [car] = await conn.query('SELECT * FROM Car WHERE plate_number = ?', [plate_number]);
    if (car.length === 0) throw new Error('Car not registered');

    await conn.query('INSERT INTO ParkingRecord (plate_number, slot_number, entry_time) VALUES (?, ?, NOW())',
      [plate_number, slot_number]);
    await conn.query("UPDATE ParkingSlot SET slot_status='Occupied' WHERE slot_number = ?", [slot_number]);

    await conn.commit();
    res.status(201).json({ message: 'Car entry recorded' });
  } catch (e) {
    await conn.rollback();
    res.status(400).json({ message: e.message });
  } finally { conn.release(); }
});

// Car exit -> compute duration & payment
router.put('/exit/:id', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query('SELECT * FROM ParkingRecord WHERE record_id = ? FOR UPDATE', [req.params.id]);
    if (rows.length === 0) throw new Error('Record not found');
    const rec = rows[0];
    if (rec.exit_time) throw new Error('Car already exited');

    const [[{ now_ts }]] = await conn.query('SELECT NOW() AS now_ts');
    const ms = new Date(now_ts) - new Date(rec.entry_time);
    let hours = ms / (1000 * 60 * 60);
    if (hours < 1) hours = 1;
    hours = Math.ceil(hours * 100) / 100;
    const amount = Math.ceil(hours) * RATE_PER_HOUR;

    await conn.query('UPDATE ParkingRecord SET exit_time = NOW(), duration_hours = ? WHERE record_id = ?',
      [hours, rec.record_id]);
    await conn.query("UPDATE ParkingSlot SET slot_status='Available' WHERE slot_number = ?", [rec.slot_number]);
    await conn.query('INSERT INTO Payment (record_id, amount_paid) VALUES (?, ?)', [rec.record_id, amount]);

    await conn.commit();
    res.json({ message: 'Exit recorded', duration_hours: hours, amount_paid: amount });
  } catch (e) {
    await conn.rollback();
    res.status(400).json({ message: e.message });
  } finally { conn.release(); }
});

router.put('/:id', async (req, res) => {
  try {
    const { plate_number, slot_number, entry_time, exit_time } = req.body;
    await db.query(
      'UPDATE ParkingRecord SET plate_number=?, slot_number=?, entry_time=?, exit_time=? WHERE record_id=?',
      [plate_number, slot_number, entry_time, exit_time || null, req.params.id]
    );
    res.json({ message: 'Record updated' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM ParkingRecord WHERE record_id = ?', [req.params.id]);
    res.json({ message: 'Record deleted' });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

module.exports = router;
