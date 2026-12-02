import type Phaser from 'phaser'
import { AVATAR_STYLES, drawCharacterToCanvas, type Direction } from './pixelArt'

const DIRECTIONS: Direction[] = ['down', 'left', 'right', 'up']

/**
 * Lazily generates canvas textures and Phaser animations for a single avatar ID
 * only when needed, avoiding creating hundreds of unused offscreen canvases upfront.
 */
export function ensureAvatarLoaded(scene: Phaser.Scene, requestedId?: string): string {
  const av = AVATAR_STYLES.find((a) => a.id === requestedId) || AVATAR_STYLES[0]
  const sentinelKey = `${av.id}-down-idle-0`

  if (!scene.textures.exists(sentinelKey)) {
    for (const dir of DIRECTIONS) {
      for (let f = 0; f < 3; f++) {
        const key = `${av.id}-${dir}-idle-${f}`
        if (!scene.textures.exists(key)) {
          const tex = scene.textures.createCanvas(key, 64, 80)
          if (tex) {
            const ctx = tex.context
            ctx.imageSmoothingEnabled = true
            ctx.imageSmoothingQuality = 'high'
            drawCharacterToCanvas(ctx, av, dir, 'idle', f)
            tex.refresh()
          }
        }
      }

      for (let f = 0; f < 4; f++) {
        const key = `${av.id}-${dir}-walk-${f}`
        if (!scene.textures.exists(key)) {
          const tex = scene.textures.createCanvas(key, 64, 80)
          if (tex) {
            const ctx = tex.context
            ctx.imageSmoothingEnabled = true
            ctx.imageSmoothingQuality = 'high'
            drawCharacterToCanvas(ctx, av, dir, 'walk', f)
            tex.refresh()
          }
        }
      }
    }
  }

  for (const dir of DIRECTIONS) {
    const idleKey = `${av.id}-idle-${dir}`
    if (!scene.anims.exists(idleKey)) {
      scene.anims.create({
        key: idleKey,
        frames: [
          { key: `${av.id}-${dir}-idle-0`, duration: 900 },
          { key: `${av.id}-${dir}-idle-1`, duration: 700 },
          { key: `${av.id}-${dir}-idle-0`, duration: 800 },
          { key: `${av.id}-${dir}-idle-2`, duration: 180 },
        ],
        repeat: -1,
      })
    }

    const walkKey = `${av.id}-walk-${dir}`
    if (!scene.anims.exists(walkKey)) {
      scene.anims.create({
        key: walkKey,
        frames: [
          { key: `${av.id}-${dir}-walk-0` },
          { key: `${av.id}-${dir}-walk-1` },
          { key: `${av.id}-${dir}-walk-2` },
          { key: `${av.id}-${dir}-walk-3` },
        ],
        frameRate: 10,
        repeat: -1,
      })
    }
  }

  return av.id
}
