export interface PackedCodexSheet {
  id: string
  name: string
  previewDataUrl: string
  avatarToken: string
}

export interface CellTrimBox {
  x: number
  y: number
  w: number
  h: number
}

/**
 * Computes a unified non-transparent bounding box (relative to a single cell)
 * across the sampled animation cells so transparent padding is cropped cleanly
 * without breaking frame-to-frame alignment.
 */
export function computeSheetTrimBox(
  img: HTMLImageElement,
  cellW: number,
  cellH: number,
  rowIndices: number[],
  maxCols: number
): CellTrimBox {
  const cw = Math.max(1, Math.round(cellW))
  const ch = Math.max(1, Math.round(cellH))
  const tmp = document.createElement('canvas')
  tmp.width = cw
  tmp.height = ch
  const tctx = tmp.getContext('2d', { willReadFrequently: true })
  if (!tctx) return { x: 0, y: 0, w: cellW, h: cellH }

  let minX = cw
  let minY = ch
  let maxX = -1
  let maxY = -1

  try {
    for (const r of rowIndices) {
      for (let c = 0; c < maxCols; c++) {
        tctx.clearRect(0, 0, cw, ch)
        tctx.drawImage(img, c * cellW, r * cellH, cellW, cellH, 0, 0, cw, ch)
        const data = tctx.getImageData(0, 0, cw, ch).data
        for (let py = 0; py < ch; py++) {
          const rowOff = py * cw * 4
          for (let px = 0; px < cw; px++) {
            if (data[rowOff + px * 4 + 3] > 20) {
              if (px < minX) minX = px
              if (px > maxX) maxX = px
              if (py < minY) minY = py
              if (py > maxY) maxY = py
            }
          }
        }
      }
    }
  } catch {
    return { x: 0, y: 0, w: cellW, h: cellH }
  }

  if (maxX < minX || maxY < minY) {
    return { x: 0, y: 0, w: cellW, h: cellH }
  }

  const pad = 1
  const tx = Math.max(0, minX - pad)
  const ty = Math.max(0, minY - pad)
  const tw = Math.min(cw - tx, maxX - minX + 1 + pad * 2)
  const th = Math.min(ch - ty, maxY - minY + 1 + pad * 2)
  return { x: tx, y: ty, w: tw, h: th }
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
  const scale = Math.min((dw - 2) / sw, (dh - 4) / sh)
  const drawW = sw * scale
  const drawH = sh * scale
  const ox = dx + (dw - drawW) / 2
  const oy = dy + dh - drawH - 2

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
 * with transparent cell margins cropped so characters match office scale.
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

  const sampledRows = Array.from(new Set([idleRow, rightRow, leftRow]))
  const trim = computeSheetTrimBox(img, cellW, cellH, sampledRows, Math.min(4, cols))

  for (let c = 0; c < 4; c++) {
    const srcCol = c % cols
    drawFittedCell(
      ctx,
      img,
      srcCol * cellW + trim.x,
      idleRow * cellH + trim.y,
      trim.w,
      trim.h,
      c * 64,
      0,
      64,
      80
    )
    drawFittedCell(
      ctx,
      img,
      srcCol * cellW + trim.x,
      rightRow * cellH + trim.y,
      trim.w,
      trim.h,
      c * 64,
      80,
      64,
      80
    )
    drawFittedCell(
      ctx,
      img,
      srcCol * cellW + trim.x,
      leftRow * cellH + trim.y,
      trim.w,
      trim.h,
      c * 64,
      160,
      64,
      80,
      flipLeft
    )
  }

  // Preview thumbnail from frame (0, 0)
  const preview = document.createElement('canvas')
  preview.width = 64
  preview.height = 80
  preview.getContext('2d')?.drawImage(atlas, 0, 0, 64, 80, 0, 0, 64, 80)

  const compactDataUrl = atlas.toDataURL('image/webp', 0.88)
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
