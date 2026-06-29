const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/reservations
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM reservations ORDER BY reservation_date DESC');
    res.json(rows);
  } catch (err) {
    console.error('Error fetching reservations:', err);
    res.status(500).json({ error: 'Failed to fetch reservations' });
  }
});

// POST /api/reservations
router.post('/', async (req, res) => {
  const { vip_name, vehicle_number, slot_number, reservation_date } = req.body;

  if (!vip_name || !vehicle_number || !slot_number || !reservation_date) {
    return res.status(400).json({ error: 'All reservation fields are required' });
  }

  const cleanVehicleNo = vehicle_number.trim().toUpperCase();
  const cleanSlot = slot_number.trim().toUpperCase();
  const passCode = 'VIP-' + Math.floor(1000 + Math.random() * 9000);

  try {
    await db.query(
      'INSERT INTO reservations (vip_name, vehicle_number, slot_number, reservation_date, pass_code, status) VALUES (?, ?, ?, ?, ?, "active")',
      [vip_name.trim(), cleanVehicleNo, cleanSlot, reservation_date, passCode]
    );

    res.json({
      message: `VIP Slot ${cleanSlot} pre-booked successfully!`,
      pass_code: passCode
    });
  } catch (err) {
    console.error('Error creating reservation:', err);
    res.status(500).json({ error: 'Failed to create reservation' });
  }
});

module.exports = router;
