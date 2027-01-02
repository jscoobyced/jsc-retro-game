import Phaser from 'phaser';
import { ANIMATIONS, ASSETS, AUDIO } from '../data/assets.js';

// G2, A11: owns the asset-loading pipeline and transitions to MainMenuScene.
// The asset catalog's files (A11) load in preload(); the animations (G82,
// G83, G53) are defined from the catalog's frames once the textures exist.
// The bundled pixel font (V5) still loads first: canvas text is rasterized
// once when created and canvas use never triggers the browser's @font-face
// fetch, so the font must be loaded before any scene draws text.
const FONT = '16px "Press Start 2P"';
const GLYPHS = 'JSC Tower Defense Play Health Currency Wave 0123456789';

export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  preload(): void {
    for (const [key, asset] of Object.entries(ASSETS)) {
      this.load.image(key, asset.file);
    }
    // G85, A13: the audio catalog loads with the rest — nothing plays yet
    // (G87), the first cue is the game-start sound on the Play tap.
    for (const [key, sound] of Object.entries(AUDIO)) {
      this.load.audio(key, sound.file);
    }
  }

  async create(): Promise<void> {
    try {
      await document.fonts.load(FONT, GLYPHS);
    } catch {
      // The font is bundled (Q3); if it fails, canvas text falls back and
      // the game must still boot (Q2).
    }
    for (const animation of ANIMATIONS) {
      this.anims.create({
        key: animation.key,
        frames: animation.frames.map((frame) => ({ key: frame })),
        frameRate: animation.frameRate,
        repeat: animation.repeat,
      });
    }
    this.scene.start('MainMenuScene');
  }
}
