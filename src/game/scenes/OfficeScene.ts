import Phaser from 'phaser'
import { EventBus } from '../EventBus'
import { ensureAvatarLoaded } from '../avatarLoader'
import type { Direction } from '../pixelArt'
import type { MapGameState, MapGameEvent } from '../../hooks/useMultiplayer'
import {
  DECOR_CATALOG,
  type OfficeThemeId,
  type DecorItemType,
  type DeskColorId,
  type DeskAccessoryId,
} from '../themes'

interface ZoneDef {
  name: string
  rect: Phaser.Geom.Rectangle
  color: number
}

interface InteractiveStation {
  id: string
  label: string
  gameType: 'snake' | 'xo' | 'reflex' | 'karaoke' | 'gokart' | 'cinema'
  x: number
  y: number
  radius: number
  promptText: Phaser.GameObjects.Text
}

export interface DeskCustomizationData {
  deskId: string
  ownerId: string
  ownerName: string
  color: DeskColorId
  accessory: DeskAccessoryId
}

export interface PlacedFurnitureData {
  id: string
  type: DecorItemType
  x: number
  y: number
  placedBy: string
}

interface DeskEntity {
  id: string
  x: number
  y: number
  baseSprite: Phaser.Physics.Arcade.Image | Phaser.Physics.Arcade.Sprite
  accSprite: Phaser.GameObjects.Image
  ownerText: Phaser.GameObjects.Text
  promptText: Phaser.GameObjects.Text
  ownerId: string | null
  ownerName: string | null
}

interface CustomItemEntity {
  data: PlacedFurnitureData
  sprite: Phaser.GameObjects.Image | Phaser.Physics.Arcade.Image
  isObstacle: boolean
}

interface RemotePlayer {
  container: Phaser.GameObjects.Container
  sprite: Phaser.GameObjects.Sprite
  kartSprite: Phaser.GameObjects.Image
  nameText: Phaser.GameObjects.Text
  statusIcon: Phaser.GameObjects.Text
  emoteBubble: Phaser.GameObjects.Text
  whisperRing: Phaser.GameObjects.Arc
  itRing: Phaser.GameObjects.Arc
  danceRing: Phaser.GameObjects.Arc
  itBadge: Phaser.GameObjects.Text
  avatarKey: string
  requestedAvatarId: string
  inKart: boolean
  isDancing: boolean
  direction: Direction
  targetX: number
  targetY: number
  isPlayingAnim: string
  emoteTimeout?: number
}

