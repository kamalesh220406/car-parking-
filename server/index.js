const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
const slotsRoutes = require('./routes/slots');
const entryRoutes = require('./routes/entry');
const exitRoutes = require('./routes/exit');
const historyRoutes = require('./routes/history');
const analyticsRoutes = require('./routes/analytics');
const reservationsRoutes = require('./routes/reservations');

app.use('/api/slots', slotsRoutes);
app.use('/api/entry', entryRoutes);
app.use('/api/exit', exitRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reservations', reservationsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Mall Car Parking MySQL API is running smoothly' });
});

app.listen(PORT, () => {
  console.log(`MySQL Server is running on http://localhost:${PORT}`);
});
