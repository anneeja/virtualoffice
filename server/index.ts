import express from 'express'
import http from 'http'
import { Server as SocketIOServer } from 'socket.io'
import cors from 'cors'
import { ExpressPeerServer } from 'peer'
import { WebSocketServer } from 'ws'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'
import os from 'os'
import crypto from 'crypto'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.set('trust proxy', 1)
app.use(cors())
app.use(express.json({ limit: '2mb' }))

const server = http.createServer(app)

// Integrated PeerJS server for WebRTC Signaling (isolated noServer upgrade so Socket.io WS isn't aborted)
const peerServer = ExpressPeerServer(server, {
  path: '/',
  allow_discovery: true,
  proxied: true,
  createWebSocketServer: (options) => {
    const wss = new WebSocketServer({ ...options, server: undefined, port: undefined, noServer: true })
    server.on('upgrade', (req, socket, head) => {
      const reqPath = (req.url || '').split('?')[0]
      if (reqPath.startsWith('/peerjs')) {
        wss.handleUpgrade(req, socket, head, (ws) => {
          wss.emit('connection', ws, req)
        })
      }
    })
    return wss
  },
})
app.use('/peerjs', peerServer)

// Serve frontend production build if it exists
const distPath = path.join(__dirname, '../dist')
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath))
  app.use((req, res, next) => {
    if (
      req.path.startsWith('/socket.io') ||
      req.path.startsWith('/peerjs') ||
      req.path.startsWith('/api')
    ) {
      return next()
    }
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

// Socket.io for Realtime Player Movement & Office State
const io = new SocketIOServer(server, {
  destroyUpgrade: false,
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
})

export interface PlayerData {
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

export interface PlacedFurnitureItem {
  id: string
  type: string
  x: number
  y: number
  placedBy: string
}

export interface DeskCustomization {
  deskId: string
  ownerId: string
  ownerName: string
  color: string
  accessory: string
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

export type CinemaProvider = 'netflix' | 'hbo' | 'prime' | 'viu' | 'iqiyi' | 'youtube' | 'direct'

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

// In-memory state: roomId -> { [socketId]: PlayerData }
const rooms: Record<string, Record<string, PlayerData>> = {}
const xoStates: Record<string, XOState> = {}
const snakeLeaderboards: Record<string, LeaderboardEntry[]> = {}
const reflexStates: Record<string, ReflexState> = {}
const reflexMeta: Record<string, { goTime: number | null; goTimer?: NodeJS.Timeout; endTimer?: NodeJS.Timeout }> = {}
const officeThemes: Record<string, string> = {}
const placedFurniture: Record<string, PlacedFurnitureItem[]> = {}
const deskCustomizations: Record<string, Record<string, DeskCustomization>> = {}
const whisperGroups: Record<string, Record<string, string[]>> = {}
const karaokeStates: Record<string, KaraokeState> = {}
const cinemaStates: Record<string, CinemaState> = {}
const mapGameStates: Record<string, MapGameState> = {}
const mapGameTimers: Record<string, { endTimer?: NodeJS.Timeout; resetTimer?: NodeJS.Timeout }> = {}
const roomHasSavedState: Record<string, boolean> = {}

const MAP_GAME_DURATION_MS = 45_000
const RACE_DURATION_MS = 60_000
const RACE_CHECKPOINTS: Array<{ x: number; y: number }> = [
  { x: 1270, y: 520 },
  { x: 1475, y: 430 },
  { x: 1240, y: 355 },
  { x: 980, y: 240 },
  { x: 520, y: 275 },
  { x: 145, y: 385 },
  { x: 400, y: 575 },
  { x: 1075, y: 785 },
]
const WALKABLE_MAP_SPOTS: Array<{ x: number; y: number }> = [
  { x: 140, y: 220 },
  { x: 400, y: 220 },
  { x: 270, y: 320 },
  { x: 200, y: 130 },
  { x: 620, y: 150 },
  { x: 750, y: 150 },
  { x: 750, y: 295 },
  { x: 890, y: 295 },
  { x: 1040, y: 215 },
  { x: 1295, y: 230 },
  { x: 1180, y: 365 },
  { x: 1260, y: 355 },
  { x: 1475, y: 430 },
  { x: 1640, y: 430 },
  { x: 1455, y: 180 },
  { x: 1665, y: 180 },
  { x: 140, y: 395 },
  { x: 385, y: 395 },
  { x: 630, y: 395 },
  { x: 870, y: 395 },
  { x: 140, y: 575 },
  { x: 385, y: 575 },
  { x: 675, y: 575 },
  { x: 960, y: 575 },
  { x: 140, y: 780 },
  { x: 385, y: 780 },
  { x: 675, y: 780 },
  { x: 960, y: 780 },
  { x: 1055, y: 540 },
  { x: 1285, y: 540 },
  { x: 1055, y: 760 },
  { x: 1285, y: 760 },
  { x: 1460, y: 610 },
  { x: 1640, y: 610 },
  { x: 1460, y: 780 },
  { x: 1640, y: 780 },
]

function createInitialMapGameState(): MapGameState {
  return {
    mode: 'idle',
    phase: 'idle',
    startedAt: 0,
    endsAt: 0,
    serverNow: Date.now(),
    stars: [],
    checkpoints: [],
    scores: {},
    itPlayerId: null,
    itImmuneUntil: 0,
    winnerName: null,
    winnerSummary: null,
  }
}

function clearMapGameTimers(roomId: string) {
  const meta = mapGameTimers[roomId]
  if (!meta) return
  if (meta.endTimer) clearTimeout(meta.endTimer)
  if (meta.resetTimer) clearTimeout(meta.resetTimer)
  mapGameTimers[roomId] = {}
}

function emitMapGameState(roomId: string) {
  const st = mapGameStates[roomId]
  if (!st) return
  st.serverNow = Date.now()
  io.to(roomId).emit('mapgame-state', st)
}

function spawnMapStar(roomId: string, existingStars: MapStar[], forceKind?: 'gold' | 'bonus'): MapStar {
  const decor = placedFurniture[roomId] || []
  const available = WALKABLE_MAP_SPOTS.filter((spot) => {
    const nearStar = existingStars.some((s) => Math.hypot(s.x - spot.x, s.y - spot.y) < 75)
    if (nearStar) return false
    const nearDecor = decor.some((d) => Math.hypot(d.x - spot.x, d.y - spot.y) < 52)
    return !nearDecor
  })
  const pool = available.length > 0 ? available : WALKABLE_MAP_SPOTS
  const pick = pool[Math.floor(Math.random() * pool.length)]
  const kind: 'gold' | 'bonus' = forceKind || (Math.random() < 0.2 ? 'bonus' : 'gold')
  return {
    id: `star_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    x: pick.x,
    y: pick.y,
    kind,
  }
}

function finishMapGame(roomId: string) {
  const st = mapGameStates[roomId]
  if (!st || st.phase !== 'playing') return
  clearMapGameTimers(roomId)

  st.phase = 'finished'
  st.stars = []

  if (st.mode === 'star-rush') {
    const ranked = Object.values(st.scores).sort((a, b) => b.score - a.score)
    const top = ranked[0]
    st.winnerName = top ? top.name : null
    st.winnerSummary = top ? `🏆 ${top.name} เก็บได้ ${top.score} คะแนน!` : 'หมดเวลา Star Rush!'
  } else if (st.mode === 'tag') {
    const roomPlayers = rooms[roomId] || {}
    const survivors = Object.values(roomPlayers).filter((p) => p.id !== st.itPlayerId)
    const itName = (st.itPlayerId && roomPlayers[st.itPlayerId]?.name) || 'ยักษ์'
    if (survivors.length > 0) {
      st.winnerName = survivors.map((s) => s.name).join(', ')
      st.winnerSummary = `🎉 ทีมผู้รอด (${st.winnerName}) ชนะ! (${itName} เป็นยักษ์ตอนหมดเวลา)`
    } else {
      st.winnerName = null
      st.winnerSummary = 'จบเกม Tag!'
    }
  } else if (st.mode === 'race') {
    const ranked = Object.values(st.scores).sort((a, b) => b.score - a.score)
    const top = ranked[0]
    const total = st.checkpoints.length || RACE_CHECKPOINTS.length
    const elapsedSec = ((Date.now() - st.startedAt) / 1000).toFixed(1)
    st.winnerName = top ? top.name : null
    st.winnerSummary =
      top && top.score >= total
        ? `🏁 ${top.name} เข้าเส้นชัย Go-Kart ใน ${elapsedSec}s!`
        : top
          ? `🏎️ ${top.name} นำสูงสุด (${top.score}/${total} จุด)!`
          : 'จบการแข่ง Go-Kart!'
  }

  emitMapGameState(roomId)

  mapGameTimers[roomId] = {
    resetTimer: setTimeout(() => {
      if (mapGameStates[roomId]?.phase === 'finished') {
        mapGameStates[roomId] = createInitialMapGameState()
        emitMapGameState(roomId)
      }
    }, 8000),
  }
}

function handleMapGameProximity(roomId: string, moverId: string, maxStarDist = 38) {
  const st = mapGameStates[roomId]
  const roomPlayers = rooms[roomId]
  if (!st || st.phase !== 'playing' || !roomPlayers) return
  const mover = roomPlayers[moverId]
  if (!mover) return

  if (!st.scores[moverId]) {
    st.scores[moverId] = { id: mover.id, name: mover.name, avatar: mover.avatar, score: 0 }
  }

  if (st.mode === 'star-rush') {
    const idx = st.stars.findIndex((s) => Math.hypot(s.x - mover.x, s.y - mover.y) <= maxStarDist)
    if (idx !== -1) {
      const [star] = st.stars.splice(idx, 1)
      const points = star.kind === 'bonus' ? 3 : 1
      st.scores[moverId].score += points
      st.stars.push(spawnMapStar(roomId, st.stars))
      io.to(roomId).emit('mapgame-event', {
        type: 'star-collected',
        playerId: moverId,
        playerName: mover.name,
        x: star.x,
        y: star.y,
        points,
        kind: star.kind,
      })
      emitMapGameState(roomId)
    }
    return
  }

  if (st.mode === 'race' && st.checkpoints.length > 0) {
    const curIdx = st.scores[moverId].score
    if (curIdx < st.checkpoints.length) {
      const target = st.checkpoints[curIdx]
      if (Math.hypot(target.x - mover.x, target.y - mover.y) <= Math.max(48, maxStarDist)) {
        st.scores[moverId].score = curIdx + 1
        io.to(roomId).emit('mapgame-event', {
          type: 'checkpoint',
          playerId: moverId,
          playerName: mover.name,
          x: target.x,
          y: target.y,
          points: curIdx + 1,
        })
        if (st.scores[moverId].score >= st.checkpoints.length) {
          finishMapGame(roomId)
        } else {
          emitMapGameState(roomId)
        }
      }
    }
    return
  }

  if (st.mode === 'tag' && st.itPlayerId) {
    const now = Date.now()
    if (now < st.itImmuneUntil) return

    const itPlayer = roomPlayers[st.itPlayerId]
    if (!itPlayer) return

    let caught: PlayerData | null = null
    if (moverId === st.itPlayerId) {
      caught =
        Object.values(roomPlayers).find(
          (p) => p.id !== moverId && Math.hypot(p.x - mover.x, p.y - mover.y) <= 40
        ) || null
    } else if (Math.hypot(itPlayer.x - mover.x, itPlayer.y - mover.y) <= 40) {
      caught = mover
    }

    if (caught) {
      const prevItId = st.itPlayerId
      const prevIt = roomPlayers[prevItId]
      if (!st.scores[prevItId] && prevIt) {
        st.scores[prevItId] = { id: prevIt.id, name: prevIt.name, avatar: prevIt.avatar, score: 0 }
      }
      if (st.scores[prevItId]) st.scores[prevItId].score += 1

      st.itPlayerId = caught.id
      st.itImmuneUntil = now + 2200
      io.to(roomId).emit('mapgame-event', {
        type: 'tagged',
        byId: prevItId,
        byName: prevIt?.name || 'ยักษ์',
        targetId: caught.id,
        targetName: caught.name,
        x: caught.x,
        y: caught.y,
      })
      emitMapGameState(roomId)
    }
  }
}

const VALID_THEMES = [
  'warm-oak',
  'cyber-neon',
  'sakura-cafe',
  'forest-zen',
  'christmas-wonderland',
  'newyear-gala',
]

export interface RoomSnapshotPayload {
  officeTheme?: string
  customFurniture?: PlacedFurnitureItem[]
  deskCustomizations?: Record<string, DeskCustomization>
  snakeLeaderboard?: LeaderboardEntry[]
}

export interface StoredCustomPet {
  name: string
  avatarToken: string
  previewDataUrl: string
  detectedGrid?: string
}

export interface StoredMember {
  username: string
  displayName: string
  avatar: string
  customPet?: StoredCustomPet | null
  passwordHash: string
  salt: string
  recoveryHint?: string
  recoveryHash?: string
  recoverySalt?: string
  deviceTokens?: string[]
  createdAt: number
  updatedAt: number
  lastLoginAt: number
}

export interface StoredMemberSession {
  username: string
  createdAt: number
}

const members: Record<string, StoredMember> = {}
const memberSessions: Record<string, StoredMemberSession> = {}
const socketMemberMap: Record<string, string> = {}

const MEMBER_SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30 // 30 days

function sanitizeUsername(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const normalized = raw.trim().toLowerCase()
  if (!/^[a-z0-9._-]{2,24}$/.test(normalized)) return null
  return normalized
}

function sanitizeDisplayName(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback
  const trimmed = raw.trim().slice(0, 32)
  return trimmed || fallback
}

function sanitizeAvatar(raw: unknown, fallback = 'char1'): string {
  if (typeof raw !== 'string') return fallback
  const trimmed = raw.trim()
  if (!trimmed) return fallback
  if (trimmed.length > 600_000) return fallback
  return trimmed
}

function sanitizeCustomPet(raw: unknown): StoredCustomPet | null {
  if (!raw || typeof raw !== 'object') return null
  const pet = raw as Record<string, unknown>
  if (typeof pet.avatarToken !== 'string' || !pet.avatarToken.startsWith('codexdata:')) {
    return null
  }
  if (pet.avatarToken.length > 600_000) return null
  return {
    name: typeof pet.name === 'string' ? pet.name.trim().slice(0, 40) || 'My Codex Pet' : 'My Codex Pet',
    avatarToken: pet.avatarToken,
    previewDataUrl:
      typeof pet.previewDataUrl === 'string' && pet.previewDataUrl.length < 300_000
        ? pet.previewDataUrl
        : '',
    detectedGrid: typeof pet.detectedGrid === 'string' ? pet.detectedGrid.slice(0, 20) : undefined,
  }
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex')
}

function verifyPassword(password: string, salt: string, expectedHex: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64)
    const expected = Buffer.from(expectedHex, 'hex')
    if (derived.length !== expected.length) return false
    return crypto.timingSafeEqual(derived, expected)
  } catch {
    return false
  }
}

function sha256Hex(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex')
}

function issueDeviceToken(member: StoredMember): string {
  const rawToken = crypto.randomBytes(24).toString('hex')
  const hashed = sha256Hex(rawToken)
  const existing = Array.isArray(member.deviceTokens) ? member.deviceTokens : []
  member.deviceTokens = [...existing.slice(-5), hashed]
  return rawToken
}

function generateBackupCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = 'VO-'
  const bytes = crypto.randomBytes(4)
  for (let i = 0; i < 4; i++) {
    out += alphabet[bytes[i] % alphabet.length]
  }
  return out
}

function setMemberRecovery(member: StoredMember, rawAnswer: string, rawHint?: string) {
  const normalizedAnswer = rawAnswer.trim().toLowerCase()
  const rSalt = crypto.randomBytes(16).toString('hex')
  member.recoverySalt = rSalt
  member.recoveryHash = hashPassword(normalizedAnswer, rSalt)
  if (typeof rawHint === 'string' && rawHint.trim()) {
    member.recoveryHint = rawHint.trim().slice(0, 60)
  } else if (!member.recoveryHint) {
    member.recoveryHint = 'รหัส/คำตอบกันลืมที่ตั้งไว้'
  }
}

function verifyMemberRecovery(member: StoredMember, rawAnswer: string): boolean {
  if (!member.recoveryHash || !member.recoverySalt) return false
  const normalizedAnswer = rawAnswer.trim().toLowerCase()
  if (!normalizedAnswer) return false
  return verifyPassword(normalizedAnswer, member.recoverySalt, member.recoveryHash)
}

function issueMemberSession(username: string): string {
  const token = crypto.randomBytes(32).toString('hex')
  memberSessions[token] = { username, createdAt: Date.now() }
  return token
}

function getBearerToken(req: express.Request): string | null {
  const header = req.headers.authorization
  if (typeof header !== 'string') return null
  const match = header.match(/^Bearer\s+(.+)$/i)
  return match ? match[1].trim() : null
}

function getAuthenticatedMember(req: express.Request): { token: string; member: StoredMember } | null {
  const token = getBearerToken(req)
  if (!token) return null
  const sess = memberSessions[token]
  if (!sess) return null
  if (Date.now() - sess.createdAt > MEMBER_SESSION_TTL_MS) {
    delete memberSessions[token]
    return null
  }
  const member = members[sess.username]
  if (!member) {
    delete memberSessions[token]
    return null
  }
  return { token, member }
}

function toPublicMember(member: StoredMember) {
  return {
    username: member.username,
    displayName: member.displayName,
    avatar: member.avatar,
    customPet: member.customPet ?? null,
    hasRecoverySecret: Boolean(member.recoveryHash),
    recoveryHint: member.recoveryHint || '',
    createdAt: member.createdAt,
    updatedAt: member.updatedAt,
    lastLoginAt: member.lastLoginAt,
  }
}

const STATE_FILE_PATH =
  process.env.OFFICE_STATE_PATH ||
  (process.env.NODE_ENV === 'production'
    ? path.join(__dirname, '../.data/office-state.json')
    : path.join(os.tmpdir(), 'virtualoffice-dev-state.json'))

interface PersistedFileSchema {
  rooms: Record<
    string,
    {
      officeTheme?: string
      placedFurniture?: PlacedFurnitureItem[]
      deskCustomizations?: Record<string, DeskCustomization>
      snakeLeaderboard?: LeaderboardEntry[]
    }
  >
  members?: Record<string, StoredMember>
  sessions?: Record<string, StoredMemberSession>
}

function loadPersistedState() {
  try {
    if (!fs.existsSync(STATE_FILE_PATH)) return
    const raw = fs.readFileSync(STATE_FILE_PATH, 'utf8')
    const parsed = JSON.parse(raw) as PersistedFileSchema

    if (parsed?.members && typeof parsed.members === 'object') {
      for (const [uname, m] of Object.entries(parsed.members)) {
        if (m && typeof m.username === 'string' && typeof m.passwordHash === 'string' && typeof m.salt === 'string') {
          members[uname] = m
        }
      }
    }

    if (parsed?.sessions && typeof parsed.sessions === 'object') {
      const now = Date.now()
      for (const [tok, s] of Object.entries(parsed.sessions)) {
        if (s && typeof s.username === 'string' && members[s.username] && now - s.createdAt <= MEMBER_SESSION_TTL_MS) {
          memberSessions[tok] = s
        }
      }
    }

    if (!parsed?.rooms) return

    for (const [rId, data] of Object.entries(parsed.rooms)) {
      if (data.officeTheme && VALID_THEMES.includes(data.officeTheme)) {
        officeThemes[rId] = data.officeTheme
      }
      if (Array.isArray(data.placedFurniture)) {
        placedFurniture[rId] = data.placedFurniture.slice(0, 80)
      }
      if (data.deskCustomizations && typeof data.deskCustomizations === 'object') {
        deskCustomizations[rId] = data.deskCustomizations
      }
      if (Array.isArray(data.snakeLeaderboard)) {
        snakeLeaderboards[rId] = data.snakeLeaderboard.slice(0, 10)
      }
      roomHasSavedState[rId] = true
    }
    console.log(
      `[State] Loaded persisted office state from ${STATE_FILE_PATH} (${Object.keys(members).length} members)`
    )
  } catch (err) {
    console.warn('[State] Failed to load persisted office state:', err)
  }
}

let saveTimer: NodeJS.Timeout | null = null
function scheduleSaveState() {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    try {
      const roomIds = new Set([
        ...Object.keys(officeThemes),
        ...Object.keys(placedFurniture),
        ...Object.keys(deskCustomizations),
        ...Object.keys(snakeLeaderboards),
      ])
      const now = Date.now()
      const activeSessions: Record<string, StoredMemberSession> = {}
      for (const [tok, s] of Object.entries(memberSessions)) {
        if (members[s.username] && now - s.createdAt <= MEMBER_SESSION_TTL_MS) {
          activeSessions[tok] = s
        }
      }
      const payload: PersistedFileSchema = {
        rooms: {},
        members,
        sessions: activeSessions,
      }
      for (const rId of roomIds) {
        payload.rooms[rId] = {
          officeTheme: officeThemes[rId] || 'warm-oak',
          placedFurniture: placedFurniture[rId] || [],
          deskCustomizations: deskCustomizations[rId] || {},
          snakeLeaderboard: snakeLeaderboards[rId] || [],
        }
      }
      fs.mkdirSync(path.dirname(STATE_FILE_PATH), { recursive: true })
      fs.writeFileSync(STATE_FILE_PATH, JSON.stringify(payload, null, 2), 'utf8')
    } catch (err) {
      console.warn('[State] Failed to save office state:', err)
    }
  }, 150)
}

function applyRoomSnapshot(roomId: string, snap: RoomSnapshotPayload) {
  if (snap.officeTheme && VALID_THEMES.includes(snap.officeTheme)) {
    officeThemes[roomId] = snap.officeTheme
  }
  if (Array.isArray(snap.customFurniture)) {
    placedFurniture[roomId] = snap.customFurniture
      .filter((i) => i && typeof i.type === 'string' && typeof i.x === 'number' && typeof i.y === 'number')
      .slice(0, 80)
      .map((i) => ({
        id: typeof i.id === 'string' && i.id ? i.id : `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type: i.type,
        x: Math.round(i.x),
        y: Math.round(i.y),
        placedBy: i.placedBy || 'Teammate',
      }))
  }
  if (snap.deskCustomizations && typeof snap.deskCustomizations === 'object') {
    const cleaned: Record<string, DeskCustomization> = {}
    for (const [dId, d] of Object.entries(snap.deskCustomizations)) {
      if (d && d.ownerName) {
        cleaned[dId] = {
          deskId: dId,
          ownerId: d.ownerId || '',
          ownerName: d.ownerName,
          color: d.color || 'white',
          accessory: d.accessory || 'dual',
        }
      }
    }
    deskCustomizations[roomId] = cleaned
  }
  if (Array.isArray(snap.snakeLeaderboard) && (!snakeLeaderboards[roomId] || snakeLeaderboards[roomId].length === 0)) {
    snakeLeaderboards[roomId] = snap.snakeLeaderboard.slice(0, 10)
  }
  roomHasSavedState[roomId] = true
  scheduleSaveState()
}

loadPersistedState()

// Member Authentication & Character Persistence REST API
app.post('/api/members/register', (req, res) => {
  const username = sanitizeUsername(req.body?.username)
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!username) {
    return res
      .status(400)
      .json({ error: 'Username ต้องเป็นภาษาอังกฤษ/ตัวเลข 2-24 ตัว (ใช้ . _ - ได้)' })
  }
  if (password.length < 4) {
    return res.status(400).json({ error: 'รหัสผ่านหรือ PIN ต้องมีอย่างน้อย 4 ตัวอักษร' })
  }
  if (members[username]) {
    return res.status(409).json({ error: `ชื่อผู้ใช้ "${username}" ถูกใช้แล้ว กรุณาเข้าสู่ระบบหรือเลือกชื่ออื่น` })
  }

  const now = Date.now()
  const salt = crypto.randomBytes(16).toString('hex')
  const passwordHash = hashPassword(password, salt)
  const customPet = sanitizeCustomPet(req.body?.customPet)
  const displayName = sanitizeDisplayName(req.body?.displayName, username)
  const avatar = sanitizeAvatar(req.body?.avatar, 'char1')

  const member: StoredMember = {
    username,
    displayName,
    avatar,
    customPet,
    passwordHash,
    salt,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: now,
  }

  let backupCode: string | undefined
  const rawRecovery = typeof req.body?.recoveryAnswer === 'string' ? req.body.recoveryAnswer.trim() : ''
  const rawHint = typeof req.body?.recoveryHint === 'string' ? req.body.recoveryHint.trim() : ''
  if (rawRecovery.length >= 2) {
    setMemberRecovery(member, rawRecovery, rawHint || 'คำตอบกันลืมที่คุณตั้งไว้')
  } else {
    backupCode = generateBackupCode()
    setMemberRecovery(member, backupCode, 'รหัสกู้บัญชีอัตโนมัติ (VO-XXXX)')
  }

  const deviceToken = issueDeviceToken(member)
  members[username] = member
  const token = issueMemberSession(username)
  scheduleSaveState()

  console.log(`[Member] Registered @${username} (${displayName}, avatar=${avatar.slice(0, 24)})`)
  return res.status(201).json({
    token,
    member: toPublicMember(member),
    deviceToken,
    backupCode,
  })
})

