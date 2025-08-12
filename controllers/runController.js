const { pool } = require('../config/database');
const Queue = require('bull');

const testQueue = new Queue('test-runner', {
  redis: {
    port: 6379,
    host: 'localhost'
  }
});

const createRun = async (req, res) => {
  try {
    const { testId } = req.body;

    if (!testId) {
      return res.status(400).json({ error: 'Test ID is required' });
    }

    const result = await pool.query(
      'INSERT INTO runs (test_id, started_at, status) VALUES ($1, NOW(), $2) RETURNING *',
      [testId, 'pending']
    );

    const runId = result.rows[0].id;
    await testQueue.add('run-test', { runId, testId });

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating run:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getRuns = async (req, res) => {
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
};

const getRun = async (req, res) => {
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
};

const getRunScreenshots = async (req, res) => {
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
};

const getRunLogs = async (req, res) => {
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
};

module.exports = {
  createRun,
  getRuns,
  getRun,
  getRunScreenshots,
  getRunLogs
};
