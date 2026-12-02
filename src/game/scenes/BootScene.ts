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
    // Pass along user data (name, avatar) from React to OfficeScene
    this.scene.start('OfficeScene', this.scene.settings.data)
  }

  private makeCanvas(key: string, width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
    if (this.textures.exists(key)) return
    const tex = this.textures.createCanvas(key, width, height)
    if (!tex) return
    const ctx = tex.context
    ctx.imageSmoothingEnabled = false
    draw(ctx)
    tex.refresh()
  }

  private createFloorTextures() {
    // 1. Warm Honey Oak Plank Floor (32x32)
    this.makeCanvas('tile-wood', 32, 32, (ctx) => {
      ctx.fillStyle = '#e6d3b3'
      ctx.fillRect(0, 0, 32, 32)
      // Alternating plank tones
      ctx.fillStyle = '#dcc5a1'
      ctx.fillRect(0, 8, 32, 8)
      ctx.fillRect(0, 24, 32, 8)
      // Plank seams
      ctx.fillStyle = '#bfa27a'
      ctx.fillRect(0, 7, 32, 1)
      ctx.fillRect(0, 15, 32, 1)
      ctx.fillRect(0, 23, 32, 1)
      ctx.fillRect(0, 31, 32, 1)
      // Staggered vertical joints
      ctx.fillRect(10, 0, 1, 8)
      ctx.fillRect(24, 8, 1, 8)
      ctx.fillRect(6, 16, 1, 8)
      ctx.fillRect(20, 24, 1, 8)
      // Subtle wood grain highlights
      ctx.fillStyle = '#efe0c6'
      ctx.fillRect(2, 3, 5, 1)
      ctx.fillRect(15, 11, 6, 1)
      ctx.fillRect(12, 19, 7, 1)
      ctx.fillRect(25, 27, 4, 1)
    })

    // 2. Boardroom Deep Indigo Carpet (32x32)
    this.makeCanvas('tile-carpet', 32, 32, (ctx) => {
      ctx.fillStyle = '#2b3648'
      ctx.fillRect(0, 0, 32, 32)
      ctx.fillStyle = '#334155'
      ctx.fillRect(2, 2, 12, 12)
      ctx.fillRect(18, 18, 12, 12)
      ctx.fillStyle = '#242e3d'
      ctx.fillRect(18, 2, 12, 12)
      ctx.fillRect(2, 18, 12, 12)
      // Subtle woven dots
      ctx.fillStyle = '#475569'
      ctx.fillRect(7, 7, 2, 2)
      ctx.fillRect(23, 23, 2, 2)
    })

    // 3. Quiet Focus Area Sage Carpet (32x32)
    this.makeCanvas('tile-quiet', 32, 32, (ctx) => {
      ctx.fillStyle = '#1f3a37'
      ctx.fillRect(0, 0, 32, 32)
      ctx.fillStyle = '#254743'
      ctx.fillRect(0, 0, 16, 16)
      ctx.fillRect(16, 16, 16, 16)
      ctx.fillStyle = '#2e5853'
      ctx.fillRect(7, 7, 2, 2)
      ctx.fillRect(23, 23, 2, 2)
    })

    // 4. Coffee Lounge Warm Stone Checker Tile (32x32)
    this.makeCanvas('tile-lounge', 32, 32, (ctx) => {
      ctx.fillStyle = '#d6c7b2'
      ctx.fillRect(0, 0, 32, 32)
      ctx.fillStyle = '#c5b49b'
      ctx.fillRect(0, 0, 16, 16)
      ctx.fillRect(16, 16, 16, 16)
      ctx.fillStyle = '#e5dac8'
      ctx.fillRect(16, 1, 15, 1)
      ctx.fillRect(0, 17, 15, 1)
    })

    // 5. Cozy Woven Area Rug (160x110)
    this.makeCanvas('furniture-rug', 160, 110, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.18)'
      ctx.fillRect(4, 4, 156, 106)
      ctx.fillStyle = '#7c2d12'
      ctx.fillRect(0, 0, 156, 106)
      ctx.fillStyle = '#c2410c'
      ctx.fillRect(6, 6, 144, 94)
      ctx.fillStyle = '#fed7aa'
      ctx.fillRect(12, 12, 132, 82)
      ctx.fillStyle = '#9a3412'
      ctx.fillRect(18, 18, 120, 70)
      // Geometric center diamond
      ctx.fillStyle = '#fb923c'
      ctx.fillRect(68, 43, 20, 20)
      ctx.fillStyle = '#ffedd5'
      ctx.fillRect(74, 49, 8, 8)
    })

    // 6. 2.5D Office Wall (32x32)
    this.makeCanvas('tile-wall', 32, 32, (ctx) => {
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(0, 0, 32, 32)
      // Top bevel cap
      ctx.fillStyle = '#334155'
      ctx.fillRect(0, 0, 32, 12)
      ctx.fillStyle = '#475569'
      ctx.fillRect(0, 0, 32, 3)
      // Front trim
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(0, 12, 32, 18)
      ctx.fillStyle = '#64748b'
      ctx.fillRect(0, 28, 32, 2)
      // Brick/panel seams
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(15, 12, 2, 16)
    })

    // 7. Glass Partition Wall (32x32)
    this.makeCanvas('tile-glass', 32, 32, (ctx) => {
      ctx.fillStyle = 'rgba(45, 212, 191, 0.22)'
      ctx.fillRect(0, 0, 32, 32)
      // Top & bottom aluminum frame
      ctx.fillStyle = '#475569'
      ctx.fillRect(0, 0, 32, 4)
      ctx.fillRect(0, 28, 32, 4)
      ctx.fillStyle = '#94a3b8'
      ctx.fillRect(0, 1, 32, 1)
      // Glass reflection streaks
      ctx.fillStyle = 'rgba(204, 251, 241, 0.65)'
      ctx.fillRect(6, 8, 2, 12)
      ctx.fillRect(8, 12, 2, 10)
      ctx.fillRect(20, 6, 2, 14)
    })
  }

  private createFurnitureTextures() {
    // 1. Detailed Office Desk with Dual Monitor, Keyboard, Mouse & Coffee Mug (68x52)
    this.makeCanvas('furniture-desk', 68, 52, (ctx) => {
      // Drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.22)'
      ctx.fillRect(4, 12, 64, 40)
      // Desk wooden legs
      ctx.fillStyle = '#64748b'
      ctx.fillRect(4, 42, 6, 8)
      ctx.fillRect(54, 42, 6, 8)
      // Desk top surface
      ctx.fillStyle = '#f8fafc'
      ctx.fillRect(0, 8, 64, 36)
      ctx.fillStyle = '#e2e8f0'
      ctx.fillRect(0, 40, 64, 4)
      ctx.strokeStyle = '#94a3b8'
      ctx.lineWidth = 2
      ctx.strokeRect(1, 9, 62, 34)
      // Desk mat
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(14, 26, 36, 13)
      // Widescreen Monitor
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(18, 4, 28, 18)
      ctx.fillStyle = '#38bdf8'
      ctx.fillRect(20, 6, 24, 13)
      // Code lines on screen
      ctx.fillStyle = '#bae6fd'
      ctx.fillRect(22, 8, 10, 2)
      ctx.fillStyle = '#34d399'
      ctx.fillRect(22, 11, 14, 2)
      ctx.fillStyle = '#f472b6'
      ctx.fillRect(22, 14, 8, 2)
      // Monitor stand
      ctx.fillStyle = '#475569'
      ctx.fillRect(29, 22, 6, 4)
      // Mechanical keyboard
      ctx.fillStyle = '#cbd5e1'
      ctx.fillRect(17, 29, 20, 7)
      ctx.fillStyle = '#475569'
      ctx.fillRect(18, 30, 18, 5)
      // Mouse
      ctx.fillStyle = '#f1f5f9'
      ctx.fillRect(42, 30, 5, 7)
      // Coffee mug
      ctx.fillStyle = '#f97316'
      ctx.fillRect(53, 18, 6, 7)
      ctx.fillStyle = '#451a03'
      ctx.fillRect(54, 19, 4, 3)
    })

    // 2. Large Mahogany Conference Table with Laptops & Speakerphone (150x78)
    this.makeCanvas('furniture-conference-table', 150, 78, (ctx) => {
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.28)'
      ctx.fillRect(6, 6, 142, 70)
      // Outer rim
      ctx.fillStyle = '#5c3a21'
      ctx.fillRect(0, 0, 144, 72)
      ctx.fillStyle = '#7c4f2b'
      ctx.fillRect(3, 3, 138, 66)
      // Center inlay
      ctx.fillStyle = '#4a2e18'
      ctx.fillRect(14, 12, 116, 48)
      // Conference speakerphone in center
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(66, 30, 12, 12)
      ctx.fillStyle = '#22c55e'
      ctx.fillRect(71, 35, 2, 2)
      // Notebooks & laptops on table
      ctx.fillStyle = '#cbd5e1'
      ctx.fillRect(24, 18, 16, 11)
      ctx.fillStyle = '#38bdf8'
      ctx.fillRect(26, 20, 12, 7)

      ctx.fillStyle = '#fef08a'
      ctx.fillRect(102, 42, 14, 10)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(32, 46, 12, 9)
    })

    // 3. Ergonomic Swivel Office Chair (28x28)
    this.makeCanvas('furniture-chair', 28, 28, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.22)'
      ctx.beginPath()
      ctx.ellipse(14, 16, 10, 9, 0, 0, Math.PI * 2)
      ctx.fill()
      // Seat cushion
      ctx.fillStyle = '#2563eb'
      ctx.fillRect(5, 7, 18, 15)
      ctx.fillStyle = '#3b82f6'
      ctx.fillRect(7, 9, 14, 11)
      // Armrests
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(3, 9, 3, 10)
      ctx.fillRect(22, 9, 3, 10)
      // Backrest
      ctx.fillStyle = '#1e3a8a'
      ctx.fillRect(5, 3, 18, 6)
    })

    // 4. Potted Monstera Plant (32x36)
    this.makeCanvas('furniture-plant', 32, 36, (ctx) => {
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.22)'
      ctx.beginPath()
      ctx.ellipse(16, 31, 10, 4, 0, 0, Math.PI * 2)
      ctx.fill()
      // Terracotta pot
      ctx.fillStyle = '#9a3412'
      ctx.fillRect(9, 20, 14, 12)
      ctx.fillStyle = '#c2410c'
      ctx.fillRect(7, 17, 18, 5)
      ctx.fillStyle = '#451a03'
      ctx.fillRect(9, 19, 14, 2)
      // Lush layered leaves
      ctx.fillStyle = '#14532d'
      ctx.fillRect(5, 6, 22, 14)
      ctx.fillStyle = '#16a34a'
      ctx.fillRect(6, 4, 10, 10)
      ctx.fillRect(16, 5, 10, 9)
      ctx.fillRect(10, 10, 12, 8)
      ctx.fillStyle = '#4ade80'
      ctx.fillRect(8, 5, 4, 4)
      ctx.fillRect(18, 7, 4, 3)
      ctx.fillRect(13, 12, 5, 3)
    })

    // 5. Water Cooler (30x44)
    this.makeCanvas('furniture-cooler', 30, 44, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.22)'
      ctx.fillRect(5, 34, 24, 8)
      // Body
      ctx.fillStyle = '#e2e8f0'
      ctx.fillRect(4, 18, 22, 22)
      ctx.fillStyle = '#cbd5e1'
      ctx.fillRect(22, 18, 4, 22)
      // Jug
      ctx.fillStyle = '#38bdf8'
      ctx.fillRect(7, 3, 16, 15)
      ctx.fillStyle = '#bae6fd'
      ctx.fillRect(9, 5, 4, 11)
      // Taps
      ctx.fillStyle = '#ef4444'
      ctx.fillRect(9, 25, 4, 5)
      ctx.fillStyle = '#3b82f6'
      ctx.fillRect(17, 25, 4, 5)
    })

    // 6. Whiteboard with Diagrams & Sticky Notes (92x40)
    this.makeCanvas('furniture-whiteboard', 92, 40, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.25)'
      ctx.fillRect(3, 4, 88, 36)
      ctx.fillStyle = '#475569'
      ctx.fillRect(0, 0, 88, 36)
      ctx.fillStyle = '#f8fafc'
      ctx.fillRect(3, 3, 82, 30)
      // Diagrams
      ctx.fillStyle = '#3b82f6'
      ctx.fillRect(8, 8, 18, 12)
      ctx.fillStyle = '#93c5fd'
      ctx.fillRect(10, 10, 14, 8)
      ctx.fillStyle = '#10b981'
      ctx.fillRect(30, 12, 14, 2)
      ctx.fillRect(46, 8, 18, 12)
      // Sticky notes
      ctx.fillStyle = '#fde047'
      ctx.fillRect(68, 7, 10, 10)
      ctx.fillStyle = '#f472b6'
      ctx.fillRect(70, 19, 10, 10)
      // Marker tray
      ctx.fillStyle = '#94a3b8'
      ctx.fillRect(14, 34, 60, 3)
      ctx.fillStyle = '#ef4444'
      ctx.fillRect(22, 32, 8, 2)
      ctx.fillStyle = '#3b82f6'
      ctx.fillRect(34, 32, 8, 2)
    })

    // 7. Plush Velvet Lounge Sofa (80x36)
    this.makeCanvas('furniture-sofa', 80, 36, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.25)'
      ctx.fillRect(4, 6, 76, 30)
      // Backrest & arms
      ctx.fillStyle = '#5b21b6'
      ctx.fillRect(0, 0, 76, 30)
      // Cushions
      ctx.fillStyle = '#7c3aed'
      ctx.fillRect(8, 8, 29, 20)
      ctx.fillRect(39, 8, 29, 20)
      ctx.fillStyle = '#8b5cf6'
      ctx.fillRect(10, 10, 25, 14)
      ctx.fillRect(41, 10, 25, 14)
      // Throw pillows
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(10, 10, 9, 9)
      ctx.fillStyle = '#f472b6'
      ctx.fillRect(57, 10, 9, 9)
    })

    // 8. Espresso Coffee Bar Counter (72x44)
    this.makeCanvas('furniture-coffee-bar', 72, 44, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.25)'
      ctx.fillRect(4, 8, 68, 36)
      // Wooden counter
      ctx.fillStyle = '#78350f'
      ctx.fillRect(0, 6, 68, 34)
      ctx.fillStyle = '#92400e'
      ctx.fillRect(2, 8, 64, 24)
      // Espresso machine
      ctx.fillStyle = '#334155'
      ctx.fillRect(8, 4, 22, 18)
      ctx.fillStyle = '#94a3b8'
      ctx.fillRect(10, 6, 18, 6)
      ctx.fillStyle = '#ef4444'
      ctx.fillRect(24, 8, 2, 2)
      // Pastry tray
      ctx.fillStyle = '#f8fafc'
      ctx.fillRect(40, 12, 18, 12)
      ctx.fillStyle = '#f59e0b'
      ctx.fillRect(43, 14, 5, 4)
      ctx.fillRect(50, 15, 5, 4)
    })

    // 9. Wooden Bookshelf (64x36)
    this.makeCanvas('furniture-bookshelf', 64, 36, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.24)'
      ctx.fillRect(3, 5, 61, 31)
      ctx.fillStyle = '#451a03'
      ctx.fillRect(0, 0, 60, 32)
      ctx.fillStyle = '#78350f'
      ctx.fillRect(3, 3, 54, 12)
      ctx.fillRect(3, 17, 54, 12)
      // Colorful books
      const bookColors = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#a855f7', '#ec4899']
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = bookColors[i % bookColors.length]
        ctx.fillRect(5 + i * 5, 4, 4, 10)
        ctx.fillStyle = bookColors[(i + 2) % bookColors.length]
        ctx.fillRect(5 + i * 5, 18, 4, 10)
      }
    })

    // 10. Retro Arcade Cabinet (2 animated frames: 40x52)
    for (let f = 0; f < 2; f++) {
      this.makeCanvas(`furniture-arcade-${f}`, 40, 52, (ctx) => {
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.32)'
        ctx.fillRect(4, 10, 36, 42)
        // Cabinet body
        ctx.fillStyle = '#1e1b4b'
        ctx.fillRect(2, 4, 36, 44)
        ctx.fillStyle = '#312e81'
        ctx.fillRect(4, 6, 32, 40)
        // Top marquee header
        ctx.fillStyle = f === 0 ? '#ec4899' : '#f43f5e'
        ctx.fillRect(5, 6, 30, 8)
        ctx.fillStyle = '#fef08a'
        ctx.fillRect(9, 8, 22, 4)
        // CRT Screen
        ctx.fillStyle = '#090d16'
        ctx.fillRect(6, 16, 28, 16)
        ctx.fillStyle = f === 0 ? '#22c55e' : '#38bdf8'
        ctx.fillRect(8, 18, 24, 12)
        // Pixel snake/invader inside screen
        ctx.fillStyle = '#fde047'
        ctx.fillRect(11 + f * 3, 22, 6, 3)
        ctx.fillStyle = '#ef4444'
        ctx.fillRect(24, 24 - f * 2, 3, 3)
        // Joystick deck
        ctx.fillStyle = '#0f172a'
        ctx.fillRect(4, 33, 32, 9)
        // Red joystick + arcade buttons
        ctx.fillStyle = '#ef4444'
        ctx.fillRect(10, 34, 4, 4)
        ctx.fillStyle = '#38bdf8'
        ctx.fillRect(22, 36, 3, 3)
        ctx.fillStyle = '#facc15'
        ctx.fillRect(27, 35, 3, 3)
      })
    }

    // 11. Interactive Board Game Table (XO / Checkers) (56x48)
    this.makeCanvas('furniture-gametable', 56, 48, (ctx) => {
      ctx.fillStyle = 'rgba(0,0,0,0.24)'
      ctx.fillRect(4, 6, 52, 42)
      ctx.fillStyle = '#78350f'
      ctx.fillRect(2, 2, 50, 42)
      ctx.fillStyle = '#b45309'
      ctx.fillRect(5, 5, 44, 36)
      // XO Game Board in center
      ctx.fillStyle = '#fef3c7'
      ctx.fillRect(13, 10, 28, 26)
      ctx.fillStyle = '#451a03'
      ctx.fillRect(22, 12, 2, 22)
      ctx.fillRect(30, 12, 2, 22)
      ctx.fillRect(15, 18, 24, 2)
      ctx.fillRect(15, 26, 24, 2)
      // Tiny X and O
      ctx.fillStyle = '#ef4444'
      ctx.fillRect(16, 13, 4, 4)
      ctx.fillStyle = '#3b82f6'
      ctx.fillRect(24, 20, 4, 4)
      ctx.fillStyle = '#ef4444'
      ctx.fillRect(33, 29, 4, 4)
    })
  }

  private createCharacterSprites() {
    const directions: Direction[] = ['down', 'left', 'right', 'up']

    for (const av of AVATAR_STYLES) {
      for (const dir of directions) {
        // 3 Idle frames (breathing + blinking)
        for (let f = 0; f < 3; f++) {
          this.makeCanvas(`${av.id}-${dir}-idle-${f}`, 32, 40, (ctx) => {
            drawCharacterToCanvas(ctx, av, dir, 'idle', f)
          })
        }
        // 4 Walk frames (smooth stride + arm swing + bounce)
        for (let f = 0; f < 4; f++) {
          this.makeCanvas(`${av.id}-${dir}-walk-${f}`, 32, 40, (ctx) => {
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
