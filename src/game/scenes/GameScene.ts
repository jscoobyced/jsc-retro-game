import Phaser from 'phaser';
import { ENEMY_TYPES } from '../data/enemy.js';
import { BLOCKED_AREAS, PATH_POINTS } from '../data/path.js';
import { TOWER_TYPES } from '../data/tower.js';
import { WAVES } from '../data/waves.js';
import {
  ENEMY_TYPE_FIRST_SPAWNED,
  STATUS_CHANGED,
  TOWER_PLACED,
  TOWER_SELECTED,
  TOWER_TYPE_SELECTED,
  TOWER_UPGRADED,
  WAVE_COMPLETED,
  type EnemyTypeFirstSpawnedPayload,
  type TowerPlacedPayload,
  type TowerSelectedPayload,
  type TowerTypeSelectedPayload,
  type TowerUpgradedPayload,
  type WaveCompletedPayload,
} from '../events/GameEvents.js';
import { Enemy } from '../entities/Enemy.js';
import { Projectile } from '../entities/Projectile.js';
import { Tower, TOWER_SIZE } from '../entities/Tower.js';
import { GameStateManager, isTerminal } from '../managers/GameStateManager.js';
import { CombatSystem } from '../systems/CombatSystem.js';
import { PlacementSystem } from '../systems/PlacementSystem.js';
import { TargetingSystem, type TowerView } from '../systems/TargetingSystem.js';
import { WaveManager } from '../systems/WaveManager.js';
import { hexColor } from '../utils/color.js';
import {
  ACCENT,
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  ENEMY,
  GROUND,
  GROUND_SHADOW,
  INK,
  PAGE_BG,
  PATH,
  TOWER,
  UI_BG,
  UI_TEXT,
} from '../utils/constants.js';
import { bandOutline } from '../utils/path.js';
import { HUD, HUD_BAR_HEIGHT } from '../ui/HUD.js';
import { TowerSelectionPanel } from '../ui/TowerSelectionPanel.js';

// G7: the band is 48px wide (three 16px cells, V4) — ±24 from the centerline.
const BAND_HALF_WIDTH = 24;

// V4: the 16px pixel grid the ghost snaps to (G39).
const GRID = 16;
const snap = (v: number): number => Math.round(v / GRID) * GRID;

// V5. Quoted: Phaser joins the font string unquoted (TextStyle._font) and
// canvas font shorthand rejects unquoted multi-word families.
const FONT = '"Press Start 2P"';

// G7: the exit square — 32×32 at the path's end, the mockup's position.
const EXIT = { x: 920, y: 380 };

// The feedback markers (G68) draw above the battlefield and the HUD (depth
// 10); the end screen (G65) is above everything else.
const MARKER_DEPTH = 20;
const END_SCREEN_DEPTH = 30;

// G53, mockup 2: the defeat burst — five 4×4 squares in enemy and ui-text
// tones, offsets from the death position.
const DEFEAT_BURST: Array<{ dx: number; dy: number; color: string }> = [
  { dx: -12, dy: -16, color: ENEMY },
  { dx: 8, dy: -10, color: UI_TEXT },
  { dx: -8, dy: 8, color: ENEMY },
  { dx: 6, dy: 10, color: ENEMY },
  { dx: -2, dy: -4, color: UI_TEXT },
];

// G6: the 13 terrain clusters from the chosen mockup — 16px pixel clusters in
// the single shadow tone (V6); none of them touch the path band.
const TERRAIN_CLUSTERS: Array<{ x: number; y: number; w: number }> = [
  { x: 32, y: 88, w: 32 },
  { x: 192, y: 80, w: 16 },
  { x: 480, y: 64, w: 32 },
  { x: 904, y: 72, w: 16 },
  { x: 352, y: 192, w: 16 },
  { x: 608, y: 200, w: 32 },
  { x: 920, y: 240, w: 16 },
  { x: 64, y: 304, w: 32 },
  { x: 304, y: 312, w: 16 },
  { x: 704, y: 304, w: 32 },
  { x: 192, y: 448, w: 32 },
  { x: 448, y: 456, w: 16 },
  { x: 720, y: 448, w: 32 },
];

