import Phaser from 'phaser';

// G2: owns the asset-loading pipeline and transitions to MainMenuScene.
// The MVP's only asset is the bundled pixel font (V5): canvas text is
// rasterized once when created and canvas use never triggers the browser's
// @font-face fetch, so the font must be loaded before any scene draws text.
const FONT = '16px "Press Start 2P"';
const GLYPHS = 'JSC Tower Defense Play Health Currency Wave 0123456789';

export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  async create(): Promise<void> {
    try {
      await document.fonts.load(FONT, GLYPHS);
    } catch {
      // The font is bundled (Q3); if it fails, canvas text falls back and
      // the game must still boot (Q2).
    }
    this.scene.start('MainMenuScene');
  }
}
