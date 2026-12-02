import Phaser from 'phaser'
import { AVATAR_STYLES, drawCharacterToCanvas, type Direction } from '../pixelArt'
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
  }

  private createCharacterSprites() {
    const directions: Direction[] = ['down', 'left', 'right', 'up']

    for (const av of AVATAR_STYLES) {
      for (const dir of directions) {
        for (let f = 0; f < 3; f++) {
          this.makeCanvas(`${av.id}-${dir}-idle-${f}`, 64, 80, (ctx) => {
            drawCharacterToCanvas(ctx, av, dir, 'idle', f)
          })
        }
        for (let f = 0; f < 4; f++) {
          this.makeCanvas(`${av.id}-${dir}-walk-${f}`, 64, 80, (ctx) => {
            drawCharacterToCanvas(ctx, av, dir, 'walk', f)
          })
        }
      }
    }
  }

  private createAnimations() {
    const directions: Direction[] = ['down', 'left', 'right', 'up']

    for (const av of AVATAR_STYLES) {
      for (const dir of directions) {
        const idleKey = `${av.id}-idle-${dir}`
        if (!this.anims.exists(idleKey)) {
          this.anims.create({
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
        if (!this.anims.exists(walkKey)) {
          this.anims.create({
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
    }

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
  }
}