app.post('/api/members/login', (req, res) => {
  const username = sanitizeUsername(req.body?.username)
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!username || !password) {
    return res.status(400).json({ error: 'กรุณากรอก Username และรหัสผ่าน' })
  }
  const member = members[username]
  if (!member) {
    return res.status(404).json({ error: `ไม่พบบัญชี "@${username}" (อาจยังไม่เคยสมัคร หรือ server เพิ่งรีเซ็ต)` })
  }
  if (!verifyPassword(password, member.salt, member.passwordHash)) {
    return res.status(401).json({ error: 'รหัสผ่านไม่ถูกต้อง (กด "ลืมรหัสผ่าน?" เพื่อรีเซ็ตได้)' })
  }

  member.lastLoginAt = Date.now()
  const deviceToken = issueDeviceToken(member)
  const token = issueMemberSession(username)
  scheduleSaveState()

  console.log(`[Member] Logged in @${username}`)
  return res.json({ token, member: toPublicMember(member), deviceToken })
})

app.get('/api/members/recovery-info', (req, res) => {
  const username = sanitizeUsername(req.query?.username)
  if (!username) {
    return res.json({ exists: false, hasRecoverySecret: false, recoveryHint: '' })
  }
  const member = members[username]
  if (!member) {
    return res.json({ exists: false, hasRecoverySecret: false, recoveryHint: '' })
  }
  return res.json({
    exists: true,
    hasRecoverySecret: Boolean(member.recoveryHash),
    recoveryHint: member.recoveryHint || '',
  })
})

