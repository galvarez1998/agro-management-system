import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useFarm } from '../../contexts/FarmContext'
import client from '../../api/client'
import LoadingSpinner from '../../components/LoadingSpinner'
import QuickForm from '../../components/QuickForm'
import toast from 'react-hot-toast'

const HIVE_TYPES = [
  { value: 'langstroth', label: 'Langstroth' },
  { value: 'top_bar', label: 'Top Bar' },
  { value: 'warre', label: 'Warré' },
  { value: 'rustica', label: 'Rústica' },
]

export default function ApiculturaHome() {
  const navigate = useNavigate()
  const { selectedFarm } = useFarm()
  const [beehives, setBeehives] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (selectedFarm) fetchBeehives()
  }, [selectedFarm])

  async function fetchBeehives() {
    setLoading(true)
    try {
      const res = await client.get('/apicultura/beehives', { params: { farm_id: selectedFarm.id } })
      setBeehives(res.data || [])
    } catch {
      setBeehives([])
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { name: 'identifier', label: 'Identificador de colmena', type: 'text', placeholder: 'Ej: Colmena 01', required: true },
    { name: 'hive_type', label: 'Tipo de colmena', type: 'select', required: true, options: HIVE_TYPES },
    {
      name: 'queen_status',
      label: 'Estado de la reina',
      type: 'select',
      options: [
        { value: 'present', label: 'Presente' },
        { value: 'absent', label: 'Ausente' },
        { value: 'unknown', label: 'Desconocido' },
      ],
      defaultValue: 'present',
    },
    { name: 'frames_count', label: 'Número de marcos con cría', type: 'number', min: 0, placeholder: '8' },
    { name: 'installation_date', label: 'Fecha de instalación', type: 'date', defaultValue: new Date().toISOString().split('T')[0] },
    { name: 'location', label: 'Ubicación en la finca', type: 'text', placeholder: 'Ej: Sector norte, bajo el guamo' },
    { name: 'notes', label: 'Observaciones', type: 'textarea', placeholder: 'Estado general, carácter de las abejas...' },
  ]

  async function handleCreate(values) {
    if (!selectedFarm) { toast.error('Selecciona una finca'); return }
    setSaving(true)
    try {
      await client.post('/apicultura/beehives', { ...values, farm_id: selectedFarm.id })
      toast.success('Colmena registrada')
      setShowForm(false)
      fetchBeehives()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al registrar colmena')
    } finally {
      setSaving(false)
    }
  }

  const QUEEN_LABEL = { present: '👑 Presente', absent: '❌ Ausente', unknown: '❓ Desconocido' }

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
        <div>
          <h2 className="text-base font-semibold text-gray-700">{selectedFarm.name}</h2>
          <p className="text-xs text-gray-400">{beehives.length} colmena{beehives.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-medium"
          style={{ minHeight: 44 }}
        >
          <Plus size={16} /> Nueva colmena
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-4">
          <h3 className="text-base font-bold text-gray-900 mb-4">🐝 Nueva colmena</h3>
          <QuickForm fields={fields} onSubmit={handleCreate} submitLabel="Registrar colmena" loading={saving} />
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : beehives.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100">
          <div className="text-5xl mb-3">🐝</div>
          <p className="text-gray-500 font-medium">No hay colmenas registradas</p>
          <p className="text-gray-400 text-sm mt-1">Registra tu primera colmena</p>
        </div>
      ) : (
        <div className="space-y-3">
          {beehives.map(hive => (
            <div
              key={hive.id}
              onClick={() => navigate(`/apicultura/beehives/${hive.id}`)}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:bg-gray-50 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{hive.identifier}</h3>
                  <p className="text-sm text-gray-500">
                    {hive.hive_type} · {hive.frames_count ?? '—'} marcos
                  </p>
                </div>
                <div className="text-right">
                  <span className={`inline-block px-2 py-1 rounded-lg text-xs font-medium ${
                    hive.queen_status === 'present' ? 'bg-amber-100 text-amber-700' :
                    hive.queen_status === 'absent' ? 'bg-red-100 text-red-600' :
                    'bg-gray-100 text-gray-500'
                  }`}>
                    {QUEEN_LABEL[hive.queen_status] || '—'}
                  </span>
                  {hive.last_harvest_kg != null && (
                    <p className="text-xs text-gray-400 mt-1">Último: {hive.last_harvest_kg} kg</p>
                  )}
                </div>
              </div>
              {hive.location && (
                <p className="text-xs text-gray-400 mt-2">📍 {hive.location}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
