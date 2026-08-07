const express = require('express');
const db = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// Daily payment report (defaults to today)
router.get('/daily-payments', async (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const [rows] = await db.query(`
    SELECT p.payment_id, p.amount_paid, p.payment_date,
           r.plate_number, r.slot_number, r.entry_time, r.exit_time, r.duration_hours,
           c.driver_name, c.phone_number
    FROM Payment p
    JOIN ParkingRecord r ON r.record_id = p.record_id
    JOIN Car c ON c.plate_number = r.plate_number
    WHERE DATE(p.payment_date) = ?
    ORDER BY p.payment_date DESC
  `, [date]);

  const total = rows.reduce((s, r) => s + Number(r.amount_paid), 0);
  res.json({ date, total, rows });
});

module.exports = router;
