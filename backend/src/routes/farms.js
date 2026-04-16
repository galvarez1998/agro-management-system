const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const auth = require('../middleware/auth');

router.use(auth);

// GET /api/farms
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT f.*, COUNT(pu.id)::int AS production_units_count
       FROM farms f
       LEFT JOIN production_units pu ON pu.farm_id = f.id
       WHERE f.user_id = $1
       GROUP BY f.id
       ORDER BY f.created_at DESC`,
      [req.user.id]
    );
    return res.json({ data: result.rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/farms
router.post(
  '/',
  [body('name').trim().notEmpty().withMessage('Farm name is required')],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg, errors: errors.array() });
    }
    const { name, location } = req.body;
    try {
      const result = await pool.query(
        'INSERT INTO farms (user_id, name, location) VALUES ($1, $2, $3) RETURNING *',
        [req.user.id, name, location || null]
      );
      return res.status(201).json({ data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/farms/:id
router.get('/:id', async (req, res, next) => {
  try {
    const farmResult = await pool.query(
      `SELECT f.*, COUNT(pu.id)::int AS production_units_count
       FROM farms f
       LEFT JOIN production_units pu ON pu.farm_id = f.id
       WHERE f.id = $1 AND f.user_id = $2
       GROUP BY f.id`,
      [req.params.id, req.user.id]
    );
    if (farmResult.rows.length === 0) {
      return res.status(404).json({ error: 'Farm not found' });
    }
    return res.json({ data: farmResult.rows[0] });
  } catch (err) {
    next(err);
  }
});

// PUT /api/farms/:id
router.put(
  '/:id',
  [body('name').optional().trim().notEmpty().withMessage('Farm name cannot be empty')],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg, errors: errors.array() });
    }
    const { name, location } = req.body;
    try {
      const check = await pool.query(
        'SELECT id FROM farms WHERE id = $1 AND user_id = $2',
        [req.params.id, req.user.id]
      );
      if (check.rows.length === 0) {
        return res.status(404).json({ error: 'Farm not found' });
      }

      const fields = [];
      const values = [];
      let idx = 1;
      if (name !== undefined) { fields.push(`name = $${idx++}`); values.push(name); }
      if (location !== undefined) { fields.push(`location = $${idx++}`); values.push(location); }
      if (fields.length === 0) {
        return res.status(400).json({ error: 'No fields to update' });
      }
      values.push(req.params.id);
      const result = await pool.query(
        `UPDATE farms SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
        values
      );
      return res.json({ data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/farms/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await pool.query(
      'DELETE FROM farms WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Farm not found' });
    }
    return res.json({ data: { deleted: true, id: result.rows[0].id } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
