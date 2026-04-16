import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useFarm } from '../../contexts/FarmContext'
import client from '../../api/client'
import LoadingSpinner from '../../components/LoadingSpinner'

export default function PorcinosHome() {
  const navigate = useNavigate()
  const { selectedFarm } = useFarm()
  const [lots, setLots] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (selectedFarm) fetchLots()
  }, [selectedFarm])

  async function fetchLots() {
    setLoading(true)
    try {
      const res = await client.get('/porcinos/lots', { params: { farm_id: selectedFarm.id } })
      setLots(res.data || [])
    } catch {
      setLots([])
    } finally {
      setLoading(false)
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
        <h2 className="text-base font-semibold text-gray-700">
          Lotes activos — {selectedFarm.name}
        </h2>
        <button
          onClick={() => navigate('/porcinos/add-lot')}
          className="flex items-center gap-1 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-medium active:bg-primary-700"
          style={{ minHeight: 44 }}
        >
          <Plus size={16} /> Nuevo lote
        </button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : lots.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100">
          <div className="text-5xl mb-3">🐖</div>
          <p className="text-gray-500 font-medium mb-1">No hay lotes de porcinos</p>
          <p className="text-gray-400 text-sm mb-4">Agrega tu primer lote para comenzar</p>
          <button
            onClick={() => navigate('/porcinos/add-lot')}
            className="bg-primary-600 text-white px-6 py-3 rounded-xl text-sm font-semibold"
          >
            Agregar lote
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {lots.map(lot => (
            <div
              key={lot.id}
              onClick={() => navigate(`/porcinos/lots/${lot.id}`)}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:bg-gray-50 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{lot.name}</h3>
                  <p className="text-sm text-gray-500">
                    {lot.animal_count ?? 0} animales · {lot.breed || 'Sin raza'}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block px-2 py-1 rounded-lg text-xs font-medium ${
                      lot.status === 'active'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {lot.status === 'active' ? 'Activo' : 'Cerrado'}
                  </span>
                  <p className="text-xs text-gray-400 mt-1">
                    Desde {lot.start_date || '—'}
                  </p>
                </div>
              </div>
              {lot.last_weight && (
                <div className="mt-2 pt-2 border-t border-gray-100 flex gap-4">
                  <span className="text-xs text-gray-500">
                    Peso prom: <strong>{lot.last_weight} kg</strong>
                  </span>
                  {lot.mortality_rate != null && (
                    <span className="text-xs text-gray-500">
                      Mortalidad: <strong>{lot.mortality_rate}%</strong>
                    </span>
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
