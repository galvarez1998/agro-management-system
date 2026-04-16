const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const auth = require('../middleware/auth');

router.use(auth);

const MODULE_TYPE = 'apicultura';

async function verifyFarmOwnership(farmId, userId) {
  const result = await pool.query(
    'SELECT id FROM farms WHERE id = $1 AND user_id = $2',
    [farmId, userId]
  );
  return result.rows.length > 0;
}

async function verifyUnitOwnership(unitId, userId) {
  const result = await pool.query(
    `SELECT pu.id FROM production_units pu
     JOIN farms f ON f.id = pu.farm_id
     WHERE pu.id = $1 AND f.user_id = $2`,
    [unitId, userId]
  );
  return result.rows.length > 0;
}

async function verifyLotOwnership(lotId, userId) {
  const result = await pool.query(
    `SELECT l.id FROM lots l
     JOIN production_units pu ON pu.id = l.production_unit_id
     JOIN farms f ON f.id = pu.farm_id
     WHERE l.id = $1 AND f.user_id = $2`,
    [lotId, userId]
  );
  return result.rows.length > 0;
}

async function verifyBeehiveOwnership(beehiveId, userId) {
  const result = await pool.query(
    `SELECT b.id FROM beehives b
     JOIN production_units pu ON pu.id = b.production_unit_id
     JOIN farms f ON f.id = pu.farm_id
     WHERE b.id = $1 AND f.user_id = $2`,
    [beehiveId, userId]
  );
  return result.rows.length > 0;
}

// GET /api/apicultura/units?farm_id=X
router.get('/units', async (req, res, next) => {
  const { farm_id } = req.query;
  if (!farm_id) return res.status(400).json({ error: 'farm_id is required' });
  try {
    const owned = await verifyFarmOwnership(farm_id, req.user.id);
    if (!owned) return res.status(404).json({ error: 'Farm not found' });
    const result = await pool.query(
      `SELECT * FROM production_units WHERE farm_id = $1 AND type = $2 ORDER BY created_at DESC`,
      [farm_id, MODULE_TYPE]
    );
    return res.json({ data: result.rows });
  } catch (err) { next(err); }
});

// POST /api/apicultura/units
router.post('/units',
  [body('farm_id').isInt().withMessage('farm_id must be an integer'),
   body('name').trim().notEmpty().withMessage('name is required')],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });
    const { farm_id, name } = req.body;
    try {
      const owned = await verifyFarmOwnership(farm_id, req.user.id);
      if (!owned) return res.status(404).json({ error: 'Farm not found' });
      const result = await pool.query(
        `INSERT INTO production_units (farm_id, type, name) VALUES ($1, $2, $3) RETURNING *`,
        [farm_id, MODULE_TYPE, name]
      );
      return res.status(201).json({ data: result.rows[0] });
    } catch (err) { next(err); }
  }
);

// GET /api/apicultura/lots?unit_id=X
router.get('/lots', async (req, res, next) => {
  const { unit_id } = req.query;
  if (!unit_id) return res.status(400).json({ error: 'unit_id is required' });
  try {
    const owned = await verifyUnitOwnership(unit_id, req.user.id);
    if (!owned) return res.status(404).json({ error: 'Production unit not found' });
    const result = await pool.query(
      `SELECT * FROM lots WHERE production_unit_id = $1 ORDER BY created_at DESC`,
      [unit_id]
    );
    return res.json({ data: result.rows });
  } catch (err) { next(err); }
});

