const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/history
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT 
        pr.id,
        pr.vehicle_number,
        pr.driver_name,
        ps.slot_number,
        pr.entry_time,
        pr.exit_time,
        pr.fee,
        pr.status
      FROM parking_records pr
      JOIN parking_slots ps ON pr.slot_id = ps.id
      ORDER BY pr.entry_time DESC
    `;
    const [history] = await db.query(query);
    res.json(history);
  } catch (err) {
    console.error('Error fetching parking history:', err);
    res.status(500).json({ error: 'Failed to fetch parking history from MySQL' });
  }
});

module.exports = router;
