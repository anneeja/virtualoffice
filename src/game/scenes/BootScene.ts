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

    // Cinema Velvet Carpet Floor (64x64 @2x)
    this.makeCanvas('tile-cinema', 64, 64, (ctx) => {
      ctx.fillStyle = '#190b18'
      ctx.fillRect(0, 0, 64, 64)
      ctx.fillStyle = '#261024'
      ctx.fillRect(0, 0, 32, 32)
      ctx.fillRect(32, 32, 32, 32)
      ctx.fillStyle = 'rgba(244, 63, 94, 0.14)'
      ctx.beginPath()
      ctx.moveTo(32, 8)
      ctx.lineTo(54, 32)
      ctx.lineTo(32, 56)
      ctx.lineTo(10, 32)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.18)'
      ctx.lineWidth = 1.2
      ctx.strokeRect(1, 1, 62, 62)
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

    // Warm Glowing Floor Lamp (2 animated frames @2x)
    for (let f = 0; f < 2; f++) {
      const key = f === 0 ? 'furniture-lamp' : 'furniture-lamp-1'
      this.makeCanvas(key, 64, 88, (ctx) => {
        const glow = ctx.createRadialGradient(32, 30, 4, 32, 30, f === 0 ? 29 : 33)
        glow.addColorStop(0, f === 0 ? 'rgba(253, 224, 71, 0.45)' : 'rgba(253, 224, 71, 0.62)')
        glow.addColorStop(1, 'rgba(253, 224, 71, 0)')
        ctx.fillStyle = glow
        ctx.fillRect(0, 0, 64, 88)

        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)'
        ctx.beginPath()
        ctx.ellipse(32, 76, 13, 5, 0, 0, Math.PI * 2)
        ctx.fill()
        this.rr(ctx, 21, 70, 22, 8, 4, '#475569', '#1e293b', 2)
        this.rr(ctx, 29.5, 34, 5, 38, 2, '#94a3b8', '#1e293b', 1.6)

        ctx.beginPath()
        ctx.moveTo(19, 12)
        ctx.lineTo(45, 12)
        ctx.lineTo(52, 36)
        ctx.lineTo(12, 36)
        ctx.closePath()
        const shadeGrad = ctx.createLinearGradient(0, 12, 0, 36)
        shadeGrad.addColorStop(0, f === 0 ? '#fef9c3' : '#ffffff')
        shadeGrad.addColorStop(1, f === 0 ? '#f59e0b' : '#fbbf24')
        ctx.fillStyle = shadeGrad
        ctx.fill()
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 2.2
        ctx.stroke()

        // Crisp highlight band on shade
        ctx.fillStyle = 'rgba(255,255,255,0.55)'
        ctx.fillRect(21, 16, 5, 16)
      })
    }

    // Cozy Anime Office Cat Bed (2 breathing frames @2x)
    for (let f = 0; f < 2; f++) {
      const key = f === 0 ? 'furniture-cat' : 'furniture-cat-1'
      this.makeCanvas(key, 72, 64, (ctx) => {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.24)'
        ctx.beginPath()
        ctx.ellipse(36, 37, 28, 22, 0, 0, Math.PI * 2)
        ctx.fill()
        // Plush anime cushion bed
        ctx.beginPath()
        ctx.ellipse(36, 34, 26, 20, 0, 0, Math.PI * 2)
        ctx.fillStyle = '#f43f5e'
        ctx.fill()
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 2.2
        ctx.stroke()
        ctx.beginPath()
        ctx.ellipse(36, 34, 20, 14, 0, 0, Math.PI * 2)
        ctx.fillStyle = '#ffe4e6'
        ctx.fill()

        const dy = f === 1 ? -1.2 : 0
        // Curled tabby body + tail flick
        ctx.beginPath()
        ctx.ellipse(34, 35 + dy * 0.6, 14, 10 + (f === 1 ? 0.8 : 0), 0.1, 0, Math.PI * 2)
        ctx.fillStyle = '#f59e0b'
        ctx.fill()
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 2
        ctx.stroke()

        // Cute tail curving smoothly
        ctx.beginPath()
        ctx.arc(24, 38 + (f === 1 ? -2 : 0), 5, Math.PI * 0.4, Math.PI * 1.7)
        ctx.strokeStyle = '#d97706'
        ctx.lineWidth = 4.5
        ctx.lineCap = 'round'
        ctx.stroke()

        // Head + ears + sleepy anime eyes
        ctx.beginPath()
        ctx.arc(43, 30 + dy, 8.5, 0, Math.PI * 2)
        ctx.fillStyle = '#fbbf24'
        ctx.fill()
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 2
        ctx.stroke()

        ctx.fillStyle = '#f59e0b'
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 1.8
        for (const [ex1, ex2, ex3] of [
          [37, 39, 43],
          [45, 49, 51],
        ]) {
          ctx.beginPath()
          ctx.moveTo(ex1, 24 + dy)
          ctx.lineTo(ex2, 16.5 + dy)
          ctx.lineTo(ex3, 23 + dy)
          ctx.closePath()
          ctx.fill()
          ctx.stroke()
        }

        // Closed sleepy eyes + blush
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.moveTo(39, 30 + dy)
        ctx.lineTo(42, 31 + dy)
        ctx.moveTo(45, 31 + dy)
        ctx.lineTo(48, 30 + dy)
        ctx.stroke()
        ctx.fillStyle = '#fb7185'
        ctx.fillRect(38, 32 + dy, 3, 2)
        ctx.fillRect(46, 32 + dy, 3, 2)
      })
    }

    // Water Cooler (2 bubbling frames @2x)
    for (let f = 0; f < 2; f++) {
      const key = f === 0 ? 'furniture-cooler' : 'furniture-cooler-1'
      this.makeCanvas(key, 64, 92, (ctx) => {
        this.rr(ctx, 10, 66, 46, 18, 6, 'rgba(15, 23, 42, 0.22)')
        this.rr(ctx, 10, 36, 44, 46, 8, '#f8fafc', '#1e293b', 2.2)
        this.rr(ctx, 14, 40, 36, 18, 5, '#e2e8f0')
        const jugGrad = ctx.createLinearGradient(14, 6, 48, 36)
        jugGrad.addColorStop(0, '#bae6fd')
        jugGrad.addColorStop(1, '#0284c7')
        this.rr(ctx, 14, 6, 36, 32, 10, jugGrad, '#1e293b', 2.2)
        this.rr(ctx, 19, 11, 6, 20, 3, 'rgba(255,255,255,0.55)')

        // Rising animated water bubbles
        ctx.fillStyle = 'rgba(255,255,255,0.85)'
        const by1 = f === 0 ? 27 : 18
        const by2 = f === 0 ? 19 : 12
        ctx.beginPath()
        ctx.arc(33, by1, 2.5, 0, Math.PI * 2)
        ctx.arc(40, by2, 1.8, 0, Math.PI * 2)
        ctx.fill()

        this.rr(ctx, 18, 52, 9, 10, 3, '#ef4444', '#1e293b', 1.5)
        this.rr(ctx, 36, 52, 9, 10, 3, '#3b82f6', '#1e293b', 1.5)
      })
    }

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

    // Anime Cinema Screen & Velvet Curtains (260x132 @2x -> 130x66)
    for (let f = 0; f < 2; f++) {
      this.makeCanvas(`furniture-cinema-screen-${f}`, 260, 132, (ctx) => {
        this.rr(ctx, 8, 92, 244, 34, 10, 'rgba(15, 23, 42, 0.35)')
        // Stage / Speaker ledge
        const ledgeGrad = ctx.createLinearGradient(0, 82, 0, 122)
        ledgeGrad.addColorStop(0, '#3b0764')
        ledgeGrad.addColorStop(1, '#1e1b4b')
        this.rr(ctx, 12, 82, 236, 38, 8, ledgeGrad, '#fbbf24', 2)

        // Outer Cinema Frame & Red Velvet Side Curtains
        this.rr(ctx, 18, 6, 224, 86, 10, '#090d16', '#f43f5e', 2.5)
        this.rr(ctx, 20, 8, 16, 82, 5, '#be123c', '#881337', 1.5)
        this.rr(ctx, 224, 8, 16, 82, 5, '#be123c', '#881337', 1.5)

        // Glowing Widescreen Projection Display
        const scrGrad = ctx.createLinearGradient(38, 12, 222, 84)
        scrGrad.addColorStop(0, f === 0 ? '#1e1b4b' : '#311042')
        scrGrad.addColorStop(0.5, '#0f172a')
        scrGrad.addColorStop(1, f === 0 ? '#4c0519' : '#1e293b')
        this.rr(ctx, 40, 12, 180, 74, 5, scrGrad, '#38bdf8', 1.5)

        // Play emblem & subtle starry film scene
        ctx.fillStyle = f === 0 ? 'rgba(244, 63, 94, 0.85)' : 'rgba(251, 191, 36, 0.9)'
        ctx.beginPath()
        ctx.arc(130, 48, 16, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.moveTo(125, 40)
        ctx.lineTo(140, 48)
        ctx.lineTo(125, 56)
        ctx.closePath()
        ctx.fill()

        // Floor projector spotlight glow
        const beam = ctx.createRadialGradient(130, 104, 6, 130, 104, 64)
        beam.addColorStop(0, f === 0 ? 'rgba(244, 63, 94, 0.35)' : 'rgba(251, 191, 36, 0.32)')
        beam.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = beam
        ctx.fillRect(46, 84, 168, 38)
      })
    }

    // Cinema Popcorn & Drinks Counter (76x84 @2x -> 38x42)
    this.makeCanvas('furniture-popcorn-cart', 76, 84, (ctx) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)'
      ctx.beginPath()
      ctx.ellipse(38, 74, 24, 7, 0, 0, Math.PI * 2)
      ctx.fill()
      // Red striped cart base
      this.rr(ctx, 14, 42, 48, 32, 6, '#e11d48', '#1e293b', 2)
      this.rr(ctx, 22, 44, 8, 28, 2, '#f8fafc')
      this.rr(ctx, 46, 44, 8, 28, 2, '#f8fafc')
      // Glass popcorn case
      this.rr(ctx, 16, 14, 44, 30, 5, '#fef9c3', '#f59e0b', 2)
      // Golden popcorn kernels inside
      const dots = [
        [26, 36], [34, 34], [42, 37], [50, 35],
        [30, 29], [38, 28], [46, 30], [34, 23],
      ]
      for (const [px, py] of dots) {
        ctx.beginPath()
        ctx.arc(px, py, 4, 0, Math.PI * 2)
        ctx.fillStyle = '#fde047'
        ctx.fill()
        ctx.strokeStyle = '#ca8a04'
        ctx.lineWidth = 1
        ctx.stroke()
      }
      // Roof canopy
      this.rr(ctx, 12, 8, 52, 9, 4, '#fbbf24', '#1e293b', 1.8)
    })

    // 1. Anime Christmas Tree (2 twinkling frames @2x)
    for (let f = 0; f < 2; f++) {
      const key = f === 0 ? 'furniture-xmas-tree' : 'furniture-xmas-tree-1'
      this.makeCanvas(key, 104, 128, (ctx) => {
        ctx.fillStyle = 'rgba(15,23,42,0.28)'
        ctx.beginPath()
        ctx.ellipse(52, 114, 34, 10, 0, 0, Math.PI * 2)
        ctx.fill()
        // Trunk & velvet skirt
        this.rr(ctx, 43, 94, 18, 20, 4, '#92400e', '#1e293b', 2.2)
        ctx.fillStyle = '#dc2626'
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.ellipse(52, 110, 26, 7, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()

        // Anime cel-shaded pine boughs with crisp dark ink outline
        const tiers = [
          { y: 97, w: 42, h: 35, c: '#15803d', hi: '#22c55e' },
          { y: 74, w: 34, h: 32, c: '#16a34a', hi: '#4ade80' },
          { y: 53, w: 26, h: 28, c: '#16a34a', hi: '#4ade80' },
          { y: 34, w: 18, h: 23, c: '#22c55e', hi: '#86efac' },
        ]
        for (const t of tiers) {
          ctx.beginPath()
          ctx.moveTo(52, t.y - t.h)
          ctx.quadraticCurveTo(52 - t.w * 0.4, t.y - t.h * 0.25, 52 - t.w, t.y)
          ctx.quadraticCurveTo(52, t.y + 5, 52 + t.w, t.y)
          ctx.quadraticCurveTo(52 + t.w * 0.4, t.y - t.h * 0.25, 52, t.y - t.h)
          ctx.closePath()
          ctx.fillStyle = t.c
          ctx.fill()
          ctx.strokeStyle = '#1e293b'
          ctx.lineWidth = 2.2
          ctx.stroke()

          // Glossy left highlight
          ctx.beginPath()
          ctx.moveTo(52, t.y - t.h + 3)
          ctx.lineTo(52 - t.w * 0.45, t.y - 4)
          ctx.lineTo(52 - 3, t.y - 4)
          ctx.closePath()
          ctx.fillStyle = t.hi
          ctx.globalAlpha = 0.45
          ctx.fill()
          ctx.globalAlpha = 1
        }

        // Twinkling ornaments & fairy lights
        const bulbs: [number, number, string, number][] = [
          [34, 86, '#f43f5e', 0],
          [68, 88, '#facc15', 1],
          [52, 83, '#38bdf8', 0],
          [39, 65, '#facc15', 1],
          [64, 67, '#ec4899', 0],
          [47, 46, '#38bdf8', 1],
          [59, 44, '#f43f5e', 0],
        ]
        for (const [bx, by, bc, phase] of bulbs) {
          const lit = phase === f
          if (lit) {
            ctx.fillStyle = bc
            ctx.globalAlpha = 0.38
            ctx.beginPath()
            ctx.arc(bx, by, 7, 0, Math.PI * 2)
            ctx.fill()
            ctx.globalAlpha = 1
          }
          ctx.fillStyle = bc
          ctx.strokeStyle = '#1e293b'
          ctx.lineWidth = 1.4
          ctx.beginPath()
          ctx.arc(bx, by, 4, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
          ctx.fillStyle = '#ffffff'
          ctx.beginPath()
          ctx.arc(bx - 1.2, by - 1.2, 1.3, 0, Math.PI * 2)
          ctx.fill()
        }

        // Glowing Gold Star Topper
        const starGlow = ctx.createRadialGradient(52, 11, 2, 52, 11, f === 0 ? 11 : 15)
        starGlow.addColorStop(0, 'rgba(253, 224, 71, 0.9)')
        starGlow.addColorStop(1, 'rgba(253, 224, 71, 0)')
        ctx.fillStyle = starGlow
        ctx.beginPath()
        ctx.arc(52, 11, 15, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#fde047'
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 1.8
        ctx.beginPath()
        ctx.arc(52, 11, 6, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = '#fef9c3'
        ctx.fillRect(50.5, 2, 3, 18)
        ctx.fillRect(43, 9.5, 18, 3)
      })
    }

    // 2. Kawaii Anime Snowman (2 cheerful frames @2x)
    for (let f = 0; f < 2; f++) {
      const key = f === 0 ? 'furniture-snowman' : 'furniture-snowman-1'
      this.makeCanvas(key, 76, 96, (ctx) => {
        ctx.fillStyle = 'rgba(15,23,42,0.22)'
        ctx.beginPath()
        ctx.ellipse(38, 86, 22, 7, 0, 0, Math.PI * 2)
        ctx.fill()
        // Expressive twig arms (waving in frame 1!)
        ctx.strokeStyle = '#78350f'
        ctx.lineWidth = 3.2
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(20, 54)
        ctx.lineTo(8, f === 1 ? 37 : 43)
        ctx.moveTo(56, 54)
        ctx.lineTo(68, f === 1 ? 45 : 38)
        ctx.stroke()

        // Snow body & head with anime cel shadow & dark ink outline
        for (const [cy, cr] of [
          [66, 19],
          [37, 14.5],
        ]) {
          ctx.fillStyle = '#ffffff'
          ctx.strokeStyle = '#1e293b'
          ctx.lineWidth = 2.2
          ctx.beginPath()
          ctx.arc(38, cy, cr, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()

          ctx.fillStyle = '#bae6fd'
          ctx.beginPath()
          ctx.arc(38, cy, cr - 1.5, 0.15 * Math.PI, 0.85 * Math.PI)
          ctx.fill()
        }

        // Striped Knit Scarf
        this.rr(ctx, 24, 47, 28, 7, 3.5, '#ef4444', '#1e293b', 1.8)
        this.rr(ctx, 43, 50, 7, 15, 3, '#dc2626', '#1e293b', 1.8)
        ctx.fillStyle = '#fef08a'
        ctx.fillRect(29, 48, 4, 5)
        ctx.fillRect(39, 48, 4, 5)

        // Jaunty Hat
        this.rr(ctx, 23, 21, 30, 5, 2.5, '#334155', '#1e293b', 1.8)
        this.rr(ctx, 28, 7, 20, 15, 3, '#1e293b', '#0f172a', 1.8)
        ctx.fillStyle = '#ef4444'
        ctx.fillRect(29, 17.5, 18, 3)

        // Rosy blush + blinking/smiling eyes + carrot nose
        ctx.fillStyle = '#fb7185'
        ctx.beginPath()
        ctx.ellipse(29, 40, 2.8, 1.6, 0, 0, Math.PI * 2)
        ctx.ellipse(47, 40, 2.8, 1.6, 0, 0, Math.PI * 2)
        ctx.fill()

        if (f === 1) {
          ctx.strokeStyle = '#1e293b'
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(33, 36, 2.3, Math.PI, 0)
          ctx.stroke()
          ctx.beginPath()
          ctx.arc(43, 36, 2.3, Math.PI, 0)
          ctx.stroke()
        } else {
          ctx.fillStyle = '#1e293b'
          ctx.beginPath()
          ctx.arc(33, 35, 2.2, 0, Math.PI * 2)
          ctx.arc(43, 35, 2.2, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(32, 33.8, 1.2, 1.2)
          ctx.fillRect(42, 33.8, 1.2, 1.2)
        }

        ctx.fillStyle = '#1e293b'
        ctx.beginPath()
        ctx.arc(38, 62, 2.2, 0, Math.PI * 2)
        ctx.arc(38, 71, 2.2, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = '#f97316'
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.moveTo(38, 37)
        ctx.lineTo(48, 40)
        ctx.lineTo(38, 42.5)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
      })
    }

    // 3. Festive Gift Pile (Anime cel-shaded bows @2x)
    this.makeCanvas('furniture-gifts', 88, 76, (ctx) => {
      ctx.fillStyle = 'rgba(15,23,42,0.24)'
      ctx.beginPath()
      ctx.ellipse(44, 65, 34, 8, 0, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 10, 30, 38, 34, 6, '#ef4444', '#1e293b', 2.2)
      ctx.fillStyle = '#facc15'
      ctx.fillRect(26, 31, 6, 32)
      ctx.fillRect(11, 44, 36, 6)
      this.rr(ctx, 44, 36, 34, 28, 6, '#22c55e', '#1e293b', 2.2)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(58, 37, 6, 26)
      ctx.fillRect(45, 47, 32, 5)
      this.rr(ctx, 28, 12, 28, 24, 6, '#3b82f6', '#1e293b', 2.2)
      ctx.fillStyle = '#f43f5e'
      ctx.fillRect(40, 13, 4, 22)
      ctx.fillRect(29, 22, 26, 4)
      // Cute dual-loop anime ribbon bow
      ctx.fillStyle = '#fde047'
      ctx.strokeStyle = '#1e293b'
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.ellipse(37, 10, 5.5, 3.5, -0.35, 0, Math.PI * 2)
      ctx.ellipse(47, 10, 5.5, 3.5, 0.35, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    })

    // 4. Cozy Animated Brick Fireplace with Flickering Flames & Stockings (3 frames @2x)
    for (let f = 0; f < 3; f++) {
      const key = f === 0 ? 'furniture-fireplace' : `furniture-fireplace-${f}`
      this.makeCanvas(key, 148, 108, (ctx) => {
        // Warm floor hearth light spill pulsing with flame
        const hearthGlow = ctx.createRadialGradient(74, 86, 6, 74, 86, f === 1 ? 66 : 56)
        hearthGlow.addColorStop(0, f === 1 ? 'rgba(251, 146, 60, 0.48)' : 'rgba(249, 115, 22, 0.34)')
        hearthGlow.addColorStop(1, 'rgba(249, 115, 22, 0)')
        ctx.fillStyle = hearthGlow
        ctx.fillRect(6, 38, 136, 70)

        // Hearth stone base + brick chimney
        this.rr(ctx, 10, 86, 128, 18, 5, '#64748b', '#1e293b', 2.2)
        this.rr(ctx, 16, 16, 116, 74, 7, '#b91c1c', '#1e293b', 2.2)
        // Brick accent lines
        ctx.fillStyle = '#991b1b'
        ctx.fillRect(20, 28, 20, 7)
        ctx.fillRect(108, 28, 20, 7)
        ctx.fillRect(22, 54, 16, 7)
        ctx.fillRect(110, 54, 16, 7)
        ctx.fillRect(20, 70, 18, 7)
        ctx.fillRect(110, 70, 18, 7)

        // Oak Mantle & Candle/Holly decor on top
        this.rr(ctx, 8, 8, 132, 16, 6, '#92400e', '#1e293b', 2.2)
        ctx.fillStyle = 'rgba(255,255,255,0.22)'
        ctx.fillRect(14, 10, 120, 3)

        // Firebox opening
        this.rr(ctx, 42, 38, 64, 50, 10, '#0f172a', '#1e293b', 2)
        // Crossed firewood logs
        this.rr(ctx, 48, 76, 52, 8, 4, '#78350f', '#451a03', 1.5)

        // 3-frame dancing multi-tongue flames!
        const sway = f === 0 ? -3 : f === 1 ? 3 : 0
        const tall = f === 1 ? 5 : f === 2 ? 2 : 0
        const drawTongue = (x: number, baseW: number, h: number, color: string) => {
          ctx.beginPath()
          ctx.moveTo(x - baseW, 80)
          ctx.quadraticCurveTo(x - baseW * 0.7, 80 - h * 0.6, x + sway * 0.7, 80 - h)
          ctx.quadraticCurveTo(x + baseW * 0.7, 80 - h * 0.6, x + baseW, 80)
          ctx.closePath()
          ctx.fillStyle = color
          ctx.fill()
        }
        drawTongue(62, 13, 28 + tall, '#ea580c')
        drawTongue(86, 13, 26 + (f === 2 ? 5 : 1), '#ea580c')
        drawTongue(74 + sway * 0.4, 19, 36 + tall, '#f97316')
        drawTongue(74 + sway * 0.6, 12, 26 + tall * 0.7, '#fde047')
        drawTongue(74 + sway * 0.3, 6, 15 + (f === 0 ? 3 : 1), '#fffbeb')

        // Hanging knitted stockings
        this.rr(ctx, 21, 22, 13, 23, 5, '#ef4444', '#1e293b', 1.8)
        this.rr(ctx, 21, 22, 13, 7, 3, '#f8fafc', '#1e293b', 1.5)
        this.rr(ctx, 114, 22, 13, 23, 5, '#22c55e', '#1e293b', 1.8)
        this.rr(ctx, 114, 22, 13, 7, 3, '#f8fafc', '#1e293b', 1.5)
      })
    }

    // 5. Holiday Wreath Stand (Anime cel-shaded @2x)
    this.makeCanvas('furniture-wreath-sign', 84, 96, (ctx) => {
      ctx.fillStyle = 'rgba(15,23,42,0.22)'
      ctx.beginPath()
      ctx.ellipse(42, 86, 24, 6, 0, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 38, 46, 8, 40, 3, '#92400e', '#1e293b', 2)
      this.rr(ctx, 24, 81, 36, 7, 3.5, '#b91c1c', '#1e293b', 2)
      ctx.strokeStyle = '#1e293b'
      ctx.lineWidth = 15
      ctx.beginPath()
      ctx.arc(42, 32, 20, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = '#15803d'
      ctx.lineWidth = 11
      ctx.beginPath()
      ctx.arc(42, 32, 20, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = '#22c55e'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.arc(42, 32, 20, 0, Math.PI * 2)
      ctx.stroke()
      this.rr(ctx, 30, 48, 24, 9, 4, '#ef4444', '#1e293b', 1.8)
      ctx.fillStyle = '#fde047'
      ctx.strokeStyle = '#1e293b'
      ctx.lineWidth = 1.3
      for (const [bx, by] of [
        [26, 24],
        [58, 24],
        [42, 12],
      ]) {
        ctx.beginPath()
        ctx.arc(bx, by, 3.8, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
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

    // 9. Spinning Anime Disco Light Stand (3 frames @2x)
    for (let f = 0; f < 3; f++) {
      const key = f === 0 ? 'furniture-disco-ball' : `furniture-disco-ball-${f}`
      this.makeCanvas(key, 76, 96, (ctx) => {
        const spotColors = [
          ['rgba(232, 121, 249, 0.58)', 'rgba(56, 189, 248, 0.25)'],
          ['rgba(56, 189, 248, 0.58)', 'rgba(250, 204, 21, 0.25)'],
          ['rgba(250, 204, 21, 0.58)', 'rgba(244, 114, 182, 0.25)'],
        ][f]
        const glow = ctx.createRadialGradient(38, 66, 4, 38, 66, 36)
        glow.addColorStop(0, spotColors[0])
        glow.addColorStop(0.6, spotColors[1])
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(38, 66, 36, 0, Math.PI * 2)
        ctx.fill()

        this.rr(ctx, 35, 36, 6, 44, 2, '#94a3b8', '#1e293b', 1.8)
        this.rr(ctx, 22, 76, 32, 8, 4, '#334155', '#1e293b', 2)

        // Faceted disco sphere with ink outline
        ctx.fillStyle = '#e2e8f0'
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 2.2
        ctx.beginPath()
        ctx.arc(38, 24, 18, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()

        // Shifting glowing facets
        const tiles: [number, number, string][] = [
          [26 + f * 3, 18, '#38bdf8'],
          [34 + ((f + 1) % 3) * 3, 25, '#f472b6'],
          [40 - f * 2, 14, '#fde047'],
          [29, 28 - f * 2, '#a855f7'],
        ]
        for (const [tx, ty, tc] of tiles) {
          ctx.fillStyle = tc
          ctx.fillRect(tx, ty, 6, 6)
        }
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(32, 16, 3, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    // 10. Office Printer Station (84x80 @2x)
    this.makeCanvas('furniture-printer', 84, 80, (ctx) => {
      ctx.fillStyle = 'rgba(15,23,42,0.2)'
      ctx.beginPath()
      ctx.ellipse(42, 72, 30, 7, 0, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 14, 22, 56, 48, 8, '#cbd5e1', '#1e293b', 2.2)
      this.rr(ctx, 22, 12, 40, 14, 3, '#f8fafc', '#1e293b', 1.8)
      this.rr(ctx, 22, 44, 40, 18, 4, '#334155')
      this.rr(ctx, 28, 48, 28, 12, 2, '#f8fafc', '#94a3b8', 1.2)
      ctx.fillStyle = '#22c55e'
      ctx.beginPath()
      ctx.arc(60, 32, 3, 0, Math.PI * 2)
      ctx.fill()
    })

    // 11. Round Coffee Table (88x84 @2x)
    this.makeCanvas('furniture-coffee-table', 88, 84, (ctx) => {
      ctx.fillStyle = 'rgba(15,23,42,0.22)'
      ctx.beginPath()
      ctx.ellipse(44, 68, 34, 10, 0, 0, Math.PI * 2)
      ctx.fill()
      this.rr(ctx, 40, 44, 8, 24, 3, '#475569', '#1e293b', 1.8)
      ctx.fillStyle = '#d97706'
      ctx.beginPath()
      ctx.ellipse(44, 34, 34, 24, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#1e293b'
      ctx.lineWidth = 2.4
      ctx.stroke()
      ctx.fillStyle = '#fbbf24'
      ctx.beginPath()
      ctx.ellipse(44, 31, 24, 14, 0, 0, Math.PI * 2)
      ctx.globalAlpha = 0.25
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.fillStyle = '#f8fafc'
      ctx.strokeStyle = '#1e293b'
      ctx.lineWidth = 1.4
      for (const [cx, cy] of [
        [32, 32],
        [54, 36],
      ]) {
        ctx.beginPath()
        ctx.arc(cx, cy, 6, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = '#78350f'
        ctx.beginPath()
        ctx.arc(cx, cy, 3.8, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#f8fafc'
      }
    })

    // 12. Snack & Boba Cart (Anime kawaii cel-shaded @2x)
    this.makeCanvas('furniture-snack-bar', 116, 88, (ctx) => {
      this.rr(ctx, 12, 22, 92, 56, 8, '#fbcfe8', '#1e293b', 2.2)
      this.rr(ctx, 18, 28, 80, 26, 6, '#fff1f2', '#f472b6', 1.5)
      for (const [dx, dc] of [
        [36, '#f43f5e'],
        [58, '#fb923c'],
        [80, '#a855f7'],
      ] as [number, string][]) {
        ctx.fillStyle = dc
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.arc(dx, 41, 8.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(dx - 2.5, 38, 2, 0, Math.PI * 2)
        ctx.fill()
      }
      this.rr(ctx, 20, 58, 76, 12, 4, '#f472b6', '#be185d', 1.5)
    })

    // 13. Cozy Beanbag Cushion (72x72 @2x)
    this.makeCanvas('furniture-beanbag', 72, 72, (ctx) => {
      ctx.fillStyle = 'rgba(15,23,42,0.22)'
      ctx.beginPath()
      ctx.ellipse(36, 56, 28, 12, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#9333ea'
      ctx.strokeStyle = '#1e293b'
      ctx.lineWidth = 2.4
      ctx.beginPath()
      ctx.arc(36, 36, 25, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#c084fc'
      ctx.beginPath()
      ctx.ellipse(32, 30, 13, 9, -0.3, 0, Math.PI * 2)
      ctx.fill()
    })

    // 14. Anime Sakura Bonsai Tree (2 swaying frames @2x)
    for (let f = 0; f < 2; f++) {
      const key = f === 0 ? 'furniture-sakura-tree' : 'furniture-sakura-tree-1'
      this.makeCanvas(key, 104, 120, (ctx) => {
        ctx.fillStyle = 'rgba(15,23,42,0.24)'
        ctx.beginPath()
        ctx.ellipse(52, 106, 28, 9, 0, 0, Math.PI * 2)
        ctx.fill()
        this.rr(ctx, 36, 80, 32, 26, 6, '#f8fafc', '#1e293b', 2.2)
        this.rr(ctx, 41, 86, 22, 4, 2, '#f472b6')
        this.rr(ctx, 46, 52, 12, 32, 4, '#78350f', '#1e293b', 2)

        const sway = f === 1 ? 2 : 0
        const blooms: [number, number, number, string][] = [
          [34 + sway, 46, 18, '#f472b6'],
          [70 + sway, 46, 18, '#ec4899'],
          [52 + sway * 0.5, 36, 24, '#f9a8d4'],
          [52 + sway, 24, 16, '#fbcfe8'],
        ]
        for (const [cx, cy, cr, cc] of blooms) {
          ctx.fillStyle = cc
          ctx.strokeStyle = '#1e293b'
          ctx.lineWidth = 2.2
          ctx.beginPath()
          ctx.arc(cx, cy, cr, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        }
        // Highlight petals
        ctx.fillStyle = '#fff1f2'
        ctx.beginPath()
        ctx.arc(46 + sway, 22, 4.5, 0, Math.PI * 2)
        ctx.arc(60 + sway, 33, 3.5, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    // 15. Lucky Bamboo Cluster (Anime cel-shaded @2x)
    this.makeCanvas('furniture-bamboo', 72, 96, (ctx) => {
      this.rr(ctx, 20, 60, 32, 26, 6, '#d97706', '#1e293b', 2.2)
      for (const bx of [26, 36, 46]) {
        this.rr(ctx, bx - 3, 18, 6, 44, 2, '#22c55e', '#1e293b', 1.8)
        ctx.fillStyle = '#15803d'
        ctx.fillRect(bx - 2, 33, 4, 2)
        ctx.fillRect(bx - 2, 47, 4, 2)
        ctx.fillStyle = '#4ade80'
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.ellipse(bx + 6, 22, 7.5, 3.2, -0.4, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
    })

    // 16. Golden Team Trophy (2 sparkling frames @2x)
    for (let f = 0; f < 2; f++) {
      const key = f === 0 ? 'furniture-trophy' : 'furniture-trophy-1'
      this.makeCanvas(key, 68, 88, (ctx) => {
        this.rr(ctx, 18, 64, 32, 16, 4, '#334155', '#1e293b', 2.2)
        this.rr(ctx, 30, 44, 8, 22, 2, '#eab308', '#1e293b', 1.8)
        ctx.strokeStyle = '#ca8a04'
        ctx.lineWidth = 3.5
        ctx.beginPath()
        ctx.arc(17, 26, 6, Math.PI * 0.5, Math.PI * 1.5)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(51, 26, 6, -Math.PI * 0.5, Math.PI * 0.5)
        ctx.stroke()

        ctx.fillStyle = '#facc15'
        ctx.beginPath()
        ctx.arc(34, 28, 16, 0, Math.PI)
        ctx.lineTo(18, 16)
        ctx.lineTo(50, 16)
        ctx.closePath()
        ctx.fill()
        ctx.strokeStyle = '#1e293b'
        ctx.lineWidth = 2.2
        ctx.stroke()
        ctx.fillStyle = '#fef9c3'
        ctx.fillRect(23, 19, 4, 14)

        // Alternating 4-point anime sparkle
        const spx = f === 0 ? 15 : 53
        const spy = f === 0 ? 13 : 16
        ctx.fillStyle = '#fef08a'
        ctx.fillRect(spx - 1, spy - 5, 2, 10)
        ctx.fillRect(spx - 5, spy - 1, 10, 2)
      })
    }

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

    if (!this.anims.exists('cinema-glow')) {
      this.anims.create({
        key: 'cinema-glow',
        frames: [
          { key: 'furniture-cinema-screen-0', duration: 600 },
          { key: 'furniture-cinema-screen-1', duration: 600 },
        ],
        repeat: -1,
      })
    }

    const animSpecs: Array<{ base: string; frames: string[]; duration: number }> = [
      {
        base: 'furniture-fireplace',
        frames: ['furniture-fireplace', 'furniture-fireplace-1', 'furniture-fireplace-2'],
        duration: 150,
      },
      {
        base: 'furniture-xmas-tree',
        frames: ['furniture-xmas-tree', 'furniture-xmas-tree-1'],
        duration: 520,
      },
      {
        base: 'furniture-snowman',
        frames: ['furniture-snowman', 'furniture-snowman-1'],
        duration: 680,
      },
      {
        base: 'furniture-disco-ball',
        frames: ['furniture-disco-ball', 'furniture-disco-ball-1', 'furniture-disco-ball-2'],
        duration: 240,
      },
      {
        base: 'furniture-cat',
        frames: ['furniture-cat', 'furniture-cat-1'],
        duration: 750,
      },
      {
        base: 'furniture-lamp',
        frames: ['furniture-lamp', 'furniture-lamp-1'],
        duration: 620,
      },
      {
        base: 'furniture-cooler',
        frames: ['furniture-cooler', 'furniture-cooler-1'],
        duration: 480,
      },
      {
        base: 'furniture-sakura-tree',
        frames: ['furniture-sakura-tree', 'furniture-sakura-tree-1'],
        duration: 800,
      },
      {
        base: 'furniture-trophy',
        frames: ['furniture-trophy', 'furniture-trophy-1'],
        duration: 500,
      },
    ]

    for (const spec of animSpecs) {
      const animKey = `anim-${spec.base}`
      if (!this.anims.exists(animKey)) {
        this.anims.create({
          key: animKey,
          frames: spec.frames.map((key) => ({ key, duration: spec.duration })),
          repeat: -1,
        })
      }
    }
  }
}
