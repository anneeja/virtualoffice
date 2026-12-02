export type CodexLayoutMode = 'auto' | 'codex8x9' | 'codex8x11' | 'single'

export interface PackedCodexSheet {
  id: string
  name: string
  previewDataUrl: string
  avatarToken: string
  detectedGrid: string
}

export interface CellTrimBox {
  x: number
  y: number
  w: number
  h: number
}

const PACKED_CELL_W = 128
const PACKED_CELL_H = 160

/**
 * Checks whether an image has transparent background margins and measures how cleanly
 * a candidate (cols x rows) grid separates sprites without slicing through opaque bodies.
 */
function evaluateGridFit(
  data: Uint8ClampedArray,
  aw: number,
  ah: number,
  cols: number,
  rows: number
): { seamOpacity: number; populatedRow0Cols: number } {
  const cellW = aw / cols
  const cellH = ah / rows

  let seamSamples = 0
  let seamOpaque = 0

  for (let c = 1; c < cols; c++) {
    const x = Math.round(c * cellW)
    for (let y = 0; y < ah; y++) {
      seamSamples++
      if (data[(y * aw + Math.min(aw - 1, Math.max(0, x))) * 4 + 3] > 24) {
        seamOpaque++
      }
    }
  }

  for (let r = 1; r < rows; r++) {
    const y = Math.round(r * cellH)
    for (let x = 0; x < aw; x++) {
      seamSamples++
      if (data[(Math.min(ah - 1, Math.max(0, y)) * aw + x) * 4 + 3] > 24) {
        seamOpaque++
      }
    }
  }

  let populatedRow0Cols = 0
  for (let c = 0; c < Math.min(cols, 4); c++) {
    const x0 = Math.floor(c * cellW + cellW * 0.15)
    const x1 = Math.ceil((c + 1) * cellW - cellW * 0.15)
    const y0 = Math.floor(cellH * 0.15)
    const y1 = Math.ceil(cellH * 0.85)
    let opaqueCount = 0
    for (let y = y0; y < y1; y += 2) {
      for (let x = x0; x < x1; x += 2) {
        if (data[(y * aw + x) * 4 + 3] > 24) {
          opaqueCount++
          if (opaqueCount >= 4) break
        }
      }
      if (opaqueCount >= 4) break
    }
    if (opaqueCount >= 4) populatedRow0Cols++
  }

  return {
    seamOpacity: seamSamples > 0 ? seamOpaque / seamSamples : 1,
    populatedRow0Cols,
  }
}

/**
 * Detects spritesheet grid dimensions safely so single images or non-8x9 sheets
 * are never accidentally sliced into tiny unrecognizable fragments.
 */
