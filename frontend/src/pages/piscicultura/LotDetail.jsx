import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import client from '../../api/client'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatCard from '../../components/StatCard'
import QuickForm from '../../components/QuickForm'
import toast from 'react-hot-toast'

export default function PisciculturaLotDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [lot, setLot] = useState(null)
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchData() }, [id])

  async function fetchData() {
    setLoading(true)
    try {
      const [lotRes, recRes] = await Promise.all([
        client.get(`/piscicultura/lots/${id}`),
        client.get(`/piscicultura/lots/${id}/records`),
      ])
      setLot(lotRes.data)
      setRecords(recRes.data || [])
    } catch {
      setLot(null)
    } finally {
      setLoading(false)
    }
  }

  const recordFields = [
    { name: 'date', label: 'Fecha', type: 'date', required: true, defaultValue: new Date().toISOString().split('T')[0] },
    { name: 'feed_kg', label: 'Alimento (kg)', type: 'number', min: 0, step: '0.01', required: true, placeholder: '5' },
    { name: 'avg_weight_g', label: 'Peso promedio (g)', type: 'number', min: 0, placeholder: '250' },
    { name: 'mortality', label: 'Muertes', type: 'number', min: 0, defaultValue: '0' },
    { name: 'water_temp', label: 'Temperatura agua (°C)', type: 'number', min: 0, step: '0.1', placeholder: '24.5' },
    { name: 'oxygen_ppm', label: 'Oxígeno (ppm)', type: 'number', min: 0, step: '0.1', placeholder: '6.5' },
    { name: 'ph', label: 'pH', type: 'number', min: 0, step: '0.1', placeholder: '7.0' },
    { name: 'notes', label: 'Observaciones', type: 'textarea', placeholder: 'Novedades...' },
  ]

  async function handleRecord(values) {
    setSaving(true)
    try {
      await client.post(`/piscicultura/lots/${id}/records`, values)
      toast.success('Registro guardado')
      setShowForm(false)
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner />
  if (!lot) return <div className="p-4 text-center text-gray-500">Estanque no encontrado</div>

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-1">{lot.name}</h2>
        <p className="text-sm text-gray-500 capitalize">{lot.species} · {lot.animal_count} peces · Desde {lot.start_date || '—'}</p>
        {lot.pond_volume_m3 && (
          <p className="text-xs text-gray-400 mt-1">Estanque: {lot.pond_volume_m3} m³</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Peces" value={lot.animal_count} icon="🐟" color="blue" />
        <StatCard label="Peso prom" value={lot.avg_weight_g} unit="g" icon="⚖️" color="green" />
        <StatCard label="Mortalidad" value={lot.mortality_total ?? 0} icon="⚠️" color="red" />
        <StatCard label="Sobrevivencia" value={lot.survival_rate ? `${lot.survival_rate}%` : '—'} icon="📊" color="green" />
      </div>

      <button
        onClick={() => setShowForm(!showForm)}
        className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white font-semibold rounded-xl py-4 active:bg-primary-700"
        style={{ minHeight: 52 }}
      >
        <Plus size={20} /> Registrar día
      </button>

      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <QuickForm fields={recordFields} onSubmit={handleRecord} submitLabel="Guardar" loading={saving} />
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Registros</h3>
        {records.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100">
            <p className="text-gray-400 text-sm">No hay registros aún</p>
          </div>
        ) : (
          <div className="space-y-2">
            {records.map((r, i) => (
              <div key={r.id || i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-gray-900">{r.date}</span>
                  {r.mortality > 0 && (
                    <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                      Mort: {r.mortality}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs text-gray-500">
                  <span>Alimento: <strong>{r.feed_kg} kg</strong></span>
                  <span>Peso: <strong>{r.avg_weight_g ?? '—'} g</strong></span>
                  <span>Temp: <strong>{r.water_temp ?? '—'}°C</strong></span>
                </div>
                {(r.oxygen_ppm || r.ph) && (
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 mt-1">
                    {r.oxygen_ppm && <span>O₂: <strong>{r.oxygen_ppm} ppm</strong></span>}
                    {r.ph && <span>pH: <strong>{r.ph}</strong></span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