// POST /api/apicultura/lots
router.post('/lots',
  [body('production_unit_id').isInt().withMessage('production_unit_id is required'),
   body('name').trim().notEmpty().withMessage('name is required'),
   body('quantity').isInt({ min: 0 }).withMessage('quantity must be a non-negative integer'),
   body('entry_date').isISO8601().withMessage('entry_date must be a valid date')],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });
    const { production_unit_id, name, quantity, entry_date, notes } = req.body;
    try {
      const owned = await verifyUnitOwnership(production_unit_id, req.user.id);
      if (!owned) return res.status(404).json({ error: 'Production unit not found' });
      const result = await pool.query(
        `INSERT INTO lots (production_unit_id, name, quantity, entry_date, notes)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [production_unit_id, name, quantity, entry_date, notes || null]
      );
      return res.status(201).json({ data: result.rows[0] });
    } catch (err) { next(err); }
  }
);

// GET /api/apicultura/lots/:id
router.get('/lots/:id', async (req, res, next) => {
  try {
    const owned = await verifyLotOwnership(req.params.id, req.user.id);
    if (!owned) return res.status(404).json({ error: 'Lot not found' });
    const result = await pool.query('SELECT * FROM lots WHERE id = $1', [req.params.id]);
    return res.json({ data: result.rows[0] });
  } catch (err) { next(err); }
});

// POST /api/apicultura/lots/:id/daily
router.post('/lots/:id/daily',
  [body('record_date').isISO8601().withMessage('record_date must be a valid date'),
   body('honey_kg').isFloat({ min: 0 }).withMessage('honey_kg must be a non-negative number')],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });
    const { record_date, honey_kg, notes } = req.body;
    try {
      const owned = await verifyLotOwnership(req.params.id, req.user.id);
      if (!owned) return res.status(404).json({ error: 'Lot not found' });
      const result = await pool.query(
        `INSERT INTO daily_records (lot_id, record_date, honey_kg, notes)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [req.params.id, record_date, honey_kg, notes || null]
      );
      return res.status(201).json({ data: result.rows[0] });
    } catch (err) { next(err); }
  }
);

// GET /api/apicultura/lots/:id/daily
router.get('/lots/:id/daily', async (req, res, next) => {
  try {
    const owned = await verifyLotOwnership(req.params.id, req.user.id);
    if (!owned) return res.status(404).json({ error: 'Lot not found' });
    const result = await pool.query(
      `SELECT * FROM daily_records WHERE lot_id = $1 ORDER BY record_date DESC`,
      [req.params.id]
    );
    return res.json({ data: result.rows });
  } catch (err) { next(err); }
});

// POST /api/apicultura/lots/:id/feed
router.post('/lots/:id/feed',
  [body('record_date').isISO8601().withMessage('record_date must be a valid date'),
   body('quantity_kg').isFloat({ min: 0 }).withMessage('quantity_kg must be a non-negative number')],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });
    const { record_date, quantity_kg, feed_type, cost } = req.body;
    try {
      const owned = await verifyLotOwnership(req.params.id, req.user.id);
      if (!owned) return res.status(404).json({ error: 'Lot not found' });
      const result = await pool.query(
        `INSERT INTO feed_consumption (lot_id, record_date, quantity_kg, feed_type, cost)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [req.params.id, record_date, quantity_kg, feed_type || null, cost || null]
      );
      return res.status(201).json({ data: result.rows[0] });
    } catch (err) { next(err); }
  }
);

// GET /api/apicultura/lots/:id/feed
router.get('/lots/:id/feed', async (req, res, next) => {
  try {
    const owned = await verifyLotOwnership(req.params.id, req.user.id);
    if (!owned) return res.status(404).json({ error: 'Lot not found' });
    const result = await pool.query(
      `SELECT * FROM feed_consumption WHERE lot_id = $1 ORDER BY record_date DESC`,
      [req.params.id]
    );
    return res.json({ data: result.rows });
  } catch (err) { next(err); }
});

// POST /api/apicultura/lots/:id/mortality
router.post('/lots/:id/mortality',
  [body('record_date').isISO8601().withMessage('record_date must be a valid date'),
   body('quantity').isInt({ min: 1 }).withMessage('quantity must be a positive integer')],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });
    const { record_date, quantity, cause } = req.body;
    try {
      const owned = await verifyLotOwnership(req.params.id, req.user.id);
      if (!owned) return res.status(404).json({ error: 'Lot not found' });
      const result = await pool.query(
        `INSERT INTO mortality (lot_id, record_date, quantity, cause)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [req.params.id, record_date, quantity, cause || null]
      );
      return res.status(201).json({ data: result.rows[0] });
    } catch (err) { next(err); }
  }
);

// GET /api/apicultura/lots/:id/mortality
router.get('/lots/:id/mortality', async (req, res, next) => {
  try {
    const owned = await verifyLotOwnership(req.params.id, req.user.id);
    if (!owned) return res.status(404).json({ error: 'Lot not found' });
    const result = await pool.query(
      `SELECT * FROM mortality WHERE lot_id = $1 ORDER BY record_date DESC`,
      [req.params.id]
    );
    return res.json({ data: result.rows });
  } catch (err) { next(err); }
});

