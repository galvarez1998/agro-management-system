import { useNavigate, useParams } from 'react-router-dom'
import client from '../../../api/client'
import QuickForm from '../../../components/QuickForm'
import toast from 'react-hot-toast'
import { useState } from 'react'

export default function AddPorcinosDailyRecord() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const fields = [
    { name: 'date', label: 'Fecha', type: 'date', required: true, defaultValue: new Date().toISOString().split('T')[0] },
    { name: 'feed_kg', label: 'Alimento consumido (kg)', type: 'number', min: 0, step: '0.1', required: true, placeholder: '150' },
    { name: 'avg_weight', label: 'Peso promedio (kg)', type: 'number', min: 0, step: '0.1', placeholder: '45.5' },
    { name: 'mortality', label: 'Muertes', type: 'number', min: 0, defaultValue: '0', required: true },
    { name: 'treatments', label: 'Tratamientos aplicados', type: 'textarea', placeholder: 'Vitaminas, vacunas...' },
    { name: 'notes', label: 'Observaciones', type: 'textarea', placeholder: 'Novedades del día...' },
  ]

  async function handleSubmit(values) {
    setLoading(true)
    try {
      await client.post(`/porcinos/lots/${id}/records`, values)
      toast.success('Registro guardado')
      navigate(`/porcinos/lots/${id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al guardar registro')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="px-4 py-4">
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold text-gray-900 mb-5">📋 Registro diario — Porcinos</h2>
        <QuickForm fields={fields} onSubmit={handleSubmit} submitLabel="Guardar registro" loading={loading} />
      </div>
    </div>
  )
}
