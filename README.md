# 🌱 AgroGestión - Sistema de Gestión Agropecuaria

Aplicación web full-stack para la gestión integral de fincas agropecuarias en Colombia. Permite registrar producción, controlar costos, analizar rentabilidad y tomar decisiones basadas en datos.

## 🐄 Módulos Incluidos

- **🐖 Porcicultura** - Registro de animales, lotes, consumo de alimento, mortalidad
- **🐔 Avicultura** - Gallinas ponedoras y pollos de engorde, producción de huevos
- **🐟 Piscicultura** - Siembra de peces, alimentación, cosechas
- **🐄 Ganadería** - Inventario animal, movimientos de potreros, eventos sanitarios
- **🐝 Apicultura** - Colmenas, producción de miel, estado de colmenas
- **💰 Financiero** - Ingresos, gastos, flujo de caja, rentabilidad por actividad
- **📊 Dashboard** - Resumen diario, alertas de mortalidad, gráficas

## 🏗️ Arquitectura

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18 + Vite + TailwindCSS |
| Backend | Node.js + Express |
| Base de datos | PostgreSQL 15 |
| Autenticación | JWT |
| Contenedores | Docker + Docker Compose |

## 🚀 Inicio Rápido con Docker (Recomendado)

### Prerrequisitos
- [Docker](https://www.docker.com/get-started) instalado
- [Docker Compose](https://docs.docker.com/compose/install/) instalado

### Pasos

```bash
# 1. Clonar el repositorio
git clone <url-del-repositorio>
cd agro-management-system

# 2. Iniciar todos los servicios
docker compose up -d

# 3. Abrir en el navegador
# http://localhost
```

La base de datos se inicializa automáticamente con el esquema y datos de ejemplo.

**Credenciales de demostración:**
- Email: `demo@agro.com`
- Contraseña: `demo1234`

## 💻 Desarrollo Local (Sin Docker)

### Prerrequisitos
- Node.js 18+
- PostgreSQL 15+

### Backend

```bash
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de PostgreSQL

# Crear base de datos
createdb agro_db

# Ejecutar schema y seed
npm run db:migrate
npm run db:seed

# Iniciar servidor de desarrollo
npm run dev
# Servidor en http://localhost:3001
```

### Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Configurar variables de entorno (opcional)
cp .env.example .env

# Iniciar servidor de desarrollo
npm run dev
# App en http://localhost:5173
```

## 📡 API REST

### Autenticación

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/auth/register` | Registrar nuevo usuario |
| POST | `/api/auth/login` | Iniciar sesión (retorna JWT) |

### Fincas

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/farms` | Listar fincas del usuario |
| POST | `/api/farms` | Crear finca |
| GET | `/api/farms/:id` | Detalle de finca |
| PUT | `/api/farms/:id` | Actualizar finca |
| DELETE | `/api/farms/:id` | Eliminar finca |

### Módulos Productivos

Cada módulo (`porcinos`, `aves`, `piscicultura`, `ganado`, `apicultura`) expone:

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/{modulo}/units` | Listar unidades productivas |
| POST | `/api/{modulo}/units` | Crear unidad productiva |
| GET | `/api/{modulo}/lots` | Listar lotes |
| POST | `/api/{modulo}/lots` | Crear lote |
| GET | `/api/{modulo}/lots/:id` | Detalle de lote |
| POST | `/api/{modulo}/lots/:id/daily` | Agregar registro diario |
| POST | `/api/{modulo}/lots/:id/feed` | Agregar consumo de alimento |
| POST | `/api/{modulo}/lots/:id/mortality` | Registrar mortalidad |
| POST | `/api/{modulo}/lots/:id/harvest` | Registrar cosecha |

### Dashboard

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/dashboard?farm_id=X` | Resumen general de la finca |

### Financiero

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/financiero/transactions` | Listar transacciones |
| POST | `/api/financiero/transactions` | Agregar transacción |
| GET | `/api/financiero/summary` | Resumen ingresos vs gastos |
| GET | `/api/financiero/profitability` | Rentabilidad por unidad |

Todos los endpoints (excepto auth) requieren header: `Authorization: Bearer <token>`

## 🗃️ Modelo de Datos

```
users
  └── farms
        └── production_units (type: porcinos|aves_ponedoras|aves_engorde|piscicultura|ganado|apicultura)
              └── lots
                    ├── daily_records
                    ├── feed_consumption
                    ├── mortality
                    ├── harvests
                    ├── animal_events (ganado)
                    └── pasture_movements (ganado)
        └── financial_transactions
        └── beehives (apicultura)
```

## ⚙️ Variables de Entorno

### Backend (`.env`)
```
PORT=3001
DATABASE_URL=postgresql://postgres:password@localhost:5432/agro_db
JWT_SECRET=tu-clave-secreta-muy-segura
NODE_ENV=development
```

### Frontend (`.env`)
```
VITE_API_URL=/api
```

## 🔐 Seguridad

- Contraseñas hasheadas con bcrypt (salt rounds: 10)
- Tokens JWT con expiración de 7 días
- Validación de propiedad en todos los recursos (un usuario solo accede a sus fincas)
- Consultas SQL parametrizadas (protección contra SQL injection)
- CORS configurado

## 📱 Diseño Mobile-First

- Navegación inferior con 7 módulos de acceso rápido
- Formularios optimizados para ingreso rápido (< 30 segundos por operación)
- Tarjetas grandes y táctiles (mínimo 44px)
- Funciona en conexiones lentas

## 🧑‍💻 Estructura del Proyecto

```
agro-management-system/
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── index.js
│       ├── db.js
│       ├── db/
│       │   ├── schema.sql
│       │   └── seed.sql
│       ├── middleware/
│       │   ├── auth.js
│       │   └── errorHandler.js
│       ├── routes/
│       │   ├── auth.js
│       │   ├── farms.js
│       │   ├── dashboard.js
│       │   ├── porcinos.js
│       │   ├── aves.js
│       │   ├── piscicultura.js
│       │   ├── ganado.js
│       │   ├── apicultura.js
│       │   └── financiero.js
│       └── utils/
│           └── ownership.js
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── App.jsx
│       ├── api/
│       ├── components/
│       ├── contexts/
│       ├── hooks/
│       └── pages/
├── docker-compose.yml
└── README.md
```

## 📊 Datos de Ejemplo

Al ejecutar con Docker o el seed.sql, se cargan:
- 1 usuario demo (`demo@agro.com` / `demo1234`)
- 1 finca "Finca El Progreso"
- Unidades productivas de cada tipo
- Lotes activos con registros de producción
- Transacciones financieras del último mes

## 🤝 Contribuir

1. Fork del repositorio
2. Crear rama: `git checkout -b feature/nueva-funcionalidad`
3. Commit: `git commit -m 'feat: descripción'`
4. Push: `git push origin feature/nueva-funcionalidad`
5. Abrir Pull Request

## 📄 Licencia

MIT
