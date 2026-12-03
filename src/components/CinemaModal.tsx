import { useState, useEffect, useRef, type FormEvent } from 'react'
import {
  X,
  Minimize2,
  Maximize2,
  Play,
  Pause,
  Plus,
  SkipForward,
  Square,
  Trash2,
  Film,
  ExternalLink,
  ScreenShare,
  MonitorOff,
  RotateCcw,
  Maximize,
  Volume2,
  VolumeX,
  Timer,
} from 'lucide-react'
import {
  CINEMA_PLATFORMS,
  STREAMING_LAUNCHERS,
  parseCinemaUrl,
  formatPlaybackTime,
  type CinemaProvider,
} from '../utils/cinemaLinks'
import type { CinemaState } from '../hooks/useMultiplayer'

interface CinemaModalProps {
  isOpen: boolean
  isMinimized: boolean
  cinemaState: CinemaState
  cinemaClockOffsetMs: number
  currentZone: string
  myId: string
  isScreenSharing: boolean
  hostStream: MediaStream | null
  onClose: () => void
  onToggleMinimize: () => void
  onStartTheaterShare: () => Promise<void>
  onStopTheaterShare: () => Promise<void>
  onPlayNow: (movie: {
    title: string
    provider: CinemaProvider
    url: string
    embedUrl?: string
  }) => void
  onAddQueue: (movie: {
    title: string
    provider: CinemaProvider
    url: string
    embedUrl?: string
  }) => void
  onNext: () => void
  onRemoveQueue: (movieId: string) => void
  onControl: (action: 'play' | 'pause' | 'seek' | 'restart', positionSec?: number) => void
  onStop: () => void
}

