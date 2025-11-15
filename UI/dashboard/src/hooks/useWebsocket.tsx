import { useEffect, useRef, useState, useCallback } from 'react'

interface UseWebSocketProps {
  url: string
  autoReconnect?: boolean
}

export default function useWebSocket<T = any>({
  url,
  autoReconnect = true,
}: UseWebSocketProps) {
  const [data, setData] = useState<T | null>(null)
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState<Event | null>(null)

  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const connect = useCallback(() => {
    if (wsRef.current) return // already connected
    const ws = new WebSocket(url)
    wsRef.current = ws

    ws.onopen = () => {
      setConnected(true)
      setError(null)
      console.log('✅ WebSocket connected:', url)
    }

    ws.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data)
        setData(parsed)
      } catch {
        setData(event.data as any)
      }
    }

    ws.onerror = (err) => {
      console.error('WebSocket error:', err)
      setError(err)
    }

    ws.onclose = () => {
      console.warn('WebSocket disconnected')
      setConnected(false)
      wsRef.current = null

      if (autoReconnect) {
        reconnectTimer.current = setTimeout(connect, 5000)
      }
    }
  }, [url, 5000, autoReconnect])

  const send = useCallback(
    (msg: any) => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        const payload = typeof msg === 'string' ? msg : JSON.stringify(msg)
        wsRef.current.send(payload)
      } else {
        console.warn('Cannot send, socket not open')
      }
    },
    []
  )

  useEffect(() => {
    connect()
    return () => {
      wsRef.current?.close()
      if(reconnectTimer.current){
        clearTimeout(reconnectTimer.current)
      }
    }
  }, [connect])

  return { data, connected, error, send }
}