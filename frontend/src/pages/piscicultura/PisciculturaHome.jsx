import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useFarm } from '../../contexts/FarmContext'
import client from '../../api/client'
import LoadingSpinner from '../../components/LoadingSpinner'
import toast from 'react-hot-toast'
import QuickForm from '../../components/QuickForm'

export default function PisciculturaHome() {
  const navigate = useNavigate()
  const { selectedFarm } = useFarm()
  const [lots, setLots] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (selectedFarm) fetchLots()
  }, [selectedFarm])

  async function fetchLots() {
    setLoading(true)
    try {
      const res = await client.get('/piscicultura/lots', { params: { farm_id: selectedFarm.id } })
      setLots(res.data || [])
    } catch {
      setLots([])
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { name: 'name', label: 'Nombre del estanque/lote', type: 'text', placeholder: 'Estanque 1', required: true },
    {
      name: 'species',
      label: 'Especie',
      type: 'select',
      required: true,
      options: [
        { value: 'tilapia', label: 'Tilapia' },
        { value: 'trucha', label: 'Trucha' },
        { value: 'cachama', label: 'Cachama' },
        { value: 'bocachico', label: 'Bocachico' },
        { value: 'carpa', label: 'Carpa' },
        { value: 'otro', label: 'Otro' },
      ],
    },
    { name: 'animal_count', label: 'Número de alevinos', type: 'number', min: 1, required: true, placeholder: '1000' },
    { name: 'pond_volume_m3', label: 'Volumen del estanque (m³)', type: 'number', min: 0, step: '0.1', placeholder: '50' },
    { name: 'start_date', label: 'Fecha de siembra', type: 'date', required: true, defaultValue: new Date().toISOString().split('T')[0] },
    { name: 'notes', label: 'Observaciones', type: 'textarea', placeholder: 'Notas...' },
  ]

  async function handleCreate(values) {
    if (!selectedFarm) { toast.error('Selecciona una finca'); return }
    setSaving(true)
    try {
      await client.post('/piscicultura/lots', { ...values, farm_id: selectedFarm.id })
      toast.success('Estanque creado')
      setShowForm(false)
      fetchLots()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al crear estanque')
    } finally {
      setSaving(false)
    }
  }

  if (!selectedFarm) {
    return (
      <div className="flex flex-col items-center justify-center h-64 px-4 text-center">
        <p className="text-gray-500">Selecciona una finca en el dashboard</p>
      </div>
    )
  }

  return (
    <div className="px-4 py-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-700">{selectedFarm.name}</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-medium"
          style={{ minHeight: 44 }}
        >
          <Plus size={16} /> Nuevo estanque
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-4">
          <h3 className="text-base font-bold text-gray-900 mb-4">🐟 Nuevo estanque</h3>
          <QuickForm fields={fields} onSubmit={handleCreate} submitLabel="Crear estanque" loading={saving} />
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : lots.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100">
          <div className="text-5xl mb-3">🐟</div>
          <p className="text-gray-500 font-medium">No hay estanques registrados</p>
          <p className="text-gray-400 text-sm mt-1">Agrega tu primer estanque</p>
        </div>
      ) : (
        <div className="space-y-3">
          {lots.map(lot => (
            <div
              key={lot.id}
              onClick={() => navigate(`/piscicultura/lots/${lot.id}`)}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:bg-gray-50 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{lot.name}</h3>
                  <p className="text-sm text-gray-500">
                    {lot.species} · {lot.animal_count ?? 0} peces
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-2 py-1 rounded-lg text-xs font-medium bg-blue-100 text-blue-700">
                    Activo
                  </span>
                  <p className="text-xs text-gray-400 mt-1">{lot.start_date || '—'}</p>
                </div>
              </div>
              {lot.avg_weight && (
                <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-500">
                  Peso prom: <strong>{lot.avg_weight} g</strong>
                  {lot.survival_rate != null && (
                    <> · Sobrevivencia: <strong>{lot.survival_rate}%</strong></>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
