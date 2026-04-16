import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useFarm } from '../../contexts/FarmContext'
import client from '../../api/client'
import LoadingSpinner from '../../components/LoadingSpinner'

const SUB_TYPE_LABEL = { ponedoras: '🥚 Ponedoras', engorde: '🍗 Engorde' }

export default function AvesHome() {
  const navigate = useNavigate()
  const { selectedFarm } = useFarm()
  const [lots, setLots] = useState([])
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    if (selectedFarm) fetchLots()
  }, [selectedFarm])

  async function fetchLots() {
    setLoading(true)
    try {
      const res = await client.get('/aves/lots', { params: { farm_id: selectedFarm.id } })
      setLots(res.data || [])
    } catch {
      setLots([])
    } finally {
      setLoading(false)
    }
  }

  const filtered = filter === 'all' ? lots : lots.filter(l => l.sub_type === filter)

  if (!selectedFarm) {
    return (
      <div className="flex flex-col items-center justify-center h-64 px-4 text-center">
        <p className="text-gray-500">Selecciona una finca en el dashboard</p>
      </div>
    )
  }

  return (
    <div className="px-4 py-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold text-gray-700">{selectedFarm.name}</h2>
        <button
          onClick={() => navigate('/aves/add-lot')}
          className="flex items-center gap-1 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-medium active:bg-primary-700"
          style={{ minHeight: 44 }}
        >
          <Plus size={16} /> Nuevo lote
        </button>
      </div>

      {/* Sub-type filter */}
      <div className="flex gap-2 mb-4">
        {[['all', '📋 Todos'], ['ponedoras', '🥚 Ponedoras'], ['engorde', '🍗 Engorde']].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setFilter(val)}
            className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
              filter === val
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100">
          <div className="text-5xl mb-3">🐔</div>
          <p className="text-gray-500 font-medium mb-1">No hay lotes de aves</p>
          <p className="text-gray-400 text-sm mb-4">Agrega tu primer lote</p>
          <button
            onClick={() => navigate('/aves/add-lot')}
            className="bg-primary-600 text-white px-6 py-3 rounded-xl text-sm font-semibold"
          >
            Agregar lote
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(lot => (
            <div
              key={lot.id}
              onClick={() => navigate(`/aves/lots/${lot.id}`)}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:bg-gray-50 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{lot.name}</h3>
                  <p className="text-sm text-gray-500">
                    {SUB_TYPE_LABEL[lot.sub_type] || lot.sub_type} · {lot.animal_count ?? 0} aves
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-block px-2 py-1 rounded-lg text-xs font-medium bg-green-100 text-green-700">
                    Activo
                  </span>
                  <p className="text-xs text-gray-400 mt-1">{lot.start_date || '—'}</p>
                </div>
              </div>
              {lot.sub_type === 'ponedoras' && lot.last_egg_count != null && (
                <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-500">
                  Huevos ayer: <strong>{lot.last_egg_count}</strong> · Postura:{' '}
                  <strong>{lot.laying_rate ?? '—'}%</strong>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
