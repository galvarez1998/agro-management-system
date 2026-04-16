const pool = require('../db');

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

module.exports = { verifyFarmOwnership, verifyUnitOwnership, verifyLotOwnership };
