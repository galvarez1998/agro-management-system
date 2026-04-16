import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import client from '../../api/client'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatCard from '../../components/StatCard'
import QuickForm from '../../components/QuickForm'
import toast from 'react-hot-toast'

const INSPECTION_FIELDS = [
  { name: 'date', label: 'Fecha', type: 'date', required: true, defaultValue: new Date().toISOString().split('T')[0] },
  {
    name: 'queen_status',
    label: 'Estado de la reina',
    type: 'select',
    required: true,
    options: [
      { value: 'present', label: 'Presente' },
      { value: 'absent', label: 'Ausente' },
      { value: 'unknown', label: 'Desconocido' },
    ],
  },
  { name: 'frames_brood', label: 'Marcos con cría', type: 'number', min: 0, placeholder: '8' },
  { name: 'frames_honey', label: 'Marcos con miel', type: 'number', min: 0, placeholder: '4' },
  { name: 'population', label: 'Población estimada', type: 'select', options: [
    { value: 'debil', label: 'Débil' },
    { value: 'media', label: 'Media' },
    { value: 'fuerte', label: 'Fuerte' },
  ]},
  { name: 'varroa_level', label: 'Nivel de varroa', type: 'select', options: [
    { value: 'bajo', label: 'Bajo (<2%)' },
    { value: 'medio', label: 'Medio (2-5%)' },
    { value: 'alto', label: 'Alto (>5%)' },
  ]},
  { name: 'treatment', label: 'Tratamiento aplicado', type: 'text', placeholder: 'Ej: Ácido oxálico 3.5%' },
  { name: 'honey_harvest_kg', label: 'Cosecha de miel (kg)', type: 'number', min: 0, step: '0.1', placeholder: '0' },
  { name: 'notes', label: 'Observaciones', type: 'textarea', placeholder: 'Comportamiento, novedades...' },
]

export default function BeehiveDetail() {
  const { id } = useParams()
  const [hive, setHive] = useState(null)
  const [inspections, setInspections] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchData() }, [id])

  async function fetchData() {
    setLoading(true)
    try {
      const [hiveRes, insRes] = await Promise.all([
        client.get(`/apicultura/beehives/${id}`),
        client.get(`/apicultura/beehives/${id}/inspections`),
      ])
      setHive(hiveRes.data)
      setInspections(insRes.data || [])
    } catch {
      setHive(null)
    } finally {
      setLoading(false)
    }
  }

  async function handleInspection(values) {
    setSaving(true)
    try {
      await client.post(`/apicultura/beehives/${id}/inspections`, values)
      toast.success('Inspección registrada')
      setShowForm(false)
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al registrar inspección')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner />
  if (!hive) return <div className="p-4 text-center text-gray-500">Colmena no encontrada</div>

  const totalHoney = inspections.reduce((sum, ins) => sum + (Number(ins.honey_harvest_kg) || 0), 0)

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-xl font-bold text-gray-900">{hive.identifier}</h2>
          <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
            hive.queen_status === 'present' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'
          }`}>
            {hive.queen_status === 'present' ? '👑 Con reina' : '❌ Sin reina'}
          </span>
        </div>
        <p className="text-sm text-gray-500">{hive.hive_type} · Desde {hive.installation_date || '—'}</p>
        {hive.location && <p className="text-xs text-gray-400 mt-1">📍 {hive.location}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Total miel cosechada" value={totalHoney.toFixed(1)} unit="kg" icon="🍯" color="amber" />
        <StatCard label="Inspecciones" value={inspections.length} icon="🔍" color="blue" />
        <StatCard label="Marcos cría" value={hive.frames_count} icon="🍯" color="green" />
        <StatCard label="Última cosecha" value={hive.last_harvest_kg ?? '—'} unit="kg" icon="🪣" color="amber" />
      </div>

      <button
        onClick={() => setShowForm(!showForm)}
        className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white font-semibold rounded-xl py-4 active:bg-primary-700"
        style={{ minHeight: 52 }}
      >
        <Plus size={20} /> Registrar inspección
      </button>

      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <QuickForm fields={INSPECTION_FIELDS} onSubmit={handleInspection} submitLabel="Guardar inspección" loading={saving} />
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Inspecciones</h3>
        {inspections.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100">
            <p className="text-gray-400 text-sm">No hay inspecciones registradas</p>
          </div>
        ) : (
          <div className="space-y-2">
            {inspections.map((ins, i) => (
              <div key={ins.id || i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-gray-900">{ins.date}</span>
                  {ins.honey_harvest_kg > 0 && (
                    <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                      🍯 {ins.honey_harvest_kg} kg
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                  <span>Reina: <strong>{ins.queen_status === 'present' ? 'Presente' : ins.queen_status === 'absent' ? 'Ausente' : '?'}</strong></span>
                  {ins.frames_brood != null && <span>Cría: <strong>{ins.frames_brood} marcos</strong></span>}
                  {ins.population && <span>Población: <strong>{ins.population}</strong></span>}
                  {ins.varroa_level && <span>Varroa: <strong>{ins.varroa_level}</strong></span>}
                </div>
                {ins.treatment && <p className="text-xs text-blue-600 mt-1">💊 {ins.treatment}</p>}
                {ins.notes && <p className="text-xs text-gray-400 mt-1 italic">{ins.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
