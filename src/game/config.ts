import Phaser from 'phaser'
import { BootScene } from './scenes/BootScene'
import { OfficeScene } from './scenes/OfficeScene'

export const createGameConfig = (parent: HTMLElement): Phaser.Types.Core.GameConfig => {
  return {
    type: Phaser.AUTO,
    parent,
    width: '100%',
    height: '100%',
    pixelArt: false,
    roundPixels: false,
    antialias: true,
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    scene: [BootScene, OfficeScene],
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    backgroundColor: '#1a202c',
  }
}
