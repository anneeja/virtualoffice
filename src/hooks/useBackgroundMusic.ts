import { useCallback, useEffect, useRef, useState } from 'react'

const BGM_STORAGE_KEY = 'virtualoffice:bgm-enabled'

// Warm Lo-Fi progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj7 (Hz)
const CHORD_PROGRESSION: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [164.81, 196.0, 246.94, 293.66], // Em7
  [146.83, 174.61, 220.0, 261.63], // Dm7
  [130.81, 164.81, 196.0, 246.94], // Cmaj7
]

// Soft C-major pentatonic melody notes
const MELODY_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 659.25, 587.33, 523.25]

function readSavedBgmEnabled(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const raw = window.localStorage.getItem(BGM_STORAGE_KEY)
    return raw === null ? true : raw === 'true'
  } catch {
    return true
  }
}

export const useBackgroundMusic = (isJoined: boolean, isKaraokePlaying: boolean) => {
  const [isBgmEnabled, setIsBgmEnabled] = useState<boolean>(() => readSavedBgmEnabled())

  const ctxRef = useRef<AudioContext | null>(null)
  const masterGainRef = useRef<GainNode | null>(null)
  const filterRef = useRef<BiquadFilterNode | null>(null)
  const stepTimerRef = useRef<number | null>(null)
  const stepIndexRef = useRef(0)

  const shouldPlay = isJoined && isBgmEnabled && !isKaraokePlaying

  const scheduleAmbientStep = useCallback(() => {
    const ctx = ctxRef.current
    const filter = filterRef.current
    if (!ctx || !filter || ctx.state !== 'running') return

    const step = stepIndexRef.current++
    const now = ctx.currentTime

    // Play a warm Lo-Fi pad chord every 4 beats (~3.2s)
    if (step % 4 === 0) {
      const chord = CHORD_PROGRESSION[Math.floor(step / 4) % CHORD_PROGRESSION.length]
      for (const freq of chord) {
        const osc = ctx.createOscillator()
        const noteGain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, now)

        noteGain.gain.setValueAtTime(0.0001, now)
        noteGain.gain.linearRampToValueAtTime(0.16 / chord.length, now + 0.55)
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.1)

        osc.connect(noteGain)
        noteGain.connect(filter)
        osc.start(now)
        osc.stop(now + 3.15)
      }
    }

    // Sprinkle a soft Rhodes bell-like melody note on selected beats
    if (step % 2 === 0 || Math.random() < 0.45) {
      const noteFreq = MELODY_NOTES[(step + (step % 3)) % MELODY_NOTES.length]
      const osc = ctx.createOscillator()
      const bellGain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(noteFreq, now)

      bellGain.gain.setValueAtTime(0.0001, now)
      bellGain.gain.linearRampToValueAtTime(0.045, now + 0.04)
      bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35)

      osc.connect(bellGain)
      bellGain.connect(filter)
      osc.start(now)
      osc.stop(now + 1.4)
    }
  }, [])

  const ensureAudioEngine = useCallback(() => {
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
      filter.frequency.value = 880
      filter.Q.value = 0.7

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

  // Manage fade in/out and step loop
  useEffect(() => {
    if (!isJoined) {
      if (stepTimerRef.current) {
        window.clearInterval(stepTimerRef.current)
        stepTimerRef.current = null
      }
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {})
        ctxRef.current = null
        masterGainRef.current = null
        filterRef.current = null
      }
      return
    }

    if (shouldPlay) {
      const ctx = ensureAudioEngine()
      if (ctx && masterGainRef.current) {
        const now = ctx.currentTime
        masterGainRef.current.gain.cancelScheduledValues(now)
        masterGainRef.current.gain.setTargetAtTime(0.28, now, 0.35)
      }
      if (!stepTimerRef.current) {
        scheduleAmbientStep()
        stepTimerRef.current = window.setInterval(scheduleAmbientStep, 800)
      }
    } else {
      if (ctxRef.current && masterGainRef.current) {
        const now = ctxRef.current.currentTime
        masterGainRef.current.gain.cancelScheduledValues(now)
        masterGainRef.current.gain.setTargetAtTime(0, now, 0.2)
      }
      if (stepTimerRef.current) {
        window.clearInterval(stepTimerRef.current)
        stepTimerRef.current = null
      }
    }
  }, [isJoined, shouldPlay, ensureAudioEngine, scheduleAmbientStep])

  // Resume suspended AudioContext on first user gesture if BGM is enabled
  useEffect(() => {
    if (!shouldPlay) return
    const unlock = () => {
      if (ctxRef.current?.state === 'suspended') {
        ctxRef.current.resume().then(() => {
          scheduleAmbientStep()
        }).catch(() => {})
      }
    }
    window.addEventListener('pointerdown', unlock, { passive: true })
    window.addEventListener('keydown', unlock, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [shouldPlay, scheduleAmbientStep])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (stepTimerRef.current) window.clearInterval(stepTimerRef.current)
      if (ctxRef.current) ctxRef.current.close().catch(() => {})
    }
  }, [])

  const toggleBgm = useCallback(() => {
    setIsBgmEnabled((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem(BGM_STORAGE_KEY, String(next))
      } catch {
        // Ignore storage error
      }
      if (next) {
        ensureAudioEngine()
      }
      return next
    })
  }, [ensureAudioEngine])

  return {
    isBgmEnabled,
    isBgmDucked: isKaraokePlaying,
    toggleBgm,
  }
}
