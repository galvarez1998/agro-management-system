import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import client from '../../api/client'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatCard from '../../components/StatCard'
import QuickForm from '../../components/QuickForm'
import toast from 'react-hot-toast'

const EVENT_TYPES = [
  { value: 'vacuna', label: '💉 Vacuna' },
  { value: 'desparasitacion', label: '🪱 Desparasitación' },
  { value: 'vitaminizacion', label: '💊 Vitaminización' },
  { value: 'parto', label: '🐮 Parto' },
  { value: 'inseminacion', label: '🔬 Inseminación' },
  { value: 'pesaje', label: '⚖️ Pesaje' },
  { value: 'enfermedad', label: '🤒 Enfermedad' },
  { value: 'otro', label: '📝 Otro' },
]

export default function GanadoLotDetail() {
  const { id } = useParams()
  const [animal, setAnimal] = useState(null)
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchData() }, [id])

  async function fetchData() {
    setLoading(true)
    try {
      const [animalRes, eventsRes] = await Promise.all([
        client.get(`/ganado/animals/${id}`),
        client.get(`/ganado/animals/${id}/events`),
      ])
      setAnimal(animalRes.data)
      setEvents(eventsRes.data || [])
    } catch {
      setAnimal(null)
    } finally {
      setLoading(false)
    }
  }

  const eventFields = [
    { name: 'date', label: 'Fecha', type: 'date', required: true, defaultValue: new Date().toISOString().split('T')[0] },
    { name: 'event_type', label: 'Tipo de evento', type: 'select', required: true, options: EVENT_TYPES },
    { name: 'weight_kg', label: 'Peso en este evento (kg)', type: 'number', min: 0, step: '0.5', placeholder: '480' },
    { name: 'product', label: 'Producto aplicado', type: 'text', placeholder: 'Ej: Ivermectina 3.5% - 10ml' },
    { name: 'cost', label: 'Costo (COP)', type: 'number', min: 0, placeholder: '25000' },
    { name: 'notes', label: 'Observaciones', type: 'textarea', placeholder: 'Detalles del evento...' },
  ]

  async function handleEvent(values) {
    setSaving(true)
    try {
      await client.post(`/ganado/animals/${id}/events`, values)
      toast.success('Evento registrado')
      setShowForm(false)
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al registrar evento')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner />
  if (!animal) return <div className="p-4 text-center text-gray-500">Animal no encontrado</div>

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-xl font-bold text-gray-900">{animal.identifier}</h2>
          <span className="text-2xl">{animal.sex === 'hembra' ? '♀' : '♂'}</span>
        </div>
        <p className="text-sm text-gray-500">
          {animal.breed || 'Sin raza'} · {animal.purpose} · Nació: {animal.birth_date || '—'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Peso actual" value={animal.weight_kg} unit="kg" icon="⚖️" color="green" />
        <StatCard label="Eventos" value={events.length} icon="📋" color="blue" />
      </div>

      <button
        onClick={() => setShowForm(!showForm)}
        className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white font-semibold rounded-xl py-4 active:bg-primary-700"
        style={{ minHeight: 52 }}
      >
        <Plus size={20} /> Registrar evento
      </button>

      {showForm && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <QuickForm fields={eventFields} onSubmit={handleEvent} submitLabel="Guardar evento" loading={saving} />
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Historial de eventos</h3>
        {events.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100">
            <p className="text-gray-400 text-sm">No hay eventos registrados</p>
          </div>
        ) : (
          <div className="space-y-2">
            {events.map((ev, i) => {
              const evType = EVENT_TYPES.find(t => t.value === ev.event_type)
              return (
                <div key={ev.id || i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span>{evType?.label || ev.event_type}</span>
                    </div>
                    <span className="text-xs text-gray-400">{ev.date}</span>
                  </div>
                  <div className="flex gap-4 text-xs text-gray-500">
                    {ev.weight_kg && <span>Peso: <strong>{ev.weight_kg} kg</strong></span>}
                    {ev.product && <span>Producto: <strong>{ev.product}</strong></span>}
                    {ev.cost && <span>Costo: <strong>${Number(ev.cost).toLocaleString('es-CO')}</strong></span>}
                  </div>
                  {ev.notes && <p className="text-xs text-gray-400 mt-1 italic">{ev.notes}</p>}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
