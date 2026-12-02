import { useState, type FormEvent } from 'react'
import {
  X,
  Minimize2,
  Maximize2,
  Play,
  Plus,
  SkipForward,
  Square,
  Trash2,
  Music,
  Mic2,
  ExternalLink,
  ListMusic,
  RefreshCw,
} from 'lucide-react'
import { parseMediaUrl, KARAOKE_PRESETS } from '../utils/mediaLinks'
import type { KaraokeState } from '../hooks/useMultiplayer'

interface KaraokeModalProps {
  isOpen: boolean
  isMinimized: boolean
  karaokeState: KaraokeState
  seekOverride: { trackId: string; seconds: number; nonce: number } | null
  onClose: () => void
  onToggleMinimize: () => void
  onSync: () => void
  onPlayNow: (track: {
    title: string
    provider: 'youtube' | 'spotify'
    embedUrl: string
    originalUrl: string
  }) => void
  onAddQueue: (track: {
    title: string
    provider: 'youtube' | 'spotify'
    embedUrl: string
    originalUrl: string
  }) => void
  onNext: () => void
  onRemoveQueue: (trackId: string) => void
  onStop: () => void
}

export default function KaraokeModal({
  isOpen,
  isMinimized,
  karaokeState,
  seekOverride,
  onClose,
  onToggleMinimize,
  onSync,
  onPlayNow,
  onAddQueue,
  onNext,
  onRemoveQueue,
  onStop,
}: KaraokeModalProps) {
  const [urlInput, setUrlInput] = useState('')
  const [titleInput, setTitleInput] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  if (!isOpen) return null

  const { currentTrack, queue } = karaokeState
  const activeSeek =
    currentTrack && seekOverride && seekOverride.trackId === currentTrack.id ? seekOverride : null
  const startSec = activeSeek?.seconds ?? 0
  const iframeKey = currentTrack ? `${currentTrack.id}-${activeSeek?.nonce ?? 0}` : 'empty'
  const resolvedEmbedUrl = !currentTrack
    ? ''
    : currentTrack.provider === 'youtube' && startSec > 1
      ? `${currentTrack.embedUrl}${currentTrack.embedUrl.includes('?') ? '&' : '?'}start=${startSec}`
      : currentTrack.embedUrl

  const buildTrackPayload = () => {
    const parsed = parseMediaUrl(urlInput)
    if (!parsed) {
      setErrorMsg('กรุณาวางลิงก์ YouTube หรือ Spotify ที่ถูกต้อง (เช่น youtube.com/watch?v=..., youtu.be/..., open.spotify.com/track/...)')
      return null
    }
    setErrorMsg(null)
    return {
      title: titleInput.trim() || parsed.defaultTitle,
      provider: parsed.provider,
      embedUrl: parsed.embedUrl,
      originalUrl: parsed.originalUrl,
    }
  }

  const handlePlaySubmit = (e: FormEvent) => {
    e.preventDefault()
    const payload = buildTrackPayload()
    if (!payload) return
    onPlayNow(payload)
    setUrlInput('')
    setTitleInput('')
  }

  const handleAddQueue = () => {
    const payload = buildTrackPayload()
    if (!payload) return
    onAddQueue(payload)
    setUrlInput('')
    setTitleInput('')
  }

  const handlePresetAction = (preset: (typeof KARAOKE_PRESETS)[number], mode: 'play' | 'queue') => {
    const parsed = parseMediaUrl(preset.url)
    if (!parsed) return
    setErrorMsg(null)
    const payload = {
      title: preset.title,
      provider: parsed.provider,
      embedUrl: parsed.embedUrl,
      originalUrl: parsed.originalUrl,
    }
    if (mode === 'play') {
      onPlayNow(payload)
    } else {
      onAddQueue(payload)
    }
  }

  return (
    <div
      className={
        isMinimized
          ? 'fixed bottom-24 right-4 z-40 w-80 sm:w-96'
          : 'fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4'
      }
    >
      <div
        className={`bg-slate-900 border border-fuchsia-500/35 rounded-2xl shadow-2xl overflow-hidden flex flex-col ${
          isMinimized ? 'w-full shadow-fuchsia-950/50' : 'w-full max-w-3xl max-h-[90vh]'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-fuchsia-950/90 via-slate-900 to-indigo-950/90 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/40 flex items-center justify-center text-fuchsia-300 shrink-0">
              <Mic2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white flex items-center gap-2 truncate">
                Karaoke Lounge
                {currentTrack && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/30 uppercase">
                    {currentTrack.provider}
                  </span>
                )}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {currentTrack
                  ? `Playing: ${currentTrack.title} • by ${currentTrack.addedBy}`
                  : 'เปิดเพลง YouTube / Spotify ร่วมกันทั้งห้อง'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={onToggleMinimize}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              title={isMinimized ? 'Expand Karaoke' : 'Minimize & walk on stage'}
            >
              {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition cursor-pointer"
              title="Close Karaoke"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Shared Embed Player (always stays mounted while open so minimize keeps playing) */}
        <div className={isMinimized ? 'p-2.5 bg-slate-950/90' : 'p-4 pb-2 bg-slate-950/70 shrink-0'}>
          {currentTrack ? (
            <div className="space-y-2">
              <div
                className={`w-full rounded-xl overflow-hidden border border-slate-800 bg-black ${
                  isMinimized
                    ? currentTrack.provider === 'spotify'
                      ? 'h-[80px]'
                      : 'h-40'
                    : currentTrack.provider === 'spotify'
                      ? 'h-[152px]'
                      : 'h-56 sm:h-72'
                }`}
              >
                <iframe
                  key={iframeKey}
                  src={resolvedEmbedUrl}
                  title={currentTrack.title}
                  className="w-full h-full border-0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 min-w-0">
                  <Music className="w-3.5 h-3.5 text-fuchsia-400 shrink-0" />
                  <span className="text-xs font-medium text-slate-200 truncate">{currentTrack.title}</span>
                  <a
                    href={currentTrack.originalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-400 hover:text-fuchsia-300 shrink-0"
                    title="Open original link"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={onSync}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer transition"
                    title="Sync playback timestamp with room"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Sync
                  </button>
                  {queue.length > 0 && (
                    <button
                      onClick={onNext}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-400/30 text-xs font-medium cursor-pointer transition"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                      Next ({queue.length})
                    </button>
                  )}
                  <button
                    onClick={onStop}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-400/30 text-xs font-medium cursor-pointer transition"
                  >
                    <Square className="w-3 h-3" />
                    Stop
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              className={`rounded-xl border border-dashed border-slate-700/80 bg-slate-900/60 flex flex-col items-center justify-center text-center px-4 ${
                isMinimized ? 'py-4' : 'py-8'
              }`}
            >
              <div className="w-11 h-11 rounded-2xl bg-fuchsia-500/15 border border-fuchsia-400/30 flex items-center justify-center text-fuchsia-300 mb-2">
                <Music className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-slate-200">ยังไม่มีเพลงกำลังเล่น</p>
              <p className="text-xs text-slate-400 mt-0.5">
                วางลิงก์ YouTube / Spotify หรือเลือกเพลงแนะนำด้านล่างได้เลย
              </p>
            </div>
          )}
        </div>

        {/* Full Modal Controls (URL input, Presets, Queue) */}
        {!isMinimized && (
          <div className="p-4 pt-3 space-y-4 overflow-y-auto">
            <form onSubmit={handlePlaySubmit} className="space-y-2.5 bg-slate-800/40 border border-slate-800 rounded-xl p-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => {
                    setUrlInput(e.target.value)
                    if (errorMsg) setErrorMsg(null)
                  }}
                  placeholder="วางลิงก์ YouTube หรือ Spotify..."
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-fuchsia-500"
                />
                <input
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="ชื่อเพลง (ไม่บังคับ)"
                  maxLength={80}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-fuchsia-500"
                />
              </div>

              {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">
                  รองรับลิงก์ <span className="text-rose-400 font-medium">YouTube</span> (วิดีโอ/Playlist/Shorts) และ{' '}
                  <span className="text-emerald-400 font-medium">Spotify</span> (Track/Playlist/Album)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddQueue}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold cursor-pointer transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add to Queue
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-semibold shadow-lg shadow-fuchsia-600/25 cursor-pointer transition"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Play Now
                  </button>
                </div>
              </div>
            </form>

            {/* Quick Presets */}
            <div>
              <div className="text-xs font-semibold text-slate-300 mb-2">เพลงแนะนำ (Quick Picks)</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {KARAOKE_PRESETS.map((preset) => (
                  <div
                    key={preset.url}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-800/50 border border-slate-800 hover:border-slate-700 transition"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-200 truncate">{preset.title}</div>
                      <div
                        className={`text-[10px] uppercase font-semibold ${
                          preset.provider === 'spotify' ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {preset.provider}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handlePresetAction(preset, 'queue')}
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-700 text-slate-300 cursor-pointer transition"
                        title="Add to queue"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePresetAction(preset, 'play')}
                        className="p-1.5 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/35 text-fuchsia-300 cursor-pointer transition"
                        title="Play now"
                      >
                        <Play className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shared Queue */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <ListMusic className="w-4 h-4 text-fuchsia-400" />
                  คิวเพลงถัดไป ({queue.length})
                </div>
                {currentTrack && (
                  <button
                    type="button"
                    onClick={onToggleMinimize}
                    className="text-[11px] text-fuchsia-300 hover:text-fuchsia-200 cursor-pointer"
                  >
                    ย่อหน้าต่างเพื่อเดินเต้นบนเวที →
                  </button>
                )}
              </div>

              {queue.length === 0 ? (
                <div className="text-xs text-slate-500 bg-slate-950/50 border border-slate-800/80 rounded-xl px-3 py-3 text-center">
                  ยังไม่มีเพลงในคิว — กด Add to Queue เพื่อต่อคิวเพลงให้เพื่อนๆ ได้เลย
                </div>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {queue.map((item, idx) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-800/40 border border-slate-800"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-[11px] font-mono text-slate-500 w-4 shrink-0">{idx + 1}.</span>
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-slate-200 truncate">{item.title}</div>
                          <div className="text-[10px] text-slate-400 truncate">
                            <span
                              className={
                                item.provider === 'spotify' ? 'text-emerald-400 uppercase' : 'text-rose-400 uppercase'
                              }
                            >
                              {item.provider}
                            </span>{' '}
                            • added by {item.addedBy}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveQueue(item.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 cursor-pointer transition shrink-0"
                        title="Remove from queue"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
