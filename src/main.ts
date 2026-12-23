import Phaser from 'phaser';
import './styles/main.css';
import { gameConfig } from './game/config/game.config.js';
import {
  CURRENCY_CHANGED,
  HEALTH_CHANGED,
  STATUS_CHANGED,
  TOWER_PLACED,
  TOWER_TYPE_SELECTED,
  TOWER_UPGRADED,
  WAVE_CHANGED,
  WAVE_STATE_CHANGED,
  type StatusChangedPayload,
  type WaveChangedPayload,
  type WaveStateChangedPayload,
} from './game/events/GameEvents.js';
import { GameStateManager } from './game/managers/GameStateManager.js';

// The single source of truth, created once and handed to scenes through the
// Phaser registry (A3).
const manager = new GameStateManager();

const game = new Phaser.Game(gameConfig);
game.registry.set('gameState', manager);

const app = document.querySelector<HTMLDivElement>('#app')!;

// Test seam for the e2e smoke test (T3): Playwright cannot read what the
// canvas draws, so the active scene key and the manager's status are
// projected as attributes on #app. Projections, not copies (Q5, G17).
const syncScene = (): void => {
  const active = game.scene.getScenes(true);
  const key = active.length > 0 ? active[active.length - 1].sys.settings.key : '';
  if (app.dataset.scene !== key) app.dataset.scene = key;
};
game.events.on('poststep', syncScene);

app.dataset.gameStatus = manager.state.status;
manager.on(STATUS_CHANGED, (payload: StatusChangedPayload) => {
  app.dataset.gameStatus = payload.status;
});

// The five wave fields (G11, G13): projected on load and on every change.
const syncWaveState = (payload: WaveStateChangedPayload): void => {
  app.dataset.waveActive = String(payload.waveActive);
  app.dataset.activeEnemies = String(payload.activeEnemies);
  app.dataset.enemiesToSpawn = String(payload.enemiesToSpawn);
  app.dataset.escapedEnemies = String(payload.escapedEnemies);
  app.dataset.defeatedEnemies = String(payload.defeatedEnemies); // G52
};
const s0 = manager.state;
syncWaveState({
  waveActive: s0.waveActive,
  activeEnemies: s0.activeEnemies,
  enemiesToSpawn: s0.enemiesToSpawn,
  escapedEnemies: s0.escapedEnemies,
  defeatedEnemies: s0.defeatedEnemies,
});
manager.on(WAVE_STATE_CHANGED, syncWaveState);

// The placement seams (T3): the placed-tower count and the placement-mode flag,
// projected on load and on every placement event.
const syncPlacement = (): void => {
  const s = manager.state;
  app.dataset.placedTowers = String(s.placedTowers.length);
  app.dataset.placementActive = String(s.placementActive);
};
syncPlacement();
manager.on(TOWER_PLACED, syncPlacement);
manager.on(TOWER_TYPE_SELECTED, syncPlacement);

// The tower-level seam (T3): each placed tower's level, comma-joined in
// placement order, projected on load and on placement and upgrade.
const syncTowerLevels = (): void => {
  app.dataset.towerLevels = manager.state.placedTowers.map((t) => t.level).join(',');
};
syncTowerLevels();
manager.on(TOWER_PLACED, syncTowerLevels);
manager.on(TOWER_UPGRADED, syncTowerLevels);

// The currency seam (T3): the player's currency (G44), projected on load and
// on every purchase.
const syncCurrency = (): void => {
  app.dataset.currency = String(manager.state.currency);
};
syncCurrency();
manager.on(CURRENCY_CHANGED, syncCurrency);

// The lives seam (T3): the player's lives (G61), projected on load and on
// every escape.
const syncLives = (): void => {
  app.dataset.lives = String(manager.state.playerHealth);
};
syncLives();
manager.on(HEALTH_CHANGED, syncLives);

// The wave-number seam (T3): the current wave (G58), projected on load and on
// every wave advance.
const syncWave = (payload: WaveChangedPayload): void => {
  app.dataset.wave = String(payload.wave);
};
app.dataset.wave = String(manager.state.wave);
manager.on(WAVE_CHANGED, syncWave);

// Rotate prompt (G21): a page-level DOM overlay over whatever scene is active.
// It lives here, not in a scene, because index.html owns only the canvas
// container (A7) and a scene-internal overlay could not cover the menu.
const rotatePrompt = document.createElement('div');
rotatePrompt.id = 'rotate-prompt';
rotatePrompt.textContent = 'Please rotate your device';
document.body.appendChild(rotatePrompt);

const portrait = window.matchMedia('(orientation: portrait)');
const syncRotate = (): void => {
  rotatePrompt.classList.toggle('visible', portrait.matches);
};
portrait.addEventListener('change', syncRotate);
syncRotate();
