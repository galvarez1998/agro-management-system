import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFarm } from '../../../contexts/FarmContext'
import client from '../../../api/client'
import QuickForm from '../../../components/QuickForm'
import toast from 'react-hot-toast'

export default function AddAvesLot() {
  const navigate = useNavigate()
  const { selectedFarm } = useFarm()
  const [loading, setLoading] = useState(false)

  const fields = [
    { name: 'name', label: 'Nombre del lote', type: 'text', placeholder: 'Ej: Gallinero 1', required: true },
    {
      name: 'sub_type',
      label: 'Tipo de producción',
      type: 'select',
      required: true,
      options: [
        { value: 'ponedoras', label: '🥚 Ponedoras (huevo)' },
        { value: 'engorde', label: '🍗 Engorde (carne)' },
      ],
    },
    {
      name: 'breed',
      label: 'Raza / Línea',
      type: 'select',
      options: [
        { value: 'ISA Brown', label: 'ISA Brown' },
        { value: 'Lohmann Brown', label: 'Lohmann Brown' },
        { value: 'Ross 308', label: 'Ross 308' },
        { value: 'Cobb 500', label: 'Cobb 500' },
        { value: 'Hubbard', label: 'Hubbard' },
        { value: 'Criollo', label: 'Criollo' },
        { value: 'Otro', label: 'Otro' },
      ],
    },
    { name: 'animal_count', label: 'Número de aves', type: 'number', min: 1, required: true, placeholder: '500' },
    { name: 'initial_weight', label: 'Peso inicial promedio (g)', type: 'number', min: 0, placeholder: '42' },
    { name: 'start_date', label: 'Fecha de inicio', type: 'date', required: true, defaultValue: new Date().toISOString().split('T')[0] },
    { name: 'notes', label: 'Observaciones', type: 'textarea', placeholder: 'Notas adicionales...' },
  ]

  async function handleSubmit(values) {
    if (!selectedFarm) { toast.error('Selecciona una finca primero'); return }
    setLoading(true)
    try {
      await client.post('/aves/lots', { ...values, farm_id: selectedFarm.id })
      toast.success('Lote creado exitosamente')
      navigate('/aves')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al crear lote')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="px-4 py-4">
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h2 className="text-lg font-bold text-gray-900 mb-5">🐔 Nuevo lote de aves</h2>
        <QuickForm fields={fields} onSubmit={handleSubmit} submitLabel="Crear lote" loading={loading} />
      </div>
    </div>
  )
}
