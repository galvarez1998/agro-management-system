-- Clean slate
TRUNCATE TABLE
  pasture_movements,
  animal_events,
  beehives,
  financial_transactions,
  harvests,
  mortality,
  feed_consumption,
  daily_records,
  lots,
  production_units,
  farms,
  users
RESTART IDENTITY CASCADE;

-- ============================================================
-- USERS
-- password = 'demo1234' (bcrypt, saltRounds=10) — FOR DEMO ONLY. Never use this hash in production.
-- ============================================================
INSERT INTO users (id, name, email, password, role) VALUES
  (1, 'Demo User', 'demo@agro.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'user')
ON CONFLICT DO NOTHING;

-- ============================================================
-- FARMS
-- ============================================================
INSERT INTO farms (id, user_id, name, location) VALUES
  (1, 1, 'Finca Demo', 'Valle del Cauca, Colombia')
ON CONFLICT DO NOTHING;

-- ============================================================
-- PRODUCTION UNITS  (farm_id=1)
-- ============================================================
INSERT INTO production_units (id, farm_id, type, name) VALUES
  (1, 1, 'porcinos',       'Porqueriza Principal'),
  (2, 1, 'aves_ponedoras', 'Galpón Ponedoras A'),
  (3, 1, 'aves_engorde',   'Galpón Engorde B'),
  (4, 1, 'piscicultura',   'Estanque Tilapia 1'),
  (5, 1, 'ganado',         'Potrero Norte'),
  (6, 1, 'apicultura',     'Colmenar Principal')
ON CONFLICT DO NOTHING;

-- ============================================================
-- LOTS  (one per unit)
-- ============================================================
INSERT INTO lots (id, production_unit_id, name, quantity, entry_date, notes) VALUES
  (1, 1, 'Lote Porcinos #1',    120, CURRENT_DATE - 60, 'Lote inicial de cerdos'),
  (2, 2, 'Lote Ponedoras #1',   500, CURRENT_DATE - 45, 'Gallinas ponedoras Hy-Line'),
  (3, 3, 'Lote Engorde #1',     300, CURRENT_DATE - 30, 'Pollos de engorde Ross'),
  (4, 4, 'Lote Tilapia #1',    2000, CURRENT_DATE - 90, 'Tilapia roja'),
  (5, 5, 'Lote Ganado #1',       50, CURRENT_DATE - 120,'Ganado bovino Brahman'),
  (6, 6, 'Lote Colmenas #1',     40, CURRENT_DATE - 180,'Colmenas activas')
ON CONFLICT DO NOTHING;

-- ============================================================
-- DAILY RECORDS  (last 7 days for each lot)
-- ============================================================
-- Porcinos (lot 1) – weight tracking
INSERT INTO daily_records (lot_id, record_date, weight_kg) VALUES
  (1, CURRENT_DATE - 6, 78.5),
  (1, CURRENT_DATE - 5, 79.2),
  (1, CURRENT_DATE - 4, 79.8),
  (1, CURRENT_DATE - 3, 80.4),
  (1, CURRENT_DATE - 2, 81.0),
  (1, CURRENT_DATE - 1, 81.6),
  (1, CURRENT_DATE,     82.1)
ON CONFLICT DO NOTHING;

-- Aves ponedoras (lot 2) – egg production
INSERT INTO daily_records (lot_id, record_date, eggs_quantity) VALUES
  (2, CURRENT_DATE - 6, 440),
  (2, CURRENT_DATE - 5, 445),
  (2, CURRENT_DATE - 4, 448),
  (2, CURRENT_DATE - 3, 450),
  (2, CURRENT_DATE - 2, 443),
  (2, CURRENT_DATE - 1, 451),
  (2, CURRENT_DATE,     447)
ON CONFLICT DO NOTHING;

-- Aves engorde (lot 3) – weight tracking
INSERT INTO daily_records (lot_id, record_date, weight_kg) VALUES
  (3, CURRENT_DATE - 6, 1.85),
  (3, CURRENT_DATE - 5, 1.92),
  (3, CURRENT_DATE - 4, 1.98),
  (3, CURRENT_DATE - 3, 2.05),
  (3, CURRENT_DATE - 2, 2.11),
  (3, CURRENT_DATE - 1, 2.18),
  (3, CURRENT_DATE,     2.24)
ON CONFLICT DO NOTHING;

-- Piscicultura (lot 4) – weight tracking
INSERT INTO daily_records (lot_id, record_date, weight_kg) VALUES
  (4, CURRENT_DATE - 6, 0.32),
  (4, CURRENT_DATE - 5, 0.33),
  (4, CURRENT_DATE - 4, 0.34),
  (4, CURRENT_DATE - 3, 0.35),
  (4, CURRENT_DATE - 2, 0.36),
  (4, CURRENT_DATE - 1, 0.37),
  (4, CURRENT_DATE,     0.38)
ON CONFLICT DO NOTHING;

-- Ganado (lot 5) – weight tracking
INSERT INTO daily_records (lot_id, record_date, weight_kg) VALUES
  (5, CURRENT_DATE - 6, 395.0),
  (5, CURRENT_DATE - 5, 396.5),
  (5, CURRENT_DATE - 4, 397.0),
  (5, CURRENT_DATE - 3, 398.2),
  (5, CURRENT_DATE - 2, 399.0),
  (5, CURRENT_DATE - 1, 400.0),
  (5, CURRENT_DATE,     401.5)
ON CONFLICT DO NOTHING;

-- Apicultura (lot 6) – honey production
INSERT INTO daily_records (lot_id, record_date, honey_kg) VALUES
  (6, CURRENT_DATE - 6, 2.5),
  (6, CURRENT_DATE - 5, 2.8),
  (6, CURRENT_DATE - 4, 3.0),
  (6, CURRENT_DATE - 3, 2.6),
  (6, CURRENT_DATE - 2, 2.9),
  (6, CURRENT_DATE - 1, 3.1),
  (6, CURRENT_DATE,     3.2)
ON CONFLICT DO NOTHING;

-- ============================================================
-- FEED CONSUMPTION
-- ============================================================
INSERT INTO feed_consumption (lot_id, record_date, quantity_kg, feed_type, cost) VALUES
  (1, CURRENT_DATE - 6, 240.0, 'Concentrado inicio',  120000),
  (1, CURRENT_DATE - 3, 240.0, 'Concentrado inicio',  120000),
  (2, CURRENT_DATE - 6, 75.0,  'Postura premium',      52500),
  (2, CURRENT_DATE - 3, 75.0,  'Postura premium',      52500),
  (3, CURRENT_DATE - 6, 90.0,  'Engorde fase 2',       54000),
  (3, CURRENT_DATE - 3, 90.0,  'Engorde fase 2',       54000),
  (4, CURRENT_DATE - 6, 60.0,  'Concentrado acuícola', 48000),
  (4, CURRENT_DATE - 3, 60.0,  'Concentrado acuícola', 48000),
  (5, CURRENT_DATE - 6, 500.0, 'Sal mineralizada',     35000),
  (5, CURRENT_DATE - 3, 500.0, 'Sal mineralizada',     35000),
  (6, CURRENT_DATE - 6, 10.0,  'Sustituto de miel',    15000),
  (6, CURRENT_DATE - 3, 10.0,  'Sustituto de miel',    15000)
ON CONFLICT DO NOTHING;

-- ============================================================
-- MORTALITY
-- ============================================================
INSERT INTO mortality (lot_id, record_date, quantity, cause) VALUES
  (1, CURRENT_DATE - 5, 1, 'Causa desconocida'),
  (2, CURRENT_DATE - 4, 2, 'Enfermedad respiratoria'),
  (3, CURRENT_DATE - 3, 3, 'Estrés por calor'),
  (4, CURRENT_DATE - 6, 5, 'Parásitos'),
  (5, CURRENT_DATE - 2, 1, 'Accidente'),
  (6, CURRENT_DATE - 1, 1, 'Colmena débil')
ON CONFLICT DO NOTHING;

-- ============================================================
-- HARVESTS
-- ============================================================
INSERT INTO harvests (lot_id, harvest_date, quantity, unit, revenue, notes) VALUES
  (1, CURRENT_DATE - 10, 850.0,  'kg',    3825000, 'Venta a frigorífico local'),
  (2, CURRENT_DATE - 7,  3000.0, 'unidad', 900000, 'Venta huevos semana 1'),
  (3, CURRENT_DATE - 5,  250.0,  'kg',    1750000, 'Primera cosecha pollos'),
  (4, CURRENT_DATE - 8,  600.0,  'kg',    2400000, 'Cosecha tilapia'),
  (5, CURRENT_DATE - 15, 400.0,  'kg',    2800000, 'Venta novillos'),
  (6, CURRENT_DATE - 7,  45.0,   'kg',     675000, 'Miel cosecha primer ciclo')
ON CONFLICT DO NOTHING;

-- ============================================================
-- FINANCIAL TRANSACTIONS
-- ============================================================
INSERT INTO financial_transactions (farm_id, production_unit_id, transaction_date, type, category, amount, description) VALUES
  -- Ingresos
  (1, 1, CURRENT_DATE - 10, 'income',  'Venta animales',   3825000, 'Venta cerdos frigorífico'),
  (1, 2, CURRENT_DATE - 7,  'income',  'Venta producción',  900000, 'Venta huevos semana'),
  (1, 3, CURRENT_DATE - 5,  'income',  'Venta animales',   1750000, 'Venta pollos engorde'),
  (1, 4, CURRENT_DATE - 8,  'income',  'Venta producción', 2400000, 'Cosecha tilapia'),
  (1, 5, CURRENT_DATE - 15, 'income',  'Venta animales',   2800000, 'Venta novillo'),
  (1, 6, CURRENT_DATE - 7,  'income',  'Venta producción',  675000, 'Venta miel'),
  -- Gastos
  (1, 1, CURRENT_DATE - 6,  'expense', 'Alimentación',      240000, 'Concentrado cerdos'),
  (1, 2, CURRENT_DATE - 6,  'expense', 'Alimentación',      105000, 'Alimento ponedoras'),
  (1, 3, CURRENT_DATE - 6,  'expense', 'Alimentación',      108000, 'Alimento engorde'),
  (1, 4, CURRENT_DATE - 6,  'expense', 'Alimentación',       96000, 'Alimento peces'),
  (1, 5, CURRENT_DATE - 6,  'expense', 'Alimentación',       70000, 'Sales minerales'),
  (1, NULL, CURRENT_DATE - 12, 'expense', 'Mantenimiento',  150000, 'Reparación galpón'),
  (1, NULL, CURRENT_DATE - 20, 'expense', 'Veterinaria',    200000, 'Vacunación general'),
  (1, NULL, CURRENT_DATE - 3,  'expense', 'Servicios',       85000, 'Agua y energía')
ON CONFLICT DO NOTHING;

-- ============================================================
-- BEEHIVES  (apicultura unit_id=6)
-- ============================================================
INSERT INTO beehives (id, production_unit_id, identifier, status, installation_date, notes) VALUES
  (1, 6, 'COL-001', 'active',   CURRENT_DATE - 180, 'Colmena productiva'),
  (2, 6, 'COL-002', 'active',   CURRENT_DATE - 180, 'Colmena productiva'),
  (3, 6, 'COL-003', 'active',   CURRENT_DATE - 150, NULL),
  (4, 6, 'COL-004', 'inactive', CURRENT_DATE - 120, 'En revisión sanitaria'),
  (5, 6, 'COL-005', 'active',   CURRENT_DATE - 90,  NULL)
ON CONFLICT DO NOTHING;

-- ============================================================
-- ANIMAL EVENTS  (ganado lot_id=5)
-- ============================================================
INSERT INTO animal_events (lot_id, event_date, event_type, description, cost) VALUES
  (5, CURRENT_DATE - 30, 'vacunacion',     'Vacuna aftosa anual',          80000),
  (5, CURRENT_DATE - 20, 'desparasitacion','Ivermectina 1% dosis completa', 45000),
  (5, CURRENT_DATE - 10, 'pesaje',         'Pesaje mensual rutinario',         NULL),
  (5, CURRENT_DATE - 5,  'tratamiento',    'Antibiótico preventivo lote',   35000)
ON CONFLICT DO NOTHING;

-- ============================================================
-- PASTURE MOVEMENTS  (ganado lot_id=5)
-- ============================================================
INSERT INTO pasture_movements (lot_id, movement_date, from_pasture, to_pasture, notes) VALUES
  (5, CURRENT_DATE - 45, NULL,         'Potrero A', 'Ingreso inicial al potrero A'),
  (5, CURRENT_DATE - 30, 'Potrero A',  'Potrero B', 'Rotación programada'),
  (5, CURRENT_DATE - 15, 'Potrero B',  'Potrero C', 'Rotación mensual'),
  (5, CURRENT_DATE - 2,  'Potrero C',  'Potrero A', 'Ciclo completado, retorno')
ON CONFLICT DO NOTHING;

-- Reset sequences to avoid PK conflicts on future inserts
SELECT setval('users_id_seq',              COALESCE((SELECT MAX(id) FROM users), 1));
SELECT setval('farms_id_seq',              COALESCE((SELECT MAX(id) FROM farms), 1));
SELECT setval('production_units_id_seq',   COALESCE((SELECT MAX(id) FROM production_units), 1));
SELECT setval('lots_id_seq',               COALESCE((SELECT MAX(id) FROM lots), 1));
SELECT setval('daily_records_id_seq',      COALESCE((SELECT MAX(id) FROM daily_records), 1));
SELECT setval('feed_consumption_id_seq',   COALESCE((SELECT MAX(id) FROM feed_consumption), 1));
SELECT setval('mortality_id_seq',          COALESCE((SELECT MAX(id) FROM mortality), 1));
SELECT setval('harvests_id_seq',           COALESCE((SELECT MAX(id) FROM harvests), 1));
SELECT setval('financial_transactions_id_seq', COALESCE((SELECT MAX(id) FROM financial_transactions), 1));
SELECT setval('animal_events_id_seq',      COALESCE((SELECT MAX(id) FROM animal_events), 1));
SELECT setval('beehives_id_seq',           COALESCE((SELECT MAX(id) FROM beehives), 1));
SELECT setval('pasture_movements_id_seq',  COALESCE((SELECT MAX(id) FROM pasture_movements), 1));
