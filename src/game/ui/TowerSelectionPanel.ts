import Phaser from 'phaser';
import { BASIC_TOWER, TOWER_TYPES, effectiveStats, type TowerConfig } from '../data/tower.js';
import { TOWER_SIZE } from '../entities/Tower.js';
import {
  CURRENCY_CHANGED,
  TOWER_SELECTED,
  TOWER_TYPE_SELECTED,
  TOWER_UPGRADED,
  type TowerTypeSelectedPayload,
} from '../events/GameEvents.js';
import { GameStateManager } from '../managers/GameStateManager.js';
import { hexColor } from '../utils/color.js';
import { ACCENT, DESIGN_HEIGHT, ENEMY, INK, UI_BG, UI_TEXT } from '../utils/constants.js';

// G38–G39, G42, G48, G74: the bottom-left dock per the chosen mockup — the
// tower card (230px wide, 16px from the left and bottom edges, grown to fit
// its text) and the Cancel button (88×44 at top-left (254, 480)). The card
// tap toggles placement for the Basic Tower; the ghost
// preview (G39) lives here too: the level-1 tower sprite at 50% alpha with a
// valid state (2px accent outline + ui-text check) or an invalid one (2px
// dashed enemy outline + enemy cross) — the outlines and symbols stay
// code-drawn (they are symbols, not sprites), never color alone (V3). While a placed
// tower is selected, the card is hidden and its dock surface is the upgrade
// panel (G74, G42). While the currency is below the cost, the card's
// contents dim to 50% and a padlock glyph shows at the card's center — the
// unaffordable state (G48), also never color alone (V3). The dock keeps no
// copy of the state (G17, Q5).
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
  // G74, chosen mockup: the upgrade panel — 244px wide, 160px tall, 16px
  // from the left and bottom edges, 10/12 padding. The header is 16px tall
  // (name + pips), the columns start 8px below it, each 84px wide; the stat
  // header is 10px text + 6px padding + 2px underline, the three stat rows
  // 20px each, and the foot (cost + button) 28px tall 10px below the values.
  private static readonly PANEL = {
    x: 16,
    w: 244,
    h: 160,
    padX: 12,
    padTop: 10,
    headH: 16,
    colsGap: 8,
    colHeadH: 18,
    colW: 84,
    valsH: 60,
    footGap: 10,
    footH: 28,
  };
  private static readonly PANEL_BOX = {
    x: TowerSelectionPanel.PANEL.x,
    y: DESIGN_HEIGHT - 16 - TowerSelectionPanel.PANEL.h,
    w: TowerSelectionPanel.PANEL.w,
    h: TowerSelectionPanel.PANEL.h,
  };
  // V5. Quoted: Phaser joins the font string unquoted (TextStyle._font) and
  // canvas font shorthand rejects unquoted multi-word families.
  private static readonly FONT = '"Press Start 2P"';

  private readonly scene: Phaser.Scene;
  private readonly manager: GameStateManager;
  private readonly cardBox: { x: number; y: number; w: number; h: number };
  private readonly card: Phaser.GameObjects.Rectangle;
  private readonly icon: Phaser.GameObjects.Image;
  private readonly nameText: Phaser.GameObjects.Text;
  private readonly costText: Phaser.GameObjects.Text;
  private readonly descText: Phaser.GameObjects.Text;
  private readonly cancel: Phaser.GameObjects.Rectangle;
  private readonly cancelLabel: Phaser.GameObjects.Text;
  private readonly padlock: Phaser.GameObjects.Graphics;
  // G39: the ghost's tower part — the level-1 sprite at 50% alpha; the
  // validation outline and the check/cross stay code-drawn in the Graphics
  // (symbols, not sprites).
  private readonly ghostSprite: Phaser.GameObjects.Sprite;
  private readonly ghost: Phaser.GameObjects.Graphics;
  // G74: the upgrade panel — one container, hidden until a placed tower is
  // selected; every part re-derived from state on the events (Q5).
  // Assigned in buildPanel (called from the constructor), so not readonly.
  private panel!: Phaser.GameObjects.Container;
  private panelName!: Phaser.GameObjects.Text;
  private panelPips!: Phaser.GameObjects.Graphics;
  private nowHead!: Phaser.GameObjects.Text;
  private nextHead!: Phaser.GameObjects.Text;
  private underlines!: Phaser.GameObjects.Graphics;
  private nowVals!: Phaser.GameObjects.Text;
  private nextVals!: Phaser.GameObjects.Text;
  private panelCost!: Phaser.GameObjects.Text;
  private upgradeBtn!: Phaser.GameObjects.Rectangle;
  private upgradeLabel!: Phaser.GameObjects.Text;
  private btnLock!: Phaser.GameObjects.Graphics;
  private maxLabel!: Phaser.GameObjects.Text;
  private ghostActive = false;
  private panelVisible = false;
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
    // G38: the 16×16 tower icon at 2× (32×32) — the ink outline is baked
    // into the sprite, so no stroke here.
    this.icon = scene.add
      .image(x + 12 + 20, y + 10 + 20, 'tower-icon')
      .setScale(2)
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

    this.buildPanel();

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

    // G39: the ghost preview — the level-1 tower sprite at 50% alpha, plus a
    // Graphics for the validation outline and the check/cross; redrawn on
    // moveGhost, never interactive so it cannot block battlefield input.
    this.ghostSprite = scene.add
      .sprite(0, 0, BASIC_TOWER.spriteKeys[0])
      .setAlpha(0.5)
      .setVisible(false);
    this.ghost = scene.add.graphics();
    this.ghost.setVisible(false);

    this.card.setInteractive({ useHandCursor: true });
    this.card.on('pointerdown', () => {
      if (this.panelVisible) return; // the card is hidden under the panel (G74)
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
    manager.on(TOWER_UPGRADED, this.onTowerUpgraded);
    manager.on(CURRENCY_CHANGED, this.onCurrencyChanged);
    // the constructor applies the initial state (currency 100 → normal)
    this.refreshAffordability();
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, this.unsubscribe);
  }

  // G74, chosen mockup: the upgrade panel, laid out at the mockup's offsets —
  // the header (name left, level pips right), the Now/Next columns (accent
  // underline under the Now header, ink under the Next one) and the foot
  // (cost left, Upgrade button right). Built hidden; renderPanel derives it.
  private buildPanel(): void {
    const p = TowerSelectionPanel.PANEL;
    const y = TowerSelectionPanel.PANEL_BOX.y;
    const contentRight = p.x + p.w - p.padX;
    const nowCx = p.x + p.padX + p.colW / 2;
    const nextCx = contentRight - p.colW / 2;
    const colsTop = y + p.padTop + p.headH + p.colsGap;
    const valsCenter = colsTop + p.colHeadH + p.valsH / 2;
    const footCenter = colsTop + p.colHeadH + p.valsH + p.footGap + p.footH / 2;
    const style = (size: number) => ({
      fontFamily: TowerSelectionPanel.FONT,
      fontSize: `${size}px`,
      color: UI_TEXT,
    });

    this.panel = this.scene.add.container(0, 0).setDepth(UI_DEPTH);
    this.panel.add(
      this.scene.add
        .rectangle(p.x + p.w / 2, y + p.h / 2, p.w, p.h, hexColor(UI_BG))
        .setStrokeStyle(2, hexColor(INK)),
    );
    this.panelName = this.scene.add.text(p.x + p.padX, y + p.padTop, '', style(13)).setOrigin(0, 0);
    this.panel.add(this.panelName);
    this.panelPips = this.scene.add.graphics();
    this.panel.add(this.panelPips);
    this.nowHead = this.scene.add.text(nowCx, colsTop, 'Now', style(10)).setOrigin(0.5, 0);
    this.nextHead = this.scene.add.text(nextCx, colsTop, 'Next', style(10)).setOrigin(0.5, 0);
    this.panel.add(this.nowHead);
    this.panel.add(this.nextHead);
    // The 2px underlines under the column headers (G74, mockup): accent under
    // Now, ink under Next.
    this.underlines = this.scene.add.graphics();
    this.underlines.fillStyle(hexColor(ACCENT));
    this.underlines.fillRect(nowCx - p.colW / 2, colsTop + p.colHeadH - 2, p.colW, 2);
    this.underlines.fillStyle(hexColor(INK));
    this.underlines.fillRect(nextCx - p.colW / 2, colsTop + p.colHeadH - 2, p.colW, 2);
    this.panel.add(this.underlines);
    // The stat rows — 10px, 20px line height, three lines: DMG / RNG / SPD.
    const valStyle = (size: number) => ({
      ...style(size),
      lineHeight: size * 2,
    });
    this.nowVals = this.scene.add.text(nowCx, valsCenter, '', valStyle(10)).setOrigin(0.5);
    this.nextVals = this.scene.add.text(nextCx, valsCenter, '', valStyle(10)).setOrigin(0.5);
    this.panel.add(this.nowVals);
    this.panel.add(this.nextVals);
    this.panelCost = this.scene.add.text(p.x + p.padX, footCenter, '', style(10)).setOrigin(0, 0.5);
    this.panel.add(this.panelCost);
    // The Upgrade button — primary style (Q1): accent fill, 2px ink border,
    // ink label; its width re-flows per state (the padlock joins in the
    // unaffordable one).
    this.upgradeBtn = this.scene.add
      .rectangle(0, 0, 100, p.footH, hexColor(ACCENT))
      .setStrokeStyle(2, hexColor(INK));
    this.panel.add(this.upgradeBtn);
    this.upgradeLabel = this.scene.add
      .text(0, 0, 'Upgrade', { ...style(10), color: INK })
      .setOrigin(0.5);
    this.panel.add(this.upgradeLabel);
    // The button's padlock — the mockup's 18×18 glyph (its 36 viewBox at
    // 0.5): a 3px ink under 1px ui-text shackle, a ui-text body with a 1px
    // ink outline and an ink keyhole, drawn around its own center.
    this.btnLock = this.scene.add.graphics();
    this.btnLock.lineStyle(3, hexColor(INK));
    this.btnLock.beginPath();
    this.btnLock.moveTo(-3.5, -1.5);
    this.btnLock.lineTo(-3.5, -3);
    this.btnLock.arc(0, -3, 3.5, Math.PI, Math.PI * 2);
    this.btnLock.lineTo(3.5, -1.5);
    this.btnLock.strokePath();
    this.btnLock.lineStyle(1, hexColor(UI_TEXT));
    this.btnLock.beginPath();
    this.btnLock.moveTo(-3.5, -1.5);
    this.btnLock.lineTo(-3.5, -3);
    this.btnLock.arc(0, -3, 3.5, Math.PI, Math.PI * 2);
    this.btnLock.lineTo(3.5, -1.5);
    this.btnLock.strokePath();
    this.btnLock.fillStyle(hexColor(UI_TEXT));
    this.btnLock.fillRect(-5.5, -1.5, 11, 7.5);
    this.btnLock.lineStyle(1, hexColor(INK));
    this.btnLock.strokeRect(-5.5, -1.5, 11, 7.5);
    this.btnLock.fillStyle(hexColor(INK));
    this.btnLock.fillRect(-1.5, 0.5, 3, 3);
    this.btnLock.setVisible(false);
    this.panel.add(this.btnLock);
    // The max-level indicator — the "Max" label in the button's place (G70).
    this.maxLabel = this.scene.add
      .text(contentRight, footCenter, 'Max', style(10))
      .setOrigin(1, 0.5);
    this.maxLabel.setVisible(false);
    this.panel.add(this.maxLabel);
    this.panel.setVisible(false);

    this.upgradeBtn.setInteractive({ useHandCursor: true });
    this.upgradeBtn.on('pointerdown', () => {
      // G73: the manager is the guard — a tap while unaffordable or at max
      // is a no-op; the panel only re-derives on its events.
      const id = this.manager.state.selectedTowerId;
      if (id !== null) this.manager.upgradeTower(id);
    });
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

  // G35: the scene's pointer logic ignores any point inside the dock — the
  // panel's box while it shows, the card's box otherwise (G74). The Cancel
  // zone is terrain while the panel shows: the button hides with the card
  // (G39), and a tap there dismisses the selection (G42).
  isUiPoint(x: number, y: number): boolean {
    const dock = this.panelVisible ? TowerSelectionPanel.PANEL_BOX : this.cardBox;
    return (
      this.inZone(x, y, dock) ||
      (!this.panelVisible && this.inZone(x, y, TowerSelectionPanel.CANCEL))
    );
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
    this.ghostSprite.setVisible(true);
  }

  private readonly onTypeSelected = (payload: TowerTypeSelectedPayload): void => {
    this.ghostActive = payload.type !== null;
    this.card.setStrokeStyle(2, hexColor(this.ghostActive ? ACCENT : INK));
    if (!this.ghostActive) {
      this.ghost.setVisible(false);
      this.ghostSprite.setVisible(false);
    }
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

  // G48: the card's unaffordable state — the contents dim to 50% and the
  // padlock shows, derived from the currency-vs-cost comparison (Q5: no
  // stored copy) and re-evaluated on every CURRENCY_CHANGED. The card
  // surface and border stay full, as in the mockup; the padlock rides the
  // card face, never the panel.
  private refreshAffordability(): void {
    const affordable = this.manager.state.currency >= BASIC_TOWER.cost;
    const alpha = affordable ? 1 : 0.5;
    this.icon.setAlpha(alpha);
    this.nameText.setAlpha(alpha);
    this.costText.setAlpha(alpha);
    this.descText.setAlpha(alpha);
    this.padlock.setVisible(!affordable && !this.panelVisible);
  }

  // G74: the selection change re-derives the whole dock — the panel shows
  // while a placed tower is selected, the card while it is not.
  private readonly onTowerSelected = (): void => {
    this.renderPanel();
  };

  // G71, G74: an upgrade re-derives the panel — the pips, the Now column and
  // the cost all move to the new level.
  private readonly onTowerUpgraded = (): void => {
    if (this.panelVisible) this.renderPanel();
  };

  private readonly onCurrencyChanged = (): void => {
    this.refreshAffordability();
    if (this.panelVisible) this.renderPanel();
  };

  // G74, Q5: the panel keeps no copy — everything is derived here from the
  // selected tower's data in the state and the currency: the name, the
  // header pips (G75), the Now/Next columns at the effective stats (G72),
  // the cost, and the button's three states — normal while affordable, the
  // G48 dim + padlock while unaffordable, "Max" at max level (G70, G73).
  private renderPanel(): void {
    const s = this.manager.state;
    const tower =
      s.selectedTowerId === null
        ? undefined
        : s.placedTowers.find((t) => t.id === s.selectedTowerId);
    const config = tower ? TOWER_TYPES.find((c) => c.id === tower.type) : undefined;
    if (tower === undefined || config === undefined) {
      this.setPanelVisible(false);
      return;
    }
    this.setPanelVisible(true);
    const p = TowerSelectionPanel.PANEL;
    const y = TowerSelectionPanel.PANEL_BOX.y;
    const level = tower.level;
    const now = effectiveStats(config, level);
    const entry = config.upgradePath[level - 1];
    const atMax = entry === undefined;
    const next = atMax ? null : effectiveStats(config, level + 1);
    const affordable = !atMax && s.currency >= entry.cost;

    this.panelName.setText(config.name);
    this.drawPanelPips(level, config.upgradePath.length + 1, y);
    this.nowVals.setText(this.statsText(now));
    this.nextVals.setText(next ? this.statsText(next) : '—');
    this.panelCost.setText(atMax ? '' : `Cost ${entry.cost}`);
    this.maxLabel.setVisible(atMax);
    this.upgradeBtn.setVisible(!atMax);
    this.upgradeLabel.setVisible(!atMax);
    // G74, G48: the unaffordable state dims the contents and adds the padlock.
    const withLock = !atMax && !affordable;
    this.btnLock.setVisible(withLock);
    const contentRight = p.x + p.w - p.padX;
    const footCenter =
      y + p.padTop + p.headH + p.colsGap + p.colHeadH + p.valsH + p.footGap + p.footH / 2;
    const labelW = this.upgradeLabel.width;
    const btnW = labelW + 24 + (withLock ? 24 : 0);
    const btnLeft = contentRight - btnW;
    this.upgradeBtn.setSize(btnW, p.footH);
    this.upgradeBtn.setPosition(btnLeft + btnW / 2, footCenter);
    this.upgradeLabel.setPosition(btnLeft + 12 + labelW / 2, footCenter);
    this.btnLock.setPosition(btnLeft + 12 + labelW + 15, footCenter);
    const alpha = withLock ? 0.5 : 1;
    this.panelName.setAlpha(alpha);
    this.nowHead.setAlpha(alpha);
    this.nextHead.setAlpha(alpha);
    this.nowVals.setAlpha(alpha);
    this.nextVals.setAlpha(alpha);
    this.panelCost.setAlpha(alpha);
    this.upgradeBtn.setAlpha(alpha);
    this.upgradeLabel.setAlpha(alpha);
    this.panelPips.setAlpha(alpha);
    this.underlines.setAlpha(alpha);
  }

  // G75: the header's level pips — the battlefield pips' shape (8×8, 4px
  // apart, 2px ink, accent reached / ui-bg not), right-aligned in the
  // header, redrawn per level.
  private drawPanelPips(level: number, total: number, y: number): void {
    const p = TowerSelectionPanel.PANEL;
    const g = this.panelPips;
    g.clear();
    const left = p.x + p.w - p.padX - (total * 8 + (total - 1) * 4);
    const top = y + p.padTop + 4;
    for (let i = 0; i < total; i += 1) {
      g.fillStyle(hexColor(i < level ? ACCENT : UI_BG));
      g.fillRect(left + i * 12, top, 8, 8);
      g.lineStyle(2, hexColor(INK));
      g.strokeRect(left + i * 12, top, 8, 8);
    }
  }

  private statsText(stats: TowerConfig): string {
    return `DMG ${stats.damage}\nRNG ${stats.range}\nSPD ${stats.attackSpeed.toFixed(1)}`;
  }

  // G74: the panel and the card are one dock surface — showing one hides the
  // other, and the card's padlock re-evaluates on the switch.
  private setPanelVisible(visible: boolean): void {
    if (visible === this.panelVisible) return;
    this.panelVisible = visible;
    this.panel.setVisible(visible);
    const card = !visible;
    this.card.setVisible(card);
    this.icon.setVisible(card);
    this.nameText.setVisible(card);
    this.costText.setVisible(card);
    this.descText.setVisible(card);
    // G39: Cancel is a placement control, and placement and tower selection
    // are never active at once — the button hides with the card.
    this.cancel.setVisible(card);
    this.cancelLabel.setVisible(card);
    this.refreshAffordability();
  }

  private drawGhost(x: number, y: number, valid: boolean): void {
    const g = this.ghost;
    const half = TOWER_SIZE / 2;
    g.clear();
    // G39: the level-1 tower sprite at 50% alpha.
    this.ghostSprite.setPosition(x, y);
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
    this.manager.off(TOWER_UPGRADED, this.onTowerUpgraded);
    this.manager.off(CURRENCY_CHANGED, this.onCurrencyChanged);
  };
}
