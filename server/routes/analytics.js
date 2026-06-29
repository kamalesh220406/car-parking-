const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/analytics
router.get('/', async (req, res) => {
  try {
    // Total revenue from exited cars
    const [revResult] = await db.query('SELECT SUM(fee) as total_revenue, COUNT(*) as total_exited FROM parking_records WHERE status = "exited"');
    const revRow = (revResult && revResult[0]) ? revResult[0] : {};
    const totalRevenue = revRow.total_revenue || 0;
    const totalExited = revRow.total_exited || 0;

    // Active parked cars count
    const [activeResult] = await db.query('SELECT COUNT(*) as active_count FROM parking_records WHERE status = "parked"');
    const activeRow = (activeResult && activeResult[0]) ? activeResult[0] : {};
    const activeCount = activeRow.active_count || 0;

    // Total slots count
    const [slotsResult] = await db.query('SELECT status, COUNT(*) as count FROM parking_slots GROUP BY status');
    const slotStats = { free: 0, occupied: 0, maintenance: 0 };
    if (Array.isArray(slotsResult)) {
      slotsResult.forEach(row => {
        if (row && row.status) slotStats[row.status] = row.count;
      });
    }

    // Breakdown by Row letter (A, B, C, D, E) using ANSI standard SUBSTR
    const [rowBreakdown] = await db.query(`
      SELECT 
        SUBSTR(slot_number, 1, 1) as row_letter,
        COUNT(*) as total_slots,
        SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) as occupied_slots,
        SUM(CASE WHEN status = 'free' THEN 1 ELSE 0 END) as free_slots
      FROM parking_slots
      GROUP BY row_letter
      ORDER BY row_letter ASC
    `);

    res.json({
      total_revenue: totalRevenue,
      total_exited: totalExited,
      active_count: activeCount,
      slot_stats: slotStats,
      row_breakdown: rowBreakdown || []
    });
  } catch (err) {
    console.error('Error fetching analytics:', err);
    res.status(500).json({ error: 'Failed to fetch analytics metrics' });
  }
});

module.exports = router;
