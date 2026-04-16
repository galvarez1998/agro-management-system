import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import client from '../../../api/client'
import QuickForm from '../../../components/QuickForm'
import toast from 'react-hot-toast'

export default function AddAvesDailyRecord() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const fields = [
    { name: 'date', label: 'Fecha', type: 'date', required: true, defaultValue: new Date().toISOString().split('T')[0] },
    { name: 'feed_kg', label: 'Alimento consumido (kg)', type: 'number', min: 0, step: '0.1', required: true, placeholder: '80' },
    { name: 'egg_count', label: 'Huevos recolectados', type: 'number', min: 0, placeholder: '420 (dejar vacío si es engorde)' },
    { name: 'broken_eggs', label: 'Huevos rotos', type: 'number', min: 0, defaultValue: '0' },
    { name: 'avg_weight', label: 'Peso promedio (g)', type: 'number', min: 0, step: '1', placeholder: '1800' },
    { name: 'mortality', label: 'Muertes', type: 'number', min: 0, defaultValue: '0', required: true },
    { name: 'water_liters', label: 'Agua consumida (litros)', type: 'number', min: 0, step: '0.5', placeholder: '120' },
    { name: 'notes', label: 'Observaciones', type: 'textarea', placeholder: 'Novedades del día...' },
  ]

  async function handleSubmit(values) {
    setLoading(true)
    try {
      await client.post(`/aves/lots/${id}/records`, values)
      toast.success('Registro guardado')
      navigate(`/aves/lots/${id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar registro')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="px-4 py-4">
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold text-gray-900 mb-5">📋 Registro diario — Aves</h2>
        <QuickForm fields={fields} onSubmit={handleSubmit} submitLabel="Guardar registro" loading={loading} />
      </div>
    </div>
  )
}