// POST /api/apicultura/lots/:id/harvest
router.post('/lots/:id/harvest',
  [body('harvest_date').isISO8601().withMessage('harvest_date must be a valid date'),
   body('quantity').isFloat({ min: 0 }).withMessage('quantity must be a non-negative number'),
   body('unit').trim().notEmpty().withMessage('unit is required')],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });
    const { harvest_date, quantity, unit, revenue, notes } = req.body;
    try {
      const owned = await verifyLotOwnership(req.params.id, req.user.id);
      if (!owned) return res.status(404).json({ error: 'Lot not found' });
      const result = await pool.query(
        `INSERT INTO harvests (lot_id, harvest_date, quantity, unit, revenue, notes)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [req.params.id, harvest_date, quantity, unit, revenue || null, notes || null]
      );
      return res.status(201).json({ data: result.rows[0] });
    } catch (err) { next(err); }
  }
);

// GET /api/apicultura/lots/:id/harvest
router.get('/lots/:id/harvest', async (req, res, next) => {
  try {
    const owned = await verifyLotOwnership(req.params.id, req.user.id);
    if (!owned) return res.status(404).json({ error: 'Lot not found' });
    const result = await pool.query(
      `SELECT * FROM harvests WHERE lot_id = $1 ORDER BY harvest_date DESC`,
      [req.params.id]
    );
    return res.json({ data: result.rows });
  } catch (err) { next(err); }
});

// GET /api/apicultura/beehives?unit_id=X
router.get('/beehives', async (req, res, next) => {
  const { unit_id } = req.query;
  if (!unit_id) return res.status(400).json({ error: 'unit_id is required' });
  try {
    const owned = await verifyUnitOwnership(unit_id, req.user.id);
    if (!owned) return res.status(404).json({ error: 'Production unit not found' });
    const result = await pool.query(
      `SELECT * FROM beehives WHERE production_unit_id = $1 ORDER BY created_at DESC`,
      [unit_id]
    );
    return res.json({ data: result.rows });
  } catch (err) { next(err); }
});

// POST /api/apicultura/beehives
router.post('/beehives',
  [body('production_unit_id').isInt().withMessage('production_unit_id is required'),
   body('identifier').trim().notEmpty().withMessage('identifier is required')],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });
    const { production_unit_id, identifier, status, installation_date, notes } = req.body;
    try {
      const owned = await verifyUnitOwnership(production_unit_id, req.user.id);
      if (!owned) return res.status(404).json({ error: 'Production unit not found' });
      const result = await pool.query(
        `INSERT INTO beehives (production_unit_id, identifier, status, installation_date, notes)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [production_unit_id, identifier, status || 'active', installation_date || null, notes || null]
      );
      return res.status(201).json({ data: result.rows[0] });
    } catch (err) { next(err); }
  }
);

// PUT /api/apicultura/beehives/:id
router.put('/beehives/:id', async (req, res, next) => {
  try {
    const owned = await verifyBeehiveOwnership(req.params.id, req.user.id);
    if (!owned) return res.status(404).json({ error: 'Beehive not found' });

    const { status, notes, identifier, installation_date } = req.body;
    const fields = [];
    const values = [];
    let idx = 1;
    if (status !== undefined) { fields.push(`status = $${idx++}`); values.push(status); }
    if (notes !== undefined) { fields.push(`notes = $${idx++}`); values.push(notes); }
    if (identifier !== undefined) { fields.push(`identifier = $${idx++}`); values.push(identifier); }
    if (installation_date !== undefined) { fields.push(`installation_date = $${idx++}`); values.push(installation_date); }
    if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });

    values.push(req.params.id);
    const result = await pool.query(
      `UPDATE beehives SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    return res.json({ data: result.rows[0] });
  } catch (err) { next(err); }
});

// DELETE /api/apicultura/beehives/:id
router.delete('/beehives/:id', async (req, res, next) => {
  try {
    const owned = await verifyBeehiveOwnership(req.params.id, req.user.id);
    if (!owned) return res.status(404).json({ error: 'Beehive not found' });

    const result = await pool.query(
      'DELETE FROM beehives WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    return res.json({ data: { deleted: true, id: result.rows[0].id } });
  } catch (err) { next(err); }
});

module.exports = router;
