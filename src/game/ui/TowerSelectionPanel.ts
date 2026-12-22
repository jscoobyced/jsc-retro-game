import Phaser from 'phaser';
import { BASIC_TOWER, TOWER_TYPES } from '../data/tower.js';
import { TOWER_SIZE } from '../entities/Tower.js';
import {
  CURRENCY_CHANGED,
  TOWER_SELECTED,
  TOWER_TYPE_SELECTED,
  type TowerSelectedPayload,
  type TowerTypeSelectedPayload,
} from '../events/GameEvents.js';
import { GameStateManager } from '../managers/GameStateManager.js';
import { hexColor } from '../utils/color.js';
import { ACCENT, DESIGN_HEIGHT, ENEMY, INK, TOWER, UI_BG, UI_TEXT } from '../utils/constants.js';

// G38–G39, G42, G48: the bottom-left dock per the chosen mockup — the tower
// card (230px wide, 16px from the left and bottom edges, grown to fit its
// text) and the Cancel button (88×44 at top-left (254, 480)). The card tap
// toggles placement for the Basic Tower; the ghost
// preview (G39) lives here too: the tower fill at 50% opacity with a valid
// state (2px accent outline + ui-text check) or an invalid one (2px dashed
// enemy outline + enemy cross) — never color alone (V3). On TOWER_SELECTED
// the card surface switches to the information display (G42). While the
// currency is below the cost, the card's contents dim to 50% and a padlock
// glyph shows at the card's center — the unaffordable state (G48), also never
// color alone (V3). The dock keeps no copy of the state (G17, Q5).
// The dock is a screen overlay: it renders above the battlefield objects
// (towers, range circles, enemies), which are created after it and would
// otherwise draw over it at the default depth.
const UI_DEPTH = 10;

export class TowerSelectionPanel {
  // G38: the card is 230px wide and 16px from the left and bottom edges
  // (bottom-anchored, like the mockup's dock) and grows to fit its text: the
  // description starts 48px below the top edge and keeps 4px below it.
  private static readonly CARD = { x: 16, w: 230, descTop: 48, padBottom: 4 };
  private static readonly CANCEL = { x: 254, y: DESIGN_HEIGHT - 16 - 44, w: 88, h: 44 };
  // V5. Quoted: Phaser joins the font string unquoted (TextStyle._font) and
  // canvas font shorthand rejects unquoted multi-word families.
  private static readonly FONT = '"Press Start 2P"';

  private readonly scene: Phaser.Scene;
  private readonly manager: GameStateManager;
  private readonly cardBox: { x: number; y: number; w: number; h: number };
  private readonly card: Phaser.GameObjects.Rectangle;
  private readonly icon: Phaser.GameObjects.Rectangle;
  private readonly nameText: Phaser.GameObjects.Text;
  private readonly costText: Phaser.GameObjects.Text;
  private readonly descText: Phaser.GameObjects.Text;
  private readonly infoText: Phaser.GameObjects.Text;
  private readonly cancel: Phaser.GameObjects.Rectangle;
  private readonly cancelLabel: Phaser.GameObjects.Text;
  private readonly padlock: Phaser.GameObjects.Graphics;
  private readonly ghost: Phaser.GameObjects.Graphics;
  private ghostActive = false;
  private cancelHeld = false;

  constructor(scene: Phaser.Scene, manager: GameStateManager) {
    this.scene = scene;
    this.manager = manager;
    const { x, w, descTop, padBottom } = TowerSelectionPanel.CARD;

    // G38: measure the description first — the card grows to fit its text
    // (the mockup's dock has no fixed card height).
    const probe = scene.add
      .text(0, 0, BASIC_TOWER.description, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '11px',
      })
      .setWordWrapWidth(150);
    const h = descTop + Math.ceil(probe.height) + padBottom;
    probe.destroy();
    this.cardBox = { x, y: DESIGN_HEIGHT - 16 - h, w, h };
    const y = this.cardBox.y;

