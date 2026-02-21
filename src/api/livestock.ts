import express, { Request, Response } from 'express';
import { pool } from '../db';

const router = express.Router();

// POST /api/livestock/add - Add new livestock to tank
router.post('/add', async (req: Request, res: Response) => {
  const { tankId, livestockName, count, dateTime, comment } = req.body;

  // Validate required fields
  if (!tankId || !livestockName || count === undefined || count <= 0) {
    return res.status(400).json({
      message: 'Tank ID, livestock name, and count (greater than 0) are required'
    });
  }

  try {
    // Check if tank exists
    const tankExists = await pool.query('SELECT id FROM tanks WHERE id = $1', [tankId]);
    if (tankExists.rows.length === 0) {
      return res.status(400).json({
        message: 'Tank does not exist'
      });
    }

    // Check if livestock already exists in this tank
    const existing = await pool.query(
      'SELECT id, count FROM livestock WHERE tank_id = $1 AND name = $2',
      [tankId, livestockName]
    );

    if (existing.rows.length > 0) {
      // Update existing entry
      const newCount = existing.rows[0].count + count;
      await pool.query(
        'UPDATE livestock SET count = $1 WHERE id = $2',
        [newCount, existing.rows[0].id]
      );
    } else {
      // Create new entry
      await pool.query(
        'INSERT INTO livestock (tank_id, name, count) VALUES ($1, $2, $3)',
        [tankId, livestockName, count]
      );
    }

    // Insert log entry
    await pool.query(
      'INSERT INTO livestock_addition_logs (tank_id, livestock_name, count, date_time, comment) VALUES ($1, $2, $3, $4, $5)',
      [tankId, livestockName, count, dateTime, comment]
    );

    res.status(200).json({ message: 'Livestock added successfully' });
  } catch (err) {
    console.error('Error adding livestock:', err);
    res.status(500).json({
      message: 'Internal server error'
    });
  }
});

// GET /api/livestock/logs/:tankId - Get addition logs for a tank
router.get('/logs/:tankId', async (req: Request, res: Response) => {
  const { tankId } = req.params;

  try {
    const logs = await pool.query(
      'SELECT * FROM livestock_addition_logs WHERE tank_id = $1 ORDER BY date_time DESC',
      [tankId]
    );

    res.status(200).json(logs.rows);
  } catch (err) {
    console.error('Error fetching logs:', err);
    res.status(500).json({
      message: 'Internal server error'
    });
  }
});

export default router;