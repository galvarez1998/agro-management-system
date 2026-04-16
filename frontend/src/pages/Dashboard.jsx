import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { useFarm } from '../contexts/FarmContext'
import client from '../api/client'
import StatCard from '../components/StatCard'
import AlertBanner from '../components/AlertBanner'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

function fmt(n) {
  if (n == null) return '0'
  return Number(n).toLocaleString('es-CO')
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { farms, selectedFarm, loadingFarms, loadFarms, selectFarm } = useFarm()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadFarms()
  }, [])

  useEffect(() => {
    if (selectedFarm) fetchDashboard()
  }, [selectedFarm])

  async function fetchDashboard() {
    setLoading(true)
    try {
      const res = await client.get('/dashboard', { params: { farm_id: selectedFarm.id } })
      setData(res.data)
    } catch {
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  const chartData = data?.monthly_summary || []
  const alerts = data?.alerts || []
  const recentTransactions = data?.recent_transactions || []

  const MODULES = [
    { label: 'Porcinos', path: '/porcinos', emoji: '🐖' },
    { label: 'Aves', path: '/aves', emoji: '🐔' },
    { label: 'Pesca', path: '/piscicultura', emoji: '🐟' },
    { label: 'Ganado', path: '/ganado', emoji: '🐄' },
    { label: 'Abejas', path: '/apicultura', emoji: '🐝' },
    { label: 'Finanzas', path: '/financiero', emoji: '💰' },
  ]

  return (
    <div className="px-4 py-4 space-y-5">
      {/* Farm selector */}
      <div>
        {loadingFarms ? (
          <div className="h-10 bg-gray-200 rounded-xl animate-pulse" />
        ) : farms.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-gray-500 text-sm mb-3">No tienes fincas registradas</p>
            <button
              onClick={() => toast('Contacta al administrador para registrar tu finca')}
              className="bg-primary-600 text-white px-6 py-3 rounded-xl text-sm font-medium"
            >
              Agregar finca
            </button>
          </div>
        ) : (
          <select
            value={selectedFarm?.id ?? ''}
            onChange={e => {
              const farm = farms.find(f => String(f.id) === e.target.value)
              if (farm) selectFarm(farm)
            }}
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base font-medium focus:outline-none focus:ring-2 focus:ring-primary-500"
            style={{ minHeight: 44 }}
          >
            {farms.map(f => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        )}
      </div>

      {/* Alerts */}
      {alerts.map((a, i) => (
        <AlertBanner key={i} message={a.message} type={a.type || 'warning'} />
      ))}

      {loading ? (
        <LoadingSpinner />
      ) : !selectedFarm ? null : (
        <>
          {/* Stat cards */}
          <div>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Producción de hoy
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <StatCard
                label="Huevos"
                value={fmt(data?.today?.eggs)}
                unit="und"
                icon="🥚"
                color="amber"
              />
              <StatCard
                label="Miel"
                value={fmt(data?.today?.honey)}
                unit="kg"
                icon="🍯"
                color="amber"
              />
              <StatCard
                label="Mortalidad"
                value={fmt(data?.today?.mortality)}
                unit="animales"
                icon="⚠️"
                color="red"
              />
              <StatCard
                label="Ingresos hoy"
                value={`$${fmt(data?.today?.income)}`}
                icon="💵"
                color="green"
              />
            </div>
          </div>

          {/* Chart */}
          {chartData.length > 0 && (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <h2 className="text-sm font-semibold text-gray-700 mb-3">
                Ingresos vs Gastos (últimos 30 días)
              </h2>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip
                    formatter={v => [`$${Number(v).toLocaleString('es-CO')}`, '']}
                    labelStyle={{ fontSize: 11 }}
                    contentStyle={{ borderRadius: 8, fontSize: 12 }}
                  />
                  <Bar dataKey="income" name="Ingresos" fill="#16a34a" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name="Gastos" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Quick modules */}
          <div>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Módulos
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {MODULES.map(m => (
                <button
                  key={m.path}
                  onClick={() => navigate(m.path)}
                  className="bg-white rounded-2xl p-4 flex flex-col items-center gap-2 shadow-sm border border-gray-100 active:scale-95 transition-transform"
                >
                  <span className="text-3xl">{m.emoji}</span>
                  <span className="text-xs font-medium text-gray-700">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Recent transactions */}
          {recentTransactions.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between px-4 pt-4 pb-2">
                <h2 className="text-sm font-semibold text-gray-700">Últimas transacciones</h2>
                <button
                  onClick={() => navigate('/financiero')}
                  className="text-xs text-primary-600 font-medium"
                >
                  Ver todas
                </button>
              </div>
              <div className="divide-y divide-gray-100">
                {recentTransactions.map((t, i) => (
                  <div key={t.id || i} className="flex items-center justify-between px-4 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{t.description}</p>
                      <p className="text-xs text-gray-400">{t.date}</p>
                    </div>
                    <span
                      className={`text-sm font-semibold ml-3 ${
                        t.type === 'income' ? 'text-green-600' : 'text-red-500'
                      }`}
                    >
                      {t.type === 'income' ? '+' : '-'}${fmt(t.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