// G4, G6–G10: the battlefield. Map rendering only (A2): movement lives in the
// spawner and the enemies, which this scene drives from update().
export default class GameScene extends Phaser.Scene {
  private spawner: WaveManager | null = null;
  // Assigned in create() — before any input event or listener can fire.
  private placement!: PlacementSystem;
  private panel!: TowerSelectionPanel;
  private towers = new Map<number, Tower>();
  // Spawn-order counter for the enemy ids (C2) — assigned per spawn, never
  // reused, so targeting tie-breaks are deterministic (G50).
  private nextEnemyId = 1;
  // G49, G52: the combat tick (C7) — built in create(), driven from update().
  private combat!: CombatSystem;
  // G51: the live projectiles — updated after the enemies, the same tick (C9).
  private projectiles: Projectile[] = [];
  // Reused for every pointer→world conversion (no per-event allocation).
  private readonly worldPoint = new Phaser.Math.Vector2();
  // G65: the end-screen overlay while the game is terminal — null otherwise;
  // the pointer handlers return while it is up.
  private endScreen: Phaser.GameObjects.Container | null = null;

  constructor() {
    super('GameScene');
  }

  create(): void {
    this.buildBattlefield();
    const manager = this.registry.get('gameState') as GameStateManager;
    // G29, G54: the wave manager builds each enemy at the entrance from the
    // current group's definition — the named type with the group's multipliers
    // on the base config; the enemy hands itself back when it reaches the
    // exit (G28).
    this.spawner = new WaveManager(manager, (group) => {
      const base = ENEMY_TYPES.find((type) => type.id === group.type);
      if (!base) throw new Error(`Unknown enemy type in the wave definition: ${group.type}`);
      const config = {
        ...base,
        health: base.health * (group.healthMultiplier ?? 1),
        speed: base.speed * (group.speedMultiplier ?? 1),
      };
      const enemy = new Enemy(this, this.nextEnemyId++, PATH_POINTS, config, () => {
        // G68: the escape marker at the exit, above the square.
        this.chip(EXIT.x, EXIT.y - 32, `-${enemy.getEscapeDamage()}`, ENEMY);
        this.spawner?.enemyExited(enemy);
      });
      return enemy;
    });
    // G49, G52: the combat systems — pure, driven from update() (C9).
    this.combat = new CombatSystem(manager, new TargetingSystem());
    // G40: the rules layer — the static path definition, the design-resolution
    // bounds and the map's blocked areas.
    this.placement = new PlacementSystem({
      pathPoints: PATH_POINTS,
      bandHalfWidth: BAND_HALF_WIDTH,
      bounds: { width: DESIGN_WIDTH, height: DESIGN_HEIGHT },
      blockedAreas: BLOCKED_AREAS,
    });
    this.panel = new TowerSelectionPanel(this, manager);
    new HUD(this, manager);
    // G35, G39–G42: the pointer and keyboard input flow.
    this.input.on('pointermove', this.onPointerMove);
    this.input.on('pointerdown', this.onPointerDown);
    this.input.keyboard?.on('keydown-ESC', this.onEscape);
    manager.on(TOWER_PLACED, this.onTowerPlaced);
    manager.on(TOWER_SELECTED, this.onTowerSelected);
    manager.on(TOWER_TYPE_SELECTED, this.onTypeSelected);
    manager.on(TOWER_UPGRADED, this.onTowerUpgraded);
    // G65, G68: the end screen on the terminal statuses, the cleared banner.
    manager.on(STATUS_CHANGED, this.onStatusChanged);
    manager.on(WAVE_COMPLETED, this.onWaveCompleted);
    // G81: the new-enemy banner, once per type per run (never the basic).
    manager.on(ENEMY_TYPE_FIRST_SPAWNED, this.onEnemyTypeFirstSpawned);
    // Phaser never calls shutdown() by itself, and the next run reuses this instance.
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
  }

