import { useEffect, useState, useRef, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'
import { EventBus } from '../game/EventBus'
import type { OfficeThemeId, DecorItemType, DeskColorId, DeskAccessoryId } from '../game/themes'
import type { DeskCustomizationData, PlacedFurnitureData } from '../game/scenes/OfficeScene'
import type { CustomPetData } from '../utils/memberApi'
import type { CinemaProvider } from '../utils/cinemaLinks'

export interface Player {
  id: string
  name: string
  avatar: string
  memberUsername?: string | null
  x: number
  y: number
  direction: 'up' | 'down' | 'left' | 'right'
  zone: string | null
  peerId?: string
  isMuted: boolean
  isVideoOff: boolean
  isScreenSharing: boolean
  activeGame?: string | null
  whisperId?: string | null
  inKart?: boolean
  isDancing?: boolean
}

export interface XOState {
  board: ('X' | 'O' | null)[]
  turn: 'X' | 'O'
  playerX: { id: string; name: string } | null
  playerO: { id: string; name: string } | null
  winner: 'X' | 'O' | 'draw' | null
}

export interface LeaderboardEntry {
  name: string
  avatar: string
  score: number
}

export interface ReflexPlayer {
  id: string
  name: string
  reactionMs: number | null
  falseStart: boolean
  wins: number
}

export interface ReflexState {
  phase: 'lobby' | 'waiting' | 'go' | 'finished'
  players: Record<string, ReflexPlayer>
  winnerName: string | null
}

export interface WhisperInvite {
  whisperId: string
  fromId: string
  fromName: string
}

export interface KaraokeTrack {
  id: string
  title: string
  provider: 'youtube' | 'spotify'
  embedUrl: string
  originalUrl: string
  addedBy: string
  startedAt?: number
}

export interface KaraokeState {
  currentTrack: KaraokeTrack | null
  queue: KaraokeTrack[]
  serverNow?: number
}

export interface CinemaMovie {
  id: string
  title: string
  provider: CinemaProvider
  url: string
  embedUrl?: string
  addedBy: string
  isPlaying: boolean
  positionSec: number
  updatedAt: number
}

export interface CinemaState {
  currentMovie: CinemaMovie | null
  queue: CinemaMovie[]
  hostSocketId: string | null
  hostName: string | null
  serverNow?: number
}

export interface MapStar {
  id: string
  x: number
  y: number
  kind: 'gold' | 'bonus'
}

export interface MapGamePlayerScore {
  id: string
  name: string
  avatar: string
  score: number
}

export interface MapGameState {
  mode: 'idle' | 'star-rush' | 'tag' | 'race'
  phase: 'idle' | 'playing' | 'finished'
  startedAt: number
  endsAt: number
  serverNow: number
  stars: MapStar[]
  checkpoints: Array<{ x: number; y: number }>
  scores: Record<string, MapGamePlayerScore>
  itPlayerId: string | null
  itImmuneUntil: number
  winnerName: string | null
  winnerSummary: string | null
}

export interface MapGameEvent {
  type: 'star-collected' | 'tagged' | 'checkpoint'
  playerId?: string
  playerName?: string
  byId?: string
  byName?: string
  targetId?: string
  targetName?: string
  x: number
  y: number
  points?: number
  kind?: 'gold' | 'bonus'
}

export interface OfficeSnapshot {
  officeTheme: OfficeThemeId
  customFurniture: PlacedFurnitureData[]
  deskCustomizations: Record<string, DeskCustomizationData>
  snakeLeaderboard?: LeaderboardEntry[]
  updatedAt?: number
}

const SNAPSHOT_STORAGE_KEY = 'atelier:snapshot:main-office'
const LEGACY_SNAPSHOT_STORAGE_KEY = 'virtualoffice:snapshot:main-office'

function readStoredSnapshot(): OfficeSnapshot | null {
  if (typeof window === 'undefined') return null
  try {
    const raw =
      window.localStorage.getItem(SNAPSHOT_STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_SNAPSHOT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as OfficeSnapshot
    if (!parsed || typeof parsed !== 'object') return null
    return parsed
  } catch {
    return null
  }
}

function writeStoredSnapshot(patch: Partial<OfficeSnapshot>) {
  if (typeof window === 'undefined') return
  try {
    const prev = readStoredSnapshot() || {
      officeTheme: 'warm-oak' as OfficeThemeId,
      customFurniture: [],
      deskCustomizations: {},
      snakeLeaderboard: [],
    }
    const next: OfficeSnapshot = {
      ...prev,
      ...patch,
      updatedAt: Date.now(),
    }
    window.localStorage.setItem(SNAPSHOT_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage quota errors
  }
}

export interface ChatMessage {
  id: string
  senderId: string
  senderName: string
  text: string
  channel: 'global' | 'zone' | 'whisper'
  zone: string | null
  whisperId?: string | null
  timestamp: number
}

export const useMultiplayer = (
  userName: string,
  userAvatar: string,
  peerId: string | null,
  isJoined: boolean,
  memberToken?: string | null
) => {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState<boolean>(false)
  const [myId, setMyId] = useState<string>('')
  const [players, setPlayers] = useState<Record<string, Player>>({})
  const [currentZone, setCurrentZone] = useState<string>('Lobby')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [zoneNotice, setZoneNotice] = useState<string | null>(null)
  const [xoState, setXoState] = useState<XOState>({
    board: Array(9).fill(null),
    turn: 'X',
    playerX: null,
    playerO: null,
    winner: null,
  })
  const [snakeLeaderboard, setSnakeLeaderboard] = useState<LeaderboardEntry[]>([])
  const [reflexState, setReflexState] = useState<ReflexState>({
    phase: 'lobby',
    players: {},
    winnerName: null,
  })
  const [officeTheme, setOfficeTheme] = useState<OfficeThemeId>(
    () => readStoredSnapshot()?.officeTheme || 'warm-oak'
  )
  const [customFurniture, setCustomFurniture] = useState<PlacedFurnitureData[]>(
    () => readStoredSnapshot()?.customFurniture || []
  )
  const [deskCustomizations, setDeskCustomizations] = useState<Record<string, DeskCustomizationData>>(
    () => readStoredSnapshot()?.deskCustomizations || {}
  )
  const [whisperInvite, setWhisperInvite] = useState<WhisperInvite | null>(null)
  const [whisperNotice, setWhisperNotice] = useState<string | null>(null)
  const [karaokeState, setKaraokeState] = useState<KaraokeState>({ currentTrack: null, queue: [] })
  const [karaokeClockOffsetMs, setKaraokeClockOffsetMs] = useState(0)
  const [cinemaState, setCinemaState] = useState<CinemaState>({
    currentMovie: null,
    queue: [],
    hostSocketId: null,
    hostName: null,
  })
  const [cinemaClockOffsetMs, setCinemaClockOffsetMs] = useState(0)
  const [mapGameState, setMapGameState] = useState<MapGameState>({
    mode: 'idle',
    phase: 'idle',
    startedAt: 0,
    endsAt: 0,
    serverNow: 0,
    stars: [],
    checkpoints: [],
    scores: {},
    itPlayerId: null,
    itImmuneUntil: 0,
    winnerName: null,
    winnerSummary: null,
  })
  const [mapGameNotice, setMapGameNotice] = useState<string | null>(null)
  const [mapGameClockOffsetMs, setMapGameClockOffsetMs] = useState(0)

  const socketRef = useRef<Socket | null>(null)
  const localPosRef = useRef({ x: 1120, y: 560, zone: 'Lobby' })
  const playersPosRef = useRef<Record<string, { x: number; y: number; zone: string | null }>>({})
  const peerIdRef = useRef<string | null>(peerId)
  const userNameRef = useRef(userName)
  const userAvatarRef = useRef(userAvatar)
  const memberTokenRef = useRef<string | null | undefined>(memberToken)

  useEffect(() => {
    peerIdRef.current = peerId
  }, [peerId])

  useEffect(() => {
    userNameRef.current = userName
    userAvatarRef.current = userAvatar
    memberTokenRef.current = memberToken
  }, [userName, userAvatar, memberToken])

  // Initialize Socket.io connection
  useEffect(() => {
    if (!isJoined) return

    const serverUrl = window.location.origin

    console.log('[Multiplayer] Connecting to server URL:', serverUrl)

    const newSocket = io(serverUrl, {
      transports: ['polling', 'websocket'],
      reconnectionAttempts: 20,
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
        name: userNameRef.current,
        avatar: userAvatarRef.current,
        memberToken: memberTokenRef.current || undefined,
        peerId: peerIdRef.current,
        isMuted: true,
        isVideoOff: true,
        savedSnapshot: readStoredSnapshot(),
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
      const posMap: Record<string, { x: number; y: number; zone: string | null }> = {}
      for (const [id, p] of Object.entries(existingPlayers)) {
        posMap[id] = { x: p.x, y: p.y, zone: p.zone }
      }
      playersPosRef.current = posMap
      setPlayers(existingPlayers)
      EventBus.emit('remote-players-sync', existingPlayers, newSocket.id)
    })

    newSocket.on('player-joined', (newPlayer: Player) => {
      playersPosRef.current[newPlayer.id] = {
        x: newPlayer.x,
        y: newPlayer.y,
        zone: newPlayer.zone,
      }
      setPlayers((prev) => {
        const updated = { ...prev, [newPlayer.id]: newPlayer }
        EventBus.emit('remote-players-sync', updated, newSocket.id)
        return updated
      })
    })

    newSocket.on('player-moved', (data: { id: string; x: number; y: number; direction: string; zone: string; name?: string; avatar?: string }) => {
      playersPosRef.current[data.id] = { x: data.x, y: data.y, zone: data.zone }
      EventBus.emit('remote-player-moved', data)

      setPlayers((prev) => {
        const existing = prev[data.id]
        if (!existing) {
          if (!data.name) return prev
          return {
            ...prev,
            [data.id]: {
              id: data.id,
              name: data.name,
              avatar: data.avatar || 'char1',
              x: data.x,
              y: data.y,
              direction: data.direction as any,
              zone: data.zone,
              isMuted: true,
              isVideoOff: true,
              isScreenSharing: false,
            },
          }
        }
        // Skip React re-render on pure x/y ticks when zone did not change
        if (existing.zone === data.zone) return prev
        return {
          ...prev,
          [data.id]: {
            ...existing,
            x: data.x,
            y: data.y,
            direction: data.direction as any,
            zone: data.zone,
          },
        }
      })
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

    newSocket.on('player-updated', (updatedPlayer: Player) => {
      setPlayers((prev) => {
        const updated = { ...prev, [updatedPlayer.id]: updatedPlayer }
        EventBus.emit('remote-players-sync', updated, newSocket.id)
        return updated
      })
    })

    newSocket.on('player-emote', (data: { id: string; emoji: string }) => {
      EventBus.emit('remote-player-emote', data)
    })

    newSocket.on('xo-state', (state: XOState) => {
      setXoState(state)
    })

    newSocket.on('arcade-leaderboard', (board: LeaderboardEntry[]) => {
      setSnakeLeaderboard(board)
      writeStoredSnapshot({ snakeLeaderboard: board })
    })

    newSocket.on('reflex-state', (state: ReflexState) => {
      setReflexState(state)
    })

    newSocket.on('office-theme-sync', (themeId: OfficeThemeId) => {
      setOfficeTheme(themeId)
      writeStoredSnapshot({ officeTheme: themeId })
      EventBus.emit('office-theme-sync', themeId)
    })

    newSocket.on('custom-furniture-sync', (items: PlacedFurnitureData[]) => {
      setCustomFurniture(items)
      writeStoredSnapshot({ customFurniture: items })
      EventBus.emit('custom-furniture-sync', items)
    })

    newSocket.on('desks-sync', (desks: Record<string, DeskCustomizationData>) => {
      setDeskCustomizations(desks)
      writeStoredSnapshot({ deskCustomizations: desks })
      EventBus.emit('desks-sync', desks)
    })

    newSocket.on('whisper-invite-received', (invite: WhisperInvite) => {
      setWhisperInvite(invite)
    })

    newSocket.on('whisper-declined', (data: { byName: string }) => {
      setWhisperNotice(`${data.byName} declined the whisper invite`)
      setTimeout(() => setWhisperNotice(null), 3000)
    })

    newSocket.on('whisper-ended', (reason: string) => {
      setWhisperNotice(reason)
      setTimeout(() => setWhisperNotice(null), 3000)
    })

    newSocket.on('karaoke-state', (state: KaraokeState) => {
      if (typeof state?.serverNow === 'number') {
        setKaraokeClockOffsetMs(state.serverNow - Date.now())
      }
      setKaraokeState(state || { currentTrack: null, queue: [] })
    })

    newSocket.on('cinema-state', (state: CinemaState) => {
      if (typeof state?.serverNow === 'number') {
        setCinemaClockOffsetMs(state.serverNow - Date.now())
      }
      setCinemaState(
        state || { currentMovie: null, queue: [], hostSocketId: null, hostName: null }
      )
    })

    newSocket.on('mapgame-state', (state: MapGameState) => {
      if (typeof state?.serverNow === 'number') {
        setMapGameClockOffsetMs(state.serverNow - Date.now())
      }
      setMapGameState(state)
      EventBus.emit('mapgame-sync', state)
    })

    newSocket.on('mapgame-event', (evt: MapGameEvent) => {
      EventBus.emit('mapgame-fx', evt)
    })

    newSocket.on('mapgame-notice', (msg: string) => {
      setMapGameNotice(msg)
      setTimeout(() => setMapGameNotice(null), 3500)
    })

    newSocket.on('player-zone-changed', (data: { id: string; name: string; zone: string }) => {
      if (data.id === newSocket.id) {
        setZoneNotice(`Entered: ${data.zone}`)
        setTimeout(() => setZoneNotice(null), 3000)
      }
    })

    newSocket.on('chat-message', (msg: ChatMessage) => {
      setMessages((prev) => (prev.length >= 100 ? [...prev.slice(-99), msg] : [...prev, msg]))
    })

    newSocket.on('player-left', (id: string) => {
      delete playersPosRef.current[id]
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
  }, [isJoined])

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

    const handleSendEmote = (emoji: string) => {
      if (socketRef.current) {
        socketRef.current.emit('player-emote', emoji)
      }
    }

    const handlePlaceFurniture = (data: { type: DecorItemType; x: number; y: number }) => {
      const id = `item_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
      const optimisticItem: PlacedFurnitureData = {
        id,
        type: data.type,
        x: Math.round(data.x),
        y: Math.round(data.y),
        placedBy: 'You',
      }
      setCustomFurniture((prev) => {
        if (prev.length >= 80) return prev
        const next = [...prev, optimisticItem]
        writeStoredSnapshot({ customFurniture: next })
        EventBus.emit('custom-furniture-sync', next)
        return next
      })
      socketRef.current?.emit('place-furniture', { id, ...data })
    }

    const handleRemoveFurniture = (itemId: string) => {
      setCustomFurniture((prev) => {
        const next = prev.filter((item) => item.id !== itemId)
        writeStoredSnapshot({ customFurniture: next })
        EventBus.emit('custom-furniture-sync', next)
        return next
      })
      socketRef.current?.emit('remove-furniture', itemId)
    }

    const handleMapGameCollect = () => {
      socketRef.current?.emit('mapgame-collect')
    }

    const handlePlayerKartChanged = (inKart: boolean) => {
      socketRef.current?.emit('player-kart', inKart)
    }

    const handlePlayerDanceChanged = (isDancing: boolean) => {
      socketRef.current?.emit('player-dance', isDancing)
    }

    EventBus.on('player-moved', handlePlayerMoved)
    EventBus.on('zone-changed', handleZoneChanged)
    EventBus.on('send-emote', handleSendEmote)
    EventBus.on('place-furniture-request', handlePlaceFurniture)
    EventBus.on('remove-furniture-request', handleRemoveFurniture)
    EventBus.on('mapgame-collect-request', handleMapGameCollect)
    EventBus.on('player-kart-changed', handlePlayerKartChanged)
    EventBus.on('player-dance-changed', handlePlayerDanceChanged)

    return () => {
      EventBus.off('player-moved', handlePlayerMoved)
      EventBus.off('zone-changed', handleZoneChanged)
      EventBus.off('send-emote', handleSendEmote)
      EventBus.off('place-furniture-request', handlePlaceFurniture)
      EventBus.off('remove-furniture-request', handleRemoveFurniture)
      EventBus.off('mapgame-collect-request', handleMapGameCollect)
      EventBus.off('player-kart-changed', handlePlayerKartChanged)
      EventBus.off('player-dance-changed', handlePlayerDanceChanged)
    }
  }, [])

  const toggleMedia = useCallback((mediaState: { isMuted?: boolean; isVideoOff?: boolean; isScreenSharing?: boolean }) => {
    if (socketRef.current) {
      socketRef.current.emit('media-toggle', mediaState)
    }
  }, [])

  const sendMessage = useCallback((text: string, channel: 'global' | 'zone' | 'whisper' = 'global') => {
    if (socketRef.current && text.trim()) {
      socketRef.current.emit('chat-message', { text, channel })
    }
  }, [])

  const sendEmote = useCallback((emoji: string) => {
    EventBus.emit('trigger-local-emote', emoji)
    if (socketRef.current) {
      socketRef.current.emit('player-emote', emoji)
    }
  }, [])

  const setActiveGameStatus = useCallback((game: string | null) => {
    if (socketRef.current) {
      socketRef.current.emit('player-game-status', game)
    }
  }, [])

  const joinXO = useCallback((seat: 'X' | 'O') => {
    socketRef.current?.emit('xo-join', seat)
  }, [])

  const leaveXO = useCallback(() => {
    socketRef.current?.emit('xo-leave')
  }, [])

  const makeXOMove = useCallback((index: number) => {
    socketRef.current?.emit('xo-move', index)
  }, [])

  const resetXO = useCallback(() => {
    socketRef.current?.emit('xo-reset')
  }, [])

  const submitSnakeScore = useCallback((score: number) => {
    socketRef.current?.emit('arcade-submit-score', score)
  }, [])

  const joinReflex = useCallback(() => {
    socketRef.current?.emit('reflex-join')
  }, [])

  const leaveReflex = useCallback(() => {
    socketRef.current?.emit('reflex-leave')
  }, [])

  const startReflex = useCallback(() => {
    socketRef.current?.emit('reflex-start')
  }, [])

  const clickReflex = useCallback(() => {
    socketRef.current?.emit('reflex-click')
  }, [])

  const resetReflex = useCallback(() => {
    socketRef.current?.emit('reflex-reset')
  }, [])

  const changeOfficeTheme = useCallback((themeId: OfficeThemeId) => {
    setOfficeTheme(themeId)
    writeStoredSnapshot({ officeTheme: themeId })
    EventBus.emit('office-theme-sync', themeId)
    socketRef.current?.emit('change-office-theme', themeId)
  }, [])

  const clearCustomFurniture = useCallback(() => {
    setCustomFurniture([])
    writeStoredSnapshot({ customFurniture: [] })
    EventBus.emit('custom-furniture-sync', [])
    socketRef.current?.emit('clear-furniture')
  }, [])

  const restoreOfficeSnapshot = useCallback((snapshot: OfficeSnapshot) => {
    if (snapshot.officeTheme) {
      setOfficeTheme(snapshot.officeTheme)
      EventBus.emit('office-theme-sync', snapshot.officeTheme)
    }
    if (Array.isArray(snapshot.customFurniture)) {
      setCustomFurniture(snapshot.customFurniture)
      EventBus.emit('custom-furniture-sync', snapshot.customFurniture)
    }
    if (snapshot.deskCustomizations) {
      setDeskCustomizations(snapshot.deskCustomizations)
      EventBus.emit('desks-sync', snapshot.deskCustomizations)
    }
    writeStoredSnapshot(snapshot)
    socketRef.current?.emit('restore-office-state', snapshot)
  }, [])

  const customizeDesk = useCallback((deskId: string, color: DeskColorId, accessory: DeskAccessoryId) => {
    socketRef.current?.emit('customize-desk', { deskId, color, accessory })
  }, [])

  const unclaimDesk = useCallback((deskId: string) => {
    socketRef.current?.emit('unclaim-desk', deskId)
  }, [])

  const inviteWhisper = useCallback((targetId: string) => {
    socketRef.current?.emit('whisper-invite', targetId)
    setWhisperNotice('Whisper invite sent!')
    setTimeout(() => setWhisperNotice(null), 2500)
  }, [])

  const acceptWhisper = useCallback((invite: WhisperInvite) => {
    socketRef.current?.emit('whisper-accept', invite.whisperId)
    setWhisperInvite(null)
  }, [])

  const declineWhisper = useCallback((invite: WhisperInvite) => {
    socketRef.current?.emit('whisper-decline', {
      whisperId: invite.whisperId,
      fromId: invite.fromId,
    })
    setWhisperInvite(null)
  }, [])

  const leaveWhisper = useCallback(() => {
    socketRef.current?.emit('whisper-leave')
  }, [])

  const playKaraokeNow = useCallback(
    (track: { title: string; provider: 'youtube' | 'spotify'; embedUrl: string; originalUrl: string }) => {
      socketRef.current?.emit('karaoke-play-now', track)
    },
    []
  )

  const addKaraokeQueue = useCallback(
    (track: { title: string; provider: 'youtube' | 'spotify'; embedUrl: string; originalUrl: string }) => {
      socketRef.current?.emit('karaoke-add-queue', track)
    },
    []
  )

  const nextKaraokeTrack = useCallback(() => {
    socketRef.current?.emit('karaoke-next')
  }, [])

  const removeKaraokeQueue = useCallback((trackId: string) => {
    socketRef.current?.emit('karaoke-remove-queue', trackId)
  }, [])

  const stopKaraoke = useCallback(() => {
    socketRef.current?.emit('karaoke-stop')
  }, [])

  const syncKaraoke = useCallback(() => {
    socketRef.current?.emit('karaoke-request-state')
  }, [])

  const playCinemaNow = useCallback(
    (movie: { title: string; provider: CinemaProvider; url: string; embedUrl?: string }) => {
      socketRef.current?.emit('cinema-play-now', movie)
    },
    []
  )

  const addCinemaQueue = useCallback(
    (movie: { title: string; provider: CinemaProvider; url: string; embedUrl?: string }) => {
      socketRef.current?.emit('cinema-add-queue', movie)
    },
    []
  )

  const nextCinemaMovie = useCallback(() => {
    socketRef.current?.emit('cinema-next')
  }, [])

  const removeCinemaQueue = useCallback((movieId: string) => {
    socketRef.current?.emit('cinema-remove-queue', movieId)
  }, [])

  const controlCinema = useCallback(
    (action: 'play' | 'pause' | 'seek' | 'restart', positionSec?: number) => {
      socketRef.current?.emit('cinema-control', { action, positionSec })
    },
    []
  )

  const setCinemaHostScreen = useCallback((active: boolean) => {
    socketRef.current?.emit('cinema-host-screen', active)
  }, [])

  const stopCinema = useCallback(() => {
    socketRef.current?.emit('cinema-stop')
  }, [])

  const syncCinema = useCallback(() => {
    socketRef.current?.emit('cinema-request-state')
  }, [])

  const startMapGame = useCallback((mode: 'star-rush' | 'tag' | 'race') => {
    socketRef.current?.emit('mapgame-start', mode)
  }, [])

  const stopMapGame = useCallback(() => {
    socketRef.current?.emit('mapgame-stop')
  }, [])

  const toggleLocalKart = useCallback(() => {
    EventBus.emit('toggle-local-kart')
  }, [])

  const toggleLocalDance = useCallback(() => {
    EventBus.emit('toggle-local-dance')
  }, [])

  const updateProfile = useCallback(
    (payload: {
      name?: string
      avatar?: string
      customPet?: CustomPetData | null
      memberToken?: string | null
    }) => {
      socketRef.current?.emit('player-update-profile', {
        name: payload.name,
        avatar: payload.avatar,
        customPet: payload.customPet,
        memberToken: payload.memberToken || undefined,
      })
    },
    []
  )

  return {
    socket,
    isConnected,
    myId,
    players,
    currentZone,
    messages,
    zoneNotice,
    localPosRef,
    playersPosRef,
    xoState,
    snakeLeaderboard,
    reflexState,
    officeTheme,
    customFurniture,
    deskCustomizations,
    whisperInvite,
    whisperNotice,
    karaokeState,
    karaokeClockOffsetMs,
    cinemaState,
    cinemaClockOffsetMs,
    mapGameState,
    mapGameNotice,
    mapGameClockOffsetMs,
    toggleMedia,
    sendMessage,
    sendEmote,
    setActiveGameStatus,
    joinXO,
    leaveXO,
    makeXOMove,
    resetXO,
    submitSnakeScore,
    joinReflex,
    leaveReflex,
    startReflex,
    clickReflex,
    resetReflex,
    changeOfficeTheme,
    clearCustomFurniture,
    restoreOfficeSnapshot,
    customizeDesk,
    unclaimDesk,
    inviteWhisper,
    acceptWhisper,
    declineWhisper,
    leaveWhisper,
    playKaraokeNow,
    addKaraokeQueue,
    nextKaraokeTrack,
    removeKaraokeQueue,
    stopKaraoke,
    syncKaraoke,
    playCinemaNow,
    addCinemaQueue,
    nextCinemaMovie,
    removeCinemaQueue,
    controlCinema,
    setCinemaHostScreen,
    stopCinema,
    syncCinema,
    startMapGame,
    stopMapGame,
    toggleLocalKart,
    toggleLocalDance,
    updateProfile,
  }
}
