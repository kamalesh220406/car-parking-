const express = require('express');
const router = express.Router();
const db = require('../db');

// POST /api/entry
router.post('/', async (req, res) => {
  const { vehicle_number, driver_name } = req.body;

  if (!vehicle_number || !vehicle_number.trim()) {
    return res.status(400).json({ error: 'Vehicle number is required' });
  }

  const cleanVehicleNo = vehicle_number.trim().toUpperCase();
  const cleanDriverName = driver_name ? driver_name.trim() : null;

  try {
    // Check if car is already parked without exiting
    const [existing] = await db.query(
      'SELECT id FROM parking_records WHERE vehicle_number = ? AND status = "parked"',
      [cleanVehicleNo]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: `Vehicle ${cleanVehicleNo} is already parked inside!` });
    }

    // Find first free slot ordered by ID
    const [freeSlots] = await db.query(
      'SELECT id, slot_number FROM parking_slots WHERE status = "free" ORDER BY id ASC LIMIT 1'
    );

    if (freeSlots.length === 0) {
      return res.status(400).json({ error: 'Parking Full' });
    }

    const assignedSlot = freeSlots[0];

    // Mark slot as occupied
    await db.query(
      'UPDATE parking_slots SET status = "occupied" WHERE id = ?',
      [assignedSlot.id]
    );

    // Insert parking record into MySQL
    const entryTime = new Date();
    await db.query(
      'INSERT INTO parking_records (vehicle_number, driver_name, slot_id, entry_time, status) VALUES (?, ?, ?, ?, "parked")',
      [cleanVehicleNo, cleanDriverName, assignedSlot.id, entryTime]
    );

    res.json({
      slot_number: assignedSlot.slot_number,
      entry_time: entryTime,
      message: `Car ${cleanVehicleNo} assigned to Slot ${assignedSlot.slot_number}`
    });
  } catch (err) {
    console.error('Error in entry route:', err);
    res.status(500).json({ error: 'Failed to process car entry in MySQL' });
  }
});

module.exports = router;
