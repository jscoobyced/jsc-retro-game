import Phaser from 'phaser';

// G2: owns the asset-loading pipeline (loads nothing in the MVP)
// and transitions to MainMenuScene.
export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  create(): void {
    this.scene.start('MainMenuScene');
  }
}