  // G49–G52: one tick, in the guard order (C9): spawner, combat, enemies,
  // projectiles, and only then the deferred defeat step — the single removal
  // point. An enemy that escapes is removed before any projectile can hit it;
  // a defeated enemy is removed before the next enemy loop.
  update(_time: number, delta: number): void {
    const spawner = this.spawner;
    const manager = this.registry.get('gameState') as GameStateManager;
    if (!spawner || manager.state.paused || isTerminal(manager.state.status)) {
      return; // G15, G63, G64: no gameplay time while paused or the game is over
    }
    spawner.tick(delta);
    for (const fire of this.combat.tick(delta, this.towerViews(), spawner.activeEnemies)) {
      // G53: the 6×6 accent muzzle flash at the tower's edge facing the target.
      const target = fire.target.getPosition();
      const d = Math.hypot(target.x - fire.x, target.y - fire.y) || 1;
      this.muzzleFlash(
        fire.x + ((target.x - fire.x) / d) * (TOWER_SIZE / 2),
        fire.y + ((target.y - fire.y) / d) * (TOWER_SIZE / 2),
      );
      this.projectiles.push(
        new Projectile(this, fire.x, fire.y, fire.projectileSpeed, fire.target, () => {
          const blocked = this.combat.resolveImpact(fire, fire.target);
          if (blocked) {
            // G79: the blocked-hit marker at the impact point — "Blocked" in
            // the chip's surface (G68), the word carrying the meaning (V3).
            const position = fire.target.getPosition();
            this.chip(position.x, position.y, 'Blocked', UI_TEXT);
          }
        }),
      );
    }
    // slice(): enemyExited() splices the list while an update runs (G28).
    for (const enemy of spawner.activeEnemies.slice()) {
      if (enemy.isAlive()) enemy.update(delta);
    }
    for (const projectile of this.projectiles) {
      if (!projectile.isDestroyed) projectile.update(delta);
    }
    this.projectiles = this.projectiles.filter((p) => !p.isDestroyed);
    // G52: the deferred step — count the defeats, burst them, remove them.
    for (const enemy of this.combat.drainDefeated()) {
      const position = enemy.getPosition();
      spawner.enemyDefeated(enemy);
      this.defeatBurst(position.x, position.y);
      // G68: the bounty marker at the death position.
      this.chip(position.x, position.y, `+${enemy.getReward()}`, ACCENT);
      enemy.destroy();
    }
  }

  // A5/A6: drop every listener and live object the scene created. The panel
  // removes its own manager listeners on its SHUTDOWN subscription.
  shutdown(): void {
    const manager = this.registry.get('gameState') as GameStateManager;
    manager.off(TOWER_PLACED, this.onTowerPlaced);
    manager.off(TOWER_SELECTED, this.onTowerSelected);
    manager.off(TOWER_TYPE_SELECTED, this.onTypeSelected);
    manager.off(TOWER_UPGRADED, this.onTowerUpgraded);
    manager.off(STATUS_CHANGED, this.onStatusChanged);
    manager.off(WAVE_COMPLETED, this.onWaveCompleted);
    manager.off(ENEMY_TYPE_FIRST_SPAWNED, this.onEnemyTypeFirstSpawned);
    if (this.endScreen) {
      this.endScreen.destroy();
      this.endScreen = null;
    }
    this.input.off('pointermove', this.onPointerMove);
    this.input.off('pointerdown', this.onPointerDown);
    this.input.keyboard?.off('keydown-ESC', this.onEscape);
    for (const tower of this.towers.values()) {
      tower.destroy();
    }
    this.towers.clear();
    for (const projectile of this.projectiles) {
      projectile.destroy();
    }
    this.projectiles = [];
    for (const enemy of this.spawner?.activeEnemies ?? []) {
      enemy.destroy();
    }
    this.spawner = null;
  }

  // G39: while placing, the ghost follows the pointer, snapped to the 16px
  // grid, showing the validation under it. Battlefield input applies only
  // while PLAYING — while paused the ghost stays put.
  private readonly onPointerMove = (pointer: Phaser.Input.Pointer): void => {
    if (this.endScreen) return; // G65: the overlay blocks battlefield input
    const manager = this.registry.get('gameState') as GameStateManager;
    const s = manager.state;
    if (!s.placementActive || s.status !== 'PLAYING') return;
    const world = this.cameras.main.getWorldPoint(pointer.x, pointer.y, this.worldPoint);
    const x = snap(world.x);
    const y = snap(world.y);
    const valid = this.placement.canPlace(x, y, TOWER_SIZE, s.placedTowers);
    this.panel.moveGhost(x, y, valid);
  };

