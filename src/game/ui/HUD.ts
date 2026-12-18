import Phaser from 'phaser';
import { CURRENCY_CHANGED, HEALTH_CHANGED, WAVE_CHANGED } from '../events/GameEvents.js';
import { GameStateManager } from '../managers/GameStateManager.js';
import { hexColor } from '../utils/color.js';
import { ACCENT, DESIGN_WIDTH, INK, UI_BG, UI_TEXT } from '../utils/constants.js';

// G16–G20: the fixed top bar, screen-relative (G18). It reads the manager's
// state on each event and keeps no copy (G17, Q5). The pause button toggles
// the manager's state (G14); the MVP battlefield runs no gameplay updates, so
// no scene pausing is needed (G15 — see the plan's Phase 4 correction).
export class HUD {
  private static readonly BAR_HEIGHT = 48; // three 16px cells (V4)
  private static readonly BUTTON = 44; // ≥ 44×44 hit area (G19)
  // V5. Quoted: Phaser joins the font string unquoted (TextStyle._font) and
  // canvas font shorthand rejects unquoted multi-word families.
  private static readonly FONT = '"Press Start 2P"';

  private readonly scene: Phaser.Scene;
  private readonly manager: GameStateManager;
  private healthText: Phaser.GameObjects.Text;
  private currencyText: Phaser.GameObjects.Text;
  private waveText: Phaser.GameObjects.Text;
  private button: Phaser.GameObjects.Rectangle;
  private glyph: Phaser.GameObjects.Rectangle[];

  constructor(scene: Phaser.Scene, manager: GameStateManager) {
    this.scene = scene;
    this.manager = manager;

    // G16, G18: the bar — ui-bg with a 2px ink bottom border (V2).
    scene.add.rectangle(
      DESIGN_WIDTH / 2,
      HUD.BAR_HEIGHT / 2,
      DESIGN_WIDTH,
      HUD.BAR_HEIGHT,
      hexColor(UI_BG),
    );
    scene.add.rectangle(DESIGN_WIDTH / 2, HUD.BAR_HEIGHT - 1, DESIGN_WIDTH, 2, hexColor(INK));

    // G16, G20: health, currency and wave, left to right, pixel font, integers.
    const y = HUD.BAR_HEIGHT / 2;
    this.healthText = this.stat(24, y);
    this.currencyText = this.stat(288, y);
    this.waveText = this.stat(576, y);

    // G19: pause button, top-right, 44×44, ink border, two-bar pause glyph.
    const bx = DESIGN_WIDTH - 24 - HUD.BUTTON / 2;
    this.button = scene.add
      .rectangle(bx, y, HUD.BUTTON, HUD.BUTTON, hexColor(UI_BG))
      .setStrokeStyle(2, hexColor(INK));
    this.glyph = [
      scene.add.rectangle(bx - 8, y, 6, 24, hexColor(UI_TEXT)),
      scene.add.rectangle(bx + 8, y, 6, 24, hexColor(UI_TEXT)),
    ];

    this.button.setInteractive({ useHandCursor: true });
    this.button.on('pointerdown', () => {
      this.setPressed(true);
      this.togglePause();
    });
    this.button.on('pointerup', () => this.setPressed(false));
    this.button.on('pointerupoutside', () => this.setPressed(false));

    this.refresh();
    manager.on(HEALTH_CHANGED, this.refresh);
    manager.on(CURRENCY_CHANGED, this.refresh);
    manager.on(WAVE_CHANGED, this.refresh);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.unsubscribe());
  }

  private stat(x: number, y: number): Phaser.GameObjects.Text {
    return this.scene.add
      .text(x, y, '', { fontFamily: HUD.FONT, fontSize: '16px', color: UI_TEXT })
      .setOrigin(0, 0.5);
  }

  // G17: read the state fresh on every event — the HUD keeps no copy (Q5).
  private readonly refresh = (): void => {
    const s = this.manager.state;
    this.healthText.setText(`Health ${s.playerHealth}`);
    this.currencyText.setText(`Currency ${s.currency}`);
    this.waveText.setText(`Wave ${s.wave}`);
  };

  private togglePause(): void {
    if (this.manager.state.status === 'PLAYING') {
      this.manager.pause();
    } else if (this.manager.state.status === 'PAUSED') {
      this.manager.resume();
    }
  }

  // V2: pressed = accent fill with the ink glyph (on accent, always ink, as on
  // the primary button); an immediate color change (V8).
  private setPressed(pressed: boolean): void {
    this.button.setFillStyle(hexColor(pressed ? ACCENT : UI_BG));
    for (const g of this.glyph) g.setFillStyle(hexColor(pressed ? INK : UI_TEXT));
  }

  // A5: the manager outlives the scene, so its listeners are removed on shutdown.
  private unsubscribe(): void {
    this.manager.off(HEALTH_CHANGED, this.refresh);
    this.manager.off(CURRENCY_CHANGED, this.refresh);
    this.manager.off(WAVE_CHANGED, this.refresh);
  }
}
