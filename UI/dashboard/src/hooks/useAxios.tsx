import axios from 'axios'
import { useState, useEffect, useCallback } from 'react'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
})

interface UseAxiosProps {
  url: string
  method?: 'get' | 'post' | 'put' | 'delete'
  body?: any
  dependencies?: any[]
  immediate?: boolean
}

export function useAxios<T = any>({
  url,
  method = 'get',
  body,
  dependencies = [],
  immediate = true,
}: UseAxiosProps) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.request<T>({
        url,
        method,
        data: body,
      })
      setData(response.data)
    } catch (err: any) {
      setError(err.response?.data?.message || err.message)
    } finally {
      setLoading(false)
    }
  }, [url, method, body])

  useEffect(() => {
    if (immediate) fetchData()
  }, dependencies)

  return { data, loading, error, refetch: fetchData }
}