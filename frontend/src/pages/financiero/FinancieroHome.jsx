import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, BarChart2 } from 'lucide-react'
import { useFarm } from '../../contexts/FarmContext'
import client from '../../api/client'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatCard from '../../components/StatCard'

function fmt(n) {
  if (n == null) return '0'
  return Number(n).toLocaleString('es-CO')
}

export default function FinancieroHome() {
  const navigate = useNavigate()
  const { selectedFarm } = useFarm()
  const [summary, setSummary] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (selectedFarm) fetchData()
  }, [selectedFarm])

  async function fetchData() {
    setLoading(true)
    try {
      const [summaryRes, txRes] = await Promise.all([
        client.get('/financiero/summary', { params: { farm_id: selectedFarm.id } }),
        client.get('/financiero/transactions', { params: { farm_id: selectedFarm.id, limit: 20 } }),
      ])
      setSummary(summaryRes.data)
      setTransactions(txRes.data || [])
    } catch {
      setSummary(null)
      setTransactions([])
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

  const income = summary?.total_income ?? 0
  const expense = summary?.total_expense ?? 0
  const net = income - expense

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">Mes actual — {selectedFarm.name}</p>
        <button
          onClick={() => navigate('/financiero/reports')}
          className="flex items-center gap-1 text-primary-600 text-sm font-medium"
        >
          <BarChart2 size={16} /> Reportes
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Ingresos" value={`$${fmt(income)}`} icon="💵" color="green" />
            <StatCard label="Gastos" value={`$${fmt(expense)}`} icon="💸" color="red" />
            <StatCard
              label="Utilidad neta"
              value={`${net >= 0 ? '' : '-'}$${fmt(Math.abs(net))}`}
              icon={net >= 0 ? '📈' : '📉'}
              color={net >= 0 ? 'green' : 'red'}
            />
            <StatCard label="Transacciones" value={summary?.transaction_count ?? 0} icon="📋" color="blue" />
          </div>

          <button
            onClick={() => navigate('/financiero/add')}
            className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white font-semibold rounded-xl py-4 active:bg-primary-700"
            style={{ minHeight: 52 }}
          >
            <Plus size={20} /> Registrar transacción
          </button>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="px-4 pt-4 pb-2">
              <h2 className="text-sm font-semibold text-gray-700">Transacciones recientes</h2>
            </div>
            {transactions.length === 0 ? (
              <div className="px-4 pb-6 text-center">
                <p className="text-gray-400 text-sm py-4">No hay transacciones registradas</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {transactions.map((t, i) => (
                  <div key={t.id || i} className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          t.type === 'income' ? 'bg-green-500' : 'bg-red-500'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{t.description}</p>
                        <p className="text-xs text-gray-400">{t.category} · {t.date}</p>
                      </div>
                    </div>
                    <span
                      className={`text-sm font-semibold ml-3 shrink-0 ${
                        t.type === 'income' ? 'text-green-600' : 'text-red-500'
                      }`}
                    >
                      {t.type === 'income' ? '+' : '-'}${fmt(t.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
