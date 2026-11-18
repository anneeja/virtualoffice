import Phaser from 'phaser'
import { EventBus } from '../EventBus'

interface ZoneDef {
  name: string
  rect: Phaser.Geom.Rectangle
  color: number
}

interface RemotePlayer {
  container: Phaser.GameObjects.Container
  sprite: Phaser.GameObjects.Sprite
  nameText: Phaser.GameObjects.Text
  statusIcon: Phaser.GameObjects.Text
  targetX: number
  targetY: number
}

export class OfficeScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite
  private playerContainer!: Phaser.GameObjects.Container
  private playerNameText!: Phaser.GameObjects.Text
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd!: {
    up: Phaser.Input.Keyboard.Key
    down: Phaser.Input.Keyboard.Key
    left: Phaser.Input.Keyboard.Key
    right: Phaser.Input.Keyboard.Key
  }

  private obstacles!: Phaser.Physics.Arcade.StaticGroup
  private zones: ZoneDef[] = []
  private currentZone: string = 'Lobby'
  private remotePlayers = new Map<string, RemotePlayer>()
  
  private lastSentTime = 0
  private lastHeartbeatTime = 0
  private lastX = 0
  private lastY = 0

  private playerName: string = 'You'
  private playerAvatar: string = 'char1'

  constructor() {
    super('OfficeScene')
  }

  init(data: { name?: string; avatar?: string }) {
    if (data.name) this.playerName = data.name
    if (data.avatar) this.playerAvatar = data.avatar
  }

  create() {
    // Office World Dimensions: 1400 x 900
    const WORLD_WIDTH = 1400
    const WORLD_HEIGHT = 900

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
    this.obstacles = this.physics.add.staticGroup()

    // 1. Build Office Floor & Zones
    this.buildMap(WORLD_WIDTH, WORLD_HEIGHT)

    // 2. Spawn Local Player
    this.createLocalPlayer(450, 500)

    // 3. Setup Input Controls
    this.setupControls()

    // 4. Setup Camera
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
    this.cameras.main.startFollow(this.playerContainer, true, 0.08, 0.08)
    this.cameras.main.setZoom(1.2)

    // 5. Setup Event Listeners from React
    this.setupEventListeners()

    // Notify React that the scene is ready and request player sync
    EventBus.emit('scene-ready', this)
    EventBus.emit('request-players-sync')
  }

  private buildMap(width: number, height: number) {
    // Base Floor (Wood plank for entire office)
    for (let x = 0; x < width; x += 32) {
      for (let y = 0; y < height; y += 32) {
        this.add.image(x + 16, y + 16, 'tile-wood')
      }
    }

    // Define Special Zones
    this.zones = [
      {
        name: 'Boardroom A',
        rect: new Phaser.Geom.Rectangle(60, 60, 420, 300),
        color: 0x3182ce,
      },
      {
        name: 'Quiet Focus Area',
        rect: new Phaser.Geom.Rectangle(560, 60, 400, 300),
        color: 0x38a169,
      },
      {
        name: 'Coffee Lounge',
        rect: new Phaser.Geom.Rectangle(1020, 60, 320, 350),
        color: 0xdd6b20,
      },
      {
        name: 'Open Workspace',
        rect: new Phaser.Geom.Rectangle(60, 420, 900, 420),
        color: 0x805ad5,
      },
      {
        name: 'Lobby',
        rect: new Phaser.Geom.Rectangle(1000, 460, 340, 380),
        color: 0x718096,
      },
    ]

    // Render Carpet & Banners for Zones
    for (const zone of this.zones) {
      const g = this.add.graphics()
      
      // Carpet floor
      if (zone.name.includes('Boardroom') || zone.name.includes('Quiet')) {
        for (let x = zone.rect.x; x < zone.rect.right; x += 32) {
          for (let y = zone.rect.y; y < zone.rect.bottom; y += 32) {
            this.add.image(x + 16, y + 16, 'tile-carpet')
          }
        }
      } else if (zone.name.includes('Coffee')) {
        for (let x = zone.rect.x; x < zone.rect.right; x += 32) {
          for (let y = zone.rect.y; y < zone.rect.bottom; y += 32) {
            this.add.image(x + 16, y + 16, 'tile-lounge')
          }
        }
      }

      // Zone border glow
      g.lineStyle(2, zone.color, 0.4)
      g.strokeRect(zone.rect.x, zone.rect.y, zone.rect.width, zone.rect.height)

      // Zone label header
      this.add.text(zone.rect.x + 12, zone.rect.y + 10, `📍 ${zone.name}`, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '13px',
        color: '#ffffff',
        backgroundColor: '#1a202caa',
        padding: { x: 8, y: 4 },
      }).setDepth(5)
    }

    // Outer Boundary Walls (Obstacles)
    this.createOuterWalls(width, height)

    // Furnish Boardroom A
    this.furnishBoardroom()

    // Furnish Open Workspace Desks
    this.furnishOpenWorkspace()

    // Furnish Coffee Lounge
    this.furnishLounge()

    // Add Decorative Plants
    this.addPlant(50, 430)
    this.addPlant(940, 430)
    this.addPlant(1020, 430)
    this.addPlant(970, 70)
  }

  private createOuterWalls(width: number, height: number) {
    // Top & Bottom walls
    for (let x = 0; x < width; x += 32) {
      const topW = this.obstacles.create(x + 16, 16, 'tile-wall')
      const btmW = this.obstacles.create(x + 16, height - 16, 'tile-wall')
      topW.refreshBody()
      btmW.refreshBody()
    }
    // Left & Right walls
    for (let y = 0; y < height; y += 32) {
      const lW = this.obstacles.create(16, y + 16, 'tile-wall')
      const rW = this.obstacles.create(width - 16, y + 16, 'tile-wall')
      lW.refreshBody()
      rW.refreshBody()
    }

    // Glass partitions around Boardroom A with entrance opening
    for (let y = 60; y <= 360; y += 32) {
      if (y < 220 || y > 300) { // Doorway opening
        const wall = this.obstacles.create(480, y + 16, 'tile-glass')
        wall.refreshBody()
      }
    }
  }

  private furnishBoardroom() {
    // Conference table in center
    const table = this.obstacles.create(270, 210, 'furniture-conference-table')
    table.refreshBody()

    // Chairs around table
    this.add.image(210, 155, 'furniture-chair')
    this.add.image(270, 155, 'furniture-chair')
    this.add.image(330, 155, 'furniture-chair')

    this.add.image(210, 265, 'furniture-chair')
    this.add.image(270, 265, 'furniture-chair')
    this.add.image(330, 265, 'furniture-chair')

    // Whiteboard on top wall
    const wb = this.obstacles.create(270, 80, 'furniture-whiteboard')
    wb.refreshBody()
  }

  private furnishOpenWorkspace() {
    // 2x3 Grid of Double Desks
    const startX = 140
    const startY = 480
    const colSpacing = 280
    const rowSpacing = 160

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const x = startX + col * colSpacing
        const y = startY + row * rowSpacing

        // Desk 1
        const d1 = this.obstacles.create(x, y, 'furniture-desk')
        d1.refreshBody()
        this.add.image(x, y + 36, 'furniture-chair')

        // Desk 2 (Facing desk 1)
        const d2 = this.obstacles.create(x + 70, y, 'furniture-desk')
        d2.refreshBody()
        this.add.image(x + 70, y + 36, 'furniture-chair')
      }
    }
  }

  private furnishLounge() {
    // Sofas
    const s1 = this.obstacles.create(1180, 180, 'furniture-sofa')
    s1.refreshBody()
    const s2 = this.obstacles.create(1180, 280, 'furniture-sofa')
    s2.refreshBody()

    // Water cooler
    const cooler = this.obstacles.create(1300, 120, 'furniture-cooler')
    cooler.refreshBody()

    // Coffee machine table
    const coffeeTable = this.obstacles.create(1080, 120, 'furniture-desk')
    coffeeTable.refreshBody()
  }

  private addPlant(x: number, y: number) {
    const p = this.obstacles.create(x, y, 'furniture-plant')
    p.refreshBody()
  }

  private createLocalPlayer(x: number, y: number) {
    // Create container for player + name tag
    this.playerContainer = this.add.container(x, y).setDepth(25)

    // Player sprite
    this.player = this.physics.add.sprite(0, 0, `${this.playerAvatar}-down`)
    this.player.setSize(20, 20)
    this.player.setOffset(6, 12)
    this.player.setCollideWorldBounds(true)

    // Name tag
    this.playerNameText = this.add.text(0, -22, this.playerName, {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '11px',
      color: '#ffffff',
      backgroundColor: '#2b6cb0dd',
      padding: { x: 5, y: 2 },
    }).setOrigin(0.5)

    this.playerContainer.add([this.player, this.playerNameText])

    // Physics on container wrapper
    this.physics.world.enable(this.playerContainer)
    const containerBody = this.playerContainer.body as Phaser.Physics.Arcade.Body
    containerBody.setSize(22, 22)
    containerBody.setOffset(-11, -11)
    containerBody.setCollideWorldBounds(true)

    // Collide with office obstacles
    this.physics.add.collider(this.playerContainer, this.obstacles)
  }

  private setupControls() {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys()
      this.wasd = {
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      }
    }
  }

  private setupEventListeners() {
    // Update local profile
    EventBus.on('update-local-profile', (data: { name?: string; avatar?: string }) => {
      if (data.name) {
        this.playerName = data.name
        this.playerNameText.setText(data.name)
      }
      if (data.avatar) {
        this.playerAvatar = data.avatar
        this.player.setTexture(`char-sheet-${data.avatar}`)
      }
    })

    // Handle remote players from Socket.io
    EventBus.on('remote-players-sync', (players: Record<string, any>, myId: string) => {
      // Remove disconnected
      for (const [id, remoteP] of this.remotePlayers.entries()) {
        if (!players[id] || id === myId) {
          remoteP.container.destroy()
          this.remotePlayers.delete(id)
        }
      }

      // Add or update
      for (const [id, pData] of Object.entries(players)) {
        if (id === myId) continue
        if (this.remotePlayers.has(id)) {
          const rp = this.remotePlayers.get(id)!
          rp.targetX = pData.x
          rp.targetY = pData.y
          this.updateRemotePlayerVisuals(rp, pData)
        } else {
          this.addRemotePlayer(id, pData)
        }
      }
    })

    EventBus.on('remote-player-moved', (data: { id: string; x: number; y: number; direction: string; avatar?: string; name?: string }) => {
      const rp = this.remotePlayers.get(data.id)
      if (rp) {
        if (typeof data.x === 'number' && !isNaN(data.x)) rp.targetX = data.x
        if (typeof data.y === 'number' && !isNaN(data.y)) rp.targetY = data.y
        const avKey = (rp.sprite as any).avatarKey || 'char2'
        this.setSpriteDirection(rp.sprite, avKey, data.direction)
      } else {
        // If player was not yet registered in scene, create them immediately!
        this.addRemotePlayer(data.id, data)
      }
    })

    EventBus.on('remote-player-left', (id: string) => {
      const rp = this.remotePlayers.get(id)
      if (rp) {
        rp.container.destroy()
        this.remotePlayers.delete(id)
      }
    })
  }

  private addRemotePlayer(id: string, data: any) {
    const x = typeof data.x === 'number' && !isNaN(data.x) ? data.x : 450
    const y = typeof data.y === 'number' && !isNaN(data.y) ? data.y : 450
    const container = this.add.container(x, y).setDepth(20)

    const avatarKey = data.avatar || 'char2'
    const sprite = this.add.sprite(0, 0, `${avatarKey}-down`)
    ;(sprite as any).avatarKey = avatarKey

    const nameText = this.add.text(0, -22, data.name || 'Co-worker', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '11px',
      color: '#ffffff',
      backgroundColor: '#4a5568cc',
      padding: { x: 5, y: 2 },
    }).setOrigin(0.5)

    const statusIcon = this.add.text(0, -36, '', {
      fontSize: '10px',
    }).setOrigin(0.5)

    container.add([sprite, nameText, statusIcon])

    const rp: RemotePlayer = {
      container,
      sprite,
      nameText,
      statusIcon,
      targetX: x,
      targetY: y,
    }

    this.remotePlayers.set(id, rp)
    this.updateRemotePlayerVisuals(rp, data)
  }

  private updateRemotePlayerVisuals(rp: RemotePlayer, data: any) {
    rp.nameText.setText(data.name || 'Co-worker')
    let status = ''
    if (data.isMuted) status += ' 🔇'
    if (data.isVideoOff) status += ' 📷❌'
    if (data.isScreenSharing) status += ' 🖥️'
    rp.statusIcon.setText(status.trim())
  }

  private setSpriteDirection(sprite: Phaser.GameObjects.Sprite, avatarKey: string, direction: string) {
    const validDir = ['down', 'left', 'right', 'up'].includes(direction) ? direction : 'down'
    sprite.setTexture(`${avatarKey}-${validDir}`)
  }

  update(time: number) {
    if (!this.playerContainer || !this.playerContainer.body) return

    const body = this.playerContainer.body as Phaser.Physics.Arcade.Body
    const speed = 160
    body.setVelocity(0)

    let dir: 'up' | 'down' | 'left' | 'right' = 'down'
    let isMoving = false

    // Left - Right
    if (this.cursors.left.isDown || this.wasd.left.isDown) {
      body.setVelocityX(-speed)
      dir = 'left'
      isMoving = true
    } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
      body.setVelocityX(speed)
      dir = 'right'
      isMoving = true
    }

    // Up - Down
    if (this.cursors.up.isDown || this.wasd.up.isDown) {
      body.setVelocityY(-speed)
      dir = 'up'
      isMoving = true
    } else if (this.cursors.down.isDown || this.wasd.down.isDown) {
      body.setVelocityY(speed)
      dir = 'down'
      isMoving = true
    }

    // Normalize diagonal velocity
    body.velocity.normalize().scale(speed)

    // Update sprite crop based on direction
    if (isMoving) {
      this.setSpriteDirection(this.player, this.playerAvatar, dir)
    }

    // Zone detection
    this.checkCurrentZone()

    // Smoothly interpolate remote players towards targetX, targetY
    for (const rp of this.remotePlayers.values()) {
      if (typeof rp.targetX === 'number' && !isNaN(rp.targetX)) {
        rp.container.x = Phaser.Math.Linear(rp.container.x, rp.targetX, 0.25)
      }
      if (typeof rp.targetY === 'number' && !isNaN(rp.targetY)) {
        rp.container.y = Phaser.Math.Linear(rp.container.y, rp.targetY, 0.25)
      }
    }

    // Emit movement to Socket / React (Throttled ~25 times per sec + 1.5s heartbeat)
    if (time > this.lastSentTime + 40) {
      const curX = Math.round(this.playerContainer.x)
      const curY = Math.round(this.playerContainer.y)
      const hasMoved = curX !== this.lastX || curY !== this.lastY
      const isHeartbeat = time > this.lastHeartbeatTime + 1500

      if (hasMoved || isHeartbeat) {
        this.lastX = curX
        this.lastY = curY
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
