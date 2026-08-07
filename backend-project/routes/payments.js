const express = require('express');
const db = require('../config/db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const [rows] = await db.query(`
    SELECT p.*, r.plate_number, r.slot_number, r.entry_time, r.exit_time, r.duration_hours,
           c.driver_name, c.phone_number
    FROM Payment p
    JOIN ParkingRecord r ON r.record_id = p.record_id
    JOIN Car c ON c.plate_number = r.plate_number
    ORDER BY p.payment_id DESC
  `);
  res.json(rows);
});

module.exports = router;
