import { useCallback, useEffect, useRef, useState } from 'react'
import { parseMediaUrl } from '../utils/mediaLinks'

export type BgmSourceType = 'rain' | 'deep-pad' | 'custom-file' | 'custom-url' | 'youtube'

export interface BgmConfig {
  enabled: boolean
  volume: number // 0..1
  sourceType: BgmSourceType
  customLabel?: string
  customUrl?: string
  youtubeEmbedUrl?: string
}

const BGM_CONFIG_KEY = 'atelier:bgm-config:v2'
const LEGACY_BGM_CONFIG_KEY = 'virtualoffice:bgm-config:v2'
const IDB_NAME = 'virtualoffice-bgm-db'
const IDB_STORE = 'audio'
const IDB_KEY = 'custom-track'

const DEFAULT_CONFIG: BgmConfig = {
  enabled: true,
  volume: 0.35,
  sourceType: 'rain',
}

// Deep, soft pure-sine chords (F3..C4 range only, zero shrill highs)
const DEEP_CHORDS: number[][] = [
  [174.61, 220.0, 261.63], // Fmaj
  [164.81, 196.0, 246.94], // Em
  [146.83, 174.61, 220.0], // Dm
  [130.81, 164.81, 196.0], // Cmaj
]

function readStoredConfig(): BgmConfig {
  if (typeof window === 'undefined') return DEFAULT_CONFIG
  try {
    const raw =
      window.localStorage.getItem(BGM_CONFIG_KEY) ||
      window.localStorage.getItem(LEGACY_BGM_CONFIG_KEY)
    if (!raw) return DEFAULT_CONFIG
    const parsed = JSON.parse(raw) as Partial<BgmConfig>
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      volume: typeof parsed.volume === 'number' ? Math.max(0, Math.min(1, parsed.volume)) : 0.35,
      sourceType: parsed.sourceType || 'rain',
      customLabel: parsed.customLabel,
      customUrl: parsed.customUrl,
      youtubeEmbedUrl: parsed.youtubeEmbedUrl,
    }
  } catch {
    return DEFAULT_CONFIG
  }
}

function writeStoredConfig(cfg: BgmConfig) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(BGM_CONFIG_KEY, JSON.stringify(cfg))
  } catch {
    // Ignore storage error
  }
}

function saveAudioBlobToIdb(blob: Blob): Promise<void> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') return resolve()
    try {
      const req = indexedDB.open(IDB_NAME, 1)
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) {
          req.result.createObjectStore(IDB_STORE)
        }
      }
      req.onsuccess = () => {
        try {
          const tx = req.result.transaction(IDB_STORE, 'readwrite')
          tx.objectStore(IDB_STORE).put(blob, IDB_KEY)
          tx.oncomplete = () => {
            req.result.close()
            resolve()
          }
          tx.onerror = () => resolve()
        } catch {
          resolve()
        }
      }
      req.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}

function loadAudioBlobFromIdb(): Promise<Blob | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') return resolve(null)
    try {
      const req = indexedDB.open(IDB_NAME, 1)
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) {
          req.result.createObjectStore(IDB_STORE)
        }
      }
      req.onsuccess = () => {
        try {
          const tx = req.result.transaction(IDB_STORE, 'readonly')
          const getReq = tx.objectStore(IDB_STORE).get(IDB_KEY)
          getReq.onsuccess = () => {
            req.result.close()
            resolve(getReq.result instanceof Blob ? getReq.result : null)
          }
          getReq.onerror = () => resolve(null)
        } catch {
          resolve(null)
        }
      }
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

