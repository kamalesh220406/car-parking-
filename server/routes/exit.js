const express = require('express');
const router = express.Router();
const db = require('../db');

// POST /api/exit
router.post('/', async (req, res) => {
  const { vehicle_number } = req.body;

  if (!vehicle_number || !vehicle_number.trim()) {
    return res.status(400).json({ error: 'Vehicle number is required' });
  }

  const cleanVehicleNo = vehicle_number.trim().toUpperCase();

  try {
    // Find active record for this vehicle in MySQL
    const [records] = await db.query(
      `SELECT pr.id, pr.slot_id, pr.entry_time, ps.slot_number 
       FROM parking_records pr 
       JOIN parking_slots ps ON pr.slot_id = ps.id 
       WHERE pr.vehicle_number = ? AND pr.status = "parked"`,
      [cleanVehicleNo]
    );

    if (records.length === 0) {
      return res.status(404).json({ error: `No active parked record found for vehicle ${cleanVehicleNo}` });
    }

    const record = records[0];
    const exitTime = new Date();
    const entryTime = new Date(record.entry_time);

    // Calculate duration in minutes
    const diffMs = exitTime - entryTime;
    const durationMinutes = Math.max(1, Math.floor(diffMs / (1000 * 60)));

    // Calculate fee: ₹20 per hour, rounded up, minimum ₹20
    const hours = Math.max(1, Math.ceil(durationMinutes / 60));
    const fee = hours * 20;

    // Update parking record in MySQL
    await db.query(
      'UPDATE parking_records SET exit_time = ?, fee = ?, status = "exited" WHERE id = ?',
      [exitTime, fee, record.id]
    );

    // Free the parking slot in MySQL
    await db.query(
      'UPDATE parking_slots SET status = "free" WHERE id = ?',
      [record.slot_id]
    );

    const formattedDuration = durationMinutes < 60 
      ? `${durationMinutes} mins` 
      : `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`;

    res.json({
      slot_number: record.slot_number,
      vehicle_number: cleanVehicleNo,
      entry_time: entryTime,
      exit_time: exitTime,
      duration: formattedDuration,
      duration_minutes: durationMinutes,
      fee: fee
    });
  } catch (err) {
    console.error('Error in exit route:', err);
    res.status(500).json({ error: 'Failed to process car exit in MySQL' });
  }
});

module.exports = router;
