import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, Legend,
} from 'recharts'
import { useFarm } from '../../contexts/FarmContext'
import client from '../../api/client'
import LoadingSpinner from '../../components/LoadingSpinner'

function fmt(n) {
  return Number(n || 0).toLocaleString('es-CO')
}

export default function Reports() {
  const { selectedFarm } = useFarm()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState(null)
  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date()
    d.setDate(1)
    return d.toISOString().split('T')[0]
  })
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().split('T')[0])

  useEffect(() => {
    if (selectedFarm) fetchReports()
  }, [selectedFarm, dateFrom, dateTo])

  async function fetchReports() {
    setLoading(true)
    try {
      const res = await client.get('/financiero/reports', {
        params: { farm_id: selectedFarm.id, date_from: dateFrom, date_to: dateTo },
      })
      setData(res.data)
    } catch {
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  if (!selectedFarm) {
    return (
      <div className="flex flex-col items-center justify-center h-64 px-4 text-center">
        <p className="text-gray-500">Selecciona una finca en el dashboard</p>
      </div>
    )
  }

  const dailyData = data?.daily_summary || []
  const byModule = data?.by_module || []
  const transactions = data?.transactions || []

  return (
    <div className="px-4 py-4 space-y-5">
      {/* Date range */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Período de análisis</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Desde</label>
            <input
              type="date"
              value={dateFrom}
              onChange={e => setDateFrom(e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Hasta</label>
            <input
              type="date"
              value={dateTo}
              onChange={e => setDateTo(e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          {/* Summary cards */}
          {data && (
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-green-50 rounded-2xl p-3 text-center">
                <p className="text-xs text-green-600 font-medium">Ingresos</p>
                <p className="text-base font-bold text-green-700">${fmt(data.total_income)}</p>
              </div>
              <div className="bg-red-50 rounded-2xl p-3 text-center">
                <p className="text-xs text-red-600 font-medium">Gastos</p>
                <p className="text-base font-bold text-red-600">${fmt(data.total_expense)}</p>
              </div>
              <div className={`rounded-2xl p-3 text-center ${data.net >= 0 ? 'bg-blue-50' : 'bg-orange-50'}`}>
                <p className={`text-xs font-medium ${data.net >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>Utilidad</p>
                <p className={`text-base font-bold ${data.net >= 0 ? 'text-blue-700' : 'text-orange-600'}`}>
                  ${fmt(data.net)}
                </p>
              </div>
            </div>
          )}

          {/* Daily income vs expense line chart */}
          {dailyData.length > 0 && (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Ingresos vs Gastos diarios</h3>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={dailyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 9 }} />
                  <Tooltip
                    formatter={v => [`$${Number(v).toLocaleString('es-CO')}`, '']}
                    contentStyle={{ borderRadius: 8, fontSize: 11 }}
                  />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                  <Line type="monotone" dataKey="income" name="Ingresos" stroke="#16a34a" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="expense" name="Gastos" stroke="#ef4444" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* By module bar chart */}
          {byModule.length > 0 && (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Rentabilidad por módulo</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={byModule} margin={{ top: 0, right: 0, left: -20, bottom: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="module" tick={{ fontSize: 9 }} angle={-30} textAnchor="end" />
                  <YAxis tick={{ fontSize: 9 }} />
                  <Tooltip
                    formatter={v => [`$${Number(v).toLocaleString('es-CO')}`, '']}
                    contentStyle={{ borderRadius: 8, fontSize: 11 }}
                  />
                  <Bar dataKey="income" name="Ingresos" fill="#16a34a" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name="Gastos" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Transactions table */}
          {transactions.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-700">
                  Todas las transacciones ({transactions.length})
                </h3>
              </div>
              <div className="divide-y divide-gray-100">
                {transactions.map((t, i) => (
                  <div key={t.id || i} className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-2 h-2 rounded-full shrink-0 ${t.type === 'income' ? 'bg-green-500' : 'bg-red-500'}`} />
                      <div className="min-w-0">
                        <p className="text-sm text-gray-800 truncate">{t.description}</p>
                        <p className="text-xs text-gray-400">{t.category} · {t.date}</p>
                      </div>
                    </div>
                    <span className={`text-sm font-semibold ml-2 shrink-0 ${t.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                      {t.type === 'income' ? '+' : '-'}${fmt(t.amount)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex justify-between text-sm">
                <span className="font-medium text-gray-600">Total ingresos:</span>
                <span className="font-bold text-green-600">${fmt(data?.total_income)}</span>
              </div>
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex justify-between text-sm">
                <span className="font-medium text-gray-600">Total gastos:</span>
                <span className="font-bold text-red-500">${fmt(data?.total_expense)}</span>
              </div>
            </div>
          )}

          {!data && (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100">
              <p className="text-gray-400 text-sm">No hay datos para el período seleccionado</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
