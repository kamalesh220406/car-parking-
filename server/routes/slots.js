const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/slots
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT 
        ps.id,
        ps.slot_number,
        ps.status,
        pr.vehicle_number,
        pr.driver_name,
        pr.entry_time
      FROM parking_slots ps
      LEFT JOIN parking_records pr 
        ON ps.id = pr.slot_id AND pr.status = 'parked'
      ORDER BY ps.id ASC
    `;
    const [slots] = await db.query(query);
    res.json(slots);
  } catch (err) {
    console.error('Error fetching slots:', err);
    res.status(500).json({ error: 'Failed to fetch parking slots from MySQL' });
  }
});

// PUT /api/slots/:id/maintenance (Toggle Maintenance Mode - New Feature)
router.put('/:id/maintenance', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'free' or 'maintenance'

  try {
    await db.query('UPDATE parking_slots SET status = ? WHERE id = ?', [status, id]);
    res.json({ message: `Slot status updated to ${status}` });
  } catch (err) {
    console.error('Error updating slot status:', err);
    res.status(500).json({ error: 'Failed to update slot status' });
  }
});

module.exports = router;
