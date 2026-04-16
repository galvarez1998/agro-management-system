import { useState, useCallback } from 'react'
import client from '../api/client'

export function useApi() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const request = useCallback(async (method, url, payload = null) => {
    setLoading(true)
    setError(null)
    try {
      let res
      if (method === 'GET') {
        res = await client.get(url, { params: payload })
      } else if (method === 'POST') {
        res = await client.post(url, payload)
      } else if (method === 'PUT') {
        res = await client.put(url, payload)
      } else if (method === 'DELETE') {
        res = await client.delete(url)
      }
      setData(res.data)
      return res.data
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Error desconocido'
      setError(msg)
      throw new Error(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  const get = useCallback((url, params) => request('GET', url, params), [request])
  const post = useCallback((url, body) => request('POST', url, body), [request])
  const put = useCallback((url, body) => request('PUT', url, body), [request])
  const del = useCallback((url) => request('DELETE', url), [request])

  return { data, loading, error, get, post, put, del }
}
