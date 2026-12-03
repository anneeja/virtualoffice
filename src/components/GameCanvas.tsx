import { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { createGameConfig } from '../game/config'
import { EventBus } from '../game/EventBus'

interface GameCanvasProps {
  userName: string
  userAvatar: string
}

export const GameCanvas = ({ userName, userAvatar }: GameCanvasProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)
  const initialProfileRef = useRef({ name: userName, avatar: userAvatar })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    if (!gameRef.current) {
      const config = createGameConfig(el)
      gameRef.current = new Phaser.Game(config)

      gameRef.current.scene.start('BootScene', {
        name: initialProfileRef.current.name,
        avatar: initialProfileRef.current.avatar,
      })
    }

    // Intercept trackpad pinch-zoom (ctrlKey + wheel) so it zooms the office camera cleanly
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault()
      }
    }

    // Support two-finger touch pinch-zoom on mobile / touch screens
    let lastPinchDist: number | null = null
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault()
        const dx = e.touches[0].clientX - e.touches[1].clientX
        const dy = e.touches[0].clientY - e.touches[1].clientY
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (lastPinchDist !== null) {
          const delta = (dist - lastPinchDist) * 0.004
          if (Math.abs(delta) > 0.01) {
            EventBus.emit('step-camera-zoom', delta)
          }
        }
        lastPinchDist = dist
      }
    }
    const handleTouchEnd = () => {
      lastPinchDist = null
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    el.addEventListener('touchmove', handleTouchMove, { passive: false })
    el.addEventListener('touchend', handleTouchEnd)

    return () => {
      el.removeEventListener('wheel', handleWheel)
      el.removeEventListener('touchmove', handleTouchMove)
      el.removeEventListener('touchend', handleTouchEnd)
      if (gameRef.current) {
        gameRef.current.destroy(true)
        gameRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    EventBus.emit('update-local-profile', { name: userName, avatar: userAvatar })
  }, [userName, userAvatar])

  return (
    <div
      ref={containerRef}
      id="game-container"
      className="w-full h-full absolute inset-0 cursor-crosshair overflow-hidden touch-none"
    />
  )
}
