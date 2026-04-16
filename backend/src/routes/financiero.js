const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const auth = require('../middleware/auth');

router.use(auth);

async function verifyFarmOwnership(farmId, userId) {
  const result = await pool.query(
    'SELECT id FROM farms WHERE id = $1 AND user_id = $2',
    [farmId, userId]
  );
  return result.rows.length > 0;
}

// POST /api/financiero/transactions
router.post(
  '/transactions',
  [
    body('farm_id').isInt().withMessage('farm_id must be an integer'),
    body('transaction_date').isISO8601().withMessage('transaction_date must be a valid date'),
    body('type').isIn(['income', 'expense']).withMessage('type must be income or expense'),
    body('category').trim().notEmpty().withMessage('category is required'),
    body('amount').isFloat({ min: 0 }).withMessage('amount must be a non-negative number'),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg, errors: errors.array() });

    const { farm_id, transaction_date, type, category, amount, description, production_unit_id } = req.body;
    try {
      const owned = await verifyFarmOwnership(farm_id, req.user.id);
      if (!owned) return res.status(404).json({ error: 'Farm not found' });

      const result = await pool.query(
        `INSERT INTO financial_transactions
           (farm_id, transaction_date, type, category, amount, description, production_unit_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [farm_id, transaction_date, type, category, amount, description || null, production_unit_id || null]
      );
      return res.status(201).json({ data: result.rows[0] });
    } catch (err) { next(err); }
  }
);

// GET /api/financiero/transactions?farm_id=X&type=&from=&to=
router.get('/transactions', async (req, res, next) => {
  const { farm_id, type, from, to } = req.query;
  if (!farm_id) return res.status(400).json({ error: 'farm_id is required' });
  try {
    const owned = await verifyFarmOwnership(farm_id, req.user.id);
    if (!owned) return res.status(404).json({ error: 'Farm not found' });

    const conditions = ['ft.farm_id = $1'];
    const values = [farm_id];
    let idx = 2;

    if (type) { conditions.push(`ft.type = $${idx++}`); values.push(type); }
    if (from) { conditions.push(`ft.transaction_date >= $${idx++}`); values.push(from); }
    if (to) { conditions.push(`ft.transaction_date <= $${idx++}`); values.push(to); }

    const result = await pool.query(
      `SELECT ft.*, pu.name AS production_unit_name
       FROM financial_transactions ft
       LEFT JOIN production_units pu ON pu.id = ft.production_unit_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY ft.transaction_date DESC`,
      values
    );
    return res.json({ data: result.rows });
  } catch (err) { next(err); }
});

// GET /api/financiero/summary?farm_id=X&from=&to=
router.get('/summary', async (req, res, next) => {
  const { farm_id, from, to } = req.query;
  if (!farm_id) return res.status(400).json({ error: 'farm_id is required' });
  try {
    const owned = await verifyFarmOwnership(farm_id, req.user.id);
    if (!owned) return res.status(404).json({ error: 'Farm not found' });

    const conditions = ['farm_id = $1'];
    const values = [farm_id];
    let idx = 2;
    if (from) { conditions.push(`transaction_date >= $${idx++}`); values.push(from); }
    if (to) { conditions.push(`transaction_date <= $${idx++}`); values.push(to); }

    const result = await pool.query(
      `SELECT
         COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses
       FROM financial_transactions
       WHERE ${conditions.join(' AND ')}`,
      values
    );
    const { income, expenses } = result.rows[0];
    return res.json({
      data: {
        income: parseFloat(income),
        expenses: parseFloat(expenses),
        profit: parseFloat(income) - parseFloat(expenses),
      }
    });
  } catch (err) { next(err); }
});

// GET /api/financiero/profitability?farm_id=X&from=&to=
router.get('/profitability', async (req, res, next) => {
  const { farm_id, from, to } = req.query;
  if (!farm_id) return res.status(400).json({ error: 'farm_id is required' });
  try {
    const owned = await verifyFarmOwnership(farm_id, req.user.id);
    if (!owned) return res.status(404).json({ error: 'Farm not found' });

    const conditions = ['ft.farm_id = $1'];
    const values = [farm_id];
    let idx = 2;
    if (from) { conditions.push(`ft.transaction_date >= $${idx++}`); values.push(from); }
    if (to) { conditions.push(`ft.transaction_date <= $${idx++}`); values.push(to); }

    const result = await pool.query(
      `SELECT
         pu.id AS production_unit_id,
         pu.name AS unit_name,
         pu.type AS unit_type,
         COALESCE(SUM(CASE WHEN ft.type = 'income' THEN ft.amount ELSE 0 END), 0) AS total_income,
         COALESCE(SUM(CASE WHEN ft.type = 'expense' THEN ft.amount ELSE 0 END), 0) AS total_expenses
       FROM financial_transactions ft
       JOIN production_units pu ON pu.id = ft.production_unit_id
       WHERE ${conditions.join(' AND ')} AND ft.production_unit_id IS NOT NULL
       GROUP BY pu.id, pu.name, pu.type
       ORDER BY pu.name`,
      values
    );

    const rows = result.rows.map(r => ({
      production_unit_id: r.production_unit_id,
      unit_name: r.unit_name,
      unit_type: r.unit_type,
      total_income: parseFloat(r.total_income),
      total_expenses: parseFloat(r.total_expenses),
      profit: parseFloat(r.total_income) - parseFloat(r.total_expenses),
    }));

    return res.json({ data: rows });
  } catch (err) { next(err); }
});

module.exports = router;
