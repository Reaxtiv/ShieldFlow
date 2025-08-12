const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/authMiddleware');
const { pool } = require('../config/database');
const Queue = require('bull');

const testQueue = new Queue('test-runner', {
  redis: {
    port: 6379,
    host: 'localhost'
  }
});

// Get all runs for a test
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { testId } = req.query;
    
    if (!testId) {
      return res.status(400).json({ error: 'Test ID is required' });
    }

    const result = await pool.query(
      'SELECT * FROM runs WHERE test_id = $1 ORDER BY started_at DESC',
      [testId]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching runs:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get specific run
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM runs WHERE id = $1',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Run not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching run:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Run test
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { testId } = req.body;

    if (!testId) {
      return res.status(400).json({ error: 'Test ID is required' });
    }

    // Create run record
    const runResult = await pool.query(
      'INSERT INTO runs (test_id, started_at, status) VALUES ($1, NOW(), $2) RETURNING *',
      [testId, 'pending']
    );

    // Add job to queue
    await testQueue.add('run-test', {
      runId: runResult.rows[0].id,
      testId: testId
    });

    res.status(201).json(runResult.rows[0]);
  } catch (error) {
    console.error('Error creating run:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get screenshots for a run
router.get('/:id/screenshots', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM screenshots WHERE run_id = $1 ORDER BY created_at',
      [req.params.id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching screenshots:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get run logs
router.get('/:id/logs', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM runs WHERE id = $1',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Run not found' });
    }

    res.json({
      logs: result.rows[0].error_message || 'No logs available'
    });
  } catch (error) {
    console.error('Error fetching run logs:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
