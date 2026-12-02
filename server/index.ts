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
}

// In-memory state: roomId -> { [socketId]: PlayerData }
const rooms: Record<string, Record<string, PlayerData>> = {}

io.on('connection', (socket) => {
  console.log(`[Socket] Client connected: ${socket.id}`)
  let currentRoom = 'main-office'

  socket.on('join-room', ({ roomId = 'main-office', name, avatar, peerId }: { roomId: string; name: string; avatar: string; peerId?: string }) => {
    currentRoom = roomId
    socket.join(roomId)

    if (!rooms[roomId]) {
      rooms[roomId] = {}
    }

    // Default spawn point in office lobby
    const spawnX = 400 + Math.floor(Math.random() * 60) - 30
    const spawnY = 450 + Math.floor(Math.random() * 40) - 20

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
    }

    rooms[roomId][socket.id] = newPlayer

    // Send the current world state to the newly joined player
    socket.emit('current-players', rooms[roomId])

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
