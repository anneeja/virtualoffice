import Phaser from 'phaser'
import { AVATAR_STYLES, drawCharacterToCanvas, type Direction } from '../pixelArt'

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene')
  }

  preload() {
    this.createFloorTextures()
    this.createFurnitureTextures()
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
    // 1. Smooth Honey Oak Floor (64x64 @2x -> 32x32)
    this.makeCanvas('tile-wood', 64, 64, (ctx) => {
      ctx.fillStyle = '#e7d5b8'
      ctx.fillRect(0, 0, 64, 64)
      ctx.fillStyle = '#dfcaa7'
      ctx.fillRect(0, 16, 64, 16)
      ctx.fillRect(0, 48, 64, 16)

      // Soft plank lines
      ctx.fillStyle = 'rgba(161, 128, 88, 0.28)'
      ctx.fillRect(0, 15, 64, 1.5)
      ctx.fillRect(0, 31, 64, 1.5)
      ctx.fillRect(0, 47, 64, 1.5)
      ctx.fillRect(0, 63, 64, 1.5)

      ctx.fillRect(20, 0, 1.5, 16)
      ctx.fillRect(48, 16, 1.5, 16)
      ctx.fillRect(12, 32, 1.5, 16)
      ctx.fillRect(40, 48, 1.5, 16)

      // Subtle wood sheen
      ctx.fillStyle = 'rgba(255, 248, 235, 0.35)'
      ctx.fillRect(4, 6, 12, 1.5)
      ctx.fillRect(28, 22, 14, 1.5)
      ctx.fillRect(22, 38, 14, 1.5)
      ctx.fillRect(48, 54, 10, 1.5)
    })

    // 2. Boardroom Deep Indigo Woven Carpet (64x64 @2x)
    this.makeCanvas('tile-carpet', 64, 64, (ctx) => {
      ctx.fillStyle = '#273244'
      ctx.fillRect(0, 0, 64, 64)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.03)'
      ctx.fillRect(0, 0, 32, 32)
      ctx.fillRect(32, 32, 32, 32)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.08)'
      ctx.beginPath()
      ctx.arc(16, 16, 2, 0, Math.PI * 2)
      ctx.arc(48, 48, 2, 0, Math.PI * 2)
      ctx.fill()
    })

    // 3. Quiet Focus Area Sage Carpet (64x64 @2x)
    this.makeCanvas('tile-quiet', 64, 64, (ctx) => {
      ctx.fillStyle = '#1d3b38'
      ctx.fillRect(0, 0, 64, 64)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.03)'
      ctx.fillRect(0, 0, 32, 32)
      ctx.fillRect(32, 32, 32, 32)
      ctx.fillStyle = 'rgba(94, 234, 212, 0.08)'
      ctx.beginPath()
      ctx.arc(16, 16, 2, 0, Math.PI * 2)
      ctx.arc(48, 48, 2, 0, Math.PI * 2)
      ctx.fill()
    })

    // 4. Coffee Lounge Warm Stone Tile (64x64 @2x)
    this.makeCanvas('tile-lounge', 64, 64, (ctx) => {
      ctx.fillStyle = '#d8cbb8'
      ctx.fillRect(0, 0, 64, 64)
      ctx.fillStyle = '#cbbba4'
      ctx.fillRect(0, 0, 32, 32)
      ctx.fillRect(32, 32, 32, 32)
      ctx.strokeStyle = 'rgba(120, 100, 80, 0.15)'
      ctx.lineWidth = 1
      ctx.strokeRect(0.5, 0.5, 63, 63)
    })

    // 5. Cozy Woven Area Rug (340x240 @2x -> 170x120)
    this.makeCanvas('furniture-rug', 340, 240, (ctx) => {
      this.rr(ctx, 8, 8, 324, 224, 24, 'rgba(15, 23, 42, 0.16)')
      this.rr(ctx, 2, 2, 324, 224, 22, '#9a3412', '#7c2d12', 4)
      this.rr(ctx, 14, 14, 300, 200, 16, '#ea580c')
      this.rr(ctx, 26, 26, 276, 176, 12, '#ffedd5')
      this.rr(ctx, 38, 38, 252, 152, 10, '#c2410c')

      // Soft center diamond
      ctx.save()
      ctx.translate(164, 114)
      ctx.rotate(Math.PI / 4)
      this.rr(ctx, -28, -28, 56, 56, 8, '#fb923c')
      this.rr(ctx, -14, -14, 28, 28, 5, '#ffedd5')
      ctx.restore()
    })

    // 6. 2.5D Office Wall (64x64 @2x -> 32x32)
    this.makeCanvas('tile-wall', 64, 64, (ctx) => {
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(0, 0, 64, 64)
      // Top bevel cap
      const topGrad = ctx.createLinearGradient(0, 0, 0, 24)
      topGrad.addColorStop(0, '#475569')
      topGrad.addColorStop(1, '#334155')
      ctx.fillStyle = topGrad
      ctx.fillRect(0, 0, 64, 24)
      // Front trim
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(0, 24, 64, 34)
      ctx.fillStyle = '#64748b'
      ctx.fillRect(0, 56, 64, 4)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.5)'
      ctx.fillRect(31, 24, 2, 32)
    })

    // 7. Sleek Glass Partition (64x64 @2x -> 32x32)
    this.makeCanvas('tile-glass', 64, 64, (ctx) => {
      ctx.fillStyle = 'rgba(45, 212, 191, 0.22)'
      ctx.fillRect(0, 0, 64, 64)
      ctx.fillStyle = '#475569'
      ctx.fillRect(0, 0, 64, 8)
      ctx.fillRect(0, 56, 64, 8)
      ctx.fillStyle = '#94a3b8'
      ctx.fillRect(0, 2, 64, 2)
      // Soft diagonal glare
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

  private createFurnitureTextures() {
    // 1. Modern Office Desk with Monitor, Keyboard & Mug (144x112 @2x -> 72x56)
    this.makeCanvas('furniture-desk', 144, 112, (ctx) => {
      // Soft shadow
      this.rr(ctx, 8, 22, 130, 84, 12, 'rgba(15, 23, 42, 0.20)')
      // Legs
      this.rr(ctx, 10, 84, 12, 18, 4, '#475569')
      this.rr(ctx, 114, 84, 12, 18, 4, '#475569')
      // Desk surface
      const deskGrad = ctx.createLinearGradient(0, 16, 0, 92)
      deskGrad.addColorStop(0, '#ffffff')
      deskGrad.addColorStop(1, '#e2e8f0')
      this.rr(ctx, 4, 16, 128, 76, 10, deskGrad, '#94a3b8', 2.5)
      // Desk mat
      this.rr(ctx, 28, 52, 74, 28, 6, '#1e293b')
      // Curved Widescreen Monitor
      this.rr(ctx, 36, 6, 60, 38, 6, '#0f172a', '#334155', 2)
      const screenGrad = ctx.createLinearGradient(40, 10, 92, 40)
      screenGrad.addColorStop(0, '#0284c7')
      screenGrad.addColorStop(1, '#38bdf8')
      this.rr(ctx, 40, 10, 52, 28, 4, screenGrad)
      // UI hints on screen
      this.rr(ctx, 45, 14, 20, 4, 2, '#e0f2fe')
      this.rr(ctx, 45, 21, 30, 4, 2, '#6ee7b7')
      this.rr(ctx, 45, 28, 16, 4, 2, '#f9a8d4')
      // Monitor stand
      this.rr(ctx, 60, 44, 12, 8, 2, '#64748b')
      // Keyboard & Mouse
      this.rr(ctx, 34, 58, 42, 14, 4, '#cbd5e1', '#475569', 1.5)
      this.rr(ctx, 84, 60, 11, 15, 5, '#f8fafc', '#94a3b8', 1.5)
      // Coffee mug
      ctx.beginPath()
      ctx.arc(114, 40, 8, 0, Math.PI * 2)
      ctx.fillStyle = '#f97316'
      ctx.fill()
      ctx.strokeStyle = '#c2410c'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(114, 40, 5, 0, Math.PI * 2)
      ctx.fillStyle = '#451a03'
      ctx.fill()
    })

    // 2. Mahogany Conference Table (308x164 @2x -> 154x82)
    this.makeCanvas('furniture-conference-table', 308, 164, (ctx) => {
      this.rr(ctx, 10, 12, 290, 144, 24, 'rgba(15, 23, 42, 0.24)')
      const woodGrad = ctx.createLinearGradient(0, 0, 0, 148)
      woodGrad.addColorStop(0, '#85522d')
      woodGrad.addColorStop(1, '#5c371d')
      this.rr(ctx, 4, 4, 290, 144, 22, woodGrad, '#422612', 3)
      this.rr(ctx, 28, 24, 242, 104, 14, '#4d2e18', 'rgba(255,255,255,0.08)', 2)
      // Center speakerphone
      ctx.beginPath()
      ctx.arc(149, 76, 14, 0, Math.PI * 2)
      ctx.fillStyle = '#1e293b'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(149, 76, 3.5, 0, Math.PI * 2)
      ctx.fillStyle = '#22c55e'
      ctx.fill()
      // Laptops & notebooks
      this.rr(ctx, 50, 36, 34, 24, 4, '#cbd5e1', '#64748b', 1.5)
      this.rr(ctx, 54, 40, 26, 15, 2, '#38bdf8')
      this.rr(ctx, 206, 86, 30, 22, 3, '#fef08a', '#ca8a04', 1.5)
      this.rr(ctx, 64, 92, 26, 20, 3, '#ffffff', '#94a3b8', 1.5)
    })

    // 3. Ergonomic Swivel Chair (60x60 @2x -> 30x30)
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

    // 4. Lush Potted Plant (68x76 @2x -> 34x38)
    this.makeCanvas('furniture-plant', 68, 76, (ctx) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.20)'
      ctx.beginPath()
      ctx.ellipse(34, 64, 19, 8, 0, 0, Math.PI * 2)
      ctx.fill()

      // Terracotta pot
      this.rr(ctx, 18, 38, 32, 26, 7, '#b45309', '#78350f', 2)
      this.rr(ctx, 14, 34, 40, 10, 5, '#d97706', '#78350f', 2)

      // Smooth overlapping rounded leaves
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

    // 5. Water Cooler (64x92 @2x -> 32x46)
    this.makeCanvas('furniture-cooler', 64, 92, (ctx) => {
      this.rr(ctx, 10, 66, 46, 18, 6, 'rgba(15, 23, 42, 0.2)')
      this.rr(ctx, 10, 36, 44, 46, 8, '#f1f5f9', '#94a3b8', 2)
      // Jug
      const jugGrad = ctx.createLinearGradient(14, 6, 48, 36)
      jugGrad.addColorStop(0, '#7dd3fc')
      jugGrad.addColorStop(1, '#0284c7')
      this.rr(ctx, 14, 6, 36, 32, 10, jugGrad, '#0369a1', 2)
      this.rr(ctx, 19, 11, 7, 20, 3, 'rgba(255,255,255,0.45)')
      // Taps
      this.rr(ctx, 18, 50, 9, 11, 3, '#ef4444')
      this.rr(ctx, 36, 50, 9, 11, 3, '#3b82f6')
    })

    // 6. Whiteboard with Diagrams & Sticky Notes (188x84 @2x -> 94x42)
    this.makeCanvas('furniture-whiteboard', 188, 84, (ctx) => {
      this.rr(ctx, 6, 8, 178, 72, 8, 'rgba(15, 23, 42, 0.22)')
      this.rr(ctx, 2, 2, 178, 72, 8, '#475569', '#334155', 2)
      this.rr(ctx, 8, 8, 166, 60, 5, '#f8fafc')
      // Flowchart boxes
      this.rr(ctx, 18, 16, 36, 24, 5, '#dbeafe', '#3b82f6', 2)
      this.rr(ctx, 62, 26, 26, 4, 2, '#10b981')
      this.rr(ctx, 94, 16, 36, 24, 5, '#dcfce7', '#10b981', 2)
      // Sticky notes
      this.rr(ctx, 138, 14, 20, 20, 3, '#fde047')
      this.rr(ctx, 144, 38, 20, 20, 3, '#f472b6')
      // Tray
      this.rr(ctx, 30, 68, 120, 7, 3, '#94a3b8')
      this.rr(ctx, 44, 64, 16, 4, 2, '#ef4444')
      this.rr(ctx, 68, 64, 16, 4, 2, '#3b82f6')
    })

    // 7. Plush Velvet Lounge Sofa (164x76 @2x -> 82x38)
    this.makeCanvas('furniture-sofa', 164, 76, (ctx) => {
      this.rr(ctx, 8, 12, 152, 60, 16, 'rgba(15, 23, 42, 0.22)')
      this.rr(ctx, 2, 2, 154, 62, 14, '#5b21b6', '#3b0764', 2.5)
      this.rr(ctx, 16, 16, 60, 42, 10, '#7c3aed', '#6d28d9', 1.8)
      this.rr(ctx, 80, 16, 60, 42, 10, '#7c3aed', '#6d28d9', 1.8)
      // Pillows
      this.rr(ctx, 20, 20, 18, 18, 6, '#fbbf24', '#d97706', 1.5)
      this.rr(ctx, 118, 20, 18, 18, 6, '#f472b6', '#db2777', 1.5)
    })

    // 8. Espresso Coffee Bar Counter (148x92 @2x -> 74x46)
    this.makeCanvas('furniture-coffee-bar', 148, 92, (ctx) => {
      this.rr(ctx, 8, 16, 136, 72, 12, 'rgba(15, 23, 42, 0.22)')
      this.rr(ctx, 2, 12, 136, 68, 10, '#78350f', '#451a03', 2.5)
      this.rr(ctx, 6, 16, 128, 50, 8, '#92400e')
      // Espresso Machine
      this.rr(ctx, 16, 6, 44, 38, 7, '#334155', '#0f172a', 2)
      this.rr(ctx, 20, 12, 36, 12, 4, '#94a3b8')
      ctx.beginPath()
      ctx.arc(48, 18, 3, 0, Math.PI * 2)
      ctx.fillStyle = '#ef4444'
      ctx.fill()
      // Pastry Plate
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

    // 9. Wooden Bookshelf (132x76 @2x -> 66x38)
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

    // 10. Retro Arcade Cabinet (2 smooth animated frames: 84x108 @2x -> 42x54)
    for (let f = 0; f < 2; f++) {
      this.makeCanvas(`furniture-arcade-${f}`, 84, 108, (ctx) => {
        this.rr(ctx, 8, 18, 72, 84, 14, 'rgba(15, 23, 42, 0.30)')
        this.rr(ctx, 6, 8, 72, 88, 12, '#1e1b4b', '#0f172a', 2.5)
        this.rr(ctx, 10, 12, 64, 80, 10, '#312e81')
        // Marquee
        this.rr(ctx, 12, 12, 60, 16, 6, f === 0 ? '#ec4899' : '#f43f5e')
        this.rr(ctx, 20, 16, 44, 8, 4, '#fef08a')
        // CRT Screen
        this.rr(ctx, 14, 32, 56, 32, 6, '#090d16')
        this.rr(ctx, 18, 36, 48, 24, 4, f === 0 ? '#10b981' : '#0ea5e9')
        this.rr(ctx, 24 + f * 6, 44, 14, 6, 3, '#fde047')
        ctx.beginPath()
        ctx.arc(52, 48 - f * 4, 4, 0, Math.PI * 2)
        ctx.fillStyle = '#ef4444'
        ctx.fill()
        // Control Deck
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

    // 11. Interactive XO Board Game Table (116x100 @2x -> 58x50)
    this.makeCanvas('furniture-gametable', 116, 100, (ctx) => {
      this.rr(ctx, 8, 12, 104, 84, 16, 'rgba(15, 23, 42, 0.24)')
      this.rr(ctx, 4, 4, 102, 84, 14, '#78350f', '#451a03', 2.5)
      this.rr(ctx, 10, 10, 90, 72, 10, '#b45309')
      this.rr(ctx, 26, 18, 58, 54, 8, '#fef3c7', '#78350f', 2)
      // Grid lines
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
      // X and O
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
