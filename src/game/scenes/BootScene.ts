import Phaser from 'phaser';

// G1: initializes nothing user-visible and transitions to PreloadScene.
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create(): void {
    this.scene.start('PreloadScene');
  }
}
