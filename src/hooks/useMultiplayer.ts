import { useEffect, useState, useRef, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'
import { EventBus } from '../game/EventBus'

export interface Player {
  id: string
  name: string
  avatar: string
  x: number
  y: number
  direction: 'up' | 'down' | 'left' | 'right'
  zone: string | null
  peerId?: string
  isMuted: boolean
  isVideoOff: boolean
  isScreenSharing: boolean
}

export interface ChatMessage {
  id: string
  senderId: string
  senderName: string
  text: string
  channel: 'global' | 'zone'
  zone: string | null
  timestamp: number
}

export const useMultiplayer = (
  userName: string,
  userAvatar: string,
  peerId: string | null,
  isJoined: boolean
) => {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState<boolean>(false)
  const [myId, setMyId] = useState<string>('')
  const [players, setPlayers] = useState<Record<string, Player>>({})
  const [currentZone, setCurrentZone] = useState<string>('Lobby')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [zoneNotice, setZoneNotice] = useState<string | null>(null)

  const socketRef = useRef<Socket | null>(null)
  const localPosRef = useRef({ x: 450, y: 500, zone: 'Lobby' })

  // Initialize Socket.io connection
  useEffect(() => {
    if (!isJoined) return

    const isDevPort = window.location.port === '3000'
    const serverUrl = isDevPort
      ? `${window.location.protocol}//${window.location.hostname}:3001`
      : window.location.origin

    console.log('[Multiplayer] Connecting to server URL:', serverUrl)

    const newSocket = io(serverUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    })

    socketRef.current = newSocket
    setSocket(newSocket)

    newSocket.on('connect', () => {
      console.log('✅ Connected to game server! Socket ID:', newSocket.id)
      setIsConnected(true)
      setMyId(newSocket.id || '')

      newSocket.emit('join-room', {
        roomId: 'main-office',
        name: userName,
        avatar: userAvatar,
        peerId,
      })
    })

    newSocket.on('disconnect', () => {
      console.warn('⚠️ Disconnected from game server')
      setIsConnected(false)
    })

    newSocket.on('connect_error', (err) => {
      console.error('❌ Connection error to game server:', err)
      setIsConnected(false)
    })

    newSocket.on('current-players', (existingPlayers: Record<string, Player>) => {
      setPlayers(existingPlayers)
      EventBus.emit('remote-players-sync', existingPlayers, newSocket.id)
    })

    newSocket.on('player-joined', (newPlayer: Player) => {
      setPlayers((prev) => {
        const updated = { ...prev, [newPlayer.id]: newPlayer }
        EventBus.emit('remote-players-sync', updated, newSocket.id)
        return updated
      })
    })

    newSocket.on('player-moved', (data: { id: string; x: number; y: number; direction: string; zone: string }) => {
      setPlayers((prev) => {
        if (!prev[data.id]) return prev
        const updated = {
          ...prev,
          [data.id]: {
            ...prev[data.id],
            x: data.x,
            y: data.y,
            direction: data.direction as any,
            zone: data.zone,
          },
        }
        return updated
      })
      EventBus.emit('remote-player-moved', data)
    })

    newSocket.on('player-media-changed', (data: { id: string; isMuted: boolean; isVideoOff: boolean; isScreenSharing: boolean }) => {
      setPlayers((prev) => {
        if (!prev[data.id]) return prev
        return {
          ...prev,
          [data.id]: {
            ...prev[data.id],
            isMuted: data.isMuted,
            isVideoOff: data.isVideoOff,
            isScreenSharing: data.isScreenSharing,
          },
        }
      })
    })

    newSocket.on('player-zone-changed', (data: { id: string; name: string; zone: string }) => {
      if (data.id === newSocket.id) {
        setZoneNotice(`Entered: ${data.zone}`)
        setTimeout(() => setZoneNotice(null), 3000)
      }
    })

    newSocket.on('chat-message', (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg])
    })

    newSocket.on('player-left', (id: string) => {
      setPlayers((prev) => {
        const copy = { ...prev }
        delete copy[id]
        EventBus.emit('remote-player-left', id)
        return copy
      })
    })

    return () => {
      newSocket.disconnect()
    }
  }, [isJoined, userName, userAvatar])

  // Update peerId when available
  useEffect(() => {
    if (socketRef.current && peerId) {
      socketRef.current.emit('update-peer-id', peerId)
    }
  }, [peerId])

  // Listen to Phaser player events
  useEffect(() => {
    const handlePlayerMoved = (data: { x: number; y: number; direction: 'up' | 'down' | 'left' | 'right'; zone: string }) => {
      localPosRef.current = { x: data.x, y: data.y, zone: data.zone }
      if (socketRef.current) {
        socketRef.current.emit('player-move', data)
      }
    }

    const handleZoneChanged = (zoneName: string) => {
      setCurrentZone(zoneName)
      localPosRef.current.zone = zoneName
    }

    EventBus.on('player-moved', handlePlayerMoved)
    EventBus.on('zone-changed', handleZoneChanged)

    return () => {
      EventBus.off('player-moved', handlePlayerMoved)
      EventBus.off('zone-changed', handleZoneChanged)
    }
  }, [])

  const toggleMedia = useCallback((mediaState: { isMuted?: boolean; isVideoOff?: boolean; isScreenSharing?: boolean }) => {
    if (socketRef.current) {
      socketRef.current.emit('media-toggle', mediaState)
    }
  }, [])

  const sendMessage = useCallback((text: string, channel: 'global' | 'zone' = 'global') => {
    if (socketRef.current && text.trim()) {
      socketRef.current.emit('chat-message', { text, channel })
    }
  }, [])

  return {
    socket,
    isConnected,
    myId,
    players,
    currentZone,
    messages,
    zoneNotice,
    localPosRef,
    toggleMedia,
    sendMessage,
  }
}
