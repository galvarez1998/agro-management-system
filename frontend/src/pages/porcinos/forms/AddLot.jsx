import { useNavigate } from 'react-router-dom'
import { useFarm } from '../../../contexts/FarmContext'
import client from '../../../api/client'
import QuickForm from '../../../components/QuickForm'
import toast from 'react-hot-toast'
import { useState } from 'react'

const BREEDS = ['Landrace', 'Yorkshire', 'Duroc', 'Hampshire', 'Pietrain', 'Criollo', 'Otro']

export default function AddPorcinosLot() {
  const navigate = useNavigate()
  const { selectedFarm } = useFarm()
  const [loading, setLoading] = useState(false)

  const fields = [
    { name: 'name', label: 'Nombre del lote', type: 'text', placeholder: 'Ej: Lote A-1', required: true },
    {
      name: 'breed',
      label: 'Raza',
      type: 'select',
      required: true,
      options: BREEDS.map(b => ({ value: b, label: b })),
    },
    { name: 'animal_count', label: 'Número de animales', type: 'number', min: 1, required: true, placeholder: '100' },
    { name: 'initial_weight', label: 'Peso promedio inicial (kg)', type: 'number', min: 0, step: '0.1', placeholder: '25' },
    { name: 'start_date', label: 'Fecha de inicio', type: 'date', required: true, defaultValue: new Date().toISOString().split('T')[0] },
    { name: 'notes', label: 'Observaciones', type: 'textarea', placeholder: 'Notas adicionales...' },
  ]

  async function handleSubmit(values) {
    if (!selectedFarm) {
      toast.error('Selecciona una finca primero')
      return
    }
    setLoading(true)
    try {
      await client.post('/porcinos/lots', { ...values, farm_id: selectedFarm.id })
      toast.success('Lote creado exitosamente')
      navigate('/porcinos')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al crear lote')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="px-4 py-4">
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold text-gray-900 mb-5">🐖 Nuevo lote de porcinos</h2>
        <QuickForm fields={fields} onSubmit={handleSubmit} submitLabel="Crear lote" loading={loading} />
      </div>
    </div>
  )
}
