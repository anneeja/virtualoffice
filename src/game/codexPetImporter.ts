export interface PackedCodexSheet {
  id: string
  name: string
  previewDataUrl: string
  avatarToken: string
}

function drawFittedCell(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  flipX = false
) {
  ctx.save()
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  const scale = Math.min((dw - 4) / sw, (dh - 6) / sh)
  const drawW = sw * scale
  const drawH = sh * scale
  const ox = dx + (dw - drawW) / 2
  const oy = dy + dh - drawH - 3

  if (flipX) {
    ctx.translate(dx + dw / 2, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(img, sx, sy, sw, sh, -drawW / 2, oy, drawW, drawH)
  } else {
    ctx.drawImage(img, sx, sy, sw, sh, ox, oy, drawW, drawH)
  }
  ctx.restore()
}

/**
 * Normalizes a Codex Pets spritesheet (8x9 or 8x11 grid, or single frame)
 * into a compact 256x240 WebP sprite atlas (4 cols x 3 rows: idle, right, left)
 * suitable for both local rendering and lightweight multiplayer sync.
 */
export function packCodexSpritesheet(img: HTMLImageElement, label = 'My Codex Pet'): PackedCodexSheet {
  const w = img.naturalWidth || img.width
  const h = img.naturalHeight || img.height

  let cols = 1
  let rows = 1
  if (w >= 512 && h >= 512) {
    cols = 8
    rows = h / (w / 8) > 10 ? 11 : 9
  } else if (w === 256 && h === 240) {
    cols = 4
    rows = 3
  } else if (w >= h * 2) {
    cols = Math.max(1, Math.min(8, Math.round(w / Math.max(1, h))))
    rows = 1
  }

  const cellW = w / cols
  const cellH = h / rows

  const atlas = document.createElement('canvas')
  atlas.width = 256 // 4 cols * 64
  atlas.height = 240 // 3 rows * 80
  const ctx = atlas.getContext('2d')!

  const idleRow = 0
  const rightRow = rows >= 2 ? 1 : 0
  const leftRow = rows >= 3 ? 2 : rightRow
  const flipLeft = rows < 3 && rows >= 2

  for (let c = 0; c < 4; c++) {
    const srcCol = c % cols
    drawFittedCell(ctx, img, srcCol * cellW, idleRow * cellH, cellW, cellH, c * 64, 0, 64, 80)
    drawFittedCell(ctx, img, srcCol * cellW, rightRow * cellH, cellW, cellH, c * 64, 80, 64, 80)
    drawFittedCell(ctx, img, srcCol * cellW, leftRow * cellH, cellW, cellH, c * 64, 160, 64, 80, flipLeft)
  }

  // Preview thumbnail from frame (0, 0)
  const preview = document.createElement('canvas')
  preview.width = 64
  preview.height = 80
  preview.getContext('2d')?.drawImage(atlas, 0, 0, 64, 80, 0, 0, 64, 80)

  const compactDataUrl = atlas.toDataURL('image/webp', 0.85)
  const safeDataUrl = compactDataUrl.startsWith('data:image/webp')
    ? compactDataUrl
    : atlas.toDataURL('image/png')

  return {
    id: `codexdata:${safeDataUrl}`,
    name: label,
    previewDataUrl: preview.toDataURL(),
    avatarToken: `codexdata:${safeDataUrl}`,
  }
}

export function loadImageFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error('Could not decode image'))
      img.src = String(reader.result)
    }
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}

export function loadCorsImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Image failed to load or blocked by CORS'))
    img.src = url
  })
}