export const useBackgroundMusic = (isJoined: boolean, isKaraokePlaying: boolean) => {
  const [config, setConfig] = useState<BgmConfig>(() => readStoredConfig())
  const [uploadedObjectUrl, setUploadedObjectUrl] = useState<string | null>(null)

  const ctxRef = useRef<AudioContext | null>(null)
  const masterGainRef = useRef<GainNode | null>(null)
  const filterRef = useRef<BiquadFilterNode | null>(null)
  const rainSourceRef = useRef<AudioBufferSourceNode | null>(null)
  const chordTimerRef = useRef<number | null>(null)
  const chordIndexRef = useRef(0)

  const audioElRef = useRef<HTMLAudioElement | null>(null)
  const youtubeIframeRef = useRef<HTMLIFrameElement | null>(null)
  const objectUrlRef = useRef<string | null>(null)

  const activeShouldPlay = isJoined && config.enabled && !isKaraokePlaying

  const updateConfig = useCallback((updater: (prev: BgmConfig) => BgmConfig) => {
    setConfig((prev) => {
      const next = updater(prev)
      writeStoredConfig(next)
      return next
    })
  }, [])

  // Restore saved uploaded audio file from IndexedDB on mount
  useEffect(() => {
    let cancelled = false
    if (config.sourceType !== 'custom-file') return
    loadAudioBlobFromIdb().then((blob) => {
      if (cancelled || !blob) return
      const url = URL.createObjectURL(blob)
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = url
      setUploadedObjectUrl(url)
    })
    return () => {
      cancelled = true
    }
  }, [config.sourceType])

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    }
  }, [])

  const stopSynth = useCallback(() => {
    if (chordTimerRef.current) {
      window.clearInterval(chordTimerRef.current)
      chordTimerRef.current = null
    }
    if (rainSourceRef.current) {
      try {
        rainSourceRef.current.stop()
      } catch {
        // Ignore already stopped
      }
      rainSourceRef.current.disconnect()
      rainSourceRef.current = null
    }
    if (ctxRef.current && masterGainRef.current) {
      const now = ctxRef.current.currentTime
      masterGainRef.current.gain.cancelScheduledValues(now)
      masterGainRef.current.gain.setTargetAtTime(0, now, 0.15)
    }
  }, [])

  const ensureSynthContext = useCallback(() => {
    if (typeof window === 'undefined') return null
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null

    if (!ctxRef.current) {
      const ctx = new AudioCtx()
      const masterGain = ctx.createGain()
      masterGain.gain.value = 0

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 400
      filter.Q.value = 0.5

      filter.connect(masterGain)
      masterGain.connect(ctx.destination)

      ctxRef.current = ctx
      masterGainRef.current = masterGain
      filterRef.current = filter
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {})
    }
    return ctxRef.current
  }, [])

  const startRainLoop = useCallback(
    (vol: number) => {
      const ctx = ensureSynthContext()
      if (!ctx || !filterRef.current || !masterGainRef.current) return
      filterRef.current.frequency.setTargetAtTime(410, ctx.currentTime, 0.1)

      if (!rainSourceRef.current) {
        // Smooth filtered brown noise buffer (3s seamless loop)
        const bufferSize = ctx.sampleRate * 3
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
        const data = buffer.getChannelData(0)
        let lastOut = 0
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1
          lastOut = (lastOut + 0.02 * white) / 1.02
          data[i] = lastOut * 2.2
        }
        // Crossfade ends so loop has zero click
        const fade = Math.min(2000, Math.floor(bufferSize * 0.05))
        for (let i = 0; i < fade; i++) {
          const t = i / fade
          data[i] = data[i] * t + data[bufferSize - fade + i] * (1 - t)
        }
        const src = ctx.createBufferSource()
        src.buffer = buffer
        src.loop = true
        src.connect(filterRef.current)
        src.start()
        rainSourceRef.current = src
      }

      masterGainRef.current.gain.setTargetAtTime(vol * 0.45, ctx.currentTime, 0.35)
    },
    [ensureSynthContext]
  )

  const playDeepChord = useCallback(() => {
    const ctx = ctxRef.current
    const filter = filterRef.current
    if (!ctx || !filter || ctx.state !== 'running') return
    const chord = DEEP_CHORDS[chordIndexRef.current++ % DEEP_CHORDS.length]
    const now = ctx.currentTime
    for (const freq of chord) {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now)
      g.gain.setValueAtTime(0.0001, now)
      g.gain.linearRampToValueAtTime(0.085, now + 0.9)
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.8)
      osc.connect(g)
      g.connect(filter)
      osc.start(now)
      osc.stop(now + 3.85)
    }
  }, [])

  const startDeepPadLoop = useCallback(
    (vol: number) => {
      const ctx = ensureSynthContext()
      if (!ctx || !filterRef.current || !masterGainRef.current) return
      filterRef.current.frequency.setTargetAtTime(360, ctx.currentTime, 0.1)
      masterGainRef.current.gain.setTargetAtTime(vol * 0.45, ctx.currentTime, 0.35)
      if (!chordTimerRef.current) {
        playDeepChord()
        chordTimerRef.current = window.setInterval(playDeepChord, 3400)
      }
    },
    [ensureSynthContext, playDeepChord]
  )

  // Sync playback engine when joined / source / volume / karaoke changes
  useEffect(() => {
    const audioSrc =
      config.sourceType === 'custom-file'
        ? uploadedObjectUrl
        : config.sourceType === 'custom-url'
          ? config.customUrl || null
          : null

    const shouldUseHtmlAudio = activeShouldPlay && Boolean(audioSrc)
    const shouldUseSynth = activeShouldPlay && (config.sourceType === 'rain' || config.sourceType === 'deep-pad')

    // 1. HTMLAudioElement for uploaded MP3 or direct audio URL
    if (shouldUseHtmlAudio && audioSrc) {
      stopSynth()
      if (!audioElRef.current) {
        const audio = new Audio()
        audio.loop = true
        audioElRef.current = audio
      }
      const el = audioElRef.current
      if (el.src !== audioSrc) {
        el.src = audioSrc
      }
      el.volume = config.volume
      el.play().catch(() => {})
    } else if (audioElRef.current) {
      audioElRef.current.pause()
    }

    // 2. Built-in gentle Rain / Deep Pad synth
    if (shouldUseSynth) {
      if (config.sourceType === 'rain') {
        if (chordTimerRef.current) {
          window.clearInterval(chordTimerRef.current)
          chordTimerRef.current = null
        }
        startRainLoop(config.volume)
      } else {
        if (rainSourceRef.current) {
          try {
            rainSourceRef.current.stop()
          } catch {
            // Ignore
          }
          rainSourceRef.current.disconnect()
          rainSourceRef.current = null
        }
        startDeepPadLoop(config.volume)
      }
    } else {
      stopSynth()
    }

    // 3. YouTube BGM volume sync via IFrame postMessage API
    if (config.sourceType === 'youtube' && youtubeIframeRef.current?.contentWindow) {
      const targetVol = activeShouldPlay ? Math.round(config.volume * 100) : 0
      try {
        youtubeIframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: 'setVolume', args: [targetVol] }),
          '*'
        )
        youtubeIframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: activeShouldPlay ? 'playVideo' : 'pauseVideo', args: [] }),
          '*'
        )
      } catch {
        // Ignore cross-origin frame message error
      }
    }
  }, [activeShouldPlay, config, uploadedObjectUrl, stopSynth, startRainLoop, startDeepPadLoop])

  // Unlock suspended audio/autoplay after first gesture if needed
  useEffect(() => {
    if (!activeShouldPlay) return
    const unlock = () => {
      if (ctxRef.current?.state === 'suspended') {
        ctxRef.current.resume().catch(() => {})
      }
      if (audioElRef.current && (config.sourceType === 'custom-file' || config.sourceType === 'custom-url')) {
        if (audioElRef.current.paused && audioElRef.current.src) {
          audioElRef.current.play().catch(() => {})
        }
      }
    }
    window.addEventListener('pointerdown', unlock, { passive: true })
    window.addEventListener('keydown', unlock, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [activeShouldPlay, config.sourceType])

  // Full cleanup on unmount
  useEffect(() => {
    return () => {
      stopSynth()
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {})
      }
      if (audioElRef.current) {
        audioElRef.current.pause()
        audioElRef.current.src = ''
      }
    }
  }, [stopSynth])

  const toggleBgm = useCallback(() => {
    updateConfig((prev) => ({ ...prev, enabled: !prev.enabled }))
  }, [updateConfig])

  const setVolume = useCallback(
    (vol: number) => {
      const clamped = Math.max(0, Math.min(1, vol))
      updateConfig((prev) => ({ ...prev, volume: clamped }))
    },
    [updateConfig]
  )

  const selectPreset = useCallback(
    (preset: 'rain' | 'deep-pad') => {
      updateConfig((prev) => ({ ...prev, enabled: true, sourceType: preset }))
    },
    [updateConfig]
  )

  const setCustomAudioFile = useCallback(
    async (file: File) => {
      const url = URL.createObjectURL(file)
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = url
      setUploadedObjectUrl(url)
      await saveAudioBlobToIdb(file)
      updateConfig((prev) => ({
        ...prev,
        enabled: true,
        sourceType: 'custom-file',
        customLabel: file.name.replace(/\.[^/.]+$/, '') || 'My Audio Track',
      }))
    },
    [updateConfig]
  )

  const setCustomAudioUrl = useCallback(
    (rawUrl: string): { ok: boolean; error?: string } => {
      const trimmed = rawUrl.trim()
      if (!trimmed) return { ok: false, error: 'กรุณาวางลิงก์เพลงก่อนครับ' }

      const parsedMedia = parseMediaUrl(trimmed)
      if (parsedMedia?.provider === 'youtube') {
        const sep = parsedMedia.embedUrl.includes('?') ? '&' : '?'
        const ytUrl = `${parsedMedia.embedUrl}${sep}enablejsapi=1&loop=1`
        updateConfig((prev) => ({
          ...prev,
          enabled: true,
          sourceType: 'youtube',
          youtubeEmbedUrl: ytUrl,
          customLabel: parsedMedia.defaultTitle,
          customUrl: trimmed,
        }))
        return { ok: true }
      }

      if (parsedMedia?.provider === 'spotify') {
        return {
          ok: false,
          error: 'ลิงก์ Spotify เล่นเป็น BGM อัตโนมัติไม่ได้ แนะนำลิงก์ YouTube หรือไฟล์ .mp3/.wav ครับ',
        }
      }

      try {
        const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`)
        updateConfig((prev) => ({
          ...prev,
          enabled: true,
          sourceType: 'custom-url',
          customUrl: parsed.href,
          customLabel: parsed.pathname.split('/').pop() || 'Custom Audio Stream',
        }))
        return { ok: true }
      } catch {
        return { ok: false, error: 'รูปแบบ URL ไม่ถูกต้อง' }
      }
    },
    [updateConfig]
  )

  const activeYoutubeEmbedUrl =
    isJoined && config.enabled && config.sourceType === 'youtube' ? config.youtubeEmbedUrl || null : null

  return {
    bgmConfig: config,
    isBgmEnabled: config.enabled,
    isBgmDucked: isKaraokePlaying,
    activeYoutubeEmbedUrl,
    youtubeIframeRef,
    toggleBgm,
    setVolume,
    selectPreset,
    setCustomAudioFile,
    setCustomAudioUrl,
  }
}
