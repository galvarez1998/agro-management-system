import { createContext, useContext, useState, useEffect } from 'react'
import client from '../api/client'

const FarmContext = createContext(null)

export function FarmProvider({ children }) {
  const [farms, setFarms] = useState([])
  const [selectedFarm, setSelectedFarm] = useState(null)
  const [loadingFarms, setLoadingFarms] = useState(false)

  async function loadFarms() {
    setLoadingFarms(true)
    try {
      const res = await client.get('/farms')
      const list = res.data || []
      setFarms(list)
      const savedId = localStorage.getItem('agro_farm_id')
      const found = list.find(f => String(f.id) === savedId)
      if (found) {
        setSelectedFarm(found)
      } else if (list.length > 0) {
        setSelectedFarm(list[0])
        localStorage.setItem('agro_farm_id', String(list[0].id))
      }
    } catch {
      setFarms([])
    } finally {
      setLoadingFarms(false)
    }
  }

  function selectFarm(farm) {
    setSelectedFarm(farm)
    localStorage.setItem('agro_farm_id', String(farm.id))
  }

  return (
    <FarmContext.Provider value={{ farms, selectedFarm, loadingFarms, loadFarms, selectFarm }}>
      {children}
    </FarmContext.Provider>
  )
}

export function useFarm() {
  const ctx = useContext(FarmContext)
  if (!ctx) throw new Error('useFarm must be used within FarmProvider')
  return ctx
}
