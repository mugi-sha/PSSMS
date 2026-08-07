require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const slotRoutes = require('./routes/slots');
const carRoutes = require('./routes/cars');
const recordRoutes = require('./routes/records');
const paymentRoutes = require('./routes/payments');
const reportRoutes = require('./routes/reports');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ ok: true, name: 'PSSMS API' }));

app.use('/api/auth', authRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reports', reportRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`PSSMS API running on http://localhost:${PORT}`));
