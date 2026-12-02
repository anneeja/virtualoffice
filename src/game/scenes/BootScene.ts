import Phaser from 'phaser'
import { ensureAvatarLoaded } from '../avatarLoader'
import { OFFICE_THEMES, DESK_COLORS, type DeskColorStyle } from '../themes'

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene')
  }

  preload() {
    this.createFloorTextures()
    this.createFurnitureTextures()
    this.createDeskVariantsAndAccessories()
    this.createCharacterSprites()
  }

  create() {
    this.createAnimations()
    this.scene.start('OfficeScene', this.scene.settings.data)
  }

  private makeCanvas(key: string, width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
    if (this.textures.exists(key)) return
    const tex = this.textures.createCanvas(key, width, height)
    if (!tex) return
    const ctx = tex.context
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    draw(ctx)
    tex.refresh()
  }

  private rr(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill: string | CanvasGradient,
    stroke?: string,
    lineWidth = 2
  ) {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fillStyle = fill
    ctx.fill()
    if (stroke) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = lineWidth
      ctx.stroke()
    }
  }

  private drawSnowflake(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    color: string,
    lineWidth = 2,
    detailed = true
  ) {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.strokeStyle = color
    ctx.fillStyle = color
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = lineWidth

    for (let i = 0; i < 6; i++) {
      ctx.save()
      ctx.rotate((i * Math.PI) / 3)

      // Main crystal spine
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(0, -r)
      ctx.stroke()

      // Outer chevron branches
      const b1 = r * 0.68
      const bw1 = r * 0.24
      ctx.beginPath()
      ctx.moveTo(-bw1, -b1 + bw1 * 0.9)
      ctx.lineTo(0, -b1)
      ctx.lineTo(bw1, -b1 + bw1 * 0.9)
      ctx.stroke()

      if (detailed) {
        // Inner chevron branches
        const b2 = r * 0.4
        const bw2 = r * 0.17
        ctx.beginPath()
        ctx.moveTo(-bw2, -b2 + bw2 * 0.9)
        ctx.lineTo(0, -b2)
        ctx.lineTo(bw2, -b2 + bw2 * 0.9)
        ctx.stroke()

        // Tip crystal diamond
        ctx.beginPath()
        ctx.arc(0, -r, Math.max(1.2, lineWidth * 0.65), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    if (detailed) {
      // Hexagonal center ring
      ctx.beginPath()
      const hr = r * 0.22
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 6
        const hx = Math.cos(a) * hr
        const hy = Math.sin(a) * hr
        if (i === 0) ctx.moveTo(hx, hy)
        else ctx.lineTo(hx, hy)
      }
      ctx.closePath()
      ctx.stroke()
    }
    ctx.restore()
  }

  private createFloorTextures() {
    for (const theme of OFFICE_THEMES) {
      // 1. Wood / Main Floor (64x64 @2x)
      this.makeCanvas(`tile-wood-${theme.id}`, 64, 64, (ctx) => {
        ctx.fillStyle = theme.woodBase
        ctx.fillRect(0, 0, 64, 64)
        ctx.fillStyle = theme.woodAlt
        ctx.fillRect(0, 16, 64, 16)
        ctx.fillRect(0, 48, 64, 16)

        ctx.fillStyle = theme.woodLine
        ctx.fillRect(0, 15, 64, 1.5)
        ctx.fillRect(0, 31, 64, 1.5)
        ctx.fillRect(0, 47, 64, 1.5)
        ctx.fillRect(0, 63, 64, 1.5)

        ctx.fillRect(20, 0, 1.5, 16)
        ctx.fillRect(48, 16, 1.5, 16)
        ctx.fillRect(12, 32, 1.5, 16)
        ctx.fillRect(40, 48, 1.5, 16)

        ctx.fillStyle = theme.woodSheen
        ctx.fillRect(4, 6, 12, 1.5)
        ctx.fillRect(28, 22, 14, 1.5)
        ctx.fillRect(22, 38, 14, 1.5)
        ctx.fillRect(48, 54, 10, 1.5)
      })

      // 2. Boardroom Carpet (64x64 @2x)
      this.makeCanvas(`tile-carpet-${theme.id}`, 64, 64, (ctx) => {
        ctx.fillStyle = theme.boardroomBase
        ctx.fillRect(0, 0, 64, 64)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)'
        ctx.fillRect(0, 0, 32, 32)
        ctx.fillRect(32, 32, 32, 32)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
        ctx.beginPath()
        ctx.arc(16, 16, 2, 0, Math.PI * 2)
        ctx.arc(48, 48, 2, 0, Math.PI * 2)
        ctx.fill()
      })

      // 3. Quiet Focus Carpet (64x64 @2x)
      this.makeCanvas(`tile-quiet-${theme.id}`, 64, 64, (ctx) => {
        ctx.fillStyle = theme.quietBase
        ctx.fillRect(0, 0, 64, 64)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)'
        ctx.fillRect(0, 0, 32, 32)
        ctx.fillRect(32, 32, 32, 32)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)'
        ctx.beginPath()
        ctx.arc(16, 16, 2, 0, Math.PI * 2)
        ctx.arc(48, 48, 2, 0, Math.PI * 2)
        ctx.fill()
      })

      // 4. Lounge Stone Tile (64x64 @2x)
      this.makeCanvas(`tile-lounge-${theme.id}`, 64, 64, (ctx) => {
        ctx.fillStyle = theme.loungeBase
        ctx.fillRect(0, 0, 64, 64)
        ctx.fillStyle = theme.loungeAlt
        ctx.fillRect(0, 0, 32, 32)
        ctx.fillRect(32, 32, 32, 32)
        ctx.strokeStyle = 'rgba(120, 100, 80, 0.14)'
        ctx.lineWidth = 1
        ctx.strokeRect(0.5, 0.5, 63, 63)
      })

      // 5. 2.5D Wall (64x64 @2x)
      this.makeCanvas(`tile-wall-${theme.id}`, 64, 64, (ctx) => {
        ctx.fillStyle = '#0f172a'
        ctx.fillRect(0, 0, 64, 64)
        const topGrad = ctx.createLinearGradient(0, 0, 0, 24)
        topGrad.addColorStop(0, theme.wallTop)
        topGrad.addColorStop(1, theme.wallTopAlt)
        ctx.fillStyle = topGrad
        ctx.fillRect(0, 0, 64, 24)
        ctx.fillStyle = theme.wallFront
        ctx.fillRect(0, 24, 64, 34)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
        ctx.fillRect(0, 56, 64, 3)
      })
    }

    // Cozy Woven Area Rug (340x240 @2x)
    this.makeCanvas('furniture-rug', 340, 240, (ctx) => {
      this.rr(ctx, 8, 8, 324, 224, 24, 'rgba(15, 23, 42, 0.16)')
      this.rr(ctx, 2, 2, 324, 224, 22, '#9a3412', '#7c2d12', 4)
      this.rr(ctx, 14, 14, 300, 200, 16, '#ea580c')
      this.rr(ctx, 26, 26, 276, 176, 12, '#ffedd5')
      this.rr(ctx, 38, 38, 252, 152, 10, '#c2410c')

      ctx.save()
      ctx.translate(164, 114)
      ctx.rotate(Math.PI / 4)
      this.rr(ctx, -28, -28, 56, 56, 8, '#fb923c')
      this.rr(ctx, -14, -14, 28, 28, 5, '#ffedd5')
      ctx.restore()
    })

    // Sleek Glass Partition (64x64 @2x)
    this.makeCanvas('tile-glass', 64, 64, (ctx) => {
      ctx.fillStyle = 'rgba(45, 212, 191, 0.22)'
      ctx.fillRect(0, 0, 64, 64)
      ctx.fillStyle = '#475569'
      ctx.fillRect(0, 0, 64, 8)
      ctx.fillRect(0, 56, 64, 8)
      ctx.fillStyle = '#94a3b8'
      ctx.fillRect(0, 2, 64, 2)
      ctx.strokeStyle = 'rgba(204, 251, 241, 0.55)'
      ctx.lineWidth = 4
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(14, 44)
      ctx.lineTo(26, 20)
      ctx.moveTo(38, 46)
      ctx.lineTo(50, 22)
      ctx.stroke()
    })

    // Karaoke Neon Disco Floor (64x64 @2x)
    this.makeCanvas('tile-karaoke', 64, 64, (ctx) => {
      ctx.fillStyle = '#180d2c'
      ctx.fillRect(0, 0, 64, 64)
      ctx.fillStyle = '#241242'
      ctx.fillRect(2, 2, 28, 28)
      ctx.fillRect(34, 34, 28, 28)
      ctx.fillStyle = 'rgba(236, 72, 153, 0.14)'
      ctx.fillRect(34, 2, 28, 28)
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'
      ctx.fillRect(2, 34, 28, 28)
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.3)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(0.5, 0.5, 63, 63)
    })
  }

  private drawDeskBase(ctx: CanvasRenderingContext2D, style: DeskColorStyle) {
    this.rr(ctx, 8, 22, 130, 84, 12, 'rgba(15, 23, 42, 0.22)')
    this.rr(ctx, 10, 84, 12, 18, 4, '#475569')
    this.rr(ctx, 114, 84, 12, 18, 4, '#475569')

    const deskGrad = ctx.createLinearGradient(0, 16, 0, 92)
    deskGrad.addColorStop(0, style.top)
    deskGrad.addColorStop(1, style.bottom)
    this.rr(ctx, 4, 16, 128, 76, 10, deskGrad, style.border, 2.5)
    // Desk mat
    this.rr(ctx, 28, 52, 74, 28, 6, '#1e293b')
    // Keyboard & Mouse
    this.rr(ctx, 34, 58, 42, 14, 4, '#cbd5e1', '#475569', 1.5)
    this.rr(ctx, 84, 60, 11, 15, 5, '#f8fafc', '#94a3b8', 1.5)
  }

  private createDeskVariantsAndAccessories() {
    // Base desk colors (144x112 @2x)
    for (const dc of DESK_COLORS) {
      this.makeCanvas(`furniture-desk-${dc.id}`, 144, 112, (ctx) => {
        this.drawDeskBase(ctx, dc)
      })
    }

    // Default combined desk for non-claimable spots (Lounge / Quiet Focus)
    this.makeCanvas('furniture-desk', 144, 112, (ctx) => {
      this.drawDeskBase(ctx, DESK_COLORS[0])
      this.rr(ctx, 36, 6, 60, 38, 6, '#0f172a', '#334155', 2)
      this.rr(ctx, 40, 10, 52, 28, 4, '#0ea5e9')
      this.rr(ctx, 60, 44, 12, 8, 2, '#64748b')
    })

    // Desk Accessories Overlay (144x112 @2x)
    // 1. Pro Dual Screen
    this.makeCanvas('desk-acc-dual', 144, 112, (ctx) => {
      this.rr(ctx, 22, 4, 44, 34, 6, '#0f172a', '#334155', 2)
      this.rr(ctx, 25, 7, 38, 26, 4, '#0284c7')
      this.rr(ctx, 29, 12, 18, 4, 2, '#e0f2fe')
      this.rr(ctx, 29, 19, 26, 4, 2, '#6ee7b7')

      this.rr(ctx, 70, 4, 44, 34, 6, '#0f172a', '#334155', 2)
      this.rr(ctx, 73, 7, 38, 26, 4, '#38bdf8')
      this.rr(ctx, 77, 12, 22, 4, 2, '#f9a8d4')
      this.rr(ctx, 77, 19, 16, 4, 2, '#fef08a')

      this.rr(ctx, 40, 38, 10, 9, 2, '#64748b')
      this.rr(ctx, 86, 38, 10, 9, 2, '#64748b')
    })

    // 2. RGB Gaming Setup
    this.makeCanvas('desk-acc-rgb', 144, 112, (ctx) => {
      this.rr(ctx, 32, 4, 72, 40, 7, '#0f172a', '#a855f7', 2.5)
      const grad = ctx.createLinearGradient(36, 8, 100, 40)
      grad.addColorStop(0, '#ec4899')
      grad.addColorStop(0.5, '#8b5cf6')
      grad.addColorStop(1, '#06b6d4')
      this.rr(ctx, 36, 8, 64, 30, 4, grad)
      this.rr(ctx, 62, 44, 12, 7, 2, '#64748b')
      // RGB strip glow on desk mat
      this.rr(ctx, 28, 52, 74, 3, 1.5, '#22d3ee')
      // Headset stand
      this.rr(ctx, 108, 26, 12, 18, 4, '#1e293b', '#ec4899', 1.5)
    })

    // 3. Cute Succulent Plant
    this.makeCanvas('desk-acc-plant', 144, 112, (ctx) => {
      this.rr(ctx, 36, 6, 60, 38, 6, '#0f172a', '#334155', 2)
      this.rr(ctx, 40, 10, 52, 28, 4, '#38bdf8')
      this.rr(ctx, 60, 44, 12, 8, 2, '#64748b')
      // Mini succulent pot
      this.rr(ctx, 104, 32, 18, 16, 5, '#d97706', '#78350f', 1.5)
      ctx.beginPath()
      ctx.arc(113, 30, 8, 0, Math.PI * 2)
      ctx.fillStyle = '#22c55e'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(109, 27, 5, 0, Math.PI * 2)
      ctx.arc(117, 27, 5, 0, Math.PI * 2)
      ctx.fillStyle = '#4ade80'
      ctx.fill()
    })

    // 4. Coffee & Donut Break
    this.makeCanvas('desk-acc-coffee', 144, 112, (ctx) => {
      this.rr(ctx, 36, 6, 60, 38, 6, '#0f172a', '#334155', 2)
      this.rr(ctx, 40, 10, 52, 28, 4, '#0ea5e9')
      this.rr(ctx, 60, 44, 12, 8, 2, '#64748b')
      // Mug
      ctx.beginPath()
      ctx.arc(114, 34, 8, 0, Math.PI * 2)
      ctx.fillStyle = '#f97316'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(114, 34, 5, 0, Math.PI * 2)
      ctx.fillStyle = '#451a03'
      ctx.fill()
      // Pink Frosted Donut on plate
      ctx.beginPath()
      ctx.arc(16, 40, 10, 0, Math.PI * 2)
      ctx.fillStyle = '#f8fafc'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(16, 40, 6.5, 0, Math.PI * 2)
      ctx.fillStyle = '#f472b6'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(16, 40, 2.5, 0, Math.PI * 2)
      ctx.fillStyle = '#f8fafc'
      ctx.fill()
    })

    // 5. Lucky Desk Cat Mascot
    this.makeCanvas('desk-acc-cat', 144, 112, (ctx) => {
      this.rr(ctx, 36, 6, 60, 38, 6, '#0f172a', '#334155', 2)
      this.rr(ctx, 40, 10, 52, 28, 4, '#0284c7')
      this.rr(ctx, 60, 44, 12, 8, 2, '#64748b')
      // Mini White Cat figure sitting on desk corner
      ctx.beginPath()
      ctx.ellipse(114, 38, 9, 10, 0, 0, Math.PI * 2)
      ctx.fillStyle = '#ffffff'
      ctx.fill()
      ctx.strokeStyle = '#334155'
      ctx.lineWidth = 1.5
      ctx.stroke()
      // Cat ears
      ctx.beginPath()
      ctx.moveTo(107, 30)
      ctx.lineTo(109, 23)
      ctx.lineTo(113, 28)
      ctx.moveTo(115, 28)
      ctx.lineTo(119, 23)
      ctx.lineTo(121, 30)
      ctx.fillStyle = '#fda4af'
      ctx.fill()
      // Eyes
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(110, 34, 2, 2)
      ctx.fillRect(116, 34, 2, 2)
    })
  }

  private createFurnitureTextures() {
    // Conference Table (308x164 @2x)
    this.makeCanvas('furniture-conference-table', 308, 164, (ctx) => {
      this.rr(ctx, 10, 12, 290, 144, 24, 'rgba(15, 23, 42, 0.24)')
      const woodGrad = ctx.createLinearGradient(0, 0, 0, 148)
      woodGrad.addColorStop(0, '#85522d')
      woodGrad.addColorStop(1, '#5c371d')
      this.rr(ctx, 4, 4, 290, 144, 22, woodGrad, '#422612', 3)
      this.rr(ctx, 28, 24, 242, 104, 14, '#4d2e18', 'rgba(255,255,255,0.08)', 2)
      ctx.beginPath()
      ctx.arc(149, 76, 14, 0, Math.PI * 2)
      ctx.fillStyle = '#1e293b'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(149, 76, 3.5, 0, Math.PI * 2)
      ctx.fillStyle = '#22c55e'
      ctx.fill()
      this.rr(ctx, 50, 36, 34, 24, 4, '#cbd5e1', '#64748b', 1.5)
      this.rr(ctx, 54, 40, 26, 15, 2, '#38bdf8')
      this.rr(ctx, 206, 86, 30, 22, 3, '#fef08a', '#ca8a04', 1.5)
      this.rr(ctx, 64, 92, 26, 20, 3, '#ffffff', '#94a3b8', 1.5)
    })

    // Ergonomic Chair (60x60 @2x)
    this.makeCanvas('furniture-chair', 60, 60, (ctx) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.20)'
      ctx.beginPath()
      ctx.ellipse(30, 33, 21, 18, 0, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 10, 14, 40, 32, 12, '#2563eb', '#1e3a8a', 2)
      this.rr(ctx, 14, 18, 32, 24, 9, '#3b82f6')
      this.rr(ctx, 6, 18, 7, 20, 3.5, '#1e293b')
      this.rr(ctx, 47, 18, 7, 20, 3.5, '#1e293b')
      this.rr(ctx, 11, 6, 38, 13, 6, '#1e3a8a', '#0f172a', 1.8)
    })

    // Potted Plant (68x76 @2x)
    this.makeCanvas('furniture-plant', 68, 76, (ctx) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.20)'
      ctx.beginPath()
      ctx.ellipse(34, 64, 19, 8, 0, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 18, 38, 32, 26, 7, '#b45309', '#78350f', 2)
      this.rr(ctx, 14, 34, 40, 10, 5, '#d97706', '#78350f', 2)

      const leaves = [
        { x: 34, y: 24, rx: 18, ry: 14, c: '#15803d' },
        { x: 22, y: 18, rx: 11, ry: 10, c: '#16a34a' },
        { x: 46, y: 18, rx: 11, ry: 10, c: '#16a34a' },
        { x: 34, y: 13, rx: 12, ry: 10, c: '#22c55e' },
        { x: 25, y: 26, rx: 10, ry: 8, c: '#4ade80' },
        { x: 42, y: 27, rx: 9, ry: 7, c: '#4ade80' },
      ]
      for (const l of leaves) {
        ctx.beginPath()
        ctx.ellipse(l.x, l.y, l.rx, l.ry, 0, 0, Math.PI * 2)
        ctx.fillStyle = l.c
        ctx.fill()
        ctx.strokeStyle = '#14532d'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    })

    // Warm Glowing Floor Lamp (64x88 @2x)
    this.makeCanvas('furniture-lamp', 64, 88, (ctx) => {
      // Warm ambient light pool
      const glow = ctx.createRadialGradient(32, 30, 4, 32, 30, 30)
      glow.addColorStop(0, 'rgba(253, 224, 71, 0.45)')
      glow.addColorStop(1, 'rgba(253, 224, 71, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, 64, 88)

      // Base & stem
      ctx.fillStyle = 'rgba(15, 23, 42, 0.2)'
      ctx.beginPath()
      ctx.ellipse(32, 76, 13, 5, 0, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 22, 70, 20, 8, 4, '#334155', '#0f172a', 1.5)
      this.rr(ctx, 30, 34, 4, 38, 2, '#64748b')

      // Lampshade
      ctx.beginPath()
      ctx.moveTo(19, 12)
      ctx.lineTo(45, 12)
      ctx.lineTo(52, 36)
      ctx.lineTo(12, 36)
      ctx.closePath()
      const shadeGrad = ctx.createLinearGradient(0, 12, 0, 36)
      shadeGrad.addColorStop(0, '#fef08a')
      shadeGrad.addColorStop(1, '#f59e0b')
      ctx.fillStyle = shadeGrad
      ctx.fill()
      ctx.strokeStyle = '#b45309'
      ctx.lineWidth = 2
      ctx.stroke()
    })

    // Cozy Office Cat Bed (72x64 @2x)
    this.makeCanvas('furniture-cat', 72, 64, (ctx) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)'
      ctx.beginPath()
      ctx.ellipse(36, 36, 28, 22, 0, 0, Math.PI * 2)
      ctx.fill()
      // Soft pink/coral cushion bed
      ctx.beginPath()
      ctx.ellipse(36, 34, 26, 20, 0, 0, Math.PI * 2)
      ctx.fillStyle = '#fb7185'
      ctx.fill()
      ctx.strokeStyle = '#be123c'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(36, 34, 20, 14, 0, 0, Math.PI * 2)
      ctx.fillStyle = '#ffe4e6'
      ctx.fill()

      // Curled ginger cat sleeping
      ctx.beginPath()
      ctx.ellipse(35, 34, 14, 10, 0.1, 0, Math.PI * 2)
      ctx.fillStyle = '#f59e0b'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(43, 30, 8, 0, Math.PI * 2)
      ctx.fillStyle = '#fbbf24'
      ctx.fill()
      // Ears
      ctx.beginPath()
      ctx.moveTo(38, 24)
      ctx.lineTo(40, 18)
      ctx.lineTo(44, 23)
      ctx.moveTo(45, 23)
      ctx.lineTo(48, 18)
      ctx.lineTo(50, 25)
      ctx.fillStyle = '#f59e0b'
      ctx.fill()
    })

    // Water Cooler (64x92 @2x)
    this.makeCanvas('furniture-cooler', 64, 92, (ctx) => {
      this.rr(ctx, 10, 66, 46, 18, 6, 'rgba(15, 23, 42, 0.2)')
      this.rr(ctx, 10, 36, 44, 46, 8, '#f1f5f9', '#94a3b8', 2)
      const jugGrad = ctx.createLinearGradient(14, 6, 48, 36)
      jugGrad.addColorStop(0, '#7dd3fc')
      jugGrad.addColorStop(1, '#0284c7')
      this.rr(ctx, 14, 6, 36, 32, 10, jugGrad, '#0369a1', 2)
      this.rr(ctx, 19, 11, 7, 20, 3, 'rgba(255,255,255,0.45)')
      this.rr(ctx, 18, 50, 9, 11, 3, '#ef4444')
      this.rr(ctx, 36, 50, 9, 11, 3, '#3b82f6')
    })

    // Whiteboard (188x84 @2x)
    this.makeCanvas('furniture-whiteboard', 188, 84, (ctx) => {
      this.rr(ctx, 6, 8, 178, 72, 8, 'rgba(15, 23, 42, 0.22)')
      this.rr(ctx, 2, 2, 178, 72, 8, '#475569', '#334155', 2)
      this.rr(ctx, 8, 8, 166, 60, 5, '#f8fafc')
      this.rr(ctx, 18, 16, 36, 24, 5, '#dbeafe', '#3b82f6', 2)
      this.rr(ctx, 62, 26, 26, 4, 2, '#10b981')
      this.rr(ctx, 94, 16, 36, 24, 5, '#dcfce7', '#10b981', 2)
      this.rr(ctx, 138, 14, 20, 20, 3, '#fde047')
      this.rr(ctx, 144, 38, 20, 20, 3, '#f472b6')
      this.rr(ctx, 30, 68, 120, 7, 3, '#94a3b8')
      this.rr(ctx, 44, 64, 16, 4, 2, '#ef4444')
      this.rr(ctx, 68, 64, 16, 4, 2, '#3b82f6')
    })

    // Velvet Sofa (164x76 @2x)
    this.makeCanvas('furniture-sofa', 164, 76, (ctx) => {
      this.rr(ctx, 8, 12, 152, 60, 16, 'rgba(15, 23, 42, 0.22)')
      this.rr(ctx, 2, 2, 154, 62, 14, '#5b21b6', '#3b0764', 2.5)
      this.rr(ctx, 16, 16, 60, 42, 10, '#7c3aed', '#6d28d9', 1.8)
      this.rr(ctx, 80, 16, 60, 42, 10, '#7c3aed', '#6d28d9', 1.8)
      this.rr(ctx, 20, 20, 18, 18, 6, '#fbbf24', '#d97706', 1.5)
      this.rr(ctx, 118, 20, 18, 18, 6, '#f472b6', '#db2777', 1.5)
    })

    // Coffee Bar (148x92 @2x)
    this.makeCanvas('furniture-coffee-bar', 148, 92, (ctx) => {
      this.rr(ctx, 8, 16, 136, 72, 12, 'rgba(15, 23, 42, 0.22)')
      this.rr(ctx, 2, 12, 136, 68, 10, '#78350f', '#451a03', 2.5)
      this.rr(ctx, 6, 16, 128, 50, 8, '#92400e')
      this.rr(ctx, 16, 6, 44, 38, 7, '#334155', '#0f172a', 2)
      this.rr(ctx, 20, 12, 36, 12, 4, '#94a3b8')
      ctx.beginPath()
      ctx.arc(48, 18, 3, 0, Math.PI * 2)
      ctx.fillStyle = '#ef4444'
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(102, 38, 22, 15, 0, 0, Math.PI * 2)
      ctx.fillStyle = '#f8fafc'
      ctx.fill()
      ctx.strokeStyle = '#cbd5e1'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(95, 36, 6, 0, Math.PI * 2)
      ctx.arc(109, 39, 6, 0, Math.PI * 2)
      ctx.fillStyle = '#f59e0b'
      ctx.fill()
    })

    // Bookshelf (132x76 @2x)
    this.makeCanvas('furniture-bookshelf', 132, 76, (ctx) => {
      this.rr(ctx, 6, 10, 122, 62, 8, 'rgba(15, 23, 42, 0.22)')
      this.rr(ctx, 2, 2, 122, 64, 8, '#5c2d16', '#3e1e0e', 2.5)
      this.rr(ctx, 8, 8, 110, 24, 4, '#7c3f20')
      this.rr(ctx, 8, 36, 110, 24, 4, '#7c3f20')
      const bookColors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#a855f7', '#ec4899']
      for (let i = 0; i < 9; i++) {
        this.rr(ctx, 12 + i * 11, 10, 8, 20, 2, bookColors[i % bookColors.length])
        this.rr(ctx, 12 + i * 11, 38, 8, 20, 2, bookColors[(i + 2) % bookColors.length])
      }
    })

    // Arcade Cabinet (84x108 @2x)
    for (let f = 0; f < 2; f++) {
      this.makeCanvas(`furniture-arcade-${f}`, 84, 108, (ctx) => {
        this.rr(ctx, 8, 18, 72, 84, 14, 'rgba(15, 23, 42, 0.30)')
        this.rr(ctx, 6, 8, 72, 88, 12, '#1e1b4b', '#0f172a', 2.5)
        this.rr(ctx, 10, 12, 64, 80, 10, '#312e81')
        this.rr(ctx, 12, 12, 60, 16, 6, f === 0 ? '#ec4899' : '#f43f5e')
        this.rr(ctx, 20, 16, 44, 8, 4, '#fef08a')
        this.rr(ctx, 14, 32, 56, 32, 6, '#090d16')
        this.rr(ctx, 18, 36, 48, 24, 4, f === 0 ? '#10b981' : '#0ea5e9')
        this.rr(ctx, 24 + f * 6, 44, 14, 6, 3, '#fde047')
        ctx.beginPath()
        ctx.arc(52, 48 - f * 4, 4, 0, Math.PI * 2)
        ctx.fillStyle = '#ef4444'
        ctx.fill()
        this.rr(ctx, 10, 67, 64, 18, 5, '#0f172a')
        ctx.beginPath()
        ctx.arc(24, 76, 5, 0, Math.PI * 2)
        ctx.fillStyle = '#ef4444'
        ctx.fill()
        ctx.beginPath()
        ctx.arc(48, 77, 3.5, 0, Math.PI * 2)
        ctx.fillStyle = '#38bdf8'
        ctx.fill()
        ctx.beginPath()
        ctx.arc(58, 75, 3.5, 0, Math.PI * 2)
        ctx.fillStyle = '#facc15'
        ctx.fill()
      })
    }

    // XO Board Game Table (116x100 @2x)
    this.makeCanvas('furniture-gametable', 116, 100, (ctx) => {
      this.rr(ctx, 8, 12, 104, 84, 16, 'rgba(15, 23, 42, 0.24)')
      this.rr(ctx, 4, 4, 102, 84, 14, '#78350f', '#451a03', 2.5)
      this.rr(ctx, 10, 10, 90, 72, 10, '#b45309')
      this.rr(ctx, 26, 18, 58, 54, 8, '#fef3c7', '#78350f', 2)
      ctx.strokeStyle = '#451a03'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(45, 22)
      ctx.lineTo(45, 68)
      ctx.moveTo(65, 22)
      ctx.lineTo(65, 68)
      ctx.moveTo(30, 36)
      ctx.lineTo(80, 36)
      ctx.moveTo(30, 54)
      ctx.lineTo(80, 54)
      ctx.stroke()
      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(33, 24)
      ctx.lineTo(41, 32)
      ctx.moveTo(41, 24)
      ctx.lineTo(33, 32)
      ctx.stroke()
      ctx.strokeStyle = '#3b82f6'
      ctx.beginPath()
      ctx.arc(55, 45, 5.5, 0, Math.PI * 2)
      ctx.stroke()
    })

    // Karaoke Neon Stage & Screen (240x132 @2x -> 120x66)
    for (let f = 0; f < 2; f++) {
      this.makeCanvas(`furniture-karaoke-stage-${f}`, 240, 132, (ctx) => {
        this.rr(ctx, 8, 52, 224, 74, 14, 'rgba(15, 23, 42, 0.35)')
        const stageGrad = ctx.createLinearGradient(0, 48, 0, 122)
        stageGrad.addColorStop(0, '#4c1d95')
        stageGrad.addColorStop(1, '#2e1065')
        this.rr(ctx, 6, 48, 224, 72, 12, stageGrad, f === 0 ? '#ec4899' : '#38bdf8', 3)

        // Speakers on left & right
        this.rr(ctx, 16, 22, 34, 54, 6, '#0f172a', '#475569', 2)
        this.rr(ctx, 186, 22, 34, 54, 6, '#0f172a', '#475569', 2)
        for (const sx of [33, 203]) {
          ctx.beginPath()
          ctx.arc(sx, 36, 8, 0, Math.PI * 2)
          ctx.arc(sx, 58, 10, 0, Math.PI * 2)
          ctx.fillStyle = '#1e293b'
          ctx.fill()
          ctx.strokeStyle = f === 0 ? '#f472b6' : '#38bdf8'
          ctx.lineWidth = 1.5
          ctx.stroke()
        }

        // Giant Karaoke TV Screen
        this.rr(ctx, 56, 6, 124, 66, 8, '#090d16', f === 0 ? '#ec4899' : '#a855f7', 2.5)
        const tvGrad = ctx.createLinearGradient(60, 10, 176, 68)
        tvGrad.addColorStop(0, '#311056')
        tvGrad.addColorStop(1, '#0c4a6e')
        this.rr(ctx, 62, 12, 112, 54, 5, tvGrad)

        // Equalizer bars
        const eqColors = ['#f472b6', '#a855f7', '#38bdf8', '#22d3ee', '#fbbf24', '#34d399']
        for (let i = 0; i < 6; i++) {
          const h = f === 0 ? 14 + ((i * 7) % 18) : 26 - ((i * 5) % 16)
          this.rr(ctx, 74 + i * 15, 58 - h, 10, h, 2, eqColors[i])
        }

        // Spotlight glow on stage floor
        const spot = ctx.createRadialGradient(118, 94, 4, 118, 94, 46)
        spot.addColorStop(0, f === 0 ? 'rgba(244, 114, 182, 0.45)' : 'rgba(56, 189, 248, 0.45)')
        spot.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = spot
        ctx.fillRect(50, 68, 136, 48)
      })
    }

    // Microphone Stand (44x64 @2x -> 22x32)
    this.makeCanvas('furniture-mic', 44, 64, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.3)'
      ctx.beginPath()
      ctx.ellipse(22, 56, 12, 5, 0, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 13, 52, 18, 6, 3, '#334155', '#0f172a', 1.5)
      this.rr(ctx, 20, 20, 4, 34, 2, '#cbd5e1')
      ctx.beginPath()
      ctx.arc(22, 14, 6.5, 0, Math.PI * 2)
      ctx.fillStyle = '#94a3b8'
      ctx.fill()
      ctx.strokeStyle = '#f472b6'
      ctx.lineWidth = 1.8
      ctx.stroke()
    })

    // 1. Christmas Tree (104x128 @2x)
    this.makeCanvas('furniture-xmas-tree', 104, 128, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.28)'
      ctx.beginPath()
      ctx.ellipse(52, 114, 34, 10, 0, 0, Math.PI * 2)
      ctx.fill()
      // Trunk & red tree skirt
      this.rr(ctx, 43, 94, 18, 20, 4, '#78350f', '#451a03', 2)
      ctx.fillStyle = '#b91c1c'
      ctx.beginPath()
      ctx.ellipse(52, 110, 26, 7, 0, 0, Math.PI * 2)
      ctx.fill()
      // Layered pine boughs
      const tiers = [
        { y: 96, w: 42, h: 36, c: '#14532d' },
        { y: 74, w: 34, h: 34, c: '#166534' },
        { y: 52, w: 26, h: 30, c: '#15803d' },
        { y: 32, w: 17, h: 24, c: '#16a34a' },
      ]
      for (const t of tiers) {
        ctx.beginPath()
        ctx.moveTo(52, t.y - t.h)
        ctx.lineTo(52 - t.w, t.y)
        ctx.lineTo(52 + t.w, t.y)
        ctx.closePath()
        ctx.fillStyle = t.c
        ctx.fill()
        ctx.strokeStyle = '#052e16'
        ctx.lineWidth = 2
        ctx.stroke()
      }
      // Ornaments
      const bulbs: [number, number, string][] = [
        [36, 86, '#ef4444'],
        [66, 88, '#facc15'],
        [52, 82, '#38bdf8'],
        [40, 64, '#facc15'],
        [62, 66, '#f43f5e'],
        [48, 46, '#38bdf8'],
        [58, 44, '#ef4444'],
      ]
      for (const [bx, by, bc] of bulbs) {
        ctx.fillStyle = bc
        ctx.beginPath()
        ctx.arc(bx, by, 4.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = 'rgba(255,255,255,0.65)'
        ctx.beginPath()
        ctx.arc(bx - 1.2, by - 1.2, 1.3, 0, Math.PI * 2)
        ctx.fill()
      }
      // Glowing Gold Star Topper
      ctx.fillStyle = '#fde047'
      ctx.beginPath()
      ctx.arc(52, 12, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(50, 2, 4, 20)
      ctx.fillRect(42, 10, 20, 4)
    })

    // 2. Cute Snowman (76x96 @2x)
    this.makeCanvas('furniture-snowman', 76, 96, (ctx) => {
      ctx.fillStyle = 'rgba(15,23,42,0.22)'
      ctx.beginPath()
      ctx.ellipse(38, 86, 22, 7, 0, 0, Math.PI * 2)
      ctx.fill()
      // Stick arms
      ctx.strokeStyle = '#78350f'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(20, 54)
      ctx.lineTo(8, 42)
      ctx.moveTo(56, 54)
      ctx.lineTo(68, 42)
      ctx.stroke()
      // Body & head
      ctx.fillStyle = '#f8fafc'
      ctx.strokeStyle = '#cbd5e1'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(38, 66, 19, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(38, 37, 14, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      // Red Scarf
      this.rr(ctx, 25, 47, 26, 7, 3, '#dc2626')
      this.rr(ctx, 43, 50, 7, 14, 3, '#ef4444')
      // Top hat
      this.rr(ctx, 24, 21, 28, 5, 2, '#1e293b')
      this.rr(ctx, 29, 7, 18, 15, 3, '#0f172a')
      ctx.fillStyle = '#ef4444'
      ctx.fillRect(29, 18, 18, 3)
      // Eyes & carrot nose
      ctx.fillStyle = '#0f172a'
      ctx.beginPath()
      ctx.arc(33, 35, 2, 0, Math.PI * 2)
      ctx.arc(43, 35, 2, 0, Math.PI * 2)
      ctx.arc(38, 61, 2, 0, Math.PI * 2)
      ctx.arc(38, 70, 2, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#f97316'
      ctx.beginPath()
      ctx.moveTo(38, 38)
      ctx.lineTo(48, 41)
      ctx.lineTo(38, 43)
      ctx.closePath()
      ctx.fill()
    })

    // 3. Festive Gift Pile (88x76 @2x)
    this.makeCanvas('furniture-gifts', 88, 76, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.22)'
      ctx.beginPath()
      ctx.ellipse(44, 65, 34, 8, 0, 0, Math.PI * 2)
      ctx.fill()
      // Big Red Gift
      this.rr(ctx, 10, 30, 38, 34, 5, '#dc2626', '#7f1d1d', 2)
      ctx.fillStyle = '#facc15'
      ctx.fillRect(26, 30, 6, 34)
      ctx.fillRect(10, 44, 38, 6)
      // Green Gift
      this.rr(ctx, 44, 36, 34, 28, 5, '#16a34a', '#14532d', 2)
      ctx.fillStyle = '#f8fafc'
      ctx.fillRect(58, 36, 6, 28)
      ctx.fillRect(44, 47, 34, 5)
      // Top Gold Gift
      this.rr(ctx, 28, 12, 28, 24, 5, '#2563eb', '#1e3a8a', 2)
      ctx.fillStyle = '#f43f5e'
      ctx.fillRect(40, 12, 4, 24)
      ctx.fillRect(28, 22, 28, 4)
      ctx.fillStyle = '#facc15'
      ctx.beginPath()
      ctx.arc(42, 10, 5, 0, Math.PI * 2)
      ctx.fill()
    })

    // 4. Cozy Brick Fireplace with Stockings (148x108 @2x)
    this.makeCanvas('furniture-fireplace', 148, 108, (ctx) => {
      this.rr(ctx, 10, 86, 128, 18, 4, '#64748b', '#334155', 2)
      this.rr(ctx, 16, 16, 116, 74, 6, '#991b1b', '#450a0a', 2)
      // Mantle
      this.rr(ctx, 8, 8, 132, 16, 5, '#78350f', '#451a03', 2)
      // Fire opening
      this.rr(ctx, 42, 40, 64, 48, 10, '#18181b')
      // Flames
      ctx.fillStyle = '#f97316'
      ctx.beginPath()
      ctx.ellipse(74, 72, 20, 14, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fde047'
      ctx.beginPath()
      ctx.ellipse(74, 75, 11, 9, 0, 0, Math.PI * 2)
      ctx.fill()
      // Hanging stockings
      this.rr(ctx, 22, 22, 12, 22, 4, '#ef4444')
      this.rr(ctx, 22, 22, 12, 6, 2, '#f8fafc')
      this.rr(ctx, 114, 22, 12, 22, 4, '#16a34a')
      this.rr(ctx, 114, 22, 12, 6, 2, '#f8fafc')
    })

    // 5. Holiday Wreath Stand (84x96 @2x)
    this.makeCanvas('furniture-wreath-sign', 84, 96, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.22)'
      ctx.beginPath()
      ctx.ellipse(42, 86, 24, 6, 0, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 38, 46, 8, 40, 3, '#78350f')
      this.rr(ctx, 24, 82, 36, 6, 3, '#991b1b')
      // Holly ring
      ctx.strokeStyle = '#15803d'
      ctx.lineWidth = 12
      ctx.beginPath()
      ctx.arc(42, 32, 20, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = '#22c55e'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.arc(42, 32, 20, 0, Math.PI * 2)
      ctx.stroke()
      // Red ribbon bow
      this.rr(ctx, 30, 48, 24, 9, 4, '#dc2626')
      ctx.fillStyle = '#facc15'
      ctx.beginPath()
      ctx.arc(26, 24, 3.5, 0, Math.PI * 2)
      ctx.arc(58, 24, 3.5, 0, Math.PI * 2)
      ctx.arc(42, 12, 3.5, 0, Math.PI * 2)
      ctx.fill()
    })

    // 6. Snowflakes Winter Rug (176x176 @2x circular frosted crystal mat)
    this.makeCanvas('furniture-xmas-rug', 176, 176, (ctx) => {
      const cx = 88
      const cy = 88

      // Soft circular shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)'
      ctx.beginPath()
      ctx.arc(cx, cy + 4, 78, 0, Math.PI * 2)
      ctx.fill()

      // Cozy deep crimson scalloped outer ring + gold stitched trim
      ctx.fillStyle = '#991b1b'
      ctx.strokeStyle = '#7f1d1d'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(cx, cy, 76, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      ctx.save()
      ctx.setLineDash([5, 4])
      ctx.strokeStyle = '#fcd34d'
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.arc(cx, cy, 70, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      // Frosted icy center circle
      const grad = ctx.createRadialGradient(cx, cy, 6, cx, cy, 64)
      grad.addColorStop(0, '#ffffff')
      grad.addColorStop(0.45, '#e0f2fe')
      grad.addColorStop(1, '#bae6fd')
      ctx.fillStyle = grad
      ctx.strokeStyle = '#7dd3fc'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(cx, cy, 63, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      // Ornate central 6-pointed crystal snowflake with crisp spacing
      this.drawSnowflake(ctx, cx, cy + 1.5, 48, 'rgba(30, 58, 138, 0.16)', 3.6, true)
      this.drawSnowflake(ctx, cx, cy, 47, '#0284c7', 2.4, true)
      this.drawSnowflake(ctx, cx, cy, 47, '#ffffff', 1.2, true)

      // Tiny frost diamond sparkles around outer ring
      ctx.fillStyle = '#ffffff'
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + Math.PI / 6
        const sx = cx + Math.cos(a) * 51
        const sy = cy + Math.sin(a) * 51
        ctx.beginPath()
        ctx.arc(sx, sy, 2.2, 0, Math.PI * 2)
        ctx.fill()
      }

      // Four holly accents neatly tucked along the circular rim
      for (const deg of [45, 135, 225, 315]) {
        const rad = (deg * Math.PI) / 180
        const hx = cx + Math.cos(rad) * 69
        const hy = cy + Math.sin(rad) * 69
        ctx.fillStyle = '#15803d'
        ctx.beginPath()
        ctx.ellipse(hx - 3.5, hy, 4.5, 2.5, rad - 0.5, 0, Math.PI * 2)
        ctx.ellipse(hx + 3.5, hy, 4.5, 2.5, rad + 0.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#ef4444'
        ctx.beginPath()
        ctx.arc(hx, hy, 2.6, 0, Math.PI * 2)
        ctx.fill()
      }
    })

    // Ambient Falling Crystal Snowflake Sprite (64x64 @2x sharp delicate crystal, no boxy glow)
    this.makeCanvas('fx-snowflake', 64, 64, (ctx) => {
      this.drawSnowflake(ctx, 32, 32, 24, 'rgba(56, 189, 248, 0.55)', 2.4, true)
      this.drawSnowflake(ctx, 32, 32, 24, '#ffffff', 1.2, true)
    })

    // 7. Happy New Year Balloon Arch (188x112 @2x)
    this.makeCanvas('furniture-ny-arch', 188, 112, (ctx) => {
      this.rr(ctx, 12, 90, 26, 12, 4, '#334155')
      this.rr(ctx, 150, 90, 26, 12, 4, '#334155')
      // Balloon curve
      const colors = ['#facc15', '#f8fafc', '#1e293b', '#eab308', '#38bdf8']
      for (let i = 0; i <= 14; i++) {
        const t = i / 14
        const angle = Math.PI + t * Math.PI
        const bx = 94 + Math.cos(angle) * 72
        const by = 88 + Math.sin(angle) * 68
        ctx.fillStyle = colors[i % colors.length]
        ctx.beginPath()
        ctx.arc(bx, by, 12, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
      this.rr(ctx, 56, 36, 76, 26, 8, '#0f172a', '#facc15', 2.5)
      ctx.fillStyle = '#fde047'
      ctx.font = 'bold 14px system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('2027 🎉', 94, 54)
    })

    // 8. Champagne & Party Table (116x88 @2x)
    this.makeCanvas('furniture-champagne', 116, 88, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.22)'
      ctx.beginPath()
      ctx.ellipse(58, 76, 46, 10, 0, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 14, 24, 88, 52, 12, '#fef3c7', '#ca8a04', 3)
      this.rr(ctx, 22, 30, 72, 36, 8, '#1e293b')
      // Bottle & golden glasses
      this.rr(ctx, 32, 16, 12, 32, 4, '#15803d', '#052e16', 1.5)
      ctx.fillStyle = '#facc15'
      ctx.fillRect(35, 11, 6, 8)
      // Cake & confetti
      ctx.fillStyle = '#fbcfe8'
      ctx.beginPath()
      ctx.arc(62, 46, 12, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#f43f5e'
      ctx.beginPath()
      ctx.arc(62, 44, 4, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 80, 36, 8, 12, 2, '#fde047')
    })

    // 9. Disco Party Light Stand (76x96 @2x)
    this.makeCanvas('furniture-disco-ball', 76, 96, (ctx) => {
      const glow = ctx.createRadialGradient(38, 66, 4, 38, 66, 36)
      glow.addColorStop(0, 'rgba(232, 121, 249, 0.55)')
      glow.addColorStop(0.6, 'rgba(56, 189, 248, 0.25)')
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(38, 66, 36, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 35, 36, 6, 44, 2, '#64748b')
      this.rr(ctx, 22, 76, 32, 8, 4, '#334155')
      ctx.fillStyle = '#e2e8f0'
      ctx.beginPath()
      ctx.arc(38, 24, 18, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#64748b'
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.fillStyle = '#38bdf8'
      ctx.fillRect(26, 18, 7, 7)
      ctx.fillStyle = '#f472b6'
      ctx.fillRect(36, 22, 7, 7)
      ctx.fillStyle = '#fde047'
      ctx.fillRect(42, 14, 6, 6)
    })

    // 10. Office Printer Station (84x80 @2x)
    this.makeCanvas('furniture-printer', 84, 80, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.2)'
      ctx.beginPath()
      ctx.ellipse(42, 72, 30, 7, 0, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 14, 22, 56, 48, 8, '#cbd5e1', '#475569', 2)
      this.rr(ctx, 22, 12, 40, 14, 3, '#f8fafc', '#94a3b8', 1.5)
      this.rr(ctx, 22, 44, 40, 18, 4, '#334155')
      this.rr(ctx, 28, 48, 28, 12, 2, '#f8fafc')
      ctx.fillStyle = '#22c55e'
      ctx.beginPath()
      ctx.arc(60, 32, 3, 0, Math.PI * 2)
      ctx.fill()
    })

    // 11. Round Coffee Table (88x84 @2x)
    this.makeCanvas('furniture-coffee-table', 88, 84, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.22)'
      ctx.beginPath()
      ctx.ellipse(44, 68, 34, 10, 0, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 40, 44, 8, 24, 3, '#475569')
      ctx.fillStyle = '#d97706'
      ctx.beginPath()
      ctx.ellipse(44, 34, 34, 24, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#78350f'
      ctx.lineWidth = 3
      ctx.stroke()
      ctx.fillStyle = '#f8fafc'
      ctx.beginPath()
      ctx.arc(32, 32, 6, 0, Math.PI * 2)
      ctx.arc(54, 36, 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#78350f'
      ctx.beginPath()
      ctx.arc(32, 32, 4, 0, Math.PI * 2)
      ctx.arc(54, 36, 4, 0, Math.PI * 2)
      ctx.fill()
    })

    // 12. Snack & Boba Cart (116x88 @2x)
    this.makeCanvas('furniture-snack-bar', 116, 88, (ctx) => {
      this.rr(ctx, 12, 22, 92, 56, 8, '#fbcfe8', '#be185d', 2.5)
      this.rr(ctx, 18, 28, 80, 26, 6, '#fff1f2')
      // Cupcakes & Donuts
      ctx.fillStyle = '#f43f5e'
      ctx.beginPath()
      ctx.arc(36, 40, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fb923c'
      ctx.beginPath()
      ctx.arc(58, 40, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#a855f7'
      ctx.beginPath()
      ctx.arc(80, 40, 8, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 20, 58, 76, 12, 4, '#f472b6')
    })

    // 13. Cozy Beanbag Cushion (72x72 @2x)
    this.makeCanvas('furniture-beanbag', 72, 72, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.2)'
      ctx.beginPath()
      ctx.ellipse(36, 56, 28, 12, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#9333ea'
      ctx.beginPath()
      ctx.arc(36, 36, 26, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#581c87'
      ctx.lineWidth = 3
      ctx.stroke()
      ctx.fillStyle = '#c084fc'
      ctx.beginPath()
      ctx.ellipse(32, 30, 14, 10, -0.3, 0, Math.PI * 2)
      ctx.fill()
    })

    // 14. Sakura Bonsai Tree (104x120 @2x)
    this.makeCanvas('furniture-sakura-tree', 104, 120, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.24)'
      ctx.beginPath()
      ctx.ellipse(52, 106, 28, 9, 0, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 36, 80, 32, 26, 6, '#f8fafc', '#cbd5e1', 2)
      this.rr(ctx, 46, 52, 12, 32, 4, '#78350f')
      const blooms: [number, number, number, string][] = [
        [52, 36, 24, '#f472b6'],
        [34, 46, 18, '#f9a8d4'],
        [70, 46, 18, '#ec4899'],
        [52, 24, 16, '#fbcfe8'],
      ]
      for (const [cx, cy, cr, cc] of blooms) {
        ctx.fillStyle = cc
        ctx.beginPath()
        ctx.arc(cx, cy, cr, 0, Math.PI * 2)
        ctx.fill()
      }
    })

    // 15. Lucky Bamboo Cluster (72x96 @2x)
    this.makeCanvas('furniture-bamboo', 72, 96, (ctx) => {
      this.rr(ctx, 20, 60, 32, 26, 6, '#d97706', '#78350f', 2)
      for (const bx of [26, 36, 46]) {
        this.rr(ctx, bx - 3, 18, 6, 44, 2, '#22c55e', '#15803d', 1.5)
        ctx.fillStyle = '#4ade80'
        ctx.beginPath()
        ctx.ellipse(bx + 6, 22, 8, 3, -0.4, 0, Math.PI * 2)
        ctx.fill()
      }
    })

    // 16. Golden Team Trophy (68x88 @2x)
    this.makeCanvas('furniture-trophy', 68, 88, (ctx) => {
      this.rr(ctx, 18, 64, 32, 16, 4, '#1e293b', '#0f172a', 2)
      this.rr(ctx, 30, 44, 8, 22, 2, '#eab308')
      ctx.fillStyle = '#facc15'
      ctx.beginPath()
      ctx.arc(34, 28, 16, 0, Math.PI)
      ctx.lineTo(18, 16)
      ctx.lineTo(50, 16)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = '#ca8a04'
      ctx.lineWidth = 2
      ctx.stroke()
    })

    // 17. Go-Kart Sprites (4 directions @2x + parked pit kart)
    this.makeCanvas('gokart-down', 72, 60, (ctx) => {
      // Drop shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)'
      ctx.beginPath()
      ctx.ellipse(36, 48, 28, 9, 0, 0, Math.PI * 2)
      ctx.fill()
      // 4 Racing tires
      this.rr(ctx, 6, 16, 12, 16, 4, '#18181b', '#09090b', 2)
      this.rr(ctx, 54, 16, 12, 16, 4, '#18181b', '#09090b', 2)
      this.rr(ctx, 4, 34, 14, 18, 5, '#18181b', '#09090b', 2)
      this.rr(ctx, 54, 34, 14, 18, 5, '#18181b', '#09090b', 2)
      // Rear spoiler
      this.rr(ctx, 14, 6, 44, 10, 3, '#b91c1c', '#7f1d1d', 2)
      // Chassis body + cockpit seat
      this.rr(ctx, 16, 14, 40, 34, 10, '#ef4444', '#7f1d1d', 2)
      this.rr(ctx, 22, 18, 28, 16, 6, '#1e293b', '#0f172a', 1.5)
      // Front bumper & racing stripe
      this.rr(ctx, 14, 42, 44, 10, 5, '#f8fafc', '#475569', 2)
      this.rr(ctx, 32, 30, 8, 20, 2, '#facc15')
      // Steering wheel
      this.rr(ctx, 29, 28, 14, 5, 2, '#0f172a', '#94a3b8', 1.5)
    })

    this.makeCanvas('gokart-up', 72, 60, (ctx) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)'
      ctx.beginPath()
      ctx.ellipse(36, 48, 28, 9, 0, 0, Math.PI * 2)
      ctx.fill()
      // Front & rear wheels
      this.rr(ctx, 6, 12, 12, 15, 4, '#18181b', '#09090b', 2)
      this.rr(ctx, 54, 12, 12, 15, 4, '#18181b', '#09090b', 2)
      this.rr(ctx, 4, 30, 14, 19, 5, '#18181b', '#09090b', 2)
      this.rr(ctx, 54, 30, 14, 19, 5, '#18181b', '#09090b', 2)
      // Body & exhaust pipes
      this.rr(ctx, 16, 12, 40, 36, 9, '#ef4444', '#7f1d1d', 2)
      this.rr(ctx, 22, 16, 28, 16, 6, '#1e293b', '#0f172a', 1.5)
      this.rr(ctx, 22, 42, 7, 10, 3, '#94a3b8', '#334155', 1.5)
      this.rr(ctx, 43, 42, 7, 10, 3, '#94a3b8', '#334155', 1.5)
      // Rear racing wing
      this.rr(ctx, 12, 32, 48, 11, 3, '#f8fafc', '#7f1d1d', 2)
      this.rr(ctx, 32, 34, 8, 7, 2, '#facc15')
    })

    const drawSideKart = (facingRight: boolean) => {
      const key = facingRight ? 'gokart-right' : 'gokart-left'
      this.makeCanvas(key, 88, 56, (ctx) => {
        ctx.save()
        if (!facingRight) {
          ctx.translate(88, 0)
          ctx.scale(-1, 1)
        }
        ctx.fillStyle = 'rgba(15, 23, 42, 0.28)'
        ctx.beginPath()
        ctx.ellipse(44, 46, 36, 8, 0, 0, Math.PI * 2)
        ctx.fill()
        // Rear spoiler & exhaust pipe (left side when facing right)
        this.rr(ctx, 6, 30, 12, 6, 3, '#94a3b8', '#334155', 1.5)
        this.rr(ctx, 12, 12, 8, 22, 2, '#b91c1c', '#7f1d1d', 1.8)
        this.rr(ctx, 8, 10, 16, 7, 3, '#f8fafc', '#7f1d1d', 1.8)
        // Main aerodynamic body + white nose bumper
        this.rr(ctx, 14, 22, 58, 20, 8, '#ef4444', '#7f1d1d', 2)
        this.rr(ctx, 56, 26, 22, 14, 6, '#f8fafc', '#475569', 2)
        this.rr(ctx, 36, 28, 30, 5, 2, '#facc15')
        // Seat & steering column
        this.rr(ctx, 26, 16, 18, 14, 5, '#1e293b', '#0f172a', 1.5)
        this.rr(ctx, 48, 18, 6, 12, 2, '#334155', '#0f172a', 1.5)
        // Racing tires
        this.rr(ctx, 14, 32, 18, 18, 9, '#18181b', '#09090b', 2)
        this.rr(ctx, 19, 37, 8, 8, 4, '#94a3b8')
        this.rr(ctx, 56, 34, 16, 16, 8, '#18181b', '#09090b', 2)
        this.rr(ctx, 60, 38, 8, 8, 4, '#94a3b8')
        ctx.restore()
      })
    }
    drawSideKart(true)
    drawSideKart(false)

    // Parked Go-Kart Pit Platform (104x76 @2x)
    this.makeCanvas('gokart-pit', 104, 76, (ctx) => {
      this.rr(ctx, 4, 8, 96, 62, 10, '#1e293b', '#475569', 2)
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 8; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#f8fafc' : '#0f172a'
          ctx.fillRect(10 + c * 10.5, 14 + r * 8, 10.5, 8)
        }
      }
      // Mini parked side kart inside pit
      this.rr(ctx, 22, 42, 14, 16, 7, '#18181b', '#09090b', 2)
      this.rr(ctx, 66, 44, 14, 14, 7, '#18181b', '#09090b', 2)
      this.rr(ctx, 20, 32, 60, 18, 7, '#ef4444', '#7f1d1d', 2)
      this.rr(ctx, 60, 35, 22, 13, 5, '#f8fafc', '#475569', 1.8)
      this.rr(ctx, 16, 22, 12, 12, 3, '#b91c1c', '#7f1d1d', 1.5)
      this.rr(ctx, 36, 26, 16, 12, 4, '#1e293b')
      this.rr(ctx, 36, 38, 28, 4, 2, '#facc15')
    })
  }

  private createCharacterSprites() {
    const data = (this.scene.settings.data as { avatar?: string } | undefined) || {}
    ensureAvatarLoaded(this, data.avatar || 'char1')
    ensureAvatarLoaded(this, 'char1')
  }

  private createAnimations() {
    if (!this.anims.exists('arcade-glow')) {
      this.anims.create({
        key: 'arcade-glow',
        frames: [
          { key: 'furniture-arcade-0', duration: 550 },
          { key: 'furniture-arcade-1', duration: 550 },
        ],
        repeat: -1,
      })
    }

    if (!this.anims.exists('karaoke-glow')) {
      this.anims.create({
        key: 'karaoke-glow',
        frames: [
          { key: 'furniture-karaoke-stage-0', duration: 450 },
          { key: 'furniture-karaoke-stage-1', duration: 450 },
        ],
        repeat: -1,
      })
    }
  }
}
