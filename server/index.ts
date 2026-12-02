import express from 'express'
import http from 'http'
import { Server as SocketIOServer } from 'socket.io'
import cors from 'cors'
import { ExpressPeerServer } from 'peer'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.set('trust proxy', 1)
app.use(cors())
app.use(express.json())

const server = http.createServer(app)

// Integrated PeerJS server for WebRTC Signaling
const peerServer = ExpressPeerServer(server, {
  path: '/',
  allow_discovery: true,
  proxied: true,
})
app.use('/peerjs', peerServer)

// Serve frontend production build if it exists
const distPath = path.join(__dirname, '../dist')
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath))
  app.use((req, res, next) => {
    if (req.path.startsWith('/socket.io') || req.path.startsWith('/peerjs')) {
      return next()
    }
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

// Socket.io for Realtime Player Movement & Office State
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
})

export interface PlayerData {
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
  activeGame?: string | null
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

// In-memory state: roomId -> { [socketId]: PlayerData }
const rooms: Record<string, Record<string, PlayerData>> = {}
const xoStates: Record<string, XOState> = {}
const snakeLeaderboards: Record<string, LeaderboardEntry[]> = {}

function createInitialXO(): XOState {
  return {
    board: Array(9).fill(null),
    turn: 'X',
    playerX: null,
    playerO: null,
    winner: null,
  }
}

function checkXOWinner(board: ('X' | 'O' | null)[]): 'X' | 'O' | 'draw' | null {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ]
  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a]
    }
  }
  if (board.every((cell) => cell !== null)) return 'draw'
  return null
}