export class OfficeScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite
  private localKartSprite!: Phaser.GameObjects.Image
  private playerContainer!: Phaser.GameObjects.Container
  private playerNameText!: Phaser.GameObjects.Text
  private localEmoteBubble!: Phaser.GameObjects.Text
  private localWhisperRing!: Phaser.GameObjects.Arc
  private localItRing!: Phaser.GameObjects.Arc
  private localDanceRing!: Phaser.GameObjects.Arc
  private localItBadge!: Phaser.GameObjects.Text
  private localEmoteTimeout?: number
  private myPlayerId: string = ''
  private inKart = false
  private isDancing = false
  private lastMusicNoteTime = 0
  private kartVelX = 0
  private kartVelY = 0
  private lastExhaustTime = 0
  private mapGameState: MapGameState | null = null
  private mapStarObjects = new Map<string, Phaser.GameObjects.Container>()
  private raceCheckpointMarker: Phaser.GameObjects.Container | null = null
  private lastCollectEmitTime = 0

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd!: {
    up: Phaser.Input.Keyboard.Key
    down: Phaser.Input.Keyboard.Key
    left: Phaser.Input.Keyboard.Key
    right: Phaser.Input.Keyboard.Key
  }
  private interactKey!: Phaser.Input.Keyboard.Key
  private kartKey!: Phaser.Input.Keyboard.Key
  private danceKey!: Phaser.Input.Keyboard.Key
  private zoomInKey!: Phaser.Input.Keyboard.Key
  private zoomOutKey!: Phaser.Input.Keyboard.Key
  private zoomResetKey!: Phaser.Input.Keyboard.Key
  private emoteKeys: { key: Phaser.Input.Keyboard.Key; emoji: string }[] = []

  private obstacles!: Phaser.Physics.Arcade.StaticGroup
  private zones: ZoneDef[] = []
  private stations: InteractiveStation[] = []
  private desks = new Map<string, DeskEntity>()
  private customItems = new Map<string, CustomItemEntity>()

  // Themeable world layers
  private currentTheme: OfficeThemeId = 'warm-oak'
  private baseFloorTile!: Phaser.GameObjects.TileSprite
  private boardroomTile!: Phaser.GameObjects.TileSprite
  private quietTile!: Phaser.GameObjects.TileSprite
  private loungeTile!: Phaser.GameObjects.TileSprite
  private wallSprites: Array<Phaser.Physics.Arcade.Image | Phaser.Physics.Arcade.Sprite> = []

  // Decorate mode state
  private decorTool: { mode: 'place' | 'erase'; itemType?: DecorItemType } | null = null
  private ghostSprite: Phaser.GameObjects.Image | null = null
  private ghostRing: Phaser.GameObjects.Arc | null = null
  private festiveTimer: Phaser.Time.TimerEvent | null = null
  private decorFxTimer: Phaser.Time.TimerEvent | null = null

  private activeStationId: string | null = null
  private activeDeskId: string | null = null
  private followTargetId: string | null = null
  private runToTargetId: string | null = null
  private currentZone: string = 'Lobby'
  private remotePlayers = new Map<string, RemotePlayer>()
  private boundBusEvents: Array<{ event: string; fn: (...args: any[]) => void }> = []

  private lastSentTime = 0
  private lastHeartbeatTime = 0
  private lastX = 0
  private lastY = 0
  private lastDir: Direction = 'down'
  private currentDirection: Direction = 'down'
  private currentAnimKey = ''
  private inputEnabled = true
  private touchVx = 0
  private touchVy = 0
  private touchBoost = false

  private targetZoom = typeof window !== 'undefined' && window.innerWidth < 768 ? 0.85 : 1.15
  private readonly DEFAULT_ZOOM = 1.15
  private readonly MIN_ZOOM = 0.55
  private readonly MAX_ZOOM = 2.2

  private playerName: string = 'You'
  private playerAvatar: string = 'char1'
  private requestedPlayerAvatar: string = 'char1'

  constructor() {
    super('OfficeScene')
  }

  init(data: { name?: string; avatar?: string }) {
    if (data.name) this.playerName = data.name
    if (data.avatar) {
      this.playerAvatar = data.avatar
      this.requestedPlayerAvatar = data.avatar
    }
  }

  create() {
    const WORLD_WIDTH = 1780
    const WORLD_HEIGHT = 900

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
    this.obstacles = this.physics.add.staticGroup()

    this.buildMap(WORLD_WIDTH, WORLD_HEIGHT)
    this.createLocalPlayer(1120, 560)
    this.setupControls()
    this.setupZoomAndDecorPointer()

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
    this.cameras.main.startFollow(this.playerContainer, true, 0.1, 0.1)
    this.cameras.main.setZoom(this.targetZoom)

    this.setupEventListeners()
    this.startDecorAmbientFx()

    EventBus.emit('scene-ready', this)
    EventBus.emit('request-players-sync')
    EventBus.emit('camera-zoom-updated', this.targetZoom)
  }

  private buildMap(width: number, height: number) {
    this.baseFloorTile = this.add
      .tileSprite(0, 0, width, height, `tile-wood-${this.currentTheme}`)
      .setOrigin(0, 0)
      .setTileScale(0.5, 0.5)
      .setDepth(0)

    this.zones = [
      { name: 'Boardroom A', rect: new Phaser.Geom.Rectangle(60, 60, 420, 300), color: 0x3b82f6 },
      { name: 'Quiet Focus Area', rect: new Phaser.Geom.Rectangle(560, 60, 400, 300), color: 0x10b981 },
      { name: 'Coffee Lounge', rect: new Phaser.Geom.Rectangle(1020, 60, 320, 360), color: 0xf97316 },
      { name: 'Open Workspace', rect: new Phaser.Geom.Rectangle(60, 420, 900, 420), color: 0x8b5cf6 },
      { name: 'Lobby', rect: new Phaser.Geom.Rectangle(1000, 460, 340, 380), color: 0x64748b },
      { name: 'Karaoke Room', rect: new Phaser.Geom.Rectangle(1390, 60, 340, 460), color: 0xec4899 },
      { name: 'Cinema Room', rect: new Phaser.Geom.Rectangle(1390, 550, 340, 290), color: 0xf43f5e },
    ]

    for (const zone of this.zones) {
      if (zone.name.includes('Boardroom')) {
        this.boardroomTile = this.add
          .tileSprite(zone.rect.x, zone.rect.y, zone.rect.width, zone.rect.height, `tile-carpet-${this.currentTheme}`)
          .setOrigin(0, 0)
          .setTileScale(0.5, 0.5)
          .setDepth(1)
      } else if (zone.name.includes('Quiet')) {
        this.quietTile = this.add
          .tileSprite(zone.rect.x, zone.rect.y, zone.rect.width, zone.rect.height, `tile-quiet-${this.currentTheme}`)
          .setOrigin(0, 0)
          .setTileScale(0.5, 0.5)
          .setDepth(1)
      } else if (zone.name.includes('Coffee')) {
        this.loungeTile = this.add
          .tileSprite(zone.rect.x, zone.rect.y, zone.rect.width, zone.rect.height, `tile-lounge-${this.currentTheme}`)
          .setOrigin(0, 0)
          .setTileScale(0.5, 0.5)
          .setDepth(1)
      } else if (zone.name.includes('Karaoke')) {
        this.add
          .tileSprite(zone.rect.x, zone.rect.y, zone.rect.width, zone.rect.height, 'tile-karaoke')
          .setOrigin(0, 0)
          .setTileScale(0.5, 0.5)
          .setDepth(1)
      } else if (zone.name.includes('Cinema')) {
        this.add
          .tileSprite(zone.rect.x, zone.rect.y, zone.rect.width, zone.rect.height, 'tile-cinema')
          .setOrigin(0, 0)
          .setTileScale(0.5, 0.5)
          .setDepth(1)
      }

      const g = this.add.graphics().setDepth(2)
      g.lineStyle(2, zone.color, 0.45)
      g.strokeRoundedRect(zone.rect.x, zone.rect.y, zone.rect.width, zone.rect.height, 8)

      this.add
        .text(zone.rect.x + 12, zone.rect.y + 10, `📍 ${zone.name}`, {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#f8fafc',
          backgroundColor: '#0f172acc',
          padding: { x: 8, y: 4 },
        })
        .setDepth(5)
    }

    this.add.image(1180, 230, 'furniture-rug').setScale(0.5).setDepth(3)
    this.add.image(1170, 650, 'furniture-rug').setScale(0.5).setDepth(3)

    this.createOuterWalls(width, height)
    this.furnishBoardroom()
    this.furnishQuietArea()
    this.furnishOpenWorkspace()
    this.furnishLoungeAndGames()

    this.addPlant(52, 430)
    this.addPlant(930, 430)
    this.addPlant(1030, 430)
    this.addPlant(975, 76)
    this.addPlant(1320, 820)
    this.addPlant(75, 820)
  }

  private applyOfficeTheme(themeId: OfficeThemeId) {
    this.currentTheme = themeId
    this.baseFloorTile?.setTexture(`tile-wood-${themeId}`)
    this.boardroomTile?.setTexture(`tile-carpet-${themeId}`)
    this.quietTile?.setTexture(`tile-quiet-${themeId}`)
    this.loungeTile?.setTexture(`tile-lounge-${themeId}`)
    for (const wall of this.wallSprites) {
      wall.setTexture(`tile-wall-${themeId}`)
    }
    this.updateFestiveAmbience(themeId)
  }

  private updateFestiveAmbience(themeId: OfficeThemeId) {
    if (this.festiveTimer) {
      this.festiveTimer.destroy()
      this.festiveTimer = null
    }
    if (themeId !== 'christmas-wonderland' && themeId !== 'newyear-gala') return

    const isXmas = themeId === 'christmas-wonderland'
    let activeCount = 0
    this.festiveTimer = this.time.addEvent({
      delay: 260,
      loop: true,
      callback: () => {
        if (activeCount >= 24) return
        const cam = this.cameras.main
        const view = cam.worldView
        if (!view || view.width === 0) return
        activeCount++
        const px = view.x + Phaser.Math.Between(-40, Math.round(view.width) + 40)
        const py = view.y - 16
        if (isXmas && this.textures.exists('fx-snowflake')) {
          const useCrystal = Math.random() < 0.7
          const targetObj: Phaser.GameObjects.GameObject = useCrystal
            ? this.add
                .image(px, py, 'fx-snowflake')
                .setScale(Phaser.Math.FloatBetween(0.22, 0.36))
                .setAlpha(Phaser.Math.FloatBetween(0.68, 0.92))
                .setDepth(540)
            : this.add
                .circle(
                  px,
                  py,
                  Phaser.Math.FloatBetween(1.6, 3.0),
                  Phaser.Utils.Array.GetRandom([0xffffff, 0xe0f2fe]),
                  0.75
                )
                .setDepth(540)
          this.tweens.add({
            targets: targetObj,
            x: px + Phaser.Math.Between(-55, 55),
            y: view.bottom + 24,
            angle: useCrystal ? Phaser.Math.Between(-180, 180) : 0,
            alpha: 0.1,
            duration: Phaser.Math.Between(3400, 5400),
            ease: 'Sine.easeInOut',
            onComplete: () => {
              activeCount = Math.max(0, activeCount - 1)
              targetObj.destroy()
            },
          })
          return
        }

        const color = Phaser.Utils.Array.GetRandom([0xfacc15, 0x38bdf8, 0xf472b6, 0xfef08a])
        const radius = Phaser.Math.FloatBetween(2.2, 4)
        const particle = this.add.circle(px, py, radius, color, 0.85).setDepth(540)
        this.tweens.add({
          targets: particle,
          x: px + Phaser.Math.Between(-45, 45),
          y: view.bottom + 24,
          alpha: 0.15,
          duration: Phaser.Math.Between(3000, 4800),
          ease: 'Sine.easeInOut',
          onComplete: () => {
            activeCount = Math.max(0, activeCount - 1)
            particle.destroy()
          },
        })
      },
    })
  }

  private createObstacle(x: number, y: number, texture: string): Phaser.Physics.Arcade.Image | Phaser.Physics.Arcade.Sprite {
    const animKey = `anim-${texture}`
    const obj = this.anims.exists(animKey)
      ? (this.physics.add.staticSprite(x, y, texture) as Phaser.Physics.Arcade.Sprite)
      : (this.obstacles.create(x, y, texture) as Phaser.Physics.Arcade.Image)
    obj.setScale(0.5)
    obj.setDepth(100 + Math.round(y / 10))
    if (this.anims.exists(animKey) && 'play' in obj) {
      ;(obj as Phaser.Physics.Arcade.Sprite).play(animKey)
      this.obstacles.add(obj)
    }
    obj.refreshBody()
    if (texture === 'furniture-plant' && obj.body) {
      const staticBody = obj.body as Phaser.Physics.Arcade.StaticBody
      staticBody.setSize(18, 16, true)
    }
    return obj
  }

  private startDecorAmbientFx() {
    if (this.decorFxTimer) this.decorFxTimer.destroy()
    let tick = 0
    this.decorFxTimer = this.time.addEvent({
      delay: 520,
      loop: true,
      callback: () => {
        tick++
        const view = this.cameras.main?.worldView
        if (!view || view.width === 0) return

        for (const entity of this.customItems.values()) {
          const { x, y, type } = entity.data
          if (x < view.x - 60 || x > view.right + 60 || y < view.y - 60 || y > view.bottom + 60) {
            continue
          }

          if (type === 'furniture-fireplace') {
            const color = Math.random() < 0.55 ? 0xf97316 : 0xfde047
            const ember = this.add
              .circle(x + Phaser.Math.Between(-10, 10), y + 8, Phaser.Math.FloatBetween(1.4, 2.5), color, 0.9)
              .setDepth(entity.sprite.depth + 2)
            this.tweens.add({
              targets: ember,
              x: ember.x + Phaser.Math.Between(-8, 8),
              y: y - Phaser.Math.Between(12, 24),
              alpha: 0,
              scale: 0.4,
              duration: 750,
              ease: 'Sine.easeOut',
              onComplete: () => ember.destroy(),
            })
          } else if (type === 'furniture-sakura-tree' && tick % 2 === 0) {
            const petal = this.add
              .ellipse(x + Phaser.Math.Between(-14, 14), y - 16, 4, 2.5, 0xf9a8d4, 0.9)
              .setDepth(entity.sprite.depth + 2)
            this.tweens.add({
              targets: petal,
              x: petal.x + Phaser.Math.Between(-18, 18),
              y: y + 18,
              angle: Phaser.Math.Between(-120, 120),
              alpha: 0,
              duration: 1500,
              ease: 'Sine.easeInOut',
              onComplete: () => petal.destroy(),
            })
          } else if (type === 'furniture-cat' && tick % 4 === 0) {
            const zzz = this.add
              .text(x + 8, y - 10, '💤', { fontSize: '10px' })
              .setOrigin(0.5)
              .setDepth(entity.sprite.depth + 2)
            this.tweens.add({
              targets: zzz,
              y: y - 26,
              alpha: 0,
              duration: 1200,
              ease: 'Sine.easeOut',
              onComplete: () => zzz.destroy(),
            })
          } else if (type === 'furniture-xmas-tree' && tick % 3 === 0) {
            const glint = this.add
              .text(x + Phaser.Math.Between(-14, 14), y + Phaser.Math.Between(-22, 6), '✦', {
                fontSize: '9px',
                color: '#fef08a',
              })
              .setOrigin(0.5)
              .setDepth(entity.sprite.depth + 2)
            this.tweens.add({
              targets: glint,
              scale: 1.5,
              alpha: 0,
              duration: 650,
              onComplete: () => glint.destroy(),
            })
          } else if (type === 'furniture-disco-ball' && tick % 2 === 0) {
            const dotColor = Phaser.Utils.Array.GetRandom([0x38bdf8, 0xf472b6, 0xfacc15])
            const glint = this.add
              .circle(x + Phaser.Math.Between(-18, 18), y + Phaser.Math.Between(-4, 18), 2.2, dotColor, 0.8)
              .setDepth(entity.sprite.depth + 1)
            this.tweens.add({
              targets: glint,
              alpha: 0,
              scale: 1.8,
              duration: 500,
              onComplete: () => glint.destroy(),
            })
          }
        }
      },
    })
  }

  private createOuterWalls(width: number, height: number) {
    for (let x = 0; x < width; x += 32) {
      this.wallSprites.push(this.createObstacle(x + 16, 16, `tile-wall-${this.currentTheme}`))
      this.wallSprites.push(this.createObstacle(x + 16, height - 16, `tile-wall-${this.currentTheme}`))
    }
    for (let y = 0; y < height; y += 32) {
      this.wallSprites.push(this.createObstacle(16, y + 16, `tile-wall-${this.currentTheme}`))
      this.wallSprites.push(this.createObstacle(width - 16, y + 16, `tile-wall-${this.currentTheme}`))
    }

    for (let y = 60; y <= 360; y += 32) {
      if (y < 220 || y > 300) {
        this.createObstacle(480, y + 16, 'tile-glass')
        this.createObstacle(560, y + 16, 'tile-glass')
      }
    }

    // Soundproof Glass Partition for Karaoke Room (x=1374) with doorway opening
    for (let y = 60; y <= 500; y += 32) {
      if (y < 320 || y > 410) {
        this.createObstacle(1374, y + 16, 'tile-glass')
      }
    }
    for (let x = 1390; x <= 1730; x += 32) {
      this.createObstacle(x + 16, 520, 'tile-glass')
    }

    // Soundproof Glass Partition for Cinema Room (x=1374, y=550..840) with doorway opening
    for (let y = 550; y <= 840; y += 32) {
      if (y < 655 || y > 745) {
        this.createObstacle(1374, y + 16, 'tile-glass')
      }
    }
  }

  private furnishBoardroom() {
    this.createObstacle(270, 210, 'furniture-conference-table')

    this.add.image(210, 155, 'furniture-chair').setScale(0.5).setDepth(10)
    this.add.image(270, 155, 'furniture-chair').setScale(0.5).setDepth(10)
    this.add.image(330, 155, 'furniture-chair').setScale(0.5).setDepth(10)

    this.add.image(210, 265, 'furniture-chair').setScale(0.5).setDepth(10)
    this.add.image(270, 265, 'furniture-chair').setScale(0.5).setDepth(10)
    this.add.image(330, 265, 'furniture-chair').setScale(0.5).setDepth(10)

    this.createObstacle(270, 74, 'furniture-whiteboard')
    this.addPlant(100, 100)
  }

  private furnishQuietArea() {
    this.createObstacle(680, 74, 'furniture-bookshelf')
    this.createObstacle(760, 74, 'furniture-bookshelf')
    this.createObstacle(840, 74, 'furniture-bookshelf')

    this.createObstacle(670, 210, 'furniture-desk')
    this.add.image(670, 248, 'furniture-chair').setScale(0.5).setDepth(10)

    this.createObstacle(830, 210, 'furniture-desk')
    this.add.image(830, 248, 'furniture-chair').setScale(0.5).setDepth(10)
  }

  private furnishOpenWorkspace() {
    const startX = 160
    const startY = 490
    const colSpacing = 290
    const rowSpacing = 175
    let deskIndex = 1

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const x = startX + col * colSpacing
        const y = startY + row * rowSpacing

        this.createClaimableDesk(`desk-${deskIndex++}`, x, y)
        this.add.image(x, y + 38, 'furniture-chair').setScale(0.5).setDepth(10)

        this.createClaimableDesk(`desk-${deskIndex++}`, x + 84, y)
        this.add.image(x + 84, y + 38, 'furniture-chair').setScale(0.5).setDepth(10)
      }
    }
  }

  private createClaimableDesk(deskId: string, x: number, y: number) {
    const baseDepth = 100 + Math.round(y / 10)
    const baseSprite = this.createObstacle(x, y, 'furniture-desk-white')
    const accSprite = this.add.image(x, y, 'desk-acc-dual').setScale(0.5).setDepth(baseDepth + 1)

    const ownerText = this.add
      .text(x, y - 34, '', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#e0e7ff',
        backgroundColor: '#312e81dd',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(baseDepth + 5)
      .setVisible(false)

    const promptText = this.add
      .text(x, y - 50, '💻 [E] Customize Desk', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: '#0f172ae6',
        padding: { x: 7, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(500)
      .setVisible(false)

    this.desks.set(deskId, {
      id: deskId,
      x,
      y,
      baseSprite,
      accSprite,
      ownerText,
      promptText,
      ownerId: null,
      ownerName: null,
    })
  }

  private furnishLoungeAndGames() {
    this.createObstacle(1180, 185, 'furniture-sofa')
    this.createObstacle(1180, 275, 'furniture-sofa')
    this.createObstacle(1305, 115, 'furniture-cooler')
    this.createObstacle(1095, 112, 'furniture-coffee-bar')
    this.createCoffeeSteam(1078, 92)

    const arcadeX = 1075
    const arcadeY = 365
    const arcadeSprite = this.physics.add.staticSprite(arcadeX, arcadeY, 'furniture-arcade-0')
    arcadeSprite.setScale(0.5)
    arcadeSprite.setDepth(100 + Math.round(arcadeY / 10))
    arcadeSprite.play('arcade-glow')
    arcadeSprite.refreshBody()
    this.obstacles.add(arcadeSprite)

    this.registerStation({
      id: 'arcade-snake',
      label: 'Retro Arcade',
      gameType: 'snake',
      x: arcadeX,
      y: arcadeY,
      radius: 75,
    })

    const tableX = 1170
    const tableY = 650
    this.createObstacle(tableX, tableY, 'furniture-gametable')

    this.add.image(1122, 650, 'furniture-chair').setScale(0.5).setDepth(10)
    this.add.image(1218, 650, 'furniture-chair').setScale(0.5).setDepth(10)

    this.registerStation({
      id: 'gametable-xo',
      label: 'XO & Party Table',
      gameType: 'xo',
      x: tableX,
      y: tableY,
      radius: 80,
    })

    // 3. Karaoke Room Stage, Microphones & VIP Sofas
    const stageX = 1560
    const stageY = 140
    const stageSprite = this.physics.add.staticSprite(stageX, stageY, 'furniture-karaoke-stage-0')
    stageSprite.setScale(0.5)
    stageSprite.setDepth(100 + Math.round(stageY / 10))
    stageSprite.play('karaoke-glow')
    stageSprite.refreshBody()
    this.obstacles.add(stageSprite)

    // Two Microphones on stage front
    this.createObstacle(1525, 205, 'furniture-mic')
    this.createObstacle(1595, 205, 'furniture-mic')

    // VIP Karaoke Audience Sofas
    this.createObstacle(1560, 345, 'furniture-sofa')
    this.createObstacle(1435, 280, 'furniture-lamp')
    this.createObstacle(1685, 280, 'furniture-lamp')

    this.registerStation({
      id: 'karaoke-stage',
      label: 'Karaoke (YouTube / Spotify)',
      gameType: 'karaoke',
      x: stageX,
      y: stageY + 45,
      radius: 95,
    })

    // 4. Lobby Go-Kart Pit Station (parked kart mat)
    this.add.image(1075, 785, 'gokart-pit').setScale(0.55).setDepth(5)
    this.registerStation({
      id: 'gokart-pit',
      label: 'Go-Kart Pit 🏎️',
      gameType: 'gokart',
      x: 1075,
      y: 785,
      radius: 68,
    })

    // 5. Cinema Theater Screen, Popcorn Bar & VIP Sofas
    const cinemaX = 1560
    const cinemaY = 602
    const cinemaSprite = this.physics.add.staticSprite(cinemaX, cinemaY, 'furniture-cinema-screen-0')
    cinemaSprite.setScale(0.5)
    cinemaSprite.setDepth(100 + Math.round(cinemaY / 10))
    cinemaSprite.play('cinema-glow')
    cinemaSprite.refreshBody()
    this.obstacles.add(cinemaSprite)

    this.createObstacle(1696, 602, 'furniture-popcorn-cart')
    this.createObstacle(1560, 718, 'furniture-sofa')
    this.createObstacle(1430, 602, 'furniture-lamp')
    this.createObstacle(1696, 718, 'furniture-lamp')

    this.registerStation({
      id: 'cinema-screen',
      label: 'Cinema (Netflix / HBO / Prime / Viu / iQIYI)',
      gameType: 'cinema',
      x: cinemaX,
      y: cinemaY + 50,
      radius: 105,
    })
  }

  private createCoffeeSteam(x: number, y: number) {
    this.time.addEvent({
      delay: 750,
      loop: true,
      callback: () => {
        const puff = this.add.circle(x + Phaser.Math.Between(-4, 4), y, 3, 0xffffff, 0.55).setDepth(200)
        this.tweens.add({
          targets: puff,
          y: y - 22,
          alpha: 0,
          scale: 1.8,
          duration: 1400,
          ease: 'Sine.easeOut',
          onComplete: () => puff.destroy(),
        })
      },
    })
  }

  private registerStation(def: Omit<InteractiveStation, 'promptText'>) {
    const ring = this.add.circle(def.x, def.y + 8, 34, 0xfbbf24, 0.12).setDepth(4)
    this.tweens.add({
      targets: ring,
      scale: 1.18,
      alpha: 0.25,
      duration: 1200,
      yoyo: true,
      repeat: -1,
    })

    const labelPrefix =
      def.gameType === 'karaoke' ? '🎤 [E]' : def.gameType === 'cinema' ? '🎬 [E]' : '🎮 [E]'
    const promptText = this.add
      .text(def.x, def.y - 42, `${labelPrefix} ${def.label}`, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: '#0f172ae6',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(500)
      .setVisible(false)

    this.tweens.add({
      targets: promptText,
      y: def.y - 47,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })

    this.stations.push({ ...def, promptText })
  }

  private addPlant(x: number, y: number) {
    this.createObstacle(x, y, 'furniture-plant')
  }

  private createLocalPlayer(x: number, y: number) {
    this.playerContainer = this.add.container(x, y).setDepth(100 + Math.round(y / 10))

    this.localWhisperRing = this.add.circle(0, 14, 24, 0xa855f7, 0.25).setStrokeStyle(2, 0xc084fc, 0.85).setVisible(false)
    this.localDanceRing = this.add.circle(0, 15, 22, 0xf472b6, 0.22).setStrokeStyle(2, 0x38bdf8, 0.9).setVisible(false)
    this.localItRing = this.add.circle(0, 14, 27, 0xef4444, 0.26).setStrokeStyle(2.5, 0xf87171, 0.95).setVisible(false)
    this.tweens.add({
      targets: this.localItRing,
      scale: 1.16,
      alpha: 0.65,
      duration: 450,
      yoyo: true,
      repeat: -1,
    })

    this.playerAvatar = ensureAvatarLoaded(this, this.playerAvatar)
    this.localKartSprite = this.add.image(0, 11, 'gokart-down').setScale(0.62).setVisible(false)
    this.player = this.physics.add.sprite(0, 0, `${this.playerAvatar}-down-idle-0`)
    this.player.setScale(this.playerAvatar.startsWith('codex_') ? 0.32 : 0.54)
    this.player.play(`${this.playerAvatar}-idle-down`)

    this.playerNameText = this.add
      .text(0, -29, this.playerName, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#2563ebdd',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5)

    this.localEmoteBubble = this.add
      .text(0, -50, '', {
        fontSize: '18px',
        backgroundColor: '#ffffffea',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5)
      .setVisible(false)

    this.localItBadge = this.add
      .text(0, -47, '👹 IT!', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#dc2626ee',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setVisible(false)

    this.playerContainer.add([
      this.localWhisperRing,
      this.localDanceRing,
      this.localItRing,
      this.localKartSprite,
      this.player,
      this.playerNameText,
      this.localItBadge,
      this.localEmoteBubble,
    ])

    this.physics.world.enable(this.playerContainer)
    const containerBody = this.playerContainer.body as Phaser.Physics.Arcade.Body
    containerBody.setSize(22, 16)
    containerBody.setOffset(-11, 2)
    containerBody.setCollideWorldBounds(true)

    this.physics.add.collider(this.playerContainer, this.obstacles)
  }

  private setupControls() {
    if (!this.input.keyboard) return

    this.input.keyboard.disableGlobalCapture()

    this.cursors = {
      up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP, false),
      down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN, false),
      left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT, false),
      right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT, false),
      space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE, false),
      shift: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT, false),
    }

    this.wasd = {
      up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W, false),
      down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S, false),
      left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A, false),
      right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D, false),
    }

    this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E, false)
    this.kartKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K, false)
    this.danceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z, false)
    this.zoomInKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.PLUS, false)
    this.zoomOutKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.MINUS, false)
    this.zoomResetKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ZERO, false)

    this.emoteKeys = [
      { key: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE, false), emoji: '👋' },
      { key: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO, false), emoji: '🎉' },
      { key: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE, false), emoji: '❤️' },
      { key: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR, false), emoji: '☕' },
    ]
  }

  private setZoomLevel(nextZoom: number) {
    this.targetZoom = Phaser.Math.Clamp(Number(nextZoom.toFixed(2)), this.MIN_ZOOM, this.MAX_ZOOM)
    EventBus.emit('camera-zoom-updated', this.targetZoom)
  }

  private setupZoomAndDecorPointer() {
    this.input.mouse?.disableContextMenu()

    this.input.on('wheel', (_pointer: Phaser.Input.Pointer, _currentlyOver: any, _deltaX: number, deltaY: number) => {
      if (this.isInputBlocked()) return
      const step = deltaY > 0 ? -0.1 : 0.1
      this.setZoomLevel(this.targetZoom + step)
    })

    const getSnappedWorld = (pointer: Phaser.Input.Pointer) => {
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y)
      return {
        x: Phaser.Math.Clamp(Math.round(worldPt.x / 16) * 16, 48, 1730),
        y: Phaser.Math.Clamp(Math.round(worldPt.y / 16) * 16, 48, 850),
        rawX: worldPt.x,
        rawY: worldPt.y,
      }
    }

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      const pos = getSnappedWorld(pointer)
      if (this.decorTool?.mode === 'place' && this.ghostSprite) {
        this.ghostSprite.setPosition(pos.x, pos.y)
        this.ghostRing?.setPosition(pos.x, pos.y)
      } else if (this.decorTool?.mode === 'erase') {
        // Highlight nearest placed furniture item
        for (const item of this.customItems.values()) {
          const d = Phaser.Math.Distance.Between(pos.rawX, pos.rawY, item.data.x, item.data.y)
          item.sprite.setTint(d < 40 ? 0xf87171 : 0xffffff)
        }
      }
    })

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.decorTool) return
      if (pointer.button === 2) {
        EventBus.emit('clear-decor-tool')
        return
      }

      const pos = getSnappedWorld(pointer)

      if (this.decorTool.mode === 'place' && this.decorTool.itemType) {
        EventBus.emit('place-furniture-request', {
          type: this.decorTool.itemType,
          x: pos.x,
          y: pos.y,
        })
        const pulse = this.add.circle(pos.x, pos.y, 14, 0x34d399, 0.45).setDepth(590)
        this.tweens.add({
          targets: pulse,
          scale: 2.1,
          alpha: 0,
          duration: 260,
          ease: 'Cubic.easeOut',
          onComplete: () => pulse.destroy(),
        })
      } else if (this.decorTool.mode === 'erase') {
        let closestId: string | null = null
        let closestDist = 46
        for (const [id, item] of this.customItems.entries()) {
          const d = Phaser.Math.Distance.Between(pos.rawX, pos.rawY, item.data.x, item.data.y)
          if (d < closestDist) {
            closestDist = d
            closestId = id
          }
        }
        if (closestId) {
          EventBus.emit('remove-furniture-request', closestId)
        }
      }
    })
  }

  private syncPlacedFurniture(items: PlacedFurnitureData[]) {
    const incomingIds = new Set(items.map((i) => i.id))

    for (const [id, entity] of this.customItems.entries()) {
      if (!incomingIds.has(id)) {
        if (entity.isObstacle) {
          this.obstacles.remove(entity.sprite, true, true)
        } else {
          entity.sprite.destroy()
        }
        this.customItems.delete(id)
      }
    }

    for (const item of items) {
      if (this.customItems.has(item.id)) continue
      if (!this.textures.exists(item.type)) continue
      const catalogDef = DECOR_CATALOG.find((c) => c.type === item.type)
      const isWalkable = catalogDef?.isWalkable ?? false

      if (isWalkable) {
        const animKey = `anim-${item.type}`
        const sp = this.anims.exists(animKey)
          ? this.add.sprite(item.x, item.y, item.type).play(animKey)
          : this.add.image(item.x, item.y, item.type)
        sp.setScale(0.5)
        sp.setDepth(catalogDef?.isRug ? 3 : 10)
        this.customItems.set(item.id, { data: item, sprite: sp, isObstacle: false })
      } else {
        const sp = this.createObstacle(item.x, item.y, item.type)
        this.customItems.set(item.id, { data: item, sprite: sp, isObstacle: true })
      }
    }
  }

  private syncDesks(deskMap: Record<string, DeskCustomizationData>) {
    for (const [deskId, entity] of this.desks.entries()) {
      const info = deskMap[deskId]
      if (info) {
        entity.ownerId = info.ownerId
        entity.ownerName = info.ownerName
        entity.baseSprite.setTexture(`furniture-desk-${info.color || 'white'}`)
        entity.accSprite.setTexture(`desk-acc-${info.accessory || 'dual'}`)
        entity.ownerText.setText(`✨ ${info.ownerName}'s Desk`).setVisible(true)
      } else {
        entity.ownerId = null
        entity.ownerName = null
        entity.baseSprite.setTexture('furniture-desk-white')
        entity.accSprite.setTexture('desk-acc-dual')
        entity.ownerText.setVisible(false)
      }
    }
  }

  private isInputBlocked(): boolean {
    if (!this.inputEnabled) return true
    const active = document.activeElement
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
      return true
    }
    return false
  }

  private showLocalEmote(emoji: string) {
    this.localEmoteBubble.setText(emoji).setVisible(true).setScale(0.4)
    this.tweens.add({
      targets: this.localEmoteBubble,
      scale: 1,
      duration: 180,
      ease: 'Back.easeOut',
    })
    this.tweens.add({
      targets: this.player,
      y: -8,
      duration: 140,
      yoyo: true,
      repeat: 1,
      ease: 'Sine.easeOut',
    })

    if (this.localEmoteTimeout) window.clearTimeout(this.localEmoteTimeout)
    this.localEmoteTimeout = window.setTimeout(() => {
      this.localEmoteBubble?.setVisible(false)
    }, 2500)
  }

  private showRemoteEmote(rp: RemotePlayer, emoji: string) {
    rp.emoteBubble.setText(emoji).setVisible(true).setScale(0.4)
    this.tweens.add({
      targets: rp.emoteBubble,
      scale: 1,
      duration: 180,
      ease: 'Back.easeOut',
    })
    this.tweens.add({
      targets: rp.sprite,
      y: -8,
      duration: 140,
      yoyo: true,
      repeat: 1,
      ease: 'Sine.easeOut',
    })

    if (rp.emoteTimeout) window.clearTimeout(rp.emoteTimeout)
    rp.emoteTimeout = window.setTimeout(() => {
      rp.emoteBubble?.setVisible(false)
    }, 2500)
  }

  private onBus(event: string, fn: (...args: any[]) => void) {
    this.boundBusEvents.push({ event, fn })
    EventBus.on(event, fn)
  }

  private cleanupBusEvents() {
    for (const { event, fn } of this.boundBusEvents) {
      EventBus.off(event, fn)
    }
    this.boundBusEvents = []
    if (this.festiveTimer) {
      this.festiveTimer.destroy()
      this.festiveTimer = null
    }
    if (this.decorFxTimer) {
      this.decorFxTimer.destroy()
      this.decorFxTimer = null
    }
  }

  private setupEventListeners() {
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanupBusEvents())
    this.events.once(Phaser.Scenes.Events.DESTROY, () => this.cleanupBusEvents())

    this.onBus('set-game-input-enabled', (enabled: boolean) => {
      this.inputEnabled = enabled
    })

    this.onBus('set-camera-zoom', (nextZoom: number) => {
      this.setZoomLevel(nextZoom)
    })

    this.onBus('step-camera-zoom', (delta: number) => {
      this.setZoomLevel(this.targetZoom + delta)
    })

    this.onBus('office-theme-sync', (themeId: OfficeThemeId) => {
      if (themeId) this.applyOfficeTheme(themeId)
    })

    this.onBus('custom-furniture-sync', (items: PlacedFurnitureData[]) => {
      this.syncPlacedFurniture(items || [])
    })

    this.onBus('desks-sync', (desks: Record<string, DeskCustomizationData>) => {
      this.syncDesks(desks || {})
    })

    this.onBus('set-decorate-tool', (tool: { mode: 'place' | 'erase'; itemType?: DecorItemType } | null) => {
      this.decorTool = tool
      // Clear erase tint on previous items
      for (const item of this.customItems.values()) {
        item.sprite.clearTint()
      }

      if (this.ghostSprite) {
        this.ghostSprite.destroy()
        this.ghostSprite = null
      }
      if (this.ghostRing) {
        this.ghostRing.destroy()
        this.ghostRing = null
      }

      if (tool?.mode === 'place' && tool.itemType && this.textures.exists(tool.itemType)) {
        this.ghostRing = this.add
          .circle(this.playerContainer.x, this.playerContainer.y, 22, 0x34d399, 0.14)
          .setStrokeStyle(2, 0x34d399, 0.85)
          .setDepth(599)
        this.ghostSprite = this.add
          .image(this.playerContainer.x, this.playerContainer.y, tool.itemType)
          .setScale(0.5)
          .setAlpha(0.75)
          .setDepth(600)
      }
    })

    this.onBus('set-follow-player', (targetId: string | null) => {
      this.followTargetId = targetId
      this.runToTargetId = null
      EventBus.emit(
        'auto-nav-changed',
        targetId ? { mode: 'follow', targetId } : null
      )
    })

    this.onBus('set-run-to-player', (targetId: string | null) => {
      this.runToTargetId = targetId
      this.followTargetId = null
      EventBus.emit(
        'auto-nav-changed',
        targetId ? { mode: 'run', targetId } : null
      )
    })

    this.onBus('local-whisper-sync', (whisperId: string | null) => {
      this.localWhisperRing?.setVisible(Boolean(whisperId))
    })

    this.onBus('trigger-local-emote', (emoji: string) => {
      this.showLocalEmote(emoji)
    })

    this.onBus('remote-player-emote', (data: { id: string; emoji: string }) => {
      const rp = this.remotePlayers.get(data.id)
      if (rp) {
        this.showRemoteEmote(rp, data.emoji)
      }
    })

    this.onBus('update-local-profile', (data: { name?: string; avatar?: string }) => {
      if (data.name) {
        this.playerName = data.name
        this.playerNameText.setText(data.name)
      }
      if (data.avatar) {
        this.requestedPlayerAvatar = data.avatar
        this.playerAvatar = ensureAvatarLoaded(this, data.avatar)
        this.player.setScale(this.playerAvatar.startsWith('codex_') ? 0.32 : 0.54)
        this.currentAnimKey = ''
        this.player.play(`${this.playerAvatar}-idle-${this.currentDirection}`)
      }
    })

    this.onBus('custom-avatar-ready', (data: { requestedId: string; texturePrefix: string }) => {
      if (this.requestedPlayerAvatar === data.requestedId) {
        this.playerAvatar = data.texturePrefix
        this.player.setScale(0.32)
        this.currentAnimKey = ''
        this.player.play(`${this.playerAvatar}-idle-${this.currentDirection}`)
      }
      for (const rp of this.remotePlayers.values()) {
        if (rp.requestedAvatarId === data.requestedId) {
          rp.avatarKey = data.texturePrefix
          rp.sprite.setScale(0.32)
          rp.isPlayingAnim = ''
          rp.sprite.play(`${rp.avatarKey}-idle-${rp.direction}`)
        }
      }
    })

    this.onBus('remote-players-sync', (players: Record<string, any>, myId: string) => {
      if (myId) this.myPlayerId = myId
      for (const [id, remoteP] of this.remotePlayers.entries()) {
        if (!players[id] || id === myId) {
          remoteP.container.destroy()
          this.remotePlayers.delete(id)
        }
      }

      for (const [id, pData] of Object.entries(players)) {
        if (id === myId) continue
        if (this.remotePlayers.has(id)) {
          const rp = this.remotePlayers.get(id)!
          if (typeof pData.x === 'number' && !isNaN(pData.x)) rp.targetX = pData.x
          if (typeof pData.y === 'number' && !isNaN(pData.y)) rp.targetY = pData.y
          if (pData.direction) rp.direction = pData.direction
          this.updateRemotePlayerVisuals(rp, pData)
        } else {
          this.addRemotePlayer(id, pData)
        }
      }

      if (this.mapGameState) {
        this.syncMapGameVisuals(this.mapGameState)
      }
    })

    this.onBus('remote-player-moved', (data: { id: string; x: number; y: number; direction: Direction; avatar?: string; name?: string }) => {
      const rp = this.remotePlayers.get(data.id)
      if (rp) {
        if (typeof data.x === 'number' && !isNaN(data.x)) rp.targetX = data.x
        if (typeof data.y === 'number' && !isNaN(data.y)) rp.targetY = data.y
        if (data.direction) rp.direction = data.direction
      } else {
        this.addRemotePlayer(data.id, data)
      }
    })

    this.onBus('remote-player-left', (id: string) => {
      if (this.followTargetId === id || this.runToTargetId === id) {
        this.followTargetId = null
        this.runToTargetId = null
        EventBus.emit('auto-nav-changed', null)
      }
      const rp = this.remotePlayers.get(id)
      if (rp) {
        rp.container.destroy()
        this.remotePlayers.delete(id)
      }
    })

    this.onBus('mapgame-sync', (state: MapGameState) => {
      this.mapGameState = state
      this.syncMapGameVisuals(state)
    })

    this.onBus('mapgame-fx', (evt: MapGameEvent) => {
      this.handleMapGameFx(evt)
    })

    this.onBus('toggle-local-kart', () => {
      this.setKartMode(!this.inKart)
    })

    this.onBus('set-local-kart', (enabled: boolean) => {
      this.setKartMode(Boolean(enabled))
    })

    this.onBus('toggle-local-dance', () => {
      this.setDanceMode(!this.isDancing)
    })

    this.onBus('touch-move-vector', (data: { vx: number; vy: number; boost: boolean }) => {
      this.touchVx = data?.vx || 0
      this.touchVy = data?.vy || 0
      this.touchBoost = Boolean(data?.boost)
    })

    this.onBus('trigger-interact', () => {
      if (this.activeStationId) {
        const station = this.stations.find((s) => s.id === this.activeStationId)
        if (station) EventBus.emit('open-minigame', station.gameType)
      } else if (this.activeDeskId) {
        EventBus.emit('open-desk-customizer', this.activeDeskId)
      }
    })
  }

  private setKartMode(enabled: boolean, notify = true) {
    if (this.inKart === enabled) return
    if (enabled && this.isDancing) {
      this.setDanceMode(false)
    }
    this.inKart = enabled
    if (!enabled) {
      this.kartVelX = 0
      this.kartVelY = 0
    }
    if (this.localKartSprite && this.player) {
      this.localKartSprite.setVisible(enabled)
      this.localKartSprite.setTexture(`gokart-${this.currentDirection}`)
      this.player.y = enabled ? -4 : 0
    }
    this.playMapGameTone(enabled ? 360 : 520, enabled ? 620 : 320)
    EventBus.emit('local-kart-synced', enabled)
    if (notify) {
      EventBus.emit('player-kart-changed', enabled)
    }
  }

  private setDanceMode(enabled: boolean, notify = true) {
    if (this.isDancing === enabled) return
    if (enabled && this.inKart) {
      this.setKartMode(false)
    }
    this.isDancing = enabled
    this.localDanceRing?.setVisible(enabled)
    if (!enabled && this.player) {
      const baseScale = this.playerAvatar.startsWith('codex_') ? 0.32 : 0.54
      this.player.setScale(baseScale)
      this.player.angle = 0
      this.player.y = this.inKart ? -4 : 0
    }
    EventBus.emit('local-dance-synced', enabled)
    if (notify) {
      EventBus.emit('player-dance-changed', enabled)
    }
  }

  private spawnMusicNote(x: number, y: number) {
    const notes = ['🎵', '🎶', '✨']
    const note = notes[Math.floor(Math.random() * notes.length)]
    const txt = this.add
      .text(x + Phaser.Math.Between(-14, 14), y - 24, note, {
        fontSize: '13px',
      })
      .setOrigin(0.5)
      .setDepth(640)
    this.tweens.add({
      targets: txt,
      x: txt.x + Phaser.Math.Between(-10, 10),
      y: txt.y - 26,
      alpha: 0,
      duration: 850,
      ease: 'Sine.easeOut',
      onComplete: () => txt.destroy(),
    })
  }

  private spawnKartExhaust(x: number, y: number, dir: Direction, turbo: boolean) {
    const ox = dir === 'left' ? 18 : dir === 'right' ? -18 : Phaser.Math.Between(-5, 5)
    const oy = dir === 'up' ? 18 : dir === 'down' ? -4 : 12
    const color = turbo ? (Math.random() < 0.5 ? 0x38bdf8 : 0xf97316) : 0xe2e8f0
    const puff = this.add.circle(x + ox, y + oy, turbo ? 4.5 : 3.2, color, turbo ? 0.8 : 0.45).setDepth(95)
    this.tweens.add({
      targets: puff,
      x: puff.x + ox * 0.45,
      y: puff.y + (dir === 'up' ? 8 : -5),
      alpha: 0,
      scale: turbo ? 1.9 : 1.5,
      duration: turbo ? 260 : 340,
      onComplete: () => puff.destroy(),
    })
  }

  private syncMapGameVisuals(state: MapGameState) {
    const activeIds = new Set(state.phase === 'playing' ? state.stars.map((s) => s.id) : [])
    for (const [id, container] of this.mapStarObjects.entries()) {
      if (!activeIds.has(id)) {
        container.destroy()
        this.mapStarObjects.delete(id)
      }
    }

    if (state.phase === 'playing' && state.mode === 'star-rush') {
      for (const star of state.stars) {
        if (!this.mapStarObjects.has(star.id)) {
          const isBonus = star.kind === 'bonus'
          const glow = this.add
            .circle(0, 0, isBonus ? 18 : 14, isBonus ? 0x22d3ee : 0xfacc15, isBonus ? 0.34 : 0.25)
            .setStrokeStyle(2, isBonus ? 0xf472b6 : 0xfef08a, 0.9)
          const icon = this.add
            .text(0, 0, isBonus ? '🌟' : '⭐', {
              fontSize: isBonus ? '22px' : '18px',
            })
            .setOrigin(0.5)
          const box = this.add.container(star.x, star.y, [glow, icon]).setDepth(180)
          this.tweens.add({
            targets: box,
            y: star.y - 5,
            scale: 1.08,
            duration: 550,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
          })
          this.mapStarObjects.set(star.id, box)
        }
      }
    }

    if (state.phase === 'playing' && state.mode === 'race' && !this.inKart) {
      this.setKartMode(true)
    }

    if (this.raceCheckpointMarker) {
      this.raceCheckpointMarker.destroy()
      this.raceCheckpointMarker = null
    }

    if (state.phase === 'playing' && state.mode === 'race' && state.checkpoints?.length > 0) {
      const idx = (this.myPlayerId && state.scores[this.myPlayerId]?.score) || 0
      if (idx < state.checkpoints.length) {
        const cp = state.checkpoints[idx]
        const isLast = idx === state.checkpoints.length - 1
        const ring = this.add
          .circle(0, 0, 28, isLast ? 0xfacc15 : 0x22c55e, 0.24)
          .setStrokeStyle(3, isLast ? 0xfef08a : 0x4ade80, 0.95)
        const tag = this.add
          .text(0, -34, isLast ? '🏁 เส้นชัย!' : `🏁 จุด #${idx + 1}/${state.checkpoints.length}`, {
            fontFamily: 'system-ui, sans-serif',
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#ffffff',
            backgroundColor: isLast ? '#ca8a04ee' : '#15803dee',
            padding: { x: 7, y: 2 },
          })
          .setOrigin(0.5)
        const marker = this.add.container(cp.x, cp.y, [ring, tag]).setDepth(185)
        this.tweens.add({
          targets: ring,
          scale: 1.22,
          alpha: 0.55,
          duration: 480,
          yoyo: true,
          repeat: -1,
        })
        this.raceCheckpointMarker = marker
      }
    }

    const isTag = state.phase === 'playing' && state.mode === 'tag'
    const isLocalIt = isTag && Boolean(this.myPlayerId && state.itPlayerId === this.myPlayerId)
    this.localItRing?.setVisible(isLocalIt)
    this.localItBadge?.setVisible(isLocalIt)

    for (const [id, rp] of this.remotePlayers.entries()) {
      const isIt = isTag && state.itPlayerId === id
      rp.itRing.setVisible(isIt)
      rp.itBadge.setVisible(isIt)
    }
  }

  private playMapGameTone(freq: number, freqEnd: number) {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AudioCtx) return
      const ctx = new AudioCtx()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(freqEnd, ctx.currentTime + 0.14)
      gain.gain.setValueAtTime(0.08, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.17)
      osc.onended = () => {
        ctx.close().catch(() => {})
      }
    } catch {
      // Audio playback blocked before interaction or unsupported
    }
  }

  private handleMapGameFx(evt: MapGameEvent) {
    if (evt.type === 'star-collected') {
      const pts = evt.points || 1
      const label = pts > 1 ? `+${pts} 🌟` : '+1 ⭐'
      const txt = this.add
        .text(evt.x, evt.y - 10, label, {
          fontFamily: 'system-ui, sans-serif',
          fontSize: pts > 1 ? '15px' : '13px',
          fontStyle: 'bold',
          color: pts > 1 ? '#67e8f9' : '#fde047',
          backgroundColor: '#0f172acc',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(650)
      this.tweens.add({
        targets: txt,
        y: evt.y - 42,
        alpha: 0,
        duration: 750,
        ease: 'Cubic.easeOut',
        onComplete: () => txt.destroy(),
      })
      if (evt.playerId === this.myPlayerId) {
        this.playMapGameTone(pts > 1 ? 660 : 520, pts > 1 ? 1040 : 780)
      }
    } else if (evt.type === 'tagged') {
      const txt = this.add
        .text(evt.x, evt.y - 26, `👉 แปะ! ${evt.targetName || ''}`, {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#fecaca',
          backgroundColor: '#dc2626ee',
          padding: { x: 7, y: 3 },
        })
        .setOrigin(0.5)
        .setDepth(650)
      this.tweens.add({
        targets: txt,
        y: evt.y - 58,
        alpha: 0,
        duration: 1000,
        ease: 'Cubic.easeOut',
        onComplete: () => txt.destroy(),
      })
      this.playMapGameTone(440, 260)
    } else if (evt.type === 'checkpoint') {
      const txt = this.add
        .text(evt.x, evt.y - 18, `🏁 ${evt.playerName || ''} ผ่านจุด #${evt.points || 1}!`, {
          fontFamily: 'system-ui, sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#dcfce7',
          backgroundColor: '#16a34aee',
          padding: { x: 7, y: 3 },
        })
        .setOrigin(0.5)
        .setDepth(650)
      this.tweens.add({
        targets: txt,
        y: evt.y - 52,
        alpha: 0,
        duration: 850,
        ease: 'Cubic.easeOut',
        onComplete: () => txt.destroy(),
      })
      if (evt.playerId === this.myPlayerId) {
        this.playMapGameTone(580, 980)
      }
    }
  }

  private addRemotePlayer(id: string, data: any) {
    const x = typeof data.x === 'number' && !isNaN(data.x) ? data.x : 1120
    const y = typeof data.y === 'number' && !isNaN(data.y) ? data.y : 560
    const container = this.add.container(x, y).setDepth(100 + Math.round(y / 10))

    const whisperRing = this.add.circle(0, 14, 24, 0xa855f7, 0.25).setStrokeStyle(2, 0xc084fc, 0.85).setVisible(Boolean(data.whisperId))
    const remoteIsDancing = Boolean(data.isDancing) && !data.inKart
    const danceRing = this.add.circle(0, 15, 22, 0xf472b6, 0.22).setStrokeStyle(2, 0x38bdf8, 0.9).setVisible(remoteIsDancing)
    const isItNow =
      this.mapGameState?.phase === 'playing' &&
      this.mapGameState.mode === 'tag' &&
      this.mapGameState.itPlayerId === id
    const itRing = this.add.circle(0, 14, 27, 0xef4444, 0.26).setStrokeStyle(2.5, 0xf87171, 0.95).setVisible(isItNow)
    this.tweens.add({
      targets: itRing,
      scale: 1.16,
      alpha: 0.65,
      duration: 450,
      yoyo: true,
      repeat: -1,
    })

    const requestedAvatar = data.avatar || 'char2'
    const dir: Direction = ['down', 'left', 'right', 'up'].includes(data.direction) ? data.direction : 'down'
    const remoteInKart = Boolean(data.inKart)
    const kartSprite = this.add
      .image(0, 11, `gokart-${dir}`)
      .setScale(0.62)
      .setVisible(remoteInKart)
    const avatarKey = ensureAvatarLoaded(this, requestedAvatar)
    const sprite = this.add.sprite(0, remoteInKart ? -4 : 0, `${avatarKey}-${dir}-idle-0`)
    sprite.setScale(avatarKey.startsWith('codex_') ? 0.32 : 0.54)
    sprite.setInteractive({ useHandCursor: true })
    sprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.decorTool || pointer.rightButtonDown()) return
      EventBus.emit('player-clicked', id)
    })
    const initAnim = `${avatarKey}-idle-${dir}`
    sprite.play(initAnim)

    const nameText = this.add
      .text(0, -29, data.name || 'Co-worker', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#334155dd',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5)

    const statusIcon = this.add
      .text(0, -43, '', {
        fontSize: '10px',
      })
      .setOrigin(0.5)

    const emoteBubble = this.add
      .text(0, -58, '', {
        fontSize: '18px',
        backgroundColor: '#ffffffea',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5)
      .setVisible(false)

    const itBadge = this.add
      .text(0, -56, '👹 IT!', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#dc2626ee',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5)
      .setVisible(isItNow)

    container.add([whisperRing, danceRing, itRing, kartSprite, sprite, nameText, statusIcon, itBadge, emoteBubble])

    const rp: RemotePlayer = {
      container,
      sprite,
      kartSprite,
      nameText,
      statusIcon,
      emoteBubble,
      whisperRing,
      itRing,
      danceRing,
      itBadge,
      avatarKey,
      requestedAvatarId: requestedAvatar,
      inKart: remoteInKart,
      isDancing: remoteIsDancing,
      direction: dir,
      targetX: x,
      targetY: y,
      isPlayingAnim: initAnim,
    }

    this.remotePlayers.set(id, rp)
    this.updateRemotePlayerVisuals(rp, data)
  }

  private updateRemotePlayerVisuals(rp: RemotePlayer, data: any) {
    rp.nameText.setText(data.name || 'Co-worker')
    const nextRequestedAvatar = data.avatar || rp.requestedAvatarId
    if (nextRequestedAvatar && nextRequestedAvatar !== rp.requestedAvatarId) {
      rp.requestedAvatarId = nextRequestedAvatar
      rp.avatarKey = ensureAvatarLoaded(this, nextRequestedAvatar)
      const baseScale = rp.avatarKey.startsWith('codex_') ? 0.32 : 0.54
      rp.sprite.setScale(baseScale)
      rp.isPlayingAnim = ''
      rp.sprite.play(`${rp.avatarKey}-idle-${rp.direction}`)
    }
    rp.whisperRing.setVisible(Boolean(data.whisperId))
    if (typeof data.inKart === 'boolean') {
      rp.inKart = data.inKart
      rp.kartSprite.setVisible(rp.inKart)
      rp.sprite.y = rp.inKart ? -4 : 0
    }
    if (typeof data.isDancing === 'boolean') {
      rp.isDancing = data.isDancing && !rp.inKart
      rp.danceRing.setVisible(rp.isDancing)
      if (!rp.isDancing) {
        const baseScale = rp.avatarKey.startsWith('codex_') ? 0.32 : 0.54
        rp.sprite.setScale(baseScale)
        rp.sprite.angle = 0
        rp.sprite.y = rp.inKart ? -4 : 0
      }
    }
    let status = ''
    if (data.isMuted) status += ' 🔇'
    if (data.isVideoOff) status += ' 📷❌'
    if (data.isScreenSharing) status += ' 🖥️'
    if (data.activeGame) status += ' 🎮'
    if (data.whisperId) status += ' 🤫'
    if (rp.inKart) status += ' 🏎️'
    if (rp.isDancing) status += ' 💃'
    rp.statusIcon.setText(status.trim())
  }

  update(time: number) {
    if (!this.playerContainer || !this.playerContainer.body) return

    if (Math.abs(this.cameras.main.zoom - this.targetZoom) > 0.002) {
      this.cameras.main.zoom = Phaser.Math.Linear(this.cameras.main.zoom, this.targetZoom, 0.22)
    }

    const body = this.playerContainer.body as Phaser.Physics.Arcade.Body
    const isSprinting = !this.isInputBlocked() && (this.cursors.shift?.isDown || this.touchBoost)
    let activeSpeed = isSprinting ? 265 : 175
    body.setVelocity(0)

    let isMoving = false
    let dir: Direction = this.currentDirection

    if (!this.isInputBlocked()) {
      let manualInput = false
      if (this.cursors.left.isDown || this.wasd.left.isDown) {
        body.setVelocityX(-activeSpeed)
        dir = 'left'
        isMoving = true
        manualInput = true
      } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
        body.setVelocityX(activeSpeed)
        dir = 'right'
        isMoving = true
        manualInput = true
      }

      if (this.cursors.up.isDown || this.wasd.up.isDown) {
        body.setVelocityY(-activeSpeed)
        dir = 'up'
        isMoving = true
        manualInput = true
      } else if (this.cursors.down.isDown || this.wasd.down.isDown) {
        body.setVelocityY(activeSpeed)
        dir = 'down'
        isMoving = true
        manualInput = true
      }

      if (!manualInput && (Math.abs(this.touchVx) > 0.05 || Math.abs(this.touchVy) > 0.05)) {
        body.setVelocity(this.touchVx * activeSpeed, this.touchVy * activeSpeed)
        isMoving = true
        manualInput = true
        if (Math.abs(this.touchVx) > Math.abs(this.touchVy)) {
          dir = this.touchVx > 0 ? 'right' : 'left'
        } else {
          dir = this.touchVy > 0 ? 'down' : 'up'
        }
      }

      if (manualInput && (this.followTargetId || this.runToTargetId)) {
        this.followTargetId = null
        this.runToTargetId = null
        EventBus.emit('auto-nav-changed', null)
      }

      // Auto-Run or Auto-Follow movement if no manual key held
      if (!manualInput && (this.runToTargetId || this.followTargetId)) {
        const navId = this.runToTargetId || this.followTargetId
        const target = navId ? this.remotePlayers.get(navId) : undefined

        if (!target) {
          this.followTargetId = null
          this.runToTargetId = null
          EventBus.emit('auto-nav-changed', null)
        } else {
          const dx = target.container.x - this.playerContainer.x
          const dy = target.container.y - this.playerContainer.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          const stopRadius = this.runToTargetId ? 44 : 56

          if (dist > stopRadius) {
            activeSpeed = this.runToTargetId ? 275 : 210
            body.setVelocity((dx / dist) * activeSpeed, (dy / dist) * activeSpeed)
            isMoving = true
            if (Math.abs(dx) > Math.abs(dy)) {
              dir = dx > 0 ? 'right' : 'left'
            } else {
              dir = dy > 0 ? 'down' : 'up'
            }
          } else if (this.runToTargetId) {
            // Arrived at teammate!
            this.runToTargetId = null
            EventBus.emit('auto-nav-changed', null)
          }
        }
      }

      if (Phaser.Input.Keyboard.JustDown(this.interactKey)) {
        if (this.activeStationId) {
          const station = this.stations.find((s) => s.id === this.activeStationId)
          if (station) EventBus.emit('open-minigame', station.gameType)
        } else if (this.activeDeskId) {
          EventBus.emit('open-desk-customizer', this.activeDeskId)
        }
      }

      if (Phaser.Input.Keyboard.JustDown(this.kartKey)) {
        this.setKartMode(!this.inKart)
      }

      if (Phaser.Input.Keyboard.JustDown(this.danceKey)) {
        this.setDanceMode(!this.isDancing)
      }

      if (Phaser.Input.Keyboard.JustDown(this.zoomInKey)) {
        this.setZoomLevel(this.targetZoom + 0.15)
      } else if (Phaser.Input.Keyboard.JustDown(this.zoomOutKey)) {
        this.setZoomLevel(this.targetZoom - 0.15)
      } else if (Phaser.Input.Keyboard.JustDown(this.zoomResetKey)) {
        this.setZoomLevel(this.DEFAULT_ZOOM)
      }

      for (const ek of this.emoteKeys) {
        if (Phaser.Input.Keyboard.JustDown(ek.key)) {
          this.showLocalEmote(ek.emoji)
          EventBus.emit('send-emote', ek.emoji)
        }
      }
    }

    this.currentDirection = dir
    if (this.inKart) {
      const kartTopSpeed = isSprinting ? 430 : 310
      if (body.velocity.lengthSq() > 1) {
        body.velocity.normalize().scale(kartTopSpeed)
        this.kartVelX = Phaser.Math.Linear(this.kartVelX, body.velocity.x, 0.18)
        this.kartVelY = Phaser.Math.Linear(this.kartVelY, body.velocity.y, 0.18)
      } else {
        this.kartVelX *= 0.88
        this.kartVelY *= 0.88
        if (Math.abs(this.kartVelX) < 8) this.kartVelX = 0
        if (Math.abs(this.kartVelY) < 8) this.kartVelY = 0
      }
      body.setVelocity(this.kartVelX, this.kartVelY)
      this.localKartSprite?.setTexture(`gokart-${dir}`)

      if (this.kartVelX * this.kartVelX + this.kartVelY * this.kartVelY > 900 && time > this.lastExhaustTime + 65) {
        this.lastExhaustTime = time
        this.spawnKartExhaust(this.playerContainer.x, this.playerContainer.y, dir, Boolean(isSprinting))
      }
    } else {
      body.velocity.normalize().scale(activeSpeed)
    }

    const desiredAnim = `${this.playerAvatar}-${(isMoving || this.isDancing) && !this.inKart ? 'walk' : 'idle'}-${dir}`
    if (this.currentAnimKey !== desiredAnim) {
      this.currentAnimKey = desiredAnim
      this.player.play(desiredAnim, true)
    }

    const localBaseScale = this.playerAvatar.startsWith('codex_') ? 0.32 : 0.54
    if (this.isDancing && !this.inKart) {
      const beat = time * 0.012
      const pulse = 1 + Math.abs(Math.sin(beat)) * 0.08
      this.player.y = -Math.abs(Math.sin(beat)) * 6
      this.player.angle = Math.sin(beat * 0.5) * 10
      this.player.setScale(localBaseScale * (2 - pulse), localBaseScale * pulse)
      const ringColors = [0xf472b6, 0x38bdf8, 0xfacc15, 0xa855f7]
      const ringStroke = ringColors[Math.floor(time / 240) % ringColors.length]
      this.localDanceRing?.setStrokeStyle(2, ringStroke, 0.9)
      if (time > this.lastMusicNoteTime + 580) {
        this.lastMusicNoteTime = time
        this.spawnMusicNote(this.playerContainer.x, this.playerContainer.y)
      }
    } else if (this.player.angle !== 0) {
      this.player.angle = 0
      this.player.y = this.inKart ? -4 : 0
      this.player.setScale(localBaseScale)
    }

    this.playerContainer.setDepth(100 + Math.round(this.playerContainer.y / 10))

    this.checkCurrentZone()
    this.checkNearbyStations()
    this.checkNearbyDesks()

    if (this.mapGameState?.phase === 'playing' && time > this.lastCollectEmitTime + 140) {
      if (this.mapGameState.mode === 'star-rush') {
        for (const star of this.mapGameState.stars) {
          if (Phaser.Math.Distance.Between(this.playerContainer.x, this.playerContainer.y, star.x, star.y) <= 40) {
            this.lastCollectEmitTime = time
            EventBus.emit('mapgame-collect-request')
            break
          }
        }
      } else if (this.mapGameState.mode === 'race' && this.mapGameState.checkpoints?.length > 0) {
        const idx = (this.myPlayerId && this.mapGameState.scores[this.myPlayerId]?.score) || 0
        const cp = this.mapGameState.checkpoints[idx]
        if (cp && Phaser.Math.Distance.Between(this.playerContainer.x, this.playerContainer.y, cp.x, cp.y) <= 50) {
          this.lastCollectEmitTime = time
          EventBus.emit('mapgame-collect-request')
        }
      }
    }

    for (const rp of this.remotePlayers.values()) {
      const dx = rp.targetX - rp.container.x
      const dy = rp.targetY - rp.container.y
      const distSq = dx * dx + dy * dy
      const remoteMoving = distSq > 2.2

      if (remoteMoving) {
        rp.container.x = Phaser.Math.Linear(rp.container.x, rp.targetX, 0.25)
        rp.container.y = Phaser.Math.Linear(rp.container.y, rp.targetY, 0.25)
      } else {
        rp.container.x = rp.targetX
        rp.container.y = rp.targetY
      }

      rp.container.setDepth(100 + Math.round(rp.container.y / 10))
      if (rp.inKart) {
        rp.kartSprite.setTexture(`gokart-${rp.direction}`)
      }

      const rpBaseScale = rp.avatarKey.startsWith('codex_') ? 0.32 : 0.54
      if (rp.isDancing && !rp.inKart) {
        const beat = time * 0.012
        const pulse = 1 + Math.abs(Math.sin(beat)) * 0.08
        rp.sprite.y = -Math.abs(Math.sin(beat)) * 6
        rp.sprite.angle = Math.sin(beat * 0.5) * 10
        rp.sprite.setScale(rpBaseScale * (2 - pulse), rpBaseScale * pulse)
      } else if (rp.sprite.angle !== 0) {
        rp.sprite.angle = 0
        rp.sprite.y = rp.inKart ? -4 : 0
        rp.sprite.setScale(rpBaseScale)
      }

      const remoteAnim = `${rp.avatarKey}-${(remoteMoving || rp.isDancing) && !rp.inKart ? 'walk' : 'idle'}-${rp.direction}`
      if (rp.isPlayingAnim !== remoteAnim) {
        rp.isPlayingAnim = remoteAnim
        rp.sprite.play(remoteAnim, true)
      }
    }

    if (time > this.lastSentTime + 40) {
      const curX = Math.round(this.playerContainer.x)
      const curY = Math.round(this.playerContainer.y)
      const hasMoved = curX !== this.lastX || curY !== this.lastY || dir !== this.lastDir
      const isHeartbeat = time > this.lastHeartbeatTime + 1500

      if (hasMoved || isHeartbeat) {
        this.lastX = curX
        this.lastY = curY
        this.lastDir = dir
        this.lastSentTime = time
        if (isHeartbeat) this.lastHeartbeatTime = time

        EventBus.emit('player-moved', {
          x: curX,
          y: curY,
          direction: dir,
          zone: this.currentZone,
        })
      }
    }
  }

  private checkNearbyStations() {
    const px = this.playerContainer.x
    const py = this.playerContainer.y

    let nearest: InteractiveStation | null = null
    let nearestDist = Infinity

    for (const s of this.stations) {
      const dist = Phaser.Math.Distance.Between(px, py, s.x, s.y)
      const inRange = dist <= s.radius
      s.promptText.setVisible(inRange)
      if (inRange && dist < nearestDist) {
        nearest = s
        nearestDist = dist
      }
    }

    const nextId = nearest ? nearest.id : null
    if (nextId !== this.activeStationId) {
      this.activeStationId = nextId
      EventBus.emit(
        'nearby-station-changed',
        nearest ? { id: nearest.id, label: nearest.label, gameType: nearest.gameType } : null
      )
    }
  }

  private checkNearbyDesks() {
    const px = this.playerContainer.x
    const py = this.playerContainer.y

    let nearest: DeskEntity | null = null
    let nearestDist = Infinity

    for (const d of this.desks.values()) {
      const dist = Phaser.Math.Distance.Between(px, py, d.x, d.y)
      const inRange = dist <= 64
      d.promptText.setVisible(inRange)
      if (inRange && dist < nearestDist) {
        nearest = d
        nearestDist = dist
      }
    }

    const nextId = nearest ? nearest.id : null
    if (nextId !== this.activeDeskId) {
      this.activeDeskId = nextId
      EventBus.emit(
        'nearby-desk-changed',
        nearest
          ? {
            deskId: nearest.id,
            ownerId: nearest.ownerId,
            ownerName: nearest.ownerName,
          }
          : null
      )
    }
  }

  private checkCurrentZone() {
    const px = this.playerContainer.x
    const py = this.playerContainer.y

    let foundZone = 'Open Space'
    for (const z of this.zones) {
      if (Phaser.Geom.Rectangle.Contains(z.rect, px, py)) {
        foundZone = z.name
        break
      }
    }

    if (foundZone !== this.currentZone) {
      this.currentZone = foundZone
      EventBus.emit('zone-changed', foundZone)
    }
  }
}
