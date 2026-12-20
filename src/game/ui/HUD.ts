import Phaser from 'phaser';
import {
  CURRENCY_CHANGED,
  HEALTH_CHANGED,
  WAVE_CHANGED,
  WAVE_STATE_CHANGED,
} from '../events/GameEvents.js';
import { GameStateManager } from '../managers/GameStateManager.js';
import { hexColor } from '../utils/color.js';
import { ACCENT, DESIGN_WIDTH, INK, UI_BG, UI_TEXT } from '../utils/constants.js';

// G35: the bar's 48px extent (three 16px cells, V4) — exported so the scene
// can exclude the bar from battlefield pointer input.
export const HUD_BAR_HEIGHT = 48;

// The bar is a screen overlay: it renders above the battlefield objects
// (towers, range circles, enemies), which are created after it and would
// otherwise draw over it at the default depth.
const UI_DEPTH = 10;

// G16–G20: the fixed top bar, screen-relative (G18). It reads the manager's
// state on each event and keeps no copy (G17, Q5). The pause button toggles
// the manager's state (G14); the Start Wave button starts the test wave
// (G32–G34) and is disabled while a wave is active.
export class HUD {
  private static readonly BUTTON = 44; // ≥ 44×44 hit area (G19)
  // G32: the Start Wave button, 184×44 (hit area ≥44×44), centered in the bar
  // to the left of pause — the mockup's geometry, the spec's hit area wins.
  private static readonly START_WAVE_X = 788;
  private static readonly START_WAVE_W = 184;
  private static readonly START_WAVE_H = 44;
  // The pressed variant of accent (V2: "pressed: darker fill"), as on Play.
  private static readonly PRESSED = '#b8933f';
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
  private startWaveButton: Phaser.GameObjects.Rectangle;
  private startWaveLabel: Phaser.GameObjects.Text;
  private startWaveHeld = false;

  constructor(scene: Phaser.Scene, manager: GameStateManager) {
    this.scene = scene;
    this.manager = manager;

    // G16, G18: the bar — ui-bg with a 2px ink bottom border (V2).
    scene.add
      .rectangle(
        DESIGN_WIDTH / 2,
        HUD_BAR_HEIGHT / 2,
        DESIGN_WIDTH,
        HUD_BAR_HEIGHT,
        hexColor(UI_BG),
      )
      .setDepth(UI_DEPTH);
    scene.add
      .rectangle(DESIGN_WIDTH / 2, HUD_BAR_HEIGHT - 1, DESIGN_WIDTH, 2, hexColor(INK))
      .setDepth(UI_DEPTH);

    // G16, G20: health, currency and wave, left to right, pixel font, integers.
    const y = HUD_BAR_HEIGHT / 2;
    this.healthText = this.stat(24, y);
    this.currencyText = this.stat(288, y);
    this.waveText = this.stat(576, y);

    // G19: pause button, top-right, 44×44, ink border, two-bar pause glyph.
    const bx = DESIGN_WIDTH - 24 - HUD.BUTTON / 2;
    this.button = scene.add
      .rectangle(bx, y, HUD.BUTTON, HUD.BUTTON, hexColor(UI_BG))
      .setStrokeStyle(2, hexColor(INK))
      .setDepth(UI_DEPTH);
    this.glyph = [
      scene.add.rectangle(bx - 8, y, 6, 24, hexColor(UI_TEXT)).setDepth(UI_DEPTH),
      scene.add.rectangle(bx + 8, y, 6, 24, hexColor(UI_TEXT)).setDepth(UI_DEPTH),
    ];

    this.button.setInteractive({ useHandCursor: true });
    this.button.on('pointerdown', () => {
      this.setPressed(true);
      this.togglePause();
    });
    this.button.on('pointerup', () => this.setPressed(false));
    this.button.on('pointerupoutside', () => this.setPressed(false));

    // G32: Start Wave, left of pause — primary style, ink label (V2).
    const sx = HUD.START_WAVE_X;
    this.startWaveButton = scene.add
      .rectangle(sx, y, HUD.START_WAVE_W, HUD.START_WAVE_H, hexColor(ACCENT))
      .setStrokeStyle(2, hexColor(INK))
      .setDepth(UI_DEPTH);
    this.startWaveLabel = scene.add
      .text(sx, y, 'Start Wave', { fontFamily: HUD.FONT, fontSize: '16px', color: INK })
      .setOrigin(0.5)
      .setDepth(UI_DEPTH);
    this.startWaveButton.setInteractive({ useHandCursor: true });
    this.startWaveButton.on('pointerdown', () => this.startWaveDown());
    this.startWaveButton.on('pointerup', () => this.startWaveUp());
    this.startWaveButton.on('pointerupoutside', () => this.startWaveUp());

    this.refresh();
    this.applyStartWaveState();
    manager.on(HEALTH_CHANGED, this.refresh);
    manager.on(CURRENCY_CHANGED, this.refresh);
    manager.on(WAVE_CHANGED, this.refresh);
    // G17: the button's enabled/disabled state comes from the wave event,
    // never a local copy of the state (Q5).
    manager.on(WAVE_STATE_CHANGED, this.applyStartWaveState);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.unsubscribe());
  }

  private stat(x: number, y: number): Phaser.GameObjects.Text {
    return this.scene.add
      .text(x, y, '', { fontFamily: HUD.FONT, fontSize: '16px', color: UI_TEXT })
      .setOrigin(0, 0.5)
      .setDepth(UI_DEPTH);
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

  // G33: a press on the enabled button starts the wave; the manager itself
  // no-ops while a wave is active, so a duplicate press can never reset it.
  // G34: while the wave is active the button is disabled and gives no pressed
  // response — the disabled look is the "wave in progress" indication.
  private startWaveDown(): void {
    if (this.manager.state.waveActive) return; // disabled: no pressed response
    this.startWaveHeld = true;
    this.manager.startWave();
    this.applyStartWaveState();
  }

  private startWaveUp(): void {
    this.startWaveHeld = false;
    this.applyStartWaveState();
  }

  // G34: three states — normal (accent/ink), pressed (darker fill, 2px
  // down-shift, held while the pointer is down), disabled while a wave is
  // active (ui-bg fill, ui-text label). Read fresh from state, never copied
  // (G17, Q5).
  private readonly applyStartWaveState = (): void => {
    const held = this.startWaveHeld;
    const disabled = this.manager.state.waveActive && !held;
    const y = HUD_BAR_HEIGHT / 2 + (held ? 2 : 0);
    this.startWaveButton.setFillStyle(hexColor(held ? HUD.PRESSED : disabled ? UI_BG : ACCENT));
    this.startWaveButton.y = y;
    this.startWaveLabel.setColor(disabled ? UI_TEXT : INK);
    this.startWaveLabel.y = y;
  };

  // A5: the manager outlives the scene, so its listeners are removed on shutdown.
  private unsubscribe(): void {
    this.manager.off(HEALTH_CHANGED, this.refresh);
    this.manager.off(CURRENCY_CHANGED, this.refresh);
    this.manager.off(WAVE_CHANGED, this.refresh);
    this.manager.off(WAVE_STATE_CHANGED, this.applyStartWaveState);
  }
}
