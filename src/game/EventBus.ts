import Phaser from 'phaser'

// EventBus for communication between React components and Phaser scenes
export const EventBus = new Phaser.Events.EventEmitter()
