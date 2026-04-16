const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

router.use(auth);

// GET /api/dashboard?farm_id=X
router.get('/', async (req, res, next) => {
  const { farm_id } = req.query;
  if (!farm_id) return res.status(400).json({ error: 'farm_id is required' });

  try {
    // Verify farm ownership
    const farmCheck = await pool.query(
      'SELECT id FROM farms WHERE id = $1 AND user_id = $2',
      [farm_id, req.user.id]
    );
    if (farmCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Farm not found' });
    }

    // 1. Today's production
    const todayProduction = await pool.query(
      `SELECT
         pu.name AS unit_name,
         pu.type,
         COALESCE(SUM(dr.eggs_quantity), 0)::int AS eggs_today,
         ROUND(AVG(dr.weight_kg)::numeric, 2) AS weight_avg,
         COALESCE(SUM(dr.honey_kg), 0)::numeric AS honey_today
       FROM production_units pu
       JOIN lots l ON l.production_unit_id = pu.id
       JOIN daily_records dr ON dr.lot_id = l.id
       WHERE pu.farm_id = $1
         AND dr.record_date = CURRENT_DATE
       GROUP BY pu.id, pu.name, pu.type
       ORDER BY pu.name`,
      [farm_id]
    );

    // 2. Financial summary (last 30 days)
    const financialSummary = await pool.query(
      `SELECT
         COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS income_30d,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS expenses_30d
       FROM financial_transactions
       WHERE farm_id = $1
         AND transaction_date >= CURRENT_DATE - INTERVAL '30 days'`,
      [farm_id]
    );
    const { income_30d, expenses_30d } = financialSummary.rows[0];

    // 3. Mortality alerts: lots with mortality in last 7 days exceeding threshold
    const MORTALITY_ALERT_THRESHOLD = parseFloat(process.env.MORTALITY_ALERT_THRESHOLD || '0.05');
    const mortalityAlerts = await pool.query(
      `SELECT
         l.id AS lot_id,
         l.name AS lot_name,
         l.quantity AS lot_quantity,
         pu.name AS unit_name,
         pu.type AS unit_type,
         SUM(m.quantity)::int AS mortality_count,
         ROUND((SUM(m.quantity)::numeric / NULLIF(l.quantity, 0)) * 100, 2) AS mortality_rate
       FROM lots l
       JOIN production_units pu ON pu.id = l.production_unit_id
       JOIN mortality m ON m.lot_id = l.id
       WHERE pu.farm_id = $1
         AND m.record_date >= CURRENT_DATE - INTERVAL '7 days'
       GROUP BY l.id, l.name, l.quantity, pu.name, pu.type
       HAVING (SUM(m.quantity)::numeric / NULLIF(l.quantity, 0)) > $2
       ORDER BY mortality_rate DESC`,
      [farm_id, MORTALITY_ALERT_THRESHOLD]
    );

    // 4. Recent transactions (last 5)
    const recentTransactions = await pool.query(
      `SELECT id, transaction_date AS date, type, category, amount, description
       FROM financial_transactions
       WHERE farm_id = $1
       ORDER BY transaction_date DESC, id DESC
       LIMIT 5`,
      [farm_id]
    );

    return res.json({
      data: {
        today_production: todayProduction.rows,
        financial_summary: {
          income_30d: parseFloat(income_30d),
          expenses_30d: parseFloat(expenses_30d),
          profit_30d: parseFloat(income_30d) - parseFloat(expenses_30d),
        },
        mortality_alerts: mortalityAlerts.rows,
        recent_transactions: recentTransactions.rows,
      }
    });
  } catch (err) { next(err); }
});

module.exports = router;