  // G35, G41, G42: a tap inside the HUD bar or the dock never reaches the
  // battlefield; while placing, a valid point places the tower, an invalid
  // one does nothing (the ghost there is the invalid feedback); when not
  // placing, a point on a tower selects it and any other point dismisses.
  private readonly onPointerDown = (pointer: Phaser.Input.Pointer): void => {
    if (this.endScreen) return; // G65: the overlay blocks battlefield input
    const manager = this.registry.get('gameState') as GameStateManager;
    const s = manager.state;
    if (s.status !== 'PLAYING') return; // G39, G14: paused ignores battlefield taps
    const world = this.cameras.main.getWorldPoint(pointer.x, pointer.y, this.worldPoint);
    if (world.y < HUD_BAR_HEIGHT) return;
    if (this.panel.isUiPoint(world.x, world.y)) return;
    if (s.placementActive) {
      const x = snap(world.x);
      const y = snap(world.y);
      const valid = this.placement.canPlace(x, y, TOWER_SIZE, s.placedTowers);
      // A touch tap has no prior pointermove: the tap itself positions the ghost.
      this.panel.moveGhost(x, y, valid);
      if (valid && s.selectedTowerType !== null) {
        manager.placeTower(s.selectedTowerType, x, y);
      }
    } else {
      const hit = s.placedTowers.find(
        (t) =>
          Math.abs(world.x - t.x) <= TOWER_SIZE / 2 && Math.abs(world.y - t.y) <= TOWER_SIZE / 2,
      );
      manager.selectTower(hit ? hit.id : null);
    }
  };

  // G39: Escape on a keyboard ends placement mode.
  private readonly onEscape = (): void => {
    const manager = this.registry.get('gameState') as GameStateManager;
    if (manager.state.placementActive) {
      manager.selectTowerType(null);
    }
  };

  // G37, G43: the live Tower objects live in the scene; the state holds the data.
  private readonly onTowerPlaced = (payload: TowerPlacedPayload): void => {
    const config = TOWER_TYPES.find((c) => c.id === payload.tower.type);
    if (config) {
      this.towers.set(
        payload.tower.id,
        new Tower(
          this,
          payload.tower.id,
          config,
          payload.tower.x,
          payload.tower.y,
          payload.tower.level,
        ),
      );
      // G68: the cost marker at the placed tower.
      this.chip(payload.tower.x, payload.tower.y, `-${config.cost}`, UI_TEXT);
    }
  };

  // G71, G72: the upgraded tower's entity advances its level — the pips and
  // (while selected) the range circle follow — and the purchase marker shows
  // the cost just paid on the chip's surface (G68).
  private readonly onTowerUpgraded = (payload: TowerUpgradedPayload): void => {
    const tower = this.towers.get(payload.id);
    if (!tower) return;
    tower.setLevel(payload.level);
    const state = (this.registry.get('gameState') as GameStateManager).state;
    const placed = state.placedTowers.find((t) => t.id === payload.id);
    const entry =
      placed && TOWER_TYPES.find((c) => c.id === placed.type)?.upgradePath[payload.level - 2];
    if (entry) {
      const position = tower.getPosition();
      this.chip(position.x, position.y, `-${entry.cost}`, UI_TEXT);
    }
  };

  // G42: the highlight + range circle apply to exactly one entity.
  private readonly onTowerSelected = (payload: TowerSelectedPayload): void => {
    for (const [id, tower] of this.towers) {
      tower.setSelected(id === payload.id);
    }
  };

  // Invariant: placement mode and placed-tower selection are never active at
  // the same time — entering placement clears a tower selection.
  private readonly onTypeSelected = (payload: TowerTypeSelectedPayload): void => {
    const manager = this.registry.get('gameState') as GameStateManager;
    if (payload.type !== null && manager.state.selectedTowerId !== null) {
      manager.selectTower(null);
    }
  };