app.post('/api/members/reset-password', (req, res) => {
  const username = sanitizeUsername(req.body?.username)
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : ''
  const recoveryAnswer = typeof req.body?.recoveryAnswer === 'string' ? req.body.recoveryAnswer : ''
  const deviceToken = typeof req.body?.deviceToken === 'string' ? req.body.deviceToken : ''

  if (!username) {
    return res.status(400).json({ error: 'กรุณากรอก Username ให้ถูกต้อง' })
  }
  if (newPassword.length < 4) {
    return res.status(400).json({ error: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 4 ตัวอักษร' })
  }
  const member = members[username]
  if (!member) {
    return res.status(404).json({ error: `ไม่พบบัญชี "@${username}"` })
  }

  const matchedByDevice =
    Boolean(deviceToken) &&
    Array.isArray(member.deviceTokens) &&
    member.deviceTokens.includes(sha256Hex(deviceToken))

  const matchedByAnswer = Boolean(recoveryAnswer) && verifyMemberRecovery(member, recoveryAnswer)

  const adminKey = process.env.ADMIN_RESET_KEY
  const matchedByAdmin = Boolean(adminKey && recoveryAnswer && recoveryAnswer === adminKey)

  if (!matchedByDevice && !matchedByAnswer && !matchedByAdmin) {
    return res.status(401).json({
      error: member.recoveryHash
        ? 'คำตอบกันลืม / Backup Code ไม่ถูกต้อง และเบราว์เซอร์นี้ยังไม่เคยล็อกอินบัญชีนี้มาก่อน'
        : 'บัญชีนี้ยังไม่ได้ตั้งคำตอบกันลืม และเบราว์เซอร์นี้ยังไม่เคยล็อกอินบัญชีนี้มาก่อน',
    })
  }

  const now = Date.now()
  const newSalt = crypto.randomBytes(16).toString('hex')
  member.salt = newSalt
  member.passwordHash = hashPassword(newPassword, newSalt)
  member.updatedAt = now
  member.lastLoginAt = now

  // Refresh trusted device & issue a fresh login session
  const nextDeviceToken = issueDeviceToken(member)
  const token = issueMemberSession(username)
  scheduleSaveState()

  console.log(`[Member] Reset password for @${username} (device=${matchedByDevice}, answer=${matchedByAnswer})`)
  return res.json({ token, member: toPublicMember(member), deviceToken: nextDeviceToken })
})

app.put('/api/members/recovery', (req, res) => {
  const auth = getAuthenticatedMember(req)
  if (!auth) {
    return res.status(401).json({ error: 'กรุณาเข้าสู่ระบบก่อนตั้งค่าคำตอบกันลืม' })
  }
  const recoveryAnswer = typeof req.body?.recoveryAnswer === 'string' ? req.body.recoveryAnswer.trim() : ''
  const recoveryHint = typeof req.body?.recoveryHint === 'string' ? req.body.recoveryHint.trim() : ''
  if (recoveryAnswer.length < 2) {
    return res.status(400).json({ error: 'คำตอบกันลืมต้องมีอย่างน้อย 2 ตัวอักษร' })
  }
  setMemberRecovery(auth.member, recoveryAnswer, recoveryHint)
  auth.member.updatedAt = Date.now()
  scheduleSaveState()
  return res.json({ member: toPublicMember(auth.member) })
})

app.get('/api/members/me', (req, res) => {
  const auth = getAuthenticatedMember(req)
  if (!auth) {
    return res.status(401).json({ error: 'Session หมดอายุหรือยังไม่ได้เข้าสู่ระบบ' })
  }
  if (req.query?.issueTrust === '1') {
    const deviceToken = issueDeviceToken(auth.member)
    scheduleSaveState()
    return res.json({ member: toPublicMember(auth.member), deviceToken })
  }
  return res.json({ member: toPublicMember(auth.member) })
})

app.put('/api/members/profile', (req, res) => {
  const auth = getAuthenticatedMember(req)
  if (!auth) {
    return res.status(401).json({ error: 'กรุณาเข้าสู่ระบบสมาชิกก่อนบันทึกตัวละคร' })
  }
  const { member } = auth

  if (req.body?.displayName !== undefined) {
    member.displayName = sanitizeDisplayName(req.body.displayName, member.displayName)
  }
  if (req.body?.avatar !== undefined) {
    member.avatar = sanitizeAvatar(req.body.avatar, member.avatar)
  }
  if (req.body?.customPet !== undefined) {
    member.customPet = sanitizeCustomPet(req.body.customPet)
  }
  member.updatedAt = Date.now()
  scheduleSaveState()

  // Also propagate updated profile to any active socket belonging to this member
  for (const [sId, uname] of Object.entries(socketMemberMap)) {
    if (uname !== member.username) continue
    for (const [roomId, roomPlayers] of Object.entries(rooms)) {
      const player = roomPlayers?.[sId]
      if (player) {
        player.name = member.displayName
        player.avatar = member.avatar
        io.to(roomId).emit('player-updated', player)
      }
    }
  }

  return res.json({ member: toPublicMember(member) })
})

app.post('/api/members/logout', (req, res) => {
  const token = getBearerToken(req)
  if (token && memberSessions[token]) {
    delete memberSessions[token]
    scheduleSaveState()
  }
  return res.json({ ok: true })
})

function leaveWhisperGroup(roomId: string, socketId: string, dissolveIfSingle = true) {
  const roomPlayers = rooms[roomId]
  const groups = whisperGroups[roomId]
  if (!roomPlayers || !groups) return

  const player = roomPlayers[socketId]
  const wId = player?.whisperId
  if (!wId || !groups[wId]) return

  groups[wId] = groups[wId].filter((id) => id !== socketId)
  player.whisperId = null
  io.to(roomId).emit('player-updated', player)

  if (groups[wId].length === 0 || (dissolveIfSingle && groups[wId].length === 1)) {
    for (const remId of groups[wId]) {
      if (roomPlayers[remId]) {
        roomPlayers[remId].whisperId = null
        io.to(roomId).emit('player-updated', roomPlayers[remId])
        io.to(remId).emit('whisper-ended', 'Whisper group ended')
      }
    }
    delete groups[wId]
  }
}

function createInitialReflex(): ReflexState {
  return {
    phase: 'lobby',
    players: {},
    winnerName: null,
  }
}

function finalizeReflexRound(roomId: string) {
  const state = reflexStates[roomId]
  const meta = reflexMeta[roomId]
  if (!state || state.phase === 'finished') return
  if (meta?.goTimer) clearTimeout(meta.goTimer)
  if (meta?.endTimer) clearTimeout(meta.endTimer)

  state.phase = 'finished'
  const valid = Object.values(state.players)
    .filter((p) => !p.falseStart && p.reactionMs !== null)
    .sort((a, b) => (a.reactionMs ?? Infinity) - (b.reactionMs ?? Infinity))

  if (valid.length > 0) {
    valid[0].wins += 1
    state.winnerName = `${valid[0].name} (${valid[0].reactionMs} ms)`
  } else {
    state.winnerName = 'No winner!'
  }
  io.to(roomId).emit('reflex-state', state)
}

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

  socket.on(
    'join-room',
    ({
      roomId = 'main-office',
      name,
      avatar,
      memberToken,
      peerId,
      isMuted = true,
      isVideoOff = true,
      savedSnapshot,
    }: {
      roomId: string
      name: string
      avatar: string
      memberToken?: string
      peerId?: string
      isMuted?: boolean
      isVideoOff?: boolean
      savedSnapshot?: RoomSnapshotPayload | null
    }) => {
    currentRoom = roomId
    socket.join(roomId)

    let linkedMember: StoredMember | null = null
    if (typeof memberToken === 'string' && memberToken) {
      const sess = memberSessions[memberToken]
      if (sess && Date.now() - sess.createdAt <= MEMBER_SESSION_TTL_MS && members[sess.username]) {
        linkedMember = members[sess.username]
        socketMemberMap[socket.id] = linkedMember.username
      }
    }

    if (!rooms[roomId]) rooms[roomId] = {}
    if (!xoStates[roomId]) xoStates[roomId] = createInitialXO()
    if (!snakeLeaderboards[roomId]) snakeLeaderboards[roomId] = []
    if (!reflexStates[roomId]) reflexStates[roomId] = createInitialReflex()
    if (!reflexMeta[roomId]) reflexMeta[roomId] = { goTime: null }
    if (!officeThemes[roomId]) officeThemes[roomId] = 'warm-oak'
    if (!placedFurniture[roomId]) placedFurniture[roomId] = []
    if (!deskCustomizations[roomId]) deskCustomizations[roomId] = {}
    if (!whisperGroups[roomId]) whisperGroups[roomId] = {}
    if (!karaokeStates[roomId]) karaokeStates[roomId] = { currentTrack: null, queue: [] }
    if (!cinemaStates[roomId]) {
      cinemaStates[roomId] = {
        currentMovie: null,
        queue: [],
        hostSocketId: null,
        hostName: null,
      }
    }
    if (!mapGameStates[roomId]) mapGameStates[roomId] = createInitialMapGameState()

    // If server booted fresh (e.g. Render deploy) and has no saved state yet, restore from joining client's snapshot
    let didRestoreSnapshot = false
    if (!roomHasSavedState[roomId] && savedSnapshot) {
      const hasAnyData =
        (savedSnapshot.officeTheme && savedSnapshot.officeTheme !== 'warm-oak') ||
        (Array.isArray(savedSnapshot.customFurniture) && savedSnapshot.customFurniture.length > 0) ||
        (savedSnapshot.deskCustomizations && Object.keys(savedSnapshot.deskCustomizations).length > 0) ||
        (Array.isArray(savedSnapshot.snakeLeaderboard) && savedSnapshot.snakeLeaderboard.length > 0)
      if (hasAnyData) {
        applyRoomSnapshot(roomId, savedSnapshot)
        didRestoreSnapshot = true
        console.log(`[State] Restored room ${roomId} snapshot from ${name || socket.id}`)
      }
    }

    const finalName = name || `User-${socket.id.slice(0, 4)}`

    // Re-link personal desk ownership by name across refreshes / deploys
    let didRelinkDesk = false
    for (const desk of Object.values(deskCustomizations[roomId])) {
      const ownerOnline = desk.ownerId ? Boolean(rooms[roomId]?.[desk.ownerId]) : false
      if (!ownerOnline && desk.ownerName?.toLowerCase() === finalName.toLowerCase()) {
        desk.ownerId = socket.id
        didRelinkDesk = true
      }
    }
    if (didRelinkDesk) {
      scheduleSaveState()
    }

    // Default spawn point in office lobby
    const spawnX = 1090 + Math.floor(Math.random() * 70)
    const spawnY = 530 + Math.floor(Math.random() * 50)

    const newPlayer: PlayerData = {
      id: socket.id,
      name: finalName,
      avatar: avatar || linkedMember?.avatar || 'char1',
      memberUsername: linkedMember?.username || null,
      x: spawnX,
      y: spawnY,
      direction: 'down',
      zone: 'Lobby',
      peerId,
      isMuted: Boolean(isMuted),
      isVideoOff: Boolean(isVideoOff),
      isScreenSharing: false,
      activeGame: null,
      whisperId: null,
      inKart: false,
      isDancing: false,
    }

    rooms[roomId][socket.id] = newPlayer

    // Send the current world & mini-game state to the newly joined player
    socket.emit('current-players', rooms[roomId])
    socket.emit('xo-state', xoStates[roomId])
    socket.emit('arcade-leaderboard', snakeLeaderboards[roomId])
    socket.emit('reflex-state', reflexStates[roomId])
    socket.emit('office-theme-sync', officeThemes[roomId])
    socket.emit('custom-furniture-sync', placedFurniture[roomId])
    socket.emit('desks-sync', deskCustomizations[roomId])

    if (didRestoreSnapshot) {
      socket.to(roomId).emit('office-theme-sync', officeThemes[roomId])
      socket.to(roomId).emit('custom-furniture-sync', placedFurniture[roomId])
      socket.to(roomId).emit('desks-sync', deskCustomizations[roomId])
      socket.to(roomId).emit('arcade-leaderboard', snakeLeaderboards[roomId])
    } else if (didRelinkDesk) {
      socket.to(roomId).emit('desks-sync', deskCustomizations[roomId])
    }
    socket.emit('karaoke-state', { ...karaokeStates[roomId], serverNow: Date.now() })
    socket.emit('cinema-state', { ...cinemaStates[roomId], serverNow: Date.now() })
    if (mapGameStates[roomId].phase === 'playing') {
      mapGameStates[roomId].scores[socket.id] = {
        id: newPlayer.id,
        name: newPlayer.name,
        avatar: newPlayer.avatar,
        score: 0,
      }
      emitMapGameState(roomId)
    } else {
      socket.emit('mapgame-state', { ...mapGameStates[roomId], serverNow: Date.now() })
    }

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

      handleMapGameProximity(currentRoom, socket.id)
    }
  })

  // Live On-Map Character Mini-Games (Star Rush, Tag!, Go-Kart Race)
  socket.on('mapgame-start', (mode: 'star-rush' | 'tag' | 'race') => {
    const roomPlayers = rooms[currentRoom]
    if (!roomPlayers || !roomPlayers[socket.id]) return
    const playerIds = Object.keys(roomPlayers)

    if (mode === 'tag' && playerIds.length < 2) {
      socket.emit('mapgame-notice', '🏃 Tag! ต้องมีเพื่อนในออฟฟิศอย่างน้อย 2 คน (หรือเล่น ⭐ Star Rush / 🏎️ Go-Kart คนเดียวได้เลย!)')
      return
    }

    clearMapGameTimers(currentRoom)
    const now = Date.now()
    const scores: Record<string, MapGamePlayerScore> = {}
    for (const p of Object.values(roomPlayers)) {
      scores[p.id] = { id: p.id, name: p.name, avatar: p.avatar, score: 0 }
      if (mode === 'race' && !p.inKart) {
        p.inKart = true
        io.to(currentRoom).emit('player-updated', p)
      }
    }

    const stars: MapStar[] = []
    if (mode === 'star-rush') {
      for (let i = 0; i < 8; i++) stars.push(spawnMapStar(currentRoom, stars, 'gold'))
      for (let i = 0; i < 2; i++) stars.push(spawnMapStar(currentRoom, stars, 'bonus'))
    }

    const itPlayerId =
      mode === 'tag' ? playerIds[Math.floor(Math.random() * playerIds.length)] : null
    const duration = mode === 'race' ? RACE_DURATION_MS : MAP_GAME_DURATION_MS

    mapGameStates[currentRoom] = {
      mode,
      phase: 'playing',
      startedAt: now,
      endsAt: now + duration,
      serverNow: now,
      stars,
      checkpoints: mode === 'race' ? RACE_CHECKPOINTS : [],
      scores,
      itPlayerId,
      itImmuneUntil: now + 2500,
      winnerName: null,
      winnerSummary: null,
    }

    emitMapGameState(currentRoom)
    mapGameTimers[currentRoom] = {
      endTimer: setTimeout(() => finishMapGame(currentRoom), duration),
    }
  })

  socket.on('player-kart', (inKart: boolean) => {
    const player = rooms[currentRoom]?.[socket.id]
    if (!player) return
    player.inKart = Boolean(inKart)
    io.to(currentRoom).emit('player-updated', player)
  })

  socket.on('player-dance', (isDancing: boolean) => {
    const player = rooms[currentRoom]?.[socket.id]
    if (!player) return
    player.isDancing = Boolean(isDancing)
    io.to(currentRoom).emit('player-updated', player)
  })

  socket.on(
    'player-update-profile',
    (data: { name?: string; avatar?: string; customPet?: StoredCustomPet | null; memberToken?: string }) => {
      const player = rooms[currentRoom]?.[socket.id]
      if (!player) return

      if (typeof data?.memberToken === 'string' && data.memberToken) {
        const sess = memberSessions[data.memberToken]
        if (sess && Date.now() - sess.createdAt <= MEMBER_SESSION_TTL_MS && members[sess.username]) {
          socketMemberMap[socket.id] = sess.username
          player.memberUsername = sess.username
        }
      }

      if (typeof data?.name === 'string' && data.name.trim()) {
        player.name = sanitizeDisplayName(data.name, player.name)
        // Keep owned personal desk display name synchronized
        let deskChanged = false
        for (const desk of Object.values(deskCustomizations[currentRoom] || {})) {
          if (desk.ownerId === socket.id) {
            desk.ownerName = player.name
            deskChanged = true
          }
        }
        if (deskChanged) {
          scheduleSaveState()
          io.to(currentRoom).emit('desks-sync', deskCustomizations[currentRoom])
        }
      }
      if (typeof data?.avatar === 'string' && data.avatar.trim()) {
        player.avatar = sanitizeAvatar(data.avatar, player.avatar)
      }

      const username = socketMemberMap[socket.id]
      if (username && members[username]) {
        members[username].displayName = player.name
        members[username].avatar = player.avatar
        if (data?.customPet !== undefined) {
          members[username].customPet = sanitizeCustomPet(data.customPet)
        }
        members[username].updatedAt = Date.now()
        scheduleSaveState()
      }

      io.to(currentRoom).emit('player-updated', player)
    }
  )

  socket.on('mapgame-stop', () => {
    if (!rooms[currentRoom]?.[socket.id]) return
    clearMapGameTimers(currentRoom)
    mapGameStates[currentRoom] = createInitialMapGameState()
    emitMapGameState(currentRoom)
  })

  socket.on('mapgame-collect', () => {
    handleMapGameProximity(currentRoom, socket.id, 52)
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
    scheduleSaveState()
    io.to(currentRoom).emit('arcade-leaderboard', snakeLeaderboards[currentRoom])
  })

  // Multiplayer Group Game: Reflex Duel (2+ players simultaneously)
  socket.on('reflex-join', () => {
    const player = rooms[currentRoom]?.[socket.id]
    const state = reflexStates[currentRoom]
    if (!player || !state) return

    if (!state.players[socket.id]) {
      state.players[socket.id] = {
        id: socket.id,
        name: player.name,
        reactionMs: null,
        falseStart: false,
        wins: 0,
      }
    }
    io.to(currentRoom).emit('reflex-state', state)
  })

  socket.on('reflex-leave', () => {
    const state = reflexStates[currentRoom]
    if (!state || !state.players[socket.id]) return
    delete state.players[socket.id]
    io.to(currentRoom).emit('reflex-state', state)
  })

  socket.on('reflex-start', () => {
    const state = reflexStates[currentRoom]
    const meta = reflexMeta[currentRoom]
    if (!state || !meta || Object.keys(state.players).length === 0) return

    if (meta.goTimer) clearTimeout(meta.goTimer)
    if (meta.endTimer) clearTimeout(meta.endTimer)

    state.phase = 'waiting'
    state.winnerName = null
    meta.goTime = null
    for (const p of Object.values(state.players)) {
      p.reactionMs = null
      p.falseStart = false
    }
    io.to(currentRoom).emit('reflex-state', state)

    const roomSnapshot = currentRoom
    const randomDelay = 1600 + Math.floor(Math.random() * 2400)
    meta.goTimer = setTimeout(() => {
      const curState = reflexStates[roomSnapshot]
      const curMeta = reflexMeta[roomSnapshot]
      if (!curState || !curMeta || curState.phase !== 'waiting') return

      curState.phase = 'go'
      curMeta.goTime = Date.now()
      io.to(roomSnapshot).emit('reflex-state', curState)

      // Auto-finish round after 4.5s if someone didn't click
      curMeta.endTimer = setTimeout(() => {
        finalizeReflexRound(roomSnapshot)
      }, 4500)
    }, randomDelay)
  })

  socket.on('reflex-click', () => {
    const state = reflexStates[currentRoom]
    const meta = reflexMeta[currentRoom]
    if (!state || !meta) return

    const rp = state.players[socket.id]
    if (!rp) return

    if (state.phase === 'waiting') {
      rp.falseStart = true
      io.to(currentRoom).emit('reflex-state', state)
      const allDone = Object.values(state.players).every((p) => p.falseStart || p.reactionMs !== null)
      if (allDone) finalizeReflexRound(currentRoom)
    } else if (state.phase === 'go' && !rp.falseStart && rp.reactionMs === null && meta.goTime) {
      rp.reactionMs = Math.max(1, Date.now() - meta.goTime)
      io.to(currentRoom).emit('reflex-state', state)
      const allDone = Object.values(state.players).every((p) => p.falseStart || p.reactionMs !== null)
      if (allDone) finalizeReflexRound(currentRoom)
    }
  })

  socket.on('reflex-reset', () => {
    const state = reflexStates[currentRoom]
    const meta = reflexMeta[currentRoom]
    if (!state) return
    if (meta?.goTimer) clearTimeout(meta.goTimer)
    if (meta?.endTimer) clearTimeout(meta.endTimer)
    state.phase = 'lobby'
    state.winnerName = null
    for (const p of Object.values(state.players)) {
      p.reactionMs = null
      p.falseStart = false
    }
    io.to(currentRoom).emit('reflex-state', state)
  })

  // Office Theme & Decoration Handlers
  socket.on('change-office-theme', (themeId: string) => {
    if (!VALID_THEMES.includes(themeId)) return
    officeThemes[currentRoom] = themeId
    roomHasSavedState[currentRoom] = true
    scheduleSaveState()
    io.to(currentRoom).emit('office-theme-sync', themeId)
  })

  socket.on('place-furniture', (data: { id?: string; type: string; x: number; y: number }) => {
    const player = rooms[currentRoom]?.[socket.id]
    if (!player || !data?.type) return
    if (!placedFurniture[currentRoom]) placedFurniture[currentRoom] = []
    if (placedFurniture[currentRoom].length >= 80) return // Safe room limit

    const customId =
      typeof data.id === 'string' && data.id.length > 0 && data.id.length <= 64
        ? data.id
        : `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`

    if (placedFurniture[currentRoom].some((i) => i.id === customId)) return

    const item: PlacedFurnitureItem = {
      id: customId,
      type: data.type,
      x: Math.round(data.x),
      y: Math.round(data.y),
      placedBy: player.name,
    }
    placedFurniture[currentRoom].push(item)
    roomHasSavedState[currentRoom] = true
    scheduleSaveState()
    io.to(currentRoom).emit('custom-furniture-sync', placedFurniture[currentRoom])
  })

  socket.on('remove-furniture', (itemId: string) => {
    const list = placedFurniture[currentRoom]
    if (!list) return
    placedFurniture[currentRoom] = list.filter((i) => i.id !== itemId)
    roomHasSavedState[currentRoom] = true
    scheduleSaveState()
    io.to(currentRoom).emit('custom-furniture-sync', placedFurniture[currentRoom])
  })

  socket.on('clear-furniture', () => {
    placedFurniture[currentRoom] = []
    roomHasSavedState[currentRoom] = true
    scheduleSaveState()
    io.to(currentRoom).emit('custom-furniture-sync', [])
  })

  socket.on('restore-office-state', (snapshot: RoomSnapshotPayload) => {
    if (!snapshot || typeof snapshot !== 'object') return
    applyRoomSnapshot(currentRoom, snapshot)
    const joiner = rooms[currentRoom]?.[socket.id]
    if (joiner) {
      for (const desk of Object.values(deskCustomizations[currentRoom] || {})) {
        const ownerOnline = desk.ownerId ? Boolean(rooms[currentRoom]?.[desk.ownerId]) : false
        if (!ownerOnline && desk.ownerName?.toLowerCase() === joiner.name.toLowerCase()) {
          desk.ownerId = socket.id
        }
      }
      scheduleSaveState()
    }
    io.to(currentRoom).emit('office-theme-sync', officeThemes[currentRoom] || 'warm-oak')
    io.to(currentRoom).emit('custom-furniture-sync', placedFurniture[currentRoom] || [])
    io.to(currentRoom).emit('desks-sync', deskCustomizations[currentRoom] || {})
  })

  // Personal Desk Claiming & Styling
  socket.on('customize-desk', (data: { deskId: string; color: string; accessory: string }) => {
    const player = rooms[currentRoom]?.[socket.id]
    const map = deskCustomizations[currentRoom]
    if (!player || !map || !data?.deskId) return

    const existing = map[data.deskId]
    const ownerStillOnline = existing ? Boolean(rooms[currentRoom]?.[existing.ownerId]) : false
    if (existing && existing.ownerId !== socket.id && ownerStillOnline) {
      return // Taken by another active online teammate
    }

    // Release any previous desk held by this player so each person owns 1 primary desk
    for (const [dId, d] of Object.entries(map)) {
      if (d.ownerId === socket.id && dId !== data.deskId) {
        delete map[dId]
      }
    }

    map[data.deskId] = {
      deskId: data.deskId,
      ownerId: socket.id,
      ownerName: player.name,
      color: data.color || 'white',
      accessory: data.accessory || 'dual',
    }
    roomHasSavedState[currentRoom] = true
    scheduleSaveState()
    io.to(currentRoom).emit('desks-sync', map)
  })

  socket.on('unclaim-desk', (deskId: string) => {
    const map = deskCustomizations[currentRoom]
    if (!map || !map[deskId]) return
    if (map[deskId].ownerId === socket.id || !rooms[currentRoom]?.[map[deskId].ownerId]) {
      delete map[deskId]
      roomHasSavedState[currentRoom] = true
      scheduleSaveState()
      io.to(currentRoom).emit('desks-sync', map)
    }
  })

  // Karaoke Room Shared YouTube / Spotify Player & Queue
  const emitKaraokeState = (targetRoom: string, targetSocket?: typeof socket) => {
    const kState = karaokeStates[targetRoom] || { currentTrack: null, queue: [] }
    const payload: KaraokeState = {
      currentTrack: kState.currentTrack,
      queue: kState.queue,
      serverNow: Date.now(),
    }
    if (targetSocket) {
      targetSocket.emit('karaoke-state', payload)
    } else {
      io.to(targetRoom).emit('karaoke-state', payload)
    }
  }

  socket.on('karaoke-request-state', () => {
    emitKaraokeState(currentRoom, socket)
  })

  socket.on('karaoke-play-now', (data: { title: string; provider: 'youtube' | 'spotify'; embedUrl: string; originalUrl: string }) => {
    const player = rooms[currentRoom]?.[socket.id]
    const kState = karaokeStates[currentRoom]
    if (!player || !kState || !data?.embedUrl) return

    kState.currentTrack = {
      id: `song_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: data.title || (data.provider === 'youtube' ? 'YouTube Track' : 'Spotify Track'),
      provider: data.provider,
      embedUrl: data.embedUrl,
      originalUrl: data.originalUrl,
      addedBy: player.name,
      startedAt: Date.now(),
    }
    emitKaraokeState(currentRoom)
  })

  socket.on('karaoke-add-queue', (data: { title: string; provider: 'youtube' | 'spotify'; embedUrl: string; originalUrl: string }) => {
    const player = rooms[currentRoom]?.[socket.id]
    const kState = karaokeStates[currentRoom]
    if (!player || !kState || !data?.embedUrl) return

    const track: KaraokeTrack = {
      id: `song_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: data.title || (data.provider === 'youtube' ? 'YouTube Track' : 'Spotify Track'),
      provider: data.provider,
      embedUrl: data.embedUrl,
      originalUrl: data.originalUrl,
      addedBy: player.name,
    }

    if (!kState.currentTrack) {
      track.startedAt = Date.now()
      kState.currentTrack = track
    } else if (kState.queue.length < 30) {
      kState.queue.push(track)
    }
    emitKaraokeState(currentRoom)
  })

  socket.on('karaoke-next', () => {
    const kState = karaokeStates[currentRoom]
    if (!kState) return
    const nextTrack = kState.queue.shift() || null
    if (nextTrack) {
      nextTrack.startedAt = Date.now()
    }
    kState.currentTrack = nextTrack
    emitKaraokeState(currentRoom)
  })

  socket.on('karaoke-remove-queue', (trackId: string) => {
    const kState = karaokeStates[currentRoom]
    if (!kState) return
    kState.queue = kState.queue.filter((t) => t.id !== trackId)
    emitKaraokeState(currentRoom)
  })

  socket.on('karaoke-stop', () => {
    const kState = karaokeStates[currentRoom]
    if (!kState) return
    kState.currentTrack = null
    emitKaraokeState(currentRoom)
  })

  // Cinema Watch Party (Netflix, HBO/Max, Prime Video, Viu, iQIYI, YouTube, Direct) & Screen Share Host
  const VALID_CINEMA_PROVIDERS = ['netflix', 'hbo', 'prime', 'viu', 'iqiyi', 'youtube', 'direct'] as const
  const getLivePositionSec = (movie: CinemaMovie, now: number) => {
    if (!movie.isPlaying) return Math.max(0, movie.positionSec)
    const elapsedSec = Math.max(0, (now - movie.updatedAt) / 1000)
    return Math.max(0, movie.positionSec + elapsedSec)
  }

  const emitCinemaState = (targetRoom: string, targetSocket?: typeof socket) => {
    const cState = cinemaStates[targetRoom] || {
      currentMovie: null,
      queue: [],
      hostSocketId: null,
      hostName: null,
    }
    const payload: CinemaState = {
      currentMovie: cState.currentMovie,
      queue: cState.queue,
      hostSocketId: cState.hostSocketId,
      hostName: cState.hostName,
      serverNow: Date.now(),
    }
    if (targetSocket) {
      targetSocket.emit('cinema-state', payload)
    } else {
      io.to(targetRoom).emit('cinema-state', payload)
    }
  }

  socket.on('cinema-request-state', () => {
    emitCinemaState(currentRoom, socket)
  })

  socket.on(
    'cinema-play-now',
    (data: { title: string; provider: CinemaProvider; url: string; embedUrl?: string }) => {
      const player = rooms[currentRoom]?.[socket.id]
      const cState = cinemaStates[currentRoom]
      if (!player || !cState || !data?.url || !VALID_CINEMA_PROVIDERS.includes(data.provider)) return

      const now = Date.now()
      cState.currentMovie = {
        id: `mov_${now}_${Math.random().toString(36).slice(2, 6)}`,
        title: (data.title || 'Movie Watch Party').trim().slice(0, 80),
        provider: data.provider,
        url: data.url.slice(0, 800),
        embedUrl: data.embedUrl ? data.embedUrl.slice(0, 800) : undefined,
        addedBy: player.name,
        isPlaying: true,
        positionSec: 0,
        updatedAt: now,
      }
      emitCinemaState(currentRoom)
    }
  )

  socket.on(
    'cinema-add-queue',
    (data: { title: string; provider: CinemaProvider; url: string; embedUrl?: string }) => {
      const player = rooms[currentRoom]?.[socket.id]
      const cState = cinemaStates[currentRoom]
      if (!player || !cState || !data?.url || !VALID_CINEMA_PROVIDERS.includes(data.provider)) return

      const now = Date.now()
      const movie: CinemaMovie = {
        id: `mov_${now}_${Math.random().toString(36).slice(2, 6)}`,
        title: (data.title || 'Movie Watch Party').trim().slice(0, 80),
        provider: data.provider,
        url: data.url.slice(0, 800),
        embedUrl: data.embedUrl ? data.embedUrl.slice(0, 800) : undefined,
        addedBy: player.name,
        isPlaying: true,
        positionSec: 0,
        updatedAt: now,
      }

      if (!cState.currentMovie) {
        cState.currentMovie = movie
      } else if (cState.queue.length < 25) {
        cState.queue.push(movie)
      }
      emitCinemaState(currentRoom)
    }
  )

  socket.on('cinema-next', () => {
    const cState = cinemaStates[currentRoom]
    if (!cState) return
    const nextMovie = cState.queue.shift() || null
    if (nextMovie) {
      nextMovie.isPlaying = true
      nextMovie.positionSec = 0
      nextMovie.updatedAt = Date.now()
    }
    cState.currentMovie = nextMovie
    emitCinemaState(currentRoom)
  })

  socket.on('cinema-remove-queue', (movieId: string) => {
    const cState = cinemaStates[currentRoom]
    if (!cState) return
    cState.queue = cState.queue.filter((m) => m.id !== movieId)
    emitCinemaState(currentRoom)
  })

  socket.on(
    'cinema-control',
    (data: { action: 'play' | 'pause' | 'seek' | 'restart'; positionSec?: number }) => {
      const cState = cinemaStates[currentRoom]
      if (!cState?.currentMovie) return
      const now = Date.now()
      const cur = cState.currentMovie

      if (data.action === 'play') {
        cur.positionSec =
          typeof data.positionSec === 'number' ? Math.max(0, data.positionSec) : getLivePositionSec(cur, now)
        cur.isPlaying = true
        cur.updatedAt = now
      } else if (data.action === 'pause') {
        cur.positionSec =
          typeof data.positionSec === 'number' ? Math.max(0, data.positionSec) : getLivePositionSec(cur, now)
        cur.isPlaying = false
        cur.updatedAt = now
      } else if (data.action === 'seek') {
        cur.positionSec = Math.max(0, Number(data.positionSec) || 0)
        cur.updatedAt = now
      } else if (data.action === 'restart') {
        cur.positionSec = 0
        cur.isPlaying = true
        cur.updatedAt = now
      }
      emitCinemaState(currentRoom)
    }
  )

  socket.on('cinema-host-screen', (active: boolean) => {
    const player = rooms[currentRoom]?.[socket.id]
    const cState = cinemaStates[currentRoom]
    if (!player || !cState) return
    if (active) {
      cState.hostSocketId = socket.id
      cState.hostName = player.name
    } else if (cState.hostSocketId === socket.id) {
      cState.hostSocketId = null
      cState.hostName = null
    }
    emitCinemaState(currentRoom)
  })

  socket.on('cinema-stop', () => {
    const cState = cinemaStates[currentRoom]
    if (!cState) return
    cState.currentMovie = null
    emitCinemaState(currentRoom)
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
      if (data.isScreenSharing !== undefined) {
        player.isScreenSharing = data.isScreenSharing
        const cState = cinemaStates[currentRoom]
        if (!data.isScreenSharing && cState && cState.hostSocketId === socket.id) {
          cState.hostSocketId = null
          cState.hostName = null
          emitCinemaState(currentRoom)
        }
      }

      io.to(currentRoom).emit('player-media-changed', {
        id: socket.id,
        isMuted: player.isMuted,
        isVideoOff: player.isVideoOff,
        isScreenSharing: player.isScreenSharing,
      })
    }
  })

  // Whisper Huddle (Private 2-3 Player Group)
  socket.on('whisper-invite', (targetId: string) => {
    const roomPlayers = rooms[currentRoom]
    const groups = whisperGroups[currentRoom]
    if (!roomPlayers || !groups) return

    const sender = roomPlayers[socket.id]
    const target = roomPlayers[targetId]
    if (!sender || !target || targetId === socket.id) return

    // Create whisper group for sender if not already in one
    let wId = sender.whisperId
    if (!wId || !groups[wId]) {
      wId = `whisper_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
      groups[wId] = [socket.id]
      sender.whisperId = wId
      io.to(currentRoom).emit('player-updated', sender)
    }

    // Max 3 people per whisper huddle
    if (groups[wId].length >= 3) {
      socket.emit('whisper-ended', 'Whisper huddle is full (max 3 people)')
      return
    }

    io.to(targetId).emit('whisper-invite-received', {
      whisperId: wId,
      fromId: socket.id,
      fromName: sender.name,
    })
  })

  socket.on('whisper-accept', (whisperId: string) => {
    const roomPlayers = rooms[currentRoom]
    const groups = whisperGroups[currentRoom]
    if (!roomPlayers || !groups || !groups[whisperId]) return

    const player = roomPlayers[socket.id]
    if (!player) return

    if (groups[whisperId].includes(socket.id)) return
    if (groups[whisperId].length >= 3) {
      socket.emit('whisper-ended', 'Whisper huddle is already full (max 3 people)')
      return
    }

    if (player.whisperId && player.whisperId !== whisperId) {
      leaveWhisperGroup(currentRoom, socket.id, true)
    }

    groups[whisperId].push(socket.id)
    player.whisperId = whisperId
    io.to(currentRoom).emit('player-updated', player)
  })

  socket.on('whisper-decline', ({ whisperId, fromId }: { whisperId: string; fromId: string }) => {
    const groups = whisperGroups[currentRoom]
    const roomPlayers = rooms[currentRoom]
    if (!groups || !roomPlayers) return

    io.to(fromId).emit('whisper-declined', {
      byName: roomPlayers[socket.id]?.name || 'Teammate',
    })

    // If creator was waiting alone, dissolve so they aren't muted from others
    if (groups[whisperId] && groups[whisperId].length === 1) {
      leaveWhisperGroup(currentRoom, groups[whisperId][0], true)
    }
  })

  socket.on('whisper-leave', () => {
    leaveWhisperGroup(currentRoom, socket.id, true)
  })

  // Text Chat
  socket.on('chat-message', (data: { text: string; channel: 'global' | 'zone' | 'whisper' }) => {
    if (rooms[currentRoom] && rooms[currentRoom][socket.id]) {
      const sender = rooms[currentRoom][socket.id]
      const msgPayload = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        senderId: socket.id,
        senderName: sender.name,
        text: data.text,
        channel: data.channel,
        zone: sender.zone,
        whisperId: sender.whisperId || null,
        timestamp: Date.now(),
      }

      if (data.channel === 'whisper' && sender.whisperId) {
        for (const [sId, p] of Object.entries(rooms[currentRoom])) {
          if (p.whisperId === sender.whisperId) {
            io.to(sId).emit('chat-message', msgPayload)
          }
        }
      } else if (data.channel === 'zone' && sender.zone) {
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
    delete socketMemberMap[socket.id]
    leaveWhisperGroup(currentRoom, socket.id, true)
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

    const rState = reflexStates[currentRoom]
    if (rState && rState.players[socket.id]) {
      delete rState.players[socket.id]
      io.to(currentRoom).emit('reflex-state', rState)
    }

    if (rooms[currentRoom] && rooms[currentRoom][socket.id]) {
      const p = rooms[currentRoom][socket.id]
      console.log(`[Socket] ${p.name} disconnected`)
      delete rooms[currentRoom][socket.id]
      socket.to(currentRoom).emit('player-left', socket.id)

      const cState = cinemaStates[currentRoom]
      if (cState && cState.hostSocketId === socket.id) {
        cState.hostSocketId = null
        cState.hostName = null
        emitCinemaState(currentRoom)
      }

      const mgState = mapGameStates[currentRoom]
      if (mgState && mgState.phase === 'playing') {
        const remainingIds = Object.keys(rooms[currentRoom])
        if (mgState.mode === 'tag') {
          if (remainingIds.length < 2) {
            finishMapGame(currentRoom)
          } else if (mgState.itPlayerId === socket.id) {
            mgState.itPlayerId = remainingIds[Math.floor(Math.random() * remainingIds.length)]
            mgState.itImmuneUntil = Date.now() + 2000
            emitMapGameState(currentRoom)
          }
        }
      }
    }
  })
})

const PORT = process.env.PORT || 3001
server.listen(PORT, () => {
  console.log(`🚀 Virtual Office Game & Signaling Server running on http://localhost:${PORT}`)
  console.log(`📡 PeerJS Server mounted on http://localhost:${PORT}/peerjs`)
})