io.on('connection', (socket) => {
  console.log(`[Socket] Client connected: ${socket.id}`)
  let currentRoom = 'main-office'

  socket.on('join-room', ({ roomId = 'main-office', name, avatar, peerId }: { roomId: string; name: string; avatar: string; peerId?: string }) => {
    currentRoom = roomId
    socket.join(roomId)

    if (!rooms[roomId]) rooms[roomId] = {}
    if (!xoStates[roomId]) xoStates[roomId] = createInitialXO()
    if (!snakeLeaderboards[roomId]) snakeLeaderboards[roomId] = []

    // Default spawn point in office lobby
    const spawnX = 1090 + Math.floor(Math.random() * 70)
    const spawnY = 530 + Math.floor(Math.random() * 50)

    const newPlayer: PlayerData = {
      id: socket.id,
      name: name || `User-${socket.id.slice(0, 4)}`,
      avatar: avatar || 'char1',
      x: spawnX,
      y: spawnY,
      direction: 'down',
      zone: 'Lobby',
      peerId,
      isMuted: false,
      isVideoOff: false,
      isScreenSharing: false,
      activeGame: null,
    }

    rooms[roomId][socket.id] = newPlayer

    // Send the current world & mini-game state to the newly joined player
    socket.emit('current-players', rooms[roomId])
    socket.emit('xo-state', xoStates[roomId])
    socket.emit('arcade-leaderboard', snakeLeaderboards[roomId])

    // Notify other players in the room
    socket.to(roomId).emit('player-joined', newPlayer)
    console.log(`[Socket] ${newPlayer.name} joined room ${roomId}`)
  })

  // Player movement update
  socket.on('player-move', (data: { x: number; y: number; direction: 'up' | 'down' | 'left' | 'right'; zone: string | null }) => {
    if (rooms[currentRoom] && rooms[currentRoom][socket.id]) {
      const player = rooms[currentRoom][socket.id]
      player.x = data.x
      player.y = data.y
      player.direction = data.direction

      const prevZone = player.zone
      player.zone = data.zone

      // Broadcast position to other players
      socket.to(currentRoom).emit('player-moved', {
        id: socket.id,
        x: data.x,
        y: data.y,
        direction: data.direction,
        zone: data.zone,
        avatar: player.avatar,
        name: player.name,
      })

      // Zone change notification if entered a new zone
      if (prevZone !== data.zone) {
        io.to(currentRoom).emit('player-zone-changed', {
          id: socket.id,
          name: player.name,
          zone: data.zone,
        })
      }
    }
  })

  // Emotes
  socket.on('player-emote', (emoji: string) => {
    if (rooms[currentRoom] && rooms[currentRoom][socket.id]) {
      socket.to(currentRoom).emit('player-emote', {
        id: socket.id,
        emoji,
      })
    }
  })

  // Active mini-game indicator above character
  socket.on('player-game-status', (activeGame: string | null) => {
    if (rooms[currentRoom] && rooms[currentRoom][socket.id]) {
      rooms[currentRoom][socket.id].activeGame = activeGame
      io.to(currentRoom).emit('player-updated', rooms[currentRoom][socket.id])
    }
  })

  // Multiplayer XO (Tic-Tac-Toe) Table Handlers
  socket.on('xo-join', (seat: 'X' | 'O') => {
    const player = rooms[currentRoom]?.[socket.id]
    const state = xoStates[currentRoom]
    if (!player || !state) return

    // Clear previous seat held by same player
    if (state.playerX?.id === socket.id) state.playerX = null
    if (state.playerO?.id === socket.id) state.playerO = null

    if (seat === 'X' && !state.playerX) {
      state.playerX = { id: socket.id, name: player.name }
    } else if (seat === 'O' && !state.playerO) {
      state.playerO = { id: socket.id, name: player.name }
    }
    io.to(currentRoom).emit('xo-state', state)
  })

  socket.on('xo-leave', () => {
    const state = xoStates[currentRoom]
    if (!state) return
    if (state.playerX?.id === socket.id) state.playerX = null
    if (state.playerO?.id === socket.id) state.playerO = null
    io.to(currentRoom).emit('xo-state', state)
  })

  socket.on('xo-move', (index: number) => {
    const state = xoStates[currentRoom]
    if (!state || state.winner || index < 0 || index > 8 || state.board[index] !== null) return

    const expectedPlayer = state.turn === 'X' ? state.playerX : state.playerO
    if (!expectedPlayer || expectedPlayer.id !== socket.id) return

    state.board[index] = state.turn
    state.winner = checkXOWinner(state.board)
    if (!state.winner) {
      state.turn = state.turn === 'X' ? 'O' : 'X'
    }
    io.to(currentRoom).emit('xo-state', state)
  })

  socket.on('xo-reset', () => {
    const state = xoStates[currentRoom]
    if (!state) return
    state.board = Array(9).fill(null)
    state.turn = 'X'
    state.winner = null
    io.to(currentRoom).emit('xo-state', state)
  })

  // Arcade Leaderboard
  socket.on('arcade-submit-score', (score: number) => {
    const player = rooms[currentRoom]?.[socket.id]
    if (!player || typeof score !== 'number' || score <= 0) return

    const list = snakeLeaderboards[currentRoom] || []
    const existing = list.find((e) => e.name === player.name)
    if (existing) {
      if (score > existing.score) {
        existing.score = score
        existing.avatar = player.avatar
      }
    } else {
      list.push({ name: player.name, avatar: player.avatar, score })
    }
    list.sort((a, b) => b.score - a.score)
    snakeLeaderboards[currentRoom] = list.slice(0, 5)
    io.to(currentRoom).emit('arcade-leaderboard', snakeLeaderboards[currentRoom])
  })

  // Update Peer ID once WebRTC initializes
  socket.on('update-peer-id', (peerId: string) => {
    if (rooms[currentRoom] && rooms[currentRoom][socket.id]) {
      rooms[currentRoom][socket.id].peerId = peerId
      socket.to(currentRoom).emit('player-updated', rooms[currentRoom][socket.id])
    }
  })

  // Media toggles (camera / mic / screenshare)
  socket.on('media-toggle', (data: { isMuted?: boolean; isVideoOff?: boolean; isScreenSharing?: boolean }) => {
    if (rooms[currentRoom] && rooms[currentRoom][socket.id]) {
      const player = rooms[currentRoom][socket.id]
      if (data.isMuted !== undefined) player.isMuted = data.isMuted
      if (data.isVideoOff !== undefined) player.isVideoOff = data.isVideoOff
      if (data.isScreenSharing !== undefined) player.isScreenSharing = data.isScreenSharing

      io.to(currentRoom).emit('player-media-changed', {
        id: socket.id,
        isMuted: player.isMuted,
        isVideoOff: player.isVideoOff,
        isScreenSharing: player.isScreenSharing,
      })
    }
  })

  // Text Chat
  socket.on('chat-message', (data: { text: string; channel: 'global' | 'zone' }) => {
    if (rooms[currentRoom] && rooms[currentRoom][socket.id]) {
      const sender = rooms[currentRoom][socket.id]
      const msgPayload = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        senderId: socket.id,
        senderName: sender.name,
        text: data.text,
        channel: data.channel,
        zone: sender.zone,
        timestamp: Date.now(),
      }

      if (data.channel === 'zone' && sender.zone) {
        // Send only to players in the exact same zone
        for (const [sId, p] of Object.entries(rooms[currentRoom])) {
          if (p.zone === sender.zone) {
            io.to(sId).emit('chat-message', msgPayload)
          }
        }
      } else {
        // Global broadcast
        io.to(currentRoom).emit('chat-message', msgPayload)
      }
    }
  })

  socket.on('disconnect', () => {
    const state = xoStates[currentRoom]
    if (state) {
      let changed = false
      if (state.playerX?.id === socket.id) {
        state.playerX = null
        changed = true
      }
      if (state.playerO?.id === socket.id) {
        state.playerO = null
        changed = true
      }
      if (changed) {
        io.to(currentRoom).emit('xo-state', state)
      }
    }

    if (rooms[currentRoom] && rooms[currentRoom][socket.id]) {
      const p = rooms[currentRoom][socket.id]
      console.log(`[Socket] ${p.name} disconnected`)
      delete rooms[currentRoom][socket.id]
      socket.to(currentRoom).emit('player-left', socket.id)
    }
  })
})

const PORT = process.env.PORT || 3001
server.listen(PORT, () => {
  console.log(`🚀 Virtual Office Game & Signaling Server running on http://localhost:${PORT}`)
  console.log(`📡 PeerJS Server mounted on http://localhost:${PORT}/peerjs`)
})