  // C10 → C6: the live Tower entities as the combat systems' view.
  private towerViews(): TowerView[] {
    return Array.from(this.towers.values(), (t) => {
      const position = t.getPosition();
      return { id: t.getId(), x: position.x, y: position.y, config: t.getConfig() };
    });
  }

  // G53, mockup 2: the 6×6 accent muzzle flash, brief and self-removing.
  private readonly muzzleFlash = (x: number, y: number): void => {
    const flash = this.add.rectangle(x, y, 6, 6, hexColor(ACCENT));
    this.time.delayedCall(100, () => flash.destroy());
  };

  // G53, mockup 2: the five-square defeat burst at the death position.
  private readonly defeatBurst = (x: number, y: number): void => {
    const squares = DEFEAT_BURST.map((b) =>
      this.add.rectangle(x + b.dx, y + b.dy, 4, 4, hexColor(b.color)),
    );
    this.time.delayedCall(300, () => {
      for (const square of squares) square.destroy();
    });
  };

  // G68, mockup: the feedback chip — ui-bg plate, 2px ink border, 12px
  // sign-led text (padding 4×6), brief and self-removing, never interactive.
  private readonly chip = (x: number, y: number, text: string, color: string): void => {
    const label = this.add
      .text(x, y, text, { fontFamily: FONT, fontSize: '12px', color })
      .setOrigin(0.5)
      .setDepth(MARKER_DEPTH + 1);
    const plate = this.add
      .rectangle(x, y, label.width + 16, 28, hexColor(UI_BG))
      .setStrokeStyle(2, hexColor(INK))
      .setDepth(MARKER_DEPTH);
    this.time.delayedCall(1000, () => {
      label.destroy();
      plate.destroy();
    });
  };

  // G68, mockup: the wave-cleared banner under the HUD — 240×36 ui-bg with a
  // 2px ink border, 12px, brief and self-removing.
  private readonly onWaveCompleted = (payload: WaveCompletedPayload): void => {
    const box = this.add
      .rectangle(536, 76, 240, 36, hexColor(UI_BG))
      .setStrokeStyle(2, hexColor(INK))
      .setDepth(MARKER_DEPTH);
    const label = this.add
      .text(536, 76, `Wave ${payload.wave} cleared`, {
        fontFamily: FONT,
        fontSize: '12px',
        color: UI_TEXT,
      })
      .setOrigin(0.5)
      .setDepth(MARKER_DEPTH + 1);
    this.time.delayedCall(2000, () => {
      box.destroy();
      label.destroy();
    });
  };

  // G81, mockup: the new-enemy banner under the HUD — the wave-cleared
  // banner's surface (G68), the type's display name, self-removing, never
  // interactive.
  private readonly onEnemyTypeFirstSpawned = (payload: EnemyTypeFirstSpawnedPayload): void => {
    const name = ENEMY_TYPES.find((type) => type.id === payload.type)?.name ?? payload.type;
    const box = this.add
      .rectangle(536, 76, 240, 36, hexColor(UI_BG))
      .setStrokeStyle(2, hexColor(INK))
      .setDepth(MARKER_DEPTH);
    const label = this.add
      .text(536, 76, `New enemy: ${name}`, {
        fontFamily: FONT,
        fontSize: '12px',
        color: UI_TEXT,
      })
      .setOrigin(0.5)
      .setDepth(MARKER_DEPTH + 1);
    this.time.delayedCall(2000, () => {
      box.destroy();
      label.destroy();
    });
  };

  // G65: the terminal statuses raise the end-screen overlay, once.
  private readonly onStatusChanged = (): void => {
    const status = (this.registry.get('gameState') as GameStateManager).state.status;
    if (!isTerminal(status) || this.endScreen) return;
    this.showEndScreen();
  };

