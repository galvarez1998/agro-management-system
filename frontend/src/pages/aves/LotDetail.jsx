import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import client from '../../api/client'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatCard from '../../components/StatCard'

export default function AvesLotDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [lot, setLot] = useState(null)
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [id])

  async function fetchData() {
    setLoading(true)
    try {
      const [lotRes, recRes] = await Promise.all([
        client.get(`/aves/lots/${id}`),
        client.get(`/aves/lots/${id}/records`),
      ])
      setLot(lotRes.data)
      setRecords(recRes.data || [])
    } catch {
      setLot(null)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <LoadingSpinner />
  if (!lot) return <div className="p-4 text-center text-gray-500">Lote no encontrado</div>

  const isPonedoras = lot.sub_type === 'ponedoras'

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-xl font-bold text-gray-900">{lot.name}</h2>
          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-medium">
            {lot.sub_type === 'ponedoras' ? '🥚 Ponedoras' : '🍗 Engorde'}
          </span>
        </div>
        <p className="text-sm text-gray-500">{lot.breed || 'Sin raza'} · {lot.animal_count} aves · Desde {lot.start_date || '—'}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Aves" value={lot.animal_count} icon="🐔" color="amber" />
        {isPonedoras ? (
          <>
            <StatCard label="Huevos hoy" value={lot.last_egg_count ?? '—'} icon="🥚" color="amber" />
            <StatCard label="% Postura" value={lot.laying_rate ? `${lot.laying_rate}%` : '—'} icon="📊" color="green" />
          </>
        ) : (
          <>
            <StatCard label="Peso prom" value={lot.last_weight} unit="kg" icon="⚖️" color="blue" />
          </>
        )}
        <StatCard label="Mortalidad" value={lot.mortality_total ?? 0} icon="⚠️" color="red" />
        <StatCard label="Alimento" value={lot.feed_today} unit="kg" icon="🌾" color="green" />
      </div>

      <button
        onClick={() => navigate(`/aves/lots/${id}/add-record`)}
        className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white font-semibold rounded-xl py-4 active:bg-primary-700"
        style={{ minHeight: 52 }}
      >
        <Plus size={20} /> Registrar día
      </button>

      <div>
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Registros diarios</h3>
        {records.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100">
            <p className="text-gray-400 text-sm">No hay registros aún</p>
          </div>
        ) : (
          <div className="space-y-2">
            {records.map((r, i) => (
              <div key={r.id || i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-gray-900">{r.date}</span>
                  {r.mortality > 0 && (
                    <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                      Mortalidad: {r.mortality}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs text-gray-500">
                  <span>Alimento: <strong>{r.feed_kg ?? '—'} kg</strong></span>
                  {isPonedoras
                    ? <span>Huevos: <strong>{r.egg_count ?? '—'}</strong></span>
                    : <span>Peso: <strong>{r.avg_weight ?? '—'} kg</strong></span>
                  }
                  <span>Muertos: <strong>{r.mortality ?? 0}</strong></span>
                </div>
                {r.notes && <p className="text-xs text-gray-400 mt-1 italic">{r.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