export default function CinemaModal({
  isOpen,
  isMinimized,
  cinemaState,
  cinemaClockOffsetMs,
  currentZone,
  myId,
  isScreenSharing,
  hostStream,
  onClose,
  onToggleMinimize,
  onStartTheaterShare,
  onStopTheaterShare,
  onPlayNow,
  onAddQueue,
  onNext,
  onRemoveQueue,
  onControl,
  onStop,
}: CinemaModalProps) {
  const [urlInput, setUrlInput] = useState('')
  const [titleInput, setTitleInput] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [nowMs, setNowMs] = useState(() => Date.now())
  const [countdown, setCountdown] = useState<number | null>(null)

  const theaterScreenRef = useRef<HTMLDivElement>(null)
  const hostVideoRef = useRef<HTMLVideoElement>(null)
  const directVideoRef = useRef<HTMLVideoElement>(null)

  const { currentMovie, queue, hostSocketId, hostName } = cinemaState
  const isLocalHost = Boolean(hostSocketId && hostSocketId === myId)
  const isHostActive = Boolean(hostSocketId && (hostStream || isLocalHost))
  const isInCinemaRoom = currentZone.toLowerCase().includes('cinema')

  useEffect(() => {
    if (!isOpen || !currentMovie?.isPlaying) return
    const timer = window.setInterval(() => {
      setNowMs(Date.now())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isOpen, currentMovie?.id, currentMovie?.isPlaying])

  useEffect(() => {
    if (hostVideoRef.current) {
      hostVideoRef.current.srcObject = hostStream
    }
  }, [hostStream, isOpen, isMinimized])

  const livePositionSec = (() => {
    if (!currentMovie) return 0
    if (!currentMovie.isPlaying) return Math.max(0, Math.floor(currentMovie.positionSec))
    const serverNow = nowMs + cinemaClockOffsetMs
    const elapsed = Math.max(0, (serverNow - currentMovie.updatedAt) / 1000)
    return Math.max(0, Math.floor(currentMovie.positionSec + elapsed))
  })()

  useEffect(() => {
    const el = directVideoRef.current
    if (!el || currentMovie?.provider !== 'direct') return
    if (Math.abs(el.currentTime - livePositionSec) > 2.5) {
      el.currentTime = livePositionSec
    }
    if (currentMovie.isPlaying && el.paused) {
      el.play().catch(() => {})
    } else if (!currentMovie.isPlaying && !el.paused) {
      el.pause()
    }
  }, [
    currentMovie?.id,
    currentMovie?.provider,
    currentMovie?.isPlaying,
    currentMovie?.positionSec,
    currentMovie?.updatedAt,
    livePositionSec,
  ])

  if (!isOpen) return null

  const platformMeta = currentMovie ? CINEMA_PLATFORMS[currentMovie.provider] : null

  const buildPayload = () => {
    const parsed = parseCinemaUrl(urlInput)
    if (!parsed) {
      setErrorMsg(
        'รองรับลิงก์ Netflix, HBO / Max, Prime Video, Viu, iQIYI, YouTube หรือไฟล์ .mp4 / .webm'
      )
      return null
    }
    setErrorMsg(null)
    return {
      title: titleInput.trim() || parsed.defaultTitle,
      provider: parsed.provider,
      url: parsed.url,
      embedUrl: parsed.embedUrl,
    }
  }

  const handlePlaySubmit = (e: FormEvent) => {
    e.preventDefault()
    const payload = buildPayload()
    if (!payload) return
    onPlayNow(payload)
    setUrlInput('')
    setTitleInput('')
  }

  const handleAddQueue = () => {
    const payload = buildPayload()
    if (!payload) return
    onAddQueue(payload)
    setUrlInput('')
    setTitleInput('')
  }

  const handleStartCountdownSync = () => {
    if (countdown !== null) return
    setCountdown(3)
    window.setTimeout(() => setCountdown(2), 1000)
    window.setTimeout(() => setCountdown(1), 2000)
    window.setTimeout(() => {
      setCountdown(null)
      onControl('play', livePositionSec)
    }, 3000)
  }

  const handleToggleFullscreen = () => {
    const el = theaterScreenRef.current
    if (!el) return
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
    } else {
      el.requestFullscreen?.().catch(() => {})
    }
  }

  // Minimized floating mini-theater while walking around the office
  if (isMinimized) {
    return (
      <div className="fixed bottom-16 right-3 sm:bottom-20 sm:right-5 z-40 w-[calc(100vw-24px)] max-w-xs sm:w-80 bg-slate-900/95 backdrop-blur-xl border border-rose-500/40 rounded-2xl shadow-2xl overflow-hidden text-slate-100">
        <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-r from-rose-950/90 to-slate-900 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <Film className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="text-xs font-bold truncate">
              {isHostActive
                ? `LIVE จอโดย ${hostName || 'Host'}`
                : currentMovie
                  ? currentMovie.title
                  : 'Cinema Room'}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={onToggleMinimize}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer"
              title="ขยายจอโรงหนัง"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 cursor-pointer"
              title="ปิดหน้าต่าง"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="bg-black">
          {hostStream ? (
            <video
              ref={hostVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-36 object-contain bg-black"
            />
          ) : currentMovie?.provider === 'youtube' && currentMovie.embedUrl ? (
            <iframe
              key={currentMovie.id}
              src={currentMovie.embedUrl}
              title={currentMovie.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="w-full h-36 border-0"
            />
          ) : currentMovie ? (
            <div className="px-3 py-3 flex items-center justify-between gap-2 bg-slate-950">
              <div className="min-w-0">
                <div className="text-[10px] font-bold text-rose-300">
                  {platformMeta?.badge} · {formatPlaybackTime(livePositionSec)}
                </div>
                <div className="text-xs text-slate-200 truncate">{currentMovie.title}</div>
              </div>
              <a
                href={currentMovie.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold shrink-0 flex items-center gap-1"
              >
                <ExternalLink className="w-3 h-3" /> เปิดดู
              </a>
            </div>
          ) : (
            <div className="px-3 py-4 text-center text-xs text-slate-400">
              ยังไม่มีหนังกำลังฉาย
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-4xl max-h-[94dvh] flex flex-col bg-slate-900 border border-rose-500/30 rounded-3xl shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-gradient-to-r from-rose-950/90 via-purple-950/80 to-slate-900 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-rose-600 flex items-center justify-center shadow-lg shadow-rose-600/30 shrink-0">
              <Film className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-bold text-white truncate">
                🎬 Cinema Room — ดูหนังพร้อมทีม
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                รองรับ Netflix · HBO / Max · Prime Video · Viu · iQIYI · Screen Share Theater
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={onToggleMinimize}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-white/10 cursor-pointer"
              title="ย่อเป็น Mini Player"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">ย่อจอ</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              title="ปิดหน้าต่าง"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Left Column: Theater Big Screen + Sync Controls */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            {/* Quick Platform Launcher Strip */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-slate-400 font-semibold mr-1">เปิดเว็บดูหนัง:</span>
              {STREAMING_LAUNCHERS.map((p) => (
                <a
                  key={p.id}
                  href={p.homeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${p.bgClass} ${p.borderClass} ${p.textClass} hover:brightness-125 transition flex items-center gap-1`}
                >
                  <span>{p.name}</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-80" />
                </a>
              ))}
            </div>

            {/* Main Theater Screen */}
            <div
              ref={theaterScreenRef}
              className="relative rounded-2xl overflow-hidden bg-black border border-white/10 shadow-xl"
            >
              {countdown !== null && (
                <div className="absolute inset-0 z-30 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center">
                  <div className="text-xs uppercase tracking-widest text-amber-300 font-bold mb-1">
                    เตรียมกด Play พร้อมเพื่อน!
                  </div>
                  <div className="text-6xl font-black text-white animate-bounce">{countdown}</div>
                </div>
              )}

              {hostStream ? (
                <div className="relative">
                  <video
                    ref={hostVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-56 sm:h-72 object-contain bg-black"
                  />
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-rose-600/90 text-white text-[10px] font-bold flex items-center gap-1.5 shadow">
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                      LIVE THEATER · {hostName || 'Host'}
                    </span>
                    <span
                      className={`px-2 py-1 rounded-full text-[10px] font-semibold flex items-center gap-1 backdrop-blur ${
                        isInCinemaRoom
                          ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                          : 'bg-amber-500/20 text-amber-200 border border-amber-400/30'
                      }`}
                    >
                      {isInCinemaRoom ? (
                        <>
                          <Volume2 className="w-3 h-3" /> อยู่ในห้อง Cinema Room
                        </>
                      ) : (
                        <>
                          <VolumeX className="w-3 h-3" /> เดินเข้า Cinema Room เพื่อฟังเสียง
                        </>
                      )}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    className="absolute bottom-2.5 right-2.5 p-2 rounded-xl bg-black/70 hover:bg-black/90 text-white border border-white/15 cursor-pointer"
                    title="เต็มหน้าจอ"
                  >
                    <Maximize className="w-4 h-4" />
                  </button>
                </div>
              ) : currentMovie?.provider === 'youtube' && currentMovie.embedUrl ? (
                <iframe
                  key={currentMovie.id}
                  src={currentMovie.embedUrl}
                  title={currentMovie.title}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="w-full h-56 sm:h-72 border-0"
                />
              ) : currentMovie?.provider === 'direct' && currentMovie.embedUrl ? (
                <video
                  ref={directVideoRef}
                  src={currentMovie.embedUrl}
                  controls
                  playsInline
                  className="w-full h-56 sm:h-72 bg-black object-contain"
                />
              ) : currentMovie && platformMeta ? (
                <div className="h-56 sm:h-72 p-5 flex flex-col items-center justify-center text-center bg-gradient-to-br from-slate-950 via-rose-950/40 to-slate-950">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-extrabold border mb-2 ${platformMeta.bgClass} ${platformMeta.borderClass} ${platformMeta.textClass}`}
                  >
                    {platformMeta.badge} WATCH PARTY
                  </span>
                  <h3 className="text-base sm:text-xl font-bold text-white max-w-md truncate">
                    {currentMovie.title}
                  </h3>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-300 font-mono">
                    <span>{currentMovie.isPlaying ? '▶ กำลังเล่น' : '⏸ หยุดชั่วคราว'}</span>
                    <span>·</span>
                    <span className="text-amber-300 font-bold">{formatPlaybackTime(livePositionSec)}</span>
                    <span>· โดย {currentMovie.addedBy}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2.5 max-w-md leading-relaxed">
                    {platformMeta.name} ป้องกันการฝังข้ามเว็บ (DRM): สามารถ{' '}
                    <span className="text-rose-300 font-semibold">ฉายแท็บหนังขึ้นจอ</span> ให้ทั้งห้องดูพร้อมกัน หรือ{' '}
                    <span className="text-sky-300 font-semibold">เปิดแท็บดูซิงค์เวลา</span> ด้วยบัญชีของแต่ละคน
                  </p>
                  <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
                    <a
                      href={currentMovie.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-rose-600/25"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      เปิดดูบน {platformMeta.name}
                    </a>
                    {!isScreenSharing ? (
                      <button
                        type="button"
                        onClick={onStartTheaterShare}
                        className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/25"
                      >
                        <ScreenShare className="w-3.5 h-3.5" />
                        ฉายแท็บหนังขึ้นจอให้เพื่อน
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onStopTheaterShare}
                        className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <MonitorOff className="w-3.5 h-3.5" />
                        หยุดฉายหน้าจอ
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="h-56 sm:h-72 p-5 flex flex-col items-center justify-center text-center bg-gradient-to-b from-slate-950 to-slate-900">
                  <Film className="w-11 h-11 text-rose-500/50 mb-2.5" />
                  <p className="text-sm font-bold text-slate-200">
                    พร้อมเปิดโรงหนังสำหรับ Netflix, HBO/Max, Prime, Viu, iQIYI
                  </p>
                  <p className="text-xs text-slate-400 mt-1 max-w-md">
                    กดปุ่มฉายแท็บเบราว์เซอร์ (+ Share Tab Audio) เพื่อให้ทุกคนในห้องดูเรื่องเดียวกับคุณบนจอใหญ่
                    หรือวางลิงก์หนังฝั่งขวาเพื่อชวนเพื่อนดูพร้อมกัน
                  </p>
                  <button
                    type="button"
                    onClick={isScreenSharing ? onStopTheaterShare : onStartTheaterShare}
                    className={`mt-4 px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-lg ${
                      isScreenSharing
                        ? 'bg-amber-600 hover:bg-amber-500 text-white'
                        : 'bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white'
                    }`}
                  >
                    {isScreenSharing ? (
                      <>
                        <MonitorOff className="w-4 h-4" /> หยุดฉายหน้าจอโรงหนัง
                      </>
                    ) : (
                      <>
                        <ScreenShare className="w-4 h-4" /> ฉายแท็บหนังขึ้นจอทันที (Share Tab + Audio)
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Theater Share Bar + Synced Playback Bar */}
            <div className="flex items-center justify-between gap-2 bg-slate-950/75 border border-white/10 rounded-2xl px-3.5 py-2.5 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                {!isScreenSharing ? (
                  <button
                    type="button"
                    onClick={onStartTheaterShare}
                    className="px-2.5 py-1.5 rounded-xl bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-400/35 text-indigo-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ScreenShare className="w-3.5 h-3.5" />
                    ฉายแท็บหนังขึ้นจอ
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onStopTheaterShare}
                    className="px-2.5 py-1.5 rounded-xl bg-amber-600/25 hover:bg-amber-600/40 border border-amber-400/40 text-amber-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <MonitorOff className="w-3.5 h-3.5" />
                    หยุดฉายจอ
                  </button>
                )}

                {currentMovie && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onControl(currentMovie.isPlaying ? 'pause' : 'play', livePositionSec)
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      {currentMovie.isPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5 text-amber-400" /> Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 text-emerald-400" /> Play
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onControl('seek', Math.max(0, livePositionSec - 10))}
                      className="px-2 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-mono cursor-pointer"
                    >
                      -10s
                    </button>
                    <button
                      type="button"
                      onClick={() => onControl('seek', livePositionSec + 10)}
                      className="px-2 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-mono cursor-pointer"
                    >
                      +10s
                    </button>
                    <button
                      type="button"
                      onClick={handleStartCountdownSync}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-400/30 text-emerald-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                      title="นับ 3-2-1 เพื่อกด Play พร้อมเพื่อน"
                    >
                      <Timer className="w-3.5 h-3.5" />
                      3-2-1 Sync
                    </button>
                    <button
                      type="button"
                      onClick={() => onControl('restart', 0)}
                      className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                      title="เริ่มใหม่ (00:00)"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onNext}
                  disabled={queue.length === 0}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  เรื่องถัดไป
                </button>
                {currentMovie && (
                  <button
                    type="button"
                    onClick={onStop}
                    className="p-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/40 border border-rose-500/30 text-rose-300 cursor-pointer"
                    title="ปิดเรื่องปัจจุบัน"
                  >
                    <Square className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Add Movie URL + Room Queue */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <form
              onSubmit={handlePlaySubmit}
              className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/10 space-y-2.5"
            >
              <div className="text-xs font-bold text-rose-300 uppercase tracking-wider">
                เพิ่มหนัง / ซีรีส์เข้าห้องดูหนัง
              </div>

              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="วางลิงก์ Netflix, Max/HBO, Prime, Viu, iQIYI..."
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-400"
              />

              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="ชื่อเรื่อง / ตอน (ไม่ใส่ก็ได้)"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-400"
              />

              {errorMsg && <p className="text-[11px] text-rose-400">{errorMsg}</p>}

              <div className="grid grid-cols-2 gap-2 pt-0.5">
                <button
                  type="submit"
                  className="py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow"
                >
                  <Play className="w-3.5 h-3.5" />
                  ฉายเลย
                </button>
                <button
                  type="button"
                  onClick={handleAddQueue}
                  className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  + เพิ่มลงคิว
                </button>
              </div>
            </form>

            {/* Cinema Queue */}
            <div className="flex-1 min-h-[160px] p-3.5 rounded-2xl bg-slate-950/60 border border-white/10 flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  🎞️ คิวหนัง ({queue.length})
                </span>
                <span className="text-[10px] text-slate-500">ซิงค์ทั้งห้อง</span>
              </div>

              {queue.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center text-xs text-slate-500 py-6">
                  ยังไม่มีหนังในคิว
                  <span className="text-[11px] text-slate-600 mt-0.5">
                    วางลิงก์จาก Netflix / HBO / Prime / Viu / iQIYI ด้านบนได้เลย
                  </span>
                </div>
              ) : (
                <div className="space-y-1.5 overflow-y-auto max-h-56 pr-1">
                  {queue.map((item, idx) => {
                    const meta = CINEMA_PLATFORMS[item.provider]
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-900/90 border border-white/5"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-mono text-slate-500">#{idx + 1}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
                            >
                              {meta.badge}
                            </span>
                            <span className="text-xs font-semibold text-white truncate">
                              {item.title}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 truncate mt-0.5">
                            เพิ่มโดย {item.addedBy}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveQueue(item.id)}
                          className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 cursor-pointer shrink-0"
                          title="ลบออกจากคิว"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