export function detectSpritesheetGrid(
  img: HTMLImageElement,
  mode: CodexLayoutMode = 'auto'
): { cols: number; rows: number } {
  const w = img.naturalWidth || img.width
  const h = img.naturalHeight || img.height

  if (mode === 'codex8x9') return { cols: 8, rows: 9 }
  if (mode === 'codex8x11') return { cols: 8, rows: 11 }
  if (mode === 'single') return { cols: 1, rows: 1 }

  if (w === 512 && h === 480) return { cols: 4, rows: 3 }
  if (w === 256 && h === 240) return { cols: 4, rows: 3 }

  // Exact official Codex Pets dimensions
  if (w === 1536 && h === 1872) return { cols: 8, rows: 9 }
  if (w === 1536 && h === 2288) return { cols: 8, rows: 11 }

  const maxDim = 256
  const scale = Math.min(1, maxDim / Math.max(w, h, 1))
  const aw = Math.max(16, Math.round(w * scale))
  const ah = Math.max(16, Math.round(h * scale))
  const tmp = document.createElement('canvas')
  tmp.width = aw
  tmp.height = ah
  const ctx = tmp.getContext('2d', { willReadFrequently: true })
  if (!ctx) return { cols: 1, rows: 1 }

  let data: Uint8ClampedArray
  try {
    ctx.drawImage(img, 0, 0, aw, ah)
    data = ctx.getImageData(0, 0, aw, ah).data
  } catch {
    if (w >= 1024 && h >= 1024 && Math.abs(h / (w / 8) - 9) < 1.2) return { cols: 8, rows: 9 }
    if (w >= 1024 && h >= 1024 && Math.abs(h / (w / 8) - 11) < 1.5) return { cols: 8, rows: 11 }
    return { cols: 1, rows: 1 }
  }

  // Check if image actually uses transparency (corners or borders); opaque screenshots/photos are single sprites
  let transparentBorderPixels = 0
  for (let x = 0; x < aw; x += 2) {
    if (data[x * 4 + 3] < 200) transparentBorderPixels++
    if (data[((ah - 1) * aw + x) * 4 + 3] < 200) transparentBorderPixels++
  }
  if (transparentBorderPixels < Math.max(2, aw * 0.05)) {
    return { cols: 1, rows: 1 }
  }

  const candidates: Array<{ cols: number; rows: number }> = []
  if (w >= 512 && h >= 512) {
    candidates.push({ cols: 8, rows: 9 }, { cols: 8, rows: 11 }, { cols: 8, rows: 8 }, { cols: 8, rows: 10 })
  }
  if (w >= 256 && h >= 256) {
    candidates.push({ cols: 4, rows: 4 }, { cols: 4, rows: 3 })
  }
  if (w >= h * 1.8) {
    const stripCols = Math.max(2, Math.min(8, Math.round(w / Math.max(1, h))))
    candidates.push({ cols: stripCols, rows: 1 })
  }

  let best: { cols: number; rows: number; score: number } | null = null
  for (const cand of candidates) {
    const cellAspect = (w / cand.cols) / (h / cand.rows)
    if (cellAspect < 0.55 || cellAspect > 1.75) continue

    const { seamOpacity, populatedRow0Cols } = evaluateGridFit(data, aw, ah, cand.cols, cand.rows)
    const minPopulated = cand.cols >= 4 ? 2 : cand.cols
    if (populatedRow0Cols < minPopulated || seamOpacity > 0.12) continue

    const score = seamOpacity - (cand.cols === 8 ? 0.02 : 0)
    if (!best || score < best.score) {
      best = { cols: cand.cols, rows: cand.rows, score }
    }
  }

  return best ? { cols: best.cols, rows: best.rows } : { cols: 1, rows: 1 }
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
  const rawW = Math.max(1, Math.round(cellW))
  const rawH = Math.max(1, Math.round(cellH))
  const scanScale = Math.min(1, 384 / Math.max(rawW, rawH))
  const sw = Math.max(1, Math.round(rawW * scanScale))
  const sh = Math.max(1, Math.round(rawH * scanScale))

  const tmp = document.createElement('canvas')
  tmp.width = sw
  tmp.height = sh
  const tctx = tmp.getContext('2d', { willReadFrequently: true })
  if (!tctx) return { x: 0, y: 0, w: cellW, h: cellH }

  let minX = sw
  let minY = sh
  let maxX = -1
  let maxY = -1

  try {
    for (const r of rowIndices) {
      for (let c = 0; c < maxCols; c++) {
        tctx.clearRect(0, 0, sw, sh)
        tctx.drawImage(img, c * cellW, r * cellH, cellW, cellH, 0, 0, sw, sh)
        const data = tctx.getImageData(0, 0, sw, sh).data
        for (let py = 0; py < sh; py++) {
          const rowOff = py * sw * 4
          for (let px = 0; px < sw; px++) {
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

  const inv = 1 / scanScale
  const pad = Math.max(2, Math.round(2 * inv))
  const tx = Math.max(0, Math.floor(minX * inv) - pad)
  const ty = Math.max(0, Math.floor(minY * inv) - pad)
  const right = Math.min(cellW, Math.ceil((maxX + 1) * inv) + pad)
  const bottom = Math.min(cellH, Math.ceil((maxY + 1) * inv) + pad)
  return { x: tx, y: ty, w: Math.max(1, right - tx), h: Math.max(1, bottom - ty) }
}

/**
 * Downscales a sprite region smoothly using iterative 2x halving passes so thin lines,
 * eyes, and shading remain crisp without single-pass canvas aliasing.
 */
export function steppedDrawCell(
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
  const scale = Math.min((dw - 6) / sw, (dh - 10) / sh)
  const drawW = Math.max(1, Math.round(sw * scale))
  const drawH = Math.max(1, Math.round(sh * scale))
  const ox = dx + (dw - drawW) / 2
  const oy = dy + dh - drawH - 4

  let source: CanvasImageSource = img
  let curSx = sx
  let curSy = sy
  let curSw = sw
  let curSh = sh

  // Halve step-by-step if shrinking by more than 1.8x to eliminate jagged aliasing
  if (sw > drawW * 1.8 || sh > drawH * 1.8) {
    let curW = Math.max(drawW, Math.round(sw))
    let curH = Math.max(drawH, Math.round(sh))
    let work = document.createElement('canvas')
    work.width = curW
    work.height = curH
    const wctx = work.getContext('2d')!
    wctx.imageSmoothingEnabled = true
    wctx.imageSmoothingQuality = 'high'
    wctx.drawImage(img, sx, sy, sw, sh, 0, 0, curW, curH)

    while (curW * 0.5 >= drawW * 1.15 && curH * 0.5 >= drawH * 1.15) {
      const nextW = Math.max(drawW, Math.round(curW * 0.5))
      const nextH = Math.max(drawH, Math.round(curH * 0.5))
      const next = document.createElement('canvas')
      next.width = nextW
      next.height = nextH
      const nctx = next.getContext('2d')!
      nctx.imageSmoothingEnabled = true
      nctx.imageSmoothingQuality = 'high'
      nctx.drawImage(work, 0, 0, curW, curH, 0, 0, nextW, nextH)
      work = next
      curW = nextW
      curH = nextH
    }

    source = work
    curSx = 0
    curSy = 0
    curSw = curW
    curSh = curH
  }

  ctx.save()
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  if (flipX) {
    ctx.translate(dx + dw / 2, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(source, curSx, curSy, curSw, curSh, -drawW / 2, oy, drawW, drawH)
  } else {
    ctx.drawImage(source, curSx, curSy, curSw, curSh, ox, oy, drawW, drawH)
  }
  ctx.restore()
}

function rowHasPixels(img: HTMLImageElement, cellW: number, cellH: number, row: number): boolean {
  const tmp = document.createElement('canvas')
  tmp.width = 48
  tmp.height = 48
  const ctx = tmp.getContext('2d', { willReadFrequently: true })
  if (!ctx) return true
  try {
    ctx.drawImage(img, 0, row * cellH, cellW, cellH, 0, 0, 48, 48)
    const data = ctx.getImageData(0, 0, 48, 48).data
    for (let i = 3; i < data.length; i += 16) {
      if (data[i] > 24) return true
    }
    return false
  } catch {
    return true
  }
}

/**
 * Normalizes a Codex Pets spritesheet or standalone avatar image into a crisp
 * 512x480 HD sprite atlas (4 cols x 3 rows of 128x160 cells: idle, right, left).
 */
export function packCodexSpritesheet(
  img: HTMLImageElement,
  label = 'My Codex Pet',
  layoutMode: CodexLayoutMode = 'auto'
): PackedCodexSheet {
  const w = img.naturalWidth || img.width
  const h = img.naturalHeight || img.height
  const { cols, rows } = detectSpritesheetGrid(img, layoutMode)

  const cellW = w / cols
  const cellH = h / rows

  const atlas = document.createElement('canvas')
  atlas.width = PACKED_CELL_W * 4 // 512
  atlas.height = PACKED_CELL_H * 3 // 480
  const ctx = atlas.getContext('2d')!

  const idleRow = 0
  const rightRow = rows >= 2 && rowHasPixels(img, cellW, cellH, 1) ? 1 : 0
  const hasRow2 = rows >= 3 && rowHasPixels(img, cellW, cellH, 2)
  const leftRow = hasRow2 ? 2 : rightRow
  const flipLeft = !hasRow2

  const sampledRows = Array.from(new Set([idleRow, rightRow, leftRow]))
  const trim = computeSheetTrimBox(img, cellW, cellH, sampledRows, Math.min(4, cols))

  for (let c = 0; c < 4; c++) {
    const srcCol = c % cols
    steppedDrawCell(
      ctx,
      img,
      srcCol * cellW + trim.x,
      idleRow * cellH + trim.y,
      trim.w,
      trim.h,
      c * PACKED_CELL_W,
      0,
      PACKED_CELL_W,
      PACKED_CELL_H
    )
    steppedDrawCell(
      ctx,
      img,
      srcCol * cellW + trim.x,
      rightRow * cellH + trim.y,
      trim.w,
      trim.h,
      c * PACKED_CELL_W,
      PACKED_CELL_H,
      PACKED_CELL_W,
      PACKED_CELL_H
    )
    steppedDrawCell(
      ctx,
      img,
      srcCol * cellW + trim.x,
      leftRow * cellH + trim.y,
      trim.w,
      trim.h,
      c * PACKED_CELL_W,
      PACKED_CELL_H * 2,
      PACKED_CELL_W,
      PACKED_CELL_H,
      flipLeft
    )
  }

  // Crisp 128x160 preview thumbnail from frame (0, 0)
  const preview = document.createElement('canvas')
  preview.width = PACKED_CELL_W
  preview.height = PACKED_CELL_H
  preview.getContext('2d')?.drawImage(atlas, 0, 0, PACKED_CELL_W, PACKED_CELL_H, 0, 0, PACKED_CELL_W, PACKED_CELL_H)

  // Prefer lossless PNG when compact enough so thin lines never smudge, otherwise high-quality WebP
  const pngUrl = atlas.toDataURL('image/png')
  let safeDataUrl = pngUrl
  if (pngUrl.length > 160_000) {
    const webpUrl = atlas.toDataURL('image/webp', 0.94)
    if (webpUrl.startsWith('data:image/webp') && webpUrl.length < pngUrl.length) {
      safeDataUrl = webpUrl
    }
  }

  return {
    id: `codexdata:${safeDataUrl}`,
    name: label,
    previewDataUrl: preview.toDataURL('image/png'),
    avatarToken: `codexdata:${safeDataUrl}`,
    detectedGrid: cols === 1 && rows === 1 ? 'Single 1x1' : `Grid ${cols}x${rows}`,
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
