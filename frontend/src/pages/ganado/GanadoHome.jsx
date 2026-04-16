import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useFarm } from '../../contexts/FarmContext'
import client from '../../api/client'
import LoadingSpinner from '../../components/LoadingSpinner'
import QuickForm from '../../components/QuickForm'
import toast from 'react-hot-toast'

const PURPOSES = [
  { value: 'carne', label: '🥩 Carne' },
  { value: 'leche', label: '🥛 Leche' },
  { value: 'doble_proposito', label: '🐄 Doble propósito' },
  { value: 'cria', label: '🐮 Cría' },
]
const BREEDS = ['Holstein', 'Brahman', 'Angus', 'Simmental', 'Normando', 'Cebu', 'Criollo', 'Otro']

export default function GanadoHome() {
  const navigate = useNavigate()
  const { selectedFarm } = useFarm()
  const [animals, setAnimals] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (selectedFarm) fetchAnimals()
  }, [selectedFarm])

  async function fetchAnimals() {
    setLoading(true)
    try {
      const res = await client.get('/ganado/animals', { params: { farm_id: selectedFarm.id } })
      setAnimals(res.data || [])
    } catch {
      setAnimals([])
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { name: 'identifier', label: 'Identificador (arete/nombre)', type: 'text', placeholder: 'Ej: 001 o Canela', required: true },
    { name: 'breed', label: 'Raza', type: 'select', options: BREEDS.map(b => ({ value: b, label: b })) },
    { name: 'purpose', label: 'Propósito', type: 'select', required: true, options: PURPOSES },
    {
      name: 'sex',
      label: 'Sexo',
      type: 'select',
      required: true,
      options: [{ value: 'hembra', label: 'Hembra' }, { value: 'macho', label: 'Macho' }],
    },
    { name: 'birth_date', label: 'Fecha de nacimiento', type: 'date' },
    { name: 'weight_kg', label: 'Peso actual (kg)', type: 'number', min: 0, step: '0.5', placeholder: '450' },
    { name: 'notes', label: 'Observaciones', type: 'textarea', placeholder: 'Estado de salud, observaciones...' },
  ]

  async function handleCreate(values) {
    if (!selectedFarm) { toast.error('Selecciona una finca'); return }
    setSaving(true)
    try {
      await client.post('/ganado/animals', { ...values, farm_id: selectedFarm.id })
      toast.success('Animal registrado')
      setShowForm(false)
      fetchAnimals()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al registrar animal')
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
          <Plus size={16} /> Registrar animal
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-4">
          <h3 className="text-base font-bold text-gray-900 mb-4">🐄 Registrar animal</h3>
          <QuickForm fields={fields} onSubmit={handleCreate} submitLabel="Registrar" loading={saving} />
        </div>
      )}

      <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-100 mb-3 flex gap-4 text-sm">
        <span className="text-gray-500">Total: <strong className="text-gray-900">{animals.length}</strong></span>
        <span className="text-gray-500">Hembras: <strong className="text-gray-900">{animals.filter(a => a.sex === 'hembra').length}</strong></span>
        <span className="text-gray-500">Machos: <strong className="text-gray-900">{animals.filter(a => a.sex === 'macho').length}</strong></span>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : animals.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100">
          <div className="text-5xl mb-3">🐄</div>
          <p className="text-gray-500 font-medium">No hay animales registrados</p>
          <p className="text-gray-400 text-sm mt-1">Registra tu primer animal</p>
        </div>
      ) : (
        <div className="space-y-3">
          {animals.map(animal => (
            <div
              key={animal.id}
              onClick={() => navigate(`/ganado/animals/${animal.id}`)}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:bg-gray-50 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{animal.identifier}</h3>
                  <p className="text-sm text-gray-500">
                    {animal.breed || 'Sin raza'} · {animal.sex === 'hembra' ? '♀' : '♂'} · {PURPOSES.find(p => p.value === animal.purpose)?.label || animal.purpose}
                  </p>
                </div>
                <div className="text-right">
                  {animal.weight_kg && (
                    <p className="text-sm font-medium text-gray-700">{animal.weight_kg} kg</p>
                  )}
                  <p className="text-xs text-gray-400">{animal.birth_date || '—'}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
