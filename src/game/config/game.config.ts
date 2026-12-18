import Phaser from 'phaser';
import BootScene from '../scenes/BootScene.js';
import GameScene from '../scenes/GameScene.js';
import MainMenuScene from '../scenes/MainMenuScene.js';
import PreloadScene from '../scenes/PreloadScene.js';
import { DESIGN_HEIGHT, DESIGN_WIDTH, PAGE_BG } from '../utils/constants.js';

// A8: fixed 960x540 design resolution, fit-scaled and letterboxed in #app.
// V4: pixelArt rendering (nearest-neighbor, roundPixels) for crisp pixels.
// Scene order (G1–G5): Boot → Preload → MainMenu → Game.
export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  backgroundColor: PAGE_BG,
  scale: {
    parent: 'app',
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: DESIGN_WIDTH,
    height: DESIGN_HEIGHT,
  },
  render: {
    pixelArt: true,
  },
  scene: [BootScene, PreloadScene, MainMenuScene, GameScene],
};
