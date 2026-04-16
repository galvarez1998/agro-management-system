import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFarm } from '../../contexts/FarmContext'
import client from '../../api/client'
import toast from 'react-hot-toast'

const INCOME_CATEGORIES = [
  'Venta animales', 'Venta huevos', 'Venta miel', 'Venta leche',
  'Venta carne', 'Venta pescado', 'Subsidio', 'Otro ingreso',
]
const EXPENSE_CATEGORIES = [
  'Alimentos/Concentrado', 'Medicamentos/Vacunas', 'Mano de obra',
  'Servicios públicos', 'Mantenimiento', 'Transporte', 'Insumos',
  'Arrendamiento', 'Otro gasto',
]

export default function AddTransaction() {
  const navigate = useNavigate()
  const { selectedFarm } = useFarm()
  const [type, setType] = useState('income')
  const [form, setForm] = useState({
    category: '',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  })
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!selectedFarm) { toast.error('Selecciona una finca'); return }
    if (!form.amount || Number(form.amount) <= 0) {
      toast.error('Ingresa un monto válido')
      return
    }
    setLoading(true)
    try {
      await client.post('/financiero/transactions', {
        ...form,
        type,
        farm_id: selectedFarm.id,
        amount: Number(form.amount),
      })
      toast.success('Transacción registrada')
      navigate('/financiero')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
  const inputCls = "w-full rounded-xl border border-gray-300 px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary-500"

  return (
    <div className="px-4 py-4">
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold text-gray-900 mb-5">💰 Nueva transacción</h2>

        {/* Type toggle */}
        <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-5">
          <button
            type="button"
            onClick={() => { setType('income'); setForm(f => ({ ...f, category: '' })) }}
            className={`flex-1 py-3 text-base font-semibold transition-colors ${
              type === 'income' ? 'bg-green-600 text-white' : 'bg-white text-gray-500'
            }`}
          >
            ✅ Ingreso
          </button>
          <button
            type="button"
            onClick={() => { setType('expense'); setForm(f => ({ ...f, category: '' })) }}
            className={`flex-1 py-3 text-base font-semibold transition-colors ${
              type === 'expense' ? 'bg-red-500 text-white' : 'bg-white text-gray-500'
            }`}
          >
            ❌ Gasto
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className={inputCls}
              style={{ minHeight: 44 }}
            >
              <option value="">Seleccionar categoría...</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Monto (COP)</label>
            <input
              type="number"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              placeholder="150000"
              min="0"
              step="100"
              required
              className={inputCls}
              style={{ minHeight: 52, fontSize: 20, fontWeight: 600 }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
            <input
              type="text"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Descripción breve..."
              required
              className={inputCls}
              style={{ minHeight: 44 }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
              className={inputCls}
              style={{ minHeight: 44 }}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notas adicionales</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={2}
              placeholder="Detalles adicionales..."
              className={`${inputCls} resize-none`}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full text-white font-semibold rounded-xl py-4 text-base transition-colors disabled:opacity-60 ${
              type === 'income' ? 'bg-green-600 active:bg-green-700' : 'bg-red-500 active:bg-red-600'
            }`}
            style={{ minHeight: 52 }}
          >
            {loading ? 'Guardando...' : `Registrar ${type === 'income' ? 'ingreso' : 'gasto'}`}
          </button>
        </form>
      </div>
    </div>
  )
}
