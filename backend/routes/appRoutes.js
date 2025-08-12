const express = require('express');
const router = express.Router();
/* Disabled authentication middleware to allow public access */
 // const { authenticateToken } = require('../middleware/authMiddleware');
const { pool } = require('../config/database');

/* Get all apps - public access */
router.get('/', async (req, res) => {

  try {
    const result = await pool.query(
      'SELECT id, name, bubble_app_url, created_at FROM apps ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching apps:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/* Create new app - public access */
router.post('/', async (req, res) => {

  try {
    const { name, bubble_app_url, bubble_api_token } = req.body;

    if (!name || !bubble_app_url) {
      return res.status(400).json({ error: 'Name and Bubble app URL are required' });
    }

    const result = await pool.query(
      'INSERT INTO apps (name, bubble_app_url, bubble_api_token_encrypted) VALUES ($1, $2, $3) RETURNING *',
      [name, bubble_app_url, bubble_api_token] // TODO: Encrypt token
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creating app:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/* Get specific app - public access */
router.get('/:id', async (req, res) => {

  try {
    const result = await pool.query(
      'SELECT id, name, bubble_app_url, created_at FROM apps WHERE id = $1',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'App not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching app:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/* Update app - public access */
router.put('/:id', async (req, res) => {

  try {
    const { name, bubble_app_url, bubble_api_token } = req.body;

    const result = await pool.query(
      'UPDATE apps SET name = $1, bubble_app_url = $2, bubble_api_token_encrypted = $3 WHERE id = $4 RETURNING *',
      [name, bubble_app_url, bubble_api_token, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'App not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating app:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/* Delete app - public access */
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM apps WHERE id = $1 RETURNING *',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'App not found' });
    }

    res.json({ message: 'App deleted successfully' });
  } catch (error) {
    console.error('Error deleting app:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
