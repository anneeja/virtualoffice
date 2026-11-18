import Phaser from 'phaser'

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene')
  }

  preload() {
    // Generate all procedural pixel textures
    this.createFloorTextures()
    this.createFurnitureTextures()
    this.createCharacterSprites()
  }

  create() {
    // Pass along user data (name, avatar) from React to OfficeScene
    this.scene.start('OfficeScene', this.scene.settings.data)
  }

  private createFloorTextures() {
    // 1. Office Wood Plank Tile (32x32)
    const woodG = this.make.graphics({ x: 0, y: 0 })
    woodG.fillStyle(0xded4c5)
    woodG.fillRect(0, 0, 32, 32)
    woodG.lineStyle(1, 0xcaa986, 0.6)
    woodG.strokeRect(0, 0, 32, 32)
    woodG.lineStyle(1, 0xbda07d, 0.4)
    woodG.moveTo(0, 16)
    woodG.lineTo(32, 16)
    woodG.generateTexture('tile-wood', 32, 32)
    woodG.destroy()

    // 2. Meeting Room Carpet Tile (Navy)
    const carpetG = this.make.graphics({ x: 0, y: 0 })
    carpetG.fillStyle(0x2d3748)
    carpetG.fillRect(0, 0, 32, 32)
    carpetG.lineStyle(1, 0x4a5568, 0.4)
    carpetG.strokeRect(0, 0, 32, 32)
    carpetG.fillStyle(0x323e51)
    carpetG.fillCircle(16, 16, 4)
    carpetG.generateTexture('tile-carpet', 32, 32)
    carpetG.destroy()

    // 3. Lounge Tile (Warm Tan)
    const loungeG = this.make.graphics({ x: 0, y: 0 })
    loungeG.fillStyle(0x718096)
    loungeG.fillRect(0, 0, 32, 32)
    loungeG.lineStyle(1, 0xa0aec0, 0.3)
    loungeG.strokeRect(0, 0, 32, 32)
    loungeG.generateTexture('tile-lounge', 32, 32)
    loungeG.destroy()

    // 4. Wall Texture
    const wallG = this.make.graphics({ x: 0, y: 0 })
    wallG.fillStyle(0x1a202c)
    wallG.fillRect(0, 0, 32, 32)
    wallG.fillStyle(0x2d3748)
    wallG.fillRect(0, 0, 32, 8)
    wallG.lineStyle(1, 0x4a5568)
    wallG.strokeRect(0, 0, 32, 32)
    wallG.generateTexture('tile-wall', 32, 32)
    wallG.destroy()

    // 5. Glass Wall / Partition
    const glassG = this.make.graphics({ x: 0, y: 0 })
    glassG.fillStyle(0x319795, 0.25)
    glassG.fillRect(0, 0, 32, 32)
    glassG.lineStyle(2, 0x4fd1c5, 0.8)
    glassG.strokeRect(0, 0, 32, 32)
    glassG.lineStyle(1, 0xe6fffa, 0.6)
    glassG.moveTo(4, 28)
    glassG.lineTo(28, 4)
    glassG.generateTexture('tile-glass', 32, 32)
    glassG.destroy()
  }

  private createFurnitureTextures() {
    // 1. Office Desk with Monitor & Keyboard (64x48)
    const deskG = this.make.graphics({ x: 0, y: 0 })
    deskG.fillStyle(0xedf2f7)
    deskG.fillRoundedRect(0, 8, 64, 40, 4)
    deskG.lineStyle(2, 0xcbd5e0)
    deskG.strokeRoundedRect(0, 8, 64, 40, 4)
    deskG.fillStyle(0x1a202c)
    deskG.fillRect(20, 10, 24, 16)
    deskG.fillStyle(0x63b3ed)
    deskG.fillRect(22, 12, 20, 12)
    deskG.fillStyle(0x718096)
    deskG.fillRect(22, 32, 20, 8)
    deskG.fillStyle(0xa0aec0)
    deskG.fillCircle(48, 36, 3)
    deskG.generateTexture('furniture-desk', 64, 48)
    deskG.destroy()

    // 2. Large Conference Table (140x70)
    const confG = this.make.graphics({ x: 0, y: 0 })
    confG.fillStyle(0x4a3728)
    confG.fillRoundedRect(0, 0, 140, 70, 8)
    confG.lineStyle(2, 0x7b5836)
    confG.strokeRoundedRect(0, 0, 140, 70, 8)
    confG.fillStyle(0x2d2218)
    confG.fillRoundedRect(15, 12, 110, 46, 4)
    confG.fillStyle(0xa0aec0)
    confG.fillCircle(70, 35, 6)
    confG.generateTexture('furniture-conference-table', 140, 70)
    confG.destroy()

    // 3. Ergonomic Office Chair (24x24)
    const chairG = this.make.graphics({ x: 0, y: 0 })
    chairG.fillStyle(0x2b6cb0)
    chairG.fillCircle(12, 12, 10)
    chairG.lineStyle(2, 0x1a365d)
    chairG.strokeCircle(12, 12, 10)
    chairG.fillStyle(0x1a365d)
    chairG.fillRoundedRect(2, 2, 20, 6, 2)
    chairG.generateTexture('furniture-chair', 24, 24)
    chairG.destroy()

    // 4. Potted Plant (32x32)
    const plantG = this.make.graphics({ x: 0, y: 0 })
    plantG.fillStyle(0xc05621)
    plantG.fillRoundedRect(8, 16, 16, 14, 2)
    plantG.fillStyle(0x2f855a)
    plantG.fillCircle(16, 12, 10)
    plantG.fillStyle(0x48bb78)
    plantG.fillCircle(12, 8, 7)
    plantG.fillCircle(20, 8, 7)
    plantG.generateTexture('furniture-plant', 32, 32)
    plantG.destroy()

    // 5. Water Cooler (28x40)
    const coolerG = this.make.graphics({ x: 0, y: 0 })
    coolerG.fillStyle(0xe2e8f0)
    coolerG.fillRoundedRect(2, 16, 24, 24, 2)
    coolerG.lineStyle(1, 0xa0aec0)
    coolerG.strokeRoundedRect(2, 16, 24, 24, 2)
    coolerG.fillStyle(0x4299e1, 0.85)
    coolerG.fillRoundedRect(6, 2, 16, 16, 4)
    coolerG.fillStyle(0xe53e3e)
    coolerG.fillRect(8, 24, 3, 4)
    coolerG.fillStyle(0x3182ce)
    coolerG.fillRect(16, 24, 3, 4)
    coolerG.generateTexture('furniture-cooler', 28, 40)
    coolerG.destroy()

    // 6. Whiteboard (80x36)
    const wbG = this.make.graphics({ x: 0, y: 0 })
    wbG.fillStyle(0xffffff)
    wbG.fillRect(0, 0, 80, 36)
    wbG.lineStyle(3, 0x4a5568)
    wbG.strokeRect(0, 0, 80, 36)
    wbG.lineStyle(2, 0x3182ce)
    wbG.strokeCircle(20, 16, 8)
    wbG.lineStyle(2, 0x38a169)
    wbG.moveTo(35, 12)
    wbG.lineTo(55, 12)
    wbG.moveTo(35, 20)
    wbG.lineTo(70, 20)
    wbG.generateTexture('furniture-whiteboard', 80, 36)
    wbG.destroy()

    // 7. Lounge Sofa (72x32)
    const sofaG = this.make.graphics({ x: 0, y: 0 })
    sofaG.fillStyle(0x805ad5)
    sofaG.fillRoundedRect(0, 0, 72, 32, 6)
    sofaG.lineStyle(2, 0x553c9a)
    sofaG.strokeRoundedRect(0, 0, 72, 32, 6)
    sofaG.fillStyle(0x9f7aea)
    sofaG.fillRoundedRect(6, 10, 28, 18, 3)
    sofaG.fillRoundedRect(38, 10, 28, 18, 3)
    sofaG.generateTexture('furniture-sofa', 72, 32)
    sofaG.destroy()
  }

  private createCharacterSprites() {
    // 4 Avatar styles with 4 directional 32x32 textures each
    const avatars = [
      { key: 'char1', shirt: 0x3182ce, hair: 0x4a3728, skin: 0xfbd38d },
      { key: 'char2', shirt: 0x38a169, hair: 0x1a202c, skin: 0xfed7d7 },
      { key: 'char3', shirt: 0xdd6b20, hair: 0xd69e2e, skin: 0xfeebc8 },
      { key: 'char4', shirt: 0x805ad5, hair: 0x718096, skin: 0xfbd38d },
    ]

    const directions = ['down', 'left', 'right', 'up']

    for (const av of avatars) {
      for (const dir of directions) {
        const g = this.make.graphics({ x: 0, y: 0 })

        // Shadow under feet
        g.fillStyle(0x000000, 0.3)
        g.fillEllipse(16, 28, 18, 6)

        // Body / Shirt
        g.fillStyle(av.shirt)
        g.fillRoundedRect(10, 16, 12, 10, 2)

        // Head / Skin
        g.fillStyle(av.skin)
        g.fillCircle(16, 11, 7)

        // Hair
        g.fillStyle(av.hair)
        g.fillCircle(16, 9, 7)

        // Face details based on direction
        if (dir === 'down') {
          // Down: two eyes
          g.fillStyle(0x1a202c)
          g.fillRect(13, 11, 2, 2)
          g.fillRect(17, 11, 2, 2)
        } else if (dir === 'left') {
          // Left: profile eye
          g.fillStyle(0x1a202c)
          g.fillRect(12, 11, 2, 2)
        } else if (dir === 'right') {
          // Right: profile eye
          g.fillStyle(0x1a202c)
          g.fillRect(18, 11, 2, 2)
        } else if (dir === 'up') {
          // Up: back of head (hair covers)
          g.fillStyle(av.hair)
          g.fillCircle(16, 10, 7)
        }

        // Save each direction as its own independent 32x32 texture!
        g.generateTexture(`${av.key}-${dir}`, 32, 32)
        g.destroy()
      }
    }
  }
}