  // G65, mockup: the end screen — the dimmed canvas, the centered summary
  // panel (title, three rows, Menu button) and the input block. The Menu
  // button resets the manager and returns to the main menu (G66).
  private readonly showEndScreen = (): void => {
    const manager = this.registry.get('gameState') as GameStateManager;
    const s = manager.state;
    const victory = s.status === 'VICTORY';
    const cx = DESIGN_WIDTH / 2;
    const cy = DESIGN_HEIGHT / 2;
    const c = this.add.container(0, 0).setDepth(END_SCREEN_DEPTH);
    // The dim: page-bg at 0.78 over the whole canvas (the mockup).
    c.add(this.add.rectangle(cx, cy, DESIGN_WIDTH, DESIGN_HEIGHT, hexColor(PAGE_BG), 0.78));
    // The panel: 280×222 centered, ui-bg, 2px ink border; 24/20/20 padding.
    const top = cy - 111;
    c.add(this.add.rectangle(cx, cy, 280, 222, hexColor(UI_BG)).setStrokeStyle(2, hexColor(INK)));
    c.add(
      this.add
        .text(cx, top + 32, victory ? 'Victory' : 'Game Over', {
          fontFamily: FONT,
          fontSize: '16px',
          color: victory ? ACCENT : ENEMY,
        })
        .setOrigin(0.5),
    );
    // The rows: 10px, 8px vertical padding, a 2px ink border-top between.
    const rows: Array<[string, string]> = [
      ['Wave', `${s.wave}/${WAVES.length}`],
      ['Defeated', `${s.defeatedEnemies}`],
      ['Escaped', `${s.escapedEnemies}`],
    ];
    rows.forEach(([label, value], i) => {
      const y = top + 73 + i * 28;
      c.add(
        this.add
          .text(cx - 120, y, label, { fontFamily: FONT, fontSize: '10px', color: UI_TEXT })
          .setOrigin(0, 0.5),
      );
      c.add(
        this.add
          .text(cx + 120, y, value, { fontFamily: FONT, fontSize: '10px', color: UI_TEXT })
          .setOrigin(1, 0.5),
      );
      if (i > 0) {
        c.add(this.add.rectangle(cx, y - 15, 240, 2, hexColor(INK)));
      }
    });
    // The Menu button: 120×40 accent, 2px ink border, ink label (V2).
    const menu = this.add
      .rectangle(cx, top + 182, 120, 40, hexColor(ACCENT))
      .setStrokeStyle(2, hexColor(INK));
    c.add(menu);
    c.add(
      this.add
        .text(cx, top + 182, 'Menu', { fontFamily: FONT, fontSize: '12px', color: INK })
        .setOrigin(0.5),
    );
    menu.setInteractive({ useHandCursor: true });
    menu.on('pointerdown', () => {
      manager.reset(); // G66: the initial state, then the main menu
      this.scene.start('MainMenuScene');
    });
    this.endScreen = c;
  };

  private buildBattlefield(): void {
    // G6: the ground covers the whole design resolution.
    this.add.rectangle(
      DESIGN_WIDTH / 2,
      DESIGN_HEIGHT / 2,
      DESIGN_WIDTH,
      DESIGN_HEIGHT,
      hexColor(GROUND),
    );

    // G6: the terrain clusters in the single shadow tone.
    const terrain = this.add.graphics();
    terrain.fillStyle(hexColor(GROUND_SHADOW));
    for (const cluster of TERRAIN_CLUSTERS) {
      terrain.fillRect(cluster.x, cluster.y, cluster.w, 16);
    }

    // G7: the path band from the waypoint data (G22) — one fill, one 2px ink
    // stroke (V6). A new map's waypoints update movement and rendering together.
    const outline = bandOutline(PATH_POINTS, BAND_HALF_WIDTH).map(
      (p) => new Phaser.Math.Vector2(p.x, p.y),
    );
    const path = this.add.graphics();
    path.fillStyle(hexColor(PATH));
    path.fillPoints(outline, true);
    path.lineStyle(2, hexColor(INK));
    path.strokePoints(outline, true);

    // G7: the entrance — a 10×48 ink notch at the left edge spanning the band
    // at the first waypoint.
    this.add.rectangle(5, PATH_POINTS[0].y, 10, 48, hexColor(INK));

    // G7: the exit — a 32×32 tower square at the end of the path, on the
    // centerline 40px inside from the right edge (the mockup).
    this.add.rectangle(EXIT.x, EXIT.y, 32, 32, hexColor(TOWER)).setStrokeStyle(2, hexColor(INK));
  }
}
