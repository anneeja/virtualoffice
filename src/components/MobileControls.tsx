import { useEffect, useRef, useState } from 'react'
import { EventBus } from '../game/EventBus'
import { Car, Flame, Sparkles } from 'lucide-react'

interface MobileControlsProps {
  isInKart: boolean
  isDancing: boolean
  hasInteractTarget: boolean
  onToggleKart: () => void
  onToggleDance: () => void
}

const MAX_RADIUS = 38

export const MobileControls = ({
  isInKart,
  isDancing,
  hasInteractTarget,
  onToggleKart,
  onToggleDance,
}: MobileControlsProps) => {
  const [isTouchEnv, setIsTouchEnv] = useState(
    () =>
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches ||
        'ontouchstart' in window ||
        window.innerWidth < 900)
  )
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 })
  const [isBoosting, setIsBoosting] = useState(false)

  const padRef = useRef<HTMLDivElement>(null)
  const activePointerIdRef = useRef<number | null>(null)
  const vectorRef = useRef({ vx: 0, vy: 0 })
  const boostRef = useRef(false)

  useEffect(() => {
    const checkTouch = () => {
      const coarse =
        window.matchMedia?.('(pointer: coarse)').matches ||
        'ontouchstart' in window ||
        window.innerWidth < 900
      setIsTouchEnv(Boolean(coarse))
    }
    window.addEventListener('resize', checkTouch)
    return () => {
      window.removeEventListener('resize', checkTouch)
      EventBus.emit('touch-move-vector', { vx: 0, vy: 0, boost: false })
    }
  }, [])

  const emitMove = (vx: number, vy: number, boost: boolean) => {
    vectorRef.current = { vx, vy }
    boostRef.current = boost
    EventBus.emit('touch-move-vector', { vx, vy, boost })
  }

  if (!isTouchEnv) return null

  const updateStickFromPointer = (clientX: number, clientY: number) => {
    const el = padRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = clientX - cx
    const dy = clientY - cy
    const dist = Math.hypot(dx, dy)
    const clamped = Math.min(dist, MAX_RADIUS)
    const angle = Math.atan2(dy, dx)
    const kx = Math.cos(angle) * clamped
    const ky = Math.sin(angle) * clamped
    setKnobPos({ x: kx, y: ky })

    const norm = clamped / MAX_RADIUS
    if (norm < 0.14) {
      emitMove(0, 0, boostRef.current)
    } else {
      emitMove(kx / MAX_RADIUS, ky / MAX_RADIUS, boostRef.current)
    }
  }

  return (
    <>
      {/* Left Virtual Analog Joystick */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          e.preventDefault()
          e.stopPropagation()
          activePointerIdRef.current = e.pointerId
          e.currentTarget.setPointerCapture(e.pointerId)
          updateStickFromPointer(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => {
          if (activePointerIdRef.current !== e.pointerId) return
          e.preventDefault()
          updateStickFromPointer(e.clientX, e.clientY)
        }}
        onPointerUp={(e) => {
          if (activePointerIdRef.current !== e.pointerId) return
          activePointerIdRef.current = null
          setKnobPos({ x: 0, y: 0 })
          emitMove(0, 0, boostRef.current)
        }}
        onPointerCancel={(e) => {
          if (activePointerIdRef.current !== e.pointerId) return
          activePointerIdRef.current = null
          setKnobPos({ x: 0, y: 0 })
          emitMove(0, 0, boostRef.current)
        }}
        className="fixed bottom-20 left-3 sm:left-5 z-30 w-28 h-28 rounded-full bg-slate-900/55 backdrop-blur-md border-2 border-white/20 shadow-2xl flex items-center justify-center touch-none select-none"
        aria-label="Virtual Joystick"
      >
        <div className="w-16 h-16 rounded-full border border-white/10 pointer-events-none" />
        <div
          className="absolute w-11 h-11 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 border-2 border-white/80 shadow-lg pointer-events-none transition-transform duration-75"
          style={{ transform: `translate(${knobPos.x}px, ${knobPos.y}px)` }}
        />
      </div>

      {/* Right Action Buttons (Kart / Dance / Interact / Sprint-Nitro) */}
      <div className="fixed bottom-20 right-3 sm:right-5 z-30 flex flex-col items-end gap-2 touch-none select-none">
        <div className="flex items-center gap-2">
          {hasInteractTarget && (
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation()
                EventBus.emit('trigger-interact')
              }}
              className="px-3 h-10 rounded-full bg-amber-500 active:scale-95 text-slate-950 font-bold text-xs shadow-lg border border-amber-200 flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              เปิด (E)
            </button>
          )}
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation()
              onToggleDance()
            }}
            className={`w-11 h-11 rounded-full font-bold text-lg shadow-lg border flex items-center justify-center active:scale-95 transition-all ${
              isDancing
                ? 'bg-pink-500 text-white border-pink-200 animate-pulse'
                : 'bg-slate-900/75 text-pink-300 border-white/20'
            }`}
            aria-label="Dance"
          >
            💃
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation()
              onToggleKart()
            }}
            className={`w-11 h-11 rounded-full shadow-lg border flex items-center justify-center active:scale-95 transition-all ${
              isInKart
                ? 'bg-red-500 text-white border-red-200'
                : 'bg-slate-900/75 text-sky-300 border-white/20'
            }`}
            aria-label="Go-Kart"
          >
            <Car className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault()
            e.stopPropagation()
            e.currentTarget.setPointerCapture(e.pointerId)
            setIsBoosting(true)
            emitMove(vectorRef.current.vx, vectorRef.current.vy, true)
          }}
          onPointerUp={() => {
            setIsBoosting(false)
            emitMove(vectorRef.current.vx, vectorRef.current.vy, false)
          }}
          onPointerCancel={() => {
            setIsBoosting(false)
            emitMove(vectorRef.current.vx, vectorRef.current.vy, false)
          }}
          className={`w-16 h-16 rounded-full font-bold text-[11px] shadow-xl border-2 flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all ${
            isBoosting
              ? 'bg-gradient-to-br from-orange-500 to-rose-600 text-white border-amber-200 shadow-orange-500/40'
              : 'bg-slate-900/70 text-amber-300 border-white/25'
          }`}
        >
          <Flame className="w-5 h-5" />
          <span>{isInKart ? 'NITRO' : 'RUN'}</span>
        </button>
      </div>
    </>
  )
}
