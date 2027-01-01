import Phaser from 'phaser';
import { AUDIO } from '../data/assets.js';
import { GameStateManager } from '../managers/GameStateManager.js';
import { hexColor } from '../utils/color.js';
import { ACCENT, DESIGN_HEIGHT, DESIGN_WIDTH, INK, UI_TEXT } from '../utils/constants.js';

// G3: title and a Play button (primary style, V2), mouse and touch via pointer input.
export default class MainMenuScene extends Phaser.Scene {
  // The pressed variant of accent (V2: "pressed: darker fill").
  private static readonly PRESSED = '#b8933f';

  private static readonly BUTTON_Y = DESIGN_HEIGHT / 2 + 60;

  // G66: the pointer that pressed Play down. Only its release starts the
  // game, so the release of the tap that pressed the end screen's Menu
  // (whose pointerdown happened before Play existed) can never fire Play.
  private pressedPointer: Phaser.Input.Pointer | null = null;

  constructor() {
    super('MainMenuScene');
  }

  create(): void {
    this.add
      .text(DESIGN_WIDTH / 2, 190, 'JSC Tower Defense', {
        // Quoted: Phaser joins the font string unquoted (TextStyle._font) and
        // canvas font shorthand rejects unquoted multi-word families.
        fontFamily: '"Press Start 2P"',
        fontSize: '28px',
        color: UI_TEXT,
      })
      .setOrigin(0.5);

    const button = this.add
      .rectangle(DESIGN_WIDTH / 2, MainMenuScene.BUTTON_Y, 220, 64, hexColor(ACCENT))
      .setStrokeStyle(2, hexColor(INK));
    const label = this.add
      .text(DESIGN_WIDTH / 2, MainMenuScene.BUTTON_Y, 'Play', {
        fontFamily: '"Press Start 2P"',
        fontSize: '20px',
        color: INK,
      })
      .setOrigin(0.5);

    button.setInteractive({ useHandCursor: true });
    button.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.pressedPointer = pointer;
      this.press(button, label, true);
    });
    button.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      this.press(button, label, false);
      if (pointer === this.pressedPointer) {
        this.pressedPointer = null;
        // G87: the first sound of the run — this tap is the first player
        // interaction, where the browser unlocks audio.
        this.sound.play('game-start', { volume: AUDIO['game-start'].volume });
        (this.registry.get('gameState') as GameStateManager).start();
        this.scene.start('GameScene');
      }
    });
    button.on('pointerupoutside', () => {
      this.pressedPointer = null;
      this.press(button, label, false);
    });
  }

  // V2: pressed = darker fill plus a 2px down-shift.
  private press(
    button: Phaser.GameObjects.Rectangle,
    label: Phaser.GameObjects.Text,
    pressed: boolean,
  ): void {
    button.setFillStyle(hexColor(pressed ? MainMenuScene.PRESSED : ACCENT));
    button.y = pressed ? MainMenuScene.BUTTON_Y + 2 : MainMenuScene.BUTTON_Y;
    label.y = button.y;
  }
}