    // G38: the card — ui-bg surface, 2px border that switches ink ↔ accent
    // with the placement state (TOWER_TYPE_SELECTED).
    this.card = scene.add
      .rectangle(x + w / 2, y + h / 2, w, h, hexColor(UI_BG))
      .setStrokeStyle(2, hexColor(INK))
      .setDepth(UI_DEPTH);
    this.icon = scene.add
      .rectangle(x + 12 + 20, y + 10 + 20, 36, 36, hexColor(TOWER))
      .setStrokeStyle(2, hexColor(INK))
      .setDepth(UI_DEPTH);
    this.nameText = this.text(
      x + 12 + 40 + 12,
      y + 10,
      BASIC_TOWER.name,
      14,
      UI_TEXT,
      TowerSelectionPanel.FONT,
    );
    this.costText = this.text(
      x + 12 + 40 + 12,
      y + 30,
      `Cost ${BASIC_TOWER.cost}`,
      12,
      UI_TEXT,
      TowerSelectionPanel.FONT,
    );
    // The mockup's .desc is 150px wide, so the description can wrap to two
    // lines — the card height above already holds them.
    this.descText = this.text(
      x + 12 + 40 + 12,
      y + descTop,
      BASIC_TOWER.description,
      11,
      UI_TEXT,
      'system-ui, sans-serif',
    ).setWordWrapWidth(150);
    // G48: the padlock glyph — one Graphics, hidden until the card is
    // unaffordable, drawn 1:1 with the mockup: its 32×30 box is centered on
    // the card's center, so every mockup coordinate maps as (cx + px - 16,
    // cy + py - 15). A 24×16 ui-text body with a 2px ink stroke, a 6×6 ink
    // keyhole at the body's center, and the shackle stroked twice on the same
    // path — 6px ink under 2px ui-text = the mockup's 2px ui-text shackle
    // with a 2px ink outline on each side (the shackle is ui-text, never
    // plain ink: ink on ui-bg does not read).
    const cx = x + w / 2;
    const cy = y + h / 2;
    this.padlock = scene.add.graphics();
    this.padlock.lineStyle(6, hexColor(INK));
    this.padlock.beginPath();
    this.padlock.moveTo(cx - 6, cy - 1);
    this.padlock.lineTo(cx - 6, cy - 7);
    this.padlock.lineTo(cx + 6, cy - 7);
    this.padlock.lineTo(cx + 6, cy - 1);
    this.padlock.strokePath();
    this.padlock.lineStyle(2, hexColor(UI_TEXT));
    this.padlock.beginPath();
    this.padlock.moveTo(cx - 6, cy - 1);
    this.padlock.lineTo(cx - 6, cy - 7);
    this.padlock.lineTo(cx + 6, cy - 7);
    this.padlock.lineTo(cx + 6, cy - 1);
    this.padlock.strokePath();
    this.padlock.fillStyle(hexColor(UI_TEXT));
    this.padlock.fillRect(cx - 12, cy - 3, 24, 16);
    this.padlock.lineStyle(2, hexColor(INK));
    this.padlock.strokeRect(cx - 12, cy - 3, 24, 16);
    this.padlock.fillStyle(hexColor(INK));
    this.padlock.fillRect(cx - 3, cy + 2, 6, 6);
    this.padlock.setVisible(false);
    this.padlock.setDepth(UI_DEPTH);
    // G42: the information display — the card's surface while a placed tower
    // is selected. Read from state + config on the event; informational only.
    this.infoText = scene.add
      .text(x + 12, y + h / 2, '', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '11px',
        color: UI_TEXT,
      })
      .setOrigin(0, 0.5)
      .setDepth(UI_DEPTH);
    this.infoText.setVisible(false);

    // G39: the Cancel button — ui-bg fill, 2px ink border, pressed = 2px
    // down-shift (as on Start Wave).
    const c = TowerSelectionPanel.CANCEL;
    this.cancel = scene.add
      .rectangle(c.x + c.w / 2, c.y + c.h / 2, c.w, c.h, hexColor(UI_BG))
      .setStrokeStyle(2, hexColor(INK))
      .setDepth(UI_DEPTH);
    this.cancelLabel = this.text(
      c.x + c.w / 2,
      c.y + c.h / 2,
      'Cancel',
      12,
      UI_TEXT,
      TowerSelectionPanel.FONT,
      0.5,
    );

    // G39: the ghost preview — one Graphics, redrawn on moveGhost, never
    // interactive so it cannot block battlefield input.
    this.ghost = scene.add.graphics();
    this.ghost.setVisible(false);

    this.card.setInteractive({ useHandCursor: true });
    this.card.on('pointerdown', () => {
      // G68: an unaffordable tap shows the cost chip near the card; the
      // rejection itself stays in the manager's funds guard (G45).
      if (this.manager.state.currency < BASIC_TOWER.cost) {
        this.costChip();
      }
      // G38: the card tap toggles placement for the type (G39).
      this.manager.selectTowerType(BASIC_TOWER.id);
    });
    this.cancel.setInteractive({ useHandCursor: true });
    this.cancel.on('pointerdown', () => {
      this.cancelHeld = true;
      this.applyCancelPressed();
      this.manager.selectTowerType(null);
    });
    this.cancel.on('pointerup', () => {
      this.cancelHeld = false;
      this.applyCancelPressed();
    });
    this.cancel.on('pointerupoutside', () => {
      this.cancelHeld = false;
      this.applyCancelPressed();
    });

    manager.on(TOWER_TYPE_SELECTED, this.onTypeSelected);
    manager.on(TOWER_SELECTED, this.onTowerSelected);
    manager.on(CURRENCY_CHANGED, this.applyAffordability);
    // the constructor applies the initial state (currency 100 → normal)
    this.applyAffordability();
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.unsubscribe);
  }

  private text(
    x: number,
    y: number,
    content: string,
    size: number,
    color: string,
    family: string,
    originX = 0,
  ): Phaser.GameObjects.Text {
    return this.scene.add
      .text(x, y, content, { fontFamily: family, fontSize: `${size}px`, color })
      .setOrigin(originX, 0)
      .setDepth(UI_DEPTH);
  }

  // G35: the scene's pointer logic ignores any point inside the dock.
  isUiPoint(x: number, y: number): boolean {
    return this.inZone(x, y, this.cardBox) || this.inZone(x, y, TowerSelectionPanel.CANCEL);
  }

  private inZone(
    x: number,
    y: number,
    zone: { x: number; y: number; w: number; h: number },
  ): boolean {
    return x >= zone.x && x < zone.x + zone.w && y >= zone.y && y < zone.y + zone.h;
  }

  // G39: position the ghost and draw its validation state; hidden until the
  // first pointer event of a placement session.
  moveGhost(x: number, y: number, valid: boolean): void {
    if (!this.ghostActive) return;
    this.drawGhost(x, y, valid);
    this.ghost.setVisible(true);
  }

  private readonly onTypeSelected = (payload: TowerTypeSelectedPayload): void => {
    this.ghostActive = payload.type !== null;
    this.card.setStrokeStyle(2, hexColor(this.ghostActive ? ACCENT : INK));
    if (!this.ghostActive) this.ghost.setVisible(false);
  };

  // G68, mockup: the cost chip on an unaffordable card tap — the same chip
  // surface as the battlefield markers: ui-bg, 2px ink border, 12px sign-led,
  // brief and self-removing, never interactive.
  private costChip(): void {
    const x = this.cardBox.x + this.cardBox.w / 2;
    const y = this.cardBox.y - 20;
    const label = this.scene.add
      .text(x, y, `-${BASIC_TOWER.cost}`, {
        fontFamily: TowerSelectionPanel.FONT,
        fontSize: '12px',
        color: UI_TEXT,
      })
      .setOrigin(0.5)
      .setDepth(UI_DEPTH + 1);
    const plate = this.scene.add
      .rectangle(x, y, label.width + 16, 28, hexColor(UI_BG))
      .setStrokeStyle(2, hexColor(INK))
      .setDepth(UI_DEPTH);
    this.scene.time.delayedCall(1000, () => {
      label.destroy();
      plate.destroy();
    });
  }

  // G48: the unaffordable state — the card's contents dim to 50% and the
  // padlock shows, derived from the currency-vs-cost comparison (Q5: no
  // stored copy) and re-evaluated on every CURRENCY_CHANGED. The card surface
  // and border stay full, as in the mockup.
  private readonly applyAffordability = (): void => {
    const affordable = this.manager.state.currency >= BASIC_TOWER.cost;
    const alpha = affordable ? 1 : 0.5;
    this.icon.setAlpha(alpha);
    this.nameText.setAlpha(alpha);
    this.costText.setAlpha(alpha);
    this.descText.setAlpha(alpha);
    // the padlock rides the card face — never over the information display (G42)
    this.padlock.setVisible(!affordable && !this.infoText.visible);
  };

  private readonly onTowerSelected = (payload: TowerSelectedPayload): void => {
    const tower =
      payload.id === null
        ? undefined
        : this.manager.state.placedTowers.find((t) => t.id === payload.id);
    const showInfo = tower !== undefined;
    this.icon.setVisible(!showInfo);
    this.nameText.setVisible(!showInfo);
    this.costText.setVisible(!showInfo);
    this.descText.setVisible(!showInfo);
    this.infoText.setVisible(showInfo);
    if (showInfo) {
      const config = TOWER_TYPES.find((c) => c.id === tower.type);
      if (config) {
        this.infoText.setText(
          `${config.name}\nLevel ${tower.level} · Damage ${config.damage} · Range ${config.range}\nSpeed ${config.attackSpeed}/s`,
        );
      }
    }
    // the padlock must not cover the information display, and must come back
    // when it is dismissed while unaffordable
    this.applyAffordability();
  };

  private drawGhost(x: number, y: number, valid: boolean): void {
    const g = this.ghost;
    const half = TOWER_SIZE / 2;
    g.clear();
    // G39: the tower's visual at 50% opacity.
    g.fillStyle(hexColor(TOWER), 0.5);
    g.fillRect(x - half, y - half, TOWER_SIZE, TOWER_SIZE);
    if (valid) {
      g.lineStyle(2, hexColor(ACCENT));
      g.strokeRect(x - half, y - half, TOWER_SIZE, TOWER_SIZE);
      // The check at the center — the mockup's polyline, ui-text, 4px (G39).
      g.lineStyle(4, hexColor(UI_TEXT));
      g.beginPath();
      g.moveTo(x - 12, y);
      g.lineTo(x - 4, y + 8);
      g.lineTo(x + 12, y - 8);
      g.strokePath();
    } else {
      this.drawDashedOutline(x, y);
      // The cross at the center — enemy, 4px (G39).
      g.lineStyle(4, hexColor(ENEMY));
      g.beginPath();
      g.moveTo(x - 10, y);
      g.lineTo(x + 10, y);
      g.strokePath();
      g.beginPath();
      g.moveTo(x, y - 10);
      g.lineTo(x, y + 10);
      g.strokePath();
    }
  }

  // The installed Phaser 4.3.0 has no Graphics.lineDash: the dashed outline
  // is 2px enemy dash rectangles centered on the square's edges — 6px dash,
  // 4px gap.
  private drawDashedOutline(x: number, y: number): void {
    const g = this.ghost;
    const half = TOWER_SIZE / 2;
    const left = x - half;
    const top = y - half;
    g.fillStyle(hexColor(ENEMY));
    for (let offset = 0; offset < TOWER_SIZE; offset += 10) {
      const len = Math.min(6, TOWER_SIZE - offset);
      g.fillRect(left + offset, top - 1, len, 2);
      g.fillRect(left + offset, top + TOWER_SIZE - 1, len, 2);
      g.fillRect(left - 1, top + offset, 2, len);
      g.fillRect(left + TOWER_SIZE - 1, top + offset, 2, len);
    }
  }

  private applyCancelPressed(): void {
    const c = TowerSelectionPanel.CANCEL;
    const y = c.y + c.h / 2 + (this.cancelHeld ? 2 : 0);
    this.cancel.y = y;
    this.cancelLabel.y = y;
  }

  // A5: the manager outlives the scene, so its listeners are removed on shutdown.
  private readonly unsubscribe = (): void => {
    this.manager.off(TOWER_TYPE_SELECTED, this.onTypeSelected);
    this.manager.off(TOWER_SELECTED, this.onTowerSelected);
    this.manager.off(CURRENCY_CHANGED, this.applyAffordability);
  };
}
