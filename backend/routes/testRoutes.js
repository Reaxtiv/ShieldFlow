const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/authMiddleware');
const { pool } = require('../config/database');

// Get all tests for an app
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { appId } = req.query;
    
    if (!appId) {
      return res.status(400).json({ error: 'App ID is required' });
    }

    const result = await pool.query(
      'SELECT * FROM tests WHERE app_id = $1 ORDER BY created_at DESC',
      [appId]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching tests:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new test
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { appId, name, schedule_cron } = req.body;

    if (!appId || !name) {
      return res.status(400).json({ error: 'App ID and name are required' });
    }

    const result = await pool.query(
      'INSERT INTO tests (app_id, name, schedule_cron) VALUES ($1, $2, $3) RETURNING *',
      [appId, name, schedule_cron]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating test:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get specific test
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM tests WHERE id = $1',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Test not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching test:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update test
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { name, schedule_cron } = req.body;

    const result = await pool.query(
      'UPDATE tests SET name = $1, schedule_cron = $2 WHERE id = $3 RETURNING *',
      [name, schedule_cron, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Test not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating test:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete test
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM tests WHERE id = $1 RETURNING *',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Test not found' });
    }

    res.json({ message: 'Test deleted successfully' });
  } catch (error) {
    console.error('Error deleting test:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get test steps
router.get('/:id/steps', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM steps WHERE test_id = $1 ORDER BY order_index',
      [req.params.id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching test steps:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add test step
router.post('/:id/steps', authenticateToken, async (req, res) => {
  try {
    const { test_id, order_index, action_type, url, selector, value, timeout } = req.body;

    const result = await pool.query(
      'INSERT INTO steps (test_id, order_index, action_type, url, selector, value, timeout) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [req.params.id, order_index, action_type, url, selector, value, timeout]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error adding test step:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update test step
router.put('/:id/steps/:stepId', authenticateToken, async (req, res) => {
  try {
    const { order_index, action_type, url, selector, value, timeout } = req.body;

    const result = await pool.query(
      'UPDATE steps SET order_index = $1, action_type = $2, url = $3, selector = $4, value = $5, timeout = $6 WHERE id = $7 AND test_id = $8 RETURNING *',
      [order_index, action_type, url, selector, value, timeout, req.params.stepId, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Step not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating test step:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete test step
router.delete('/:id/steps/:stepId', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM steps WHERE id = $1 AND test_id = $2 RETURNING *',
      [req.params.stepId, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Step not found' });
    }

    res.json({ message: 'Step deleted successfully' });
  } catch (error) {
    console.error('Error deleting test step:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
