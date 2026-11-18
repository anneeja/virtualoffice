import { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { createGameConfig } from '../game/config'

interface GameCanvasProps {
  userName: string
  userAvatar: string
}

export const GameCanvas = ({ userName, userAvatar }: GameCanvasProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Avoid double initialization in React StrictMode
    if (!gameRef.current) {
      const config = createGameConfig(containerRef.current)
      gameRef.current = new Phaser.Game(config)

      // Pass user name and avatar to scene init
      gameRef.current.scene.start('BootScene', {
        name: userName,
        avatar: userAvatar,
      })
    }

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true)
        gameRef.current = null
      }
    }
  }, [userName, userAvatar])

  return (
    <div
      ref={containerRef}
      id="game-container"
      className="w-full h-full absolute inset-0 cursor-crosshair overflow-hidden"
    />
  )
}
