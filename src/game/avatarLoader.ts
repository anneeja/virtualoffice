import type Phaser from 'phaser'
import { AVATAR_STYLES, drawCharacterToCanvas, type Direction } from './pixelArt'
import { EventBus } from './EventBus'
import {
  loadCorsImage,
  computeSheetTrimBox,
  detectSpritesheetGrid,
  steppedDrawCell,
} from './codexPetImporter'

const DIRECTIONS: Direction[] = ['down', 'left', 'right', 'up']
const loadingCustomKeys = new Set<string>()
const readyCustomMap = new Map<string, string>()

function hashString(str: string): string {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return `codex_${(h >>> 0).toString(36)}`
}

export function isCustomCodexAvatar(avatarId?: string): boolean {
  return Boolean(avatarId && (avatarId.startsWith('codexdata:') || avatarId.startsWith('codexurl:')))
}

function registerDirectionAnims(scene: Phaser.Scene, prefix: string) {
  for (const dir of DIRECTIONS) {
    const idleKey = `${prefix}-idle-${dir}`
    if (!scene.anims.exists(idleKey)) {
      scene.anims.create({
        key: idleKey,
        frames: [
          { key: `${prefix}-${dir}-idle-0`, duration: 350 },
          { key: `${prefix}-${dir}-idle-1`, duration: 350 },
          { key: `${prefix}-${dir}-idle-0`, duration: 350 },
          { key: `${prefix}-${dir}-idle-2`, duration: 280 },
        ],
        repeat: -1,
      })
    }

    const walkKey = `${prefix}-walk-${dir}`
    if (!scene.anims.exists(walkKey)) {
      scene.anims.create({
        key: walkKey,
        frames: [
          { key: `${prefix}-${dir}-walk-0` },
          { key: `${prefix}-${dir}-walk-1` },
          { key: `${prefix}-${dir}-walk-2` },
          { key: `${prefix}-${dir}-walk-3` },
        ],
        frameRate: 10,
        repeat: -1,
      })
    }
  }
}

function slicePackedAtlasToScene(scene: Phaser.Scene, img: HTMLImageElement, prefix: string) {
  const w = img.naturalWidth || img.width
  const h = img.naturalHeight || img.height
  const isPackedHD = w === 512 && h === 480

  const { cols, rows } = isPackedHD ? { cols: 4, rows: 3 } : detectSpritesheetGrid(img)
  const cellW = w / cols
  const cellH = h / rows

  const idleRow = 0
  const rightRow = rows >= 2 ? 1 : 0
  const leftRow = rows >= 3 ? 2 : rightRow
  const flipLeft = rows < 3

  const sampledRows = Array.from(new Set([idleRow, rightRow, leftRow]))
  const trim = isPackedHD
    ? { x: 0, y: 0, w: cellW, h: cellH }
    : computeSheetTrimBox(img, cellW, cellH, sampledRows, Math.min(4, cols))

  const writeFrame = (key: string, srcRow: number, srcCol: number, flipX = false) => {
    if (scene.textures.exists(key)) return
    const tex = scene.textures.createCanvas(key, 128, 160)
    if (!tex) return
    const ctx = tex.context
    if (isPackedHD) {
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(img, srcCol * 128, srcRow * 160, 128, 160, 0, 0, 128, 160)
    } else {
      steppedDrawCell(
        ctx,
        img,
        srcCol * cellW + trim.x,
        srcRow * cellH + trim.y,
        trim.w,
        trim.h,
        0,
        0,
        128,
        160,
        flipX
      )
    }
    tex.refresh()
  }

  for (let f = 0; f < 3; f++) {
    writeFrame(`${prefix}-down-idle-${f}`, idleRow, f % cols)
    writeFrame(`${prefix}-up-idle-${f}`, idleRow, f % cols)
    writeFrame(`${prefix}-right-idle-${f}`, rightRow, f % cols)
    writeFrame(`${prefix}-left-idle-${f}`, leftRow, f % cols, flipLeft)
  }
  for (let f = 0; f < 4; f++) {
    writeFrame(`${prefix}-down-walk-${f}`, rightRow, f % cols)
    writeFrame(`${prefix}-up-walk-${f}`, leftRow, f % cols, flipLeft)
    writeFrame(`${prefix}-right-walk-${f}`, rightRow, f % cols)
    writeFrame(`${prefix}-left-walk-${f}`, leftRow, f % cols, flipLeft)
  }

  registerDirectionAnims(scene, prefix)
}

/**
 * Lazily generates canvas textures and Phaser animations for any built-in avatar
 * or asynchronously decodes an imported Codex Pet spritesheet.
 */
export function ensureAvatarLoaded(scene: Phaser.Scene, requestedId?: string): string {
  if (requestedId && isCustomCodexAvatar(requestedId)) {
    const cachedPrefix = readyCustomMap.get(requestedId)
    if (cachedPrefix && scene.textures.exists(`${cachedPrefix}-down-idle-0`)) {
      return cachedPrefix
    }

    const prefix = hashString(requestedId)
    if (!loadingCustomKeys.has(requestedId)) {
      loadingCustomKeys.add(requestedId)
      const src = requestedId.startsWith('codexdata:')
        ? requestedId.slice('codexdata:'.length)
        : requestedId.slice('codexurl:'.length)

      loadCorsImage(src)
        .then((img) => {
          if (!scene.sys || !scene.textures) return
          slicePackedAtlasToScene(scene, img, prefix)
          readyCustomMap.set(requestedId, prefix)
          loadingCustomKeys.delete(requestedId)
          EventBus.emit('custom-avatar-ready', { requestedId, texturePrefix: prefix })
        })
        .catch(() => {
          loadingCustomKeys.delete(requestedId)
        })
    }

    return ensureAvatarLoaded(scene, 'pet-kitten')
  }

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
