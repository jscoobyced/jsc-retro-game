import '../helpers/phaser-node-shim.js';
import Phaser from 'phaser';
import { describe, expect, it } from 'vitest';
import { gameConfig } from '../../src/game/config/game.config.js';
import { DESIGN_HEIGHT, DESIGN_WIDTH, PAGE_BG } from '../../src/game/utils/constants.js';

// T1: the config imports and its key values (A8, V4) and scene order (G1–G5).
describe('game config', () => {
  it('imports in Node and uses the 960x540 design resolution (A8)', () => {
    expect(DESIGN_WIDTH).toBe(960);
    expect(DESIGN_HEIGHT).toBe(540);
    expect(gameConfig.scale?.width).toBe(DESIGN_WIDTH);
    expect(gameConfig.scale?.height).toBe(DESIGN_HEIGHT);
  });

  it('fits the canvas into #app, centered, with the page background (A8)', () => {
    expect(gameConfig.scale?.parent).toBe('app');
    expect(gameConfig.scale?.mode).toBe(Phaser.Scale.FIT);
    expect(gameConfig.scale?.autoCenter).toBe(Phaser.Scale.CENTER_BOTH);
    expect(gameConfig.backgroundColor).toBe(PAGE_BG);
    expect(gameConfig.type).toBe(Phaser.AUTO);
  });

  it('enables pixel-art rendering (V4)', () => {
    expect(gameConfig.render?.pixelArt).toBe(true);
  });

  it('registers the four scenes in the order Boot, Preload, MainMenu, Game (G1–G5)', () => {
    const scenes = gameConfig.scene as Array<new () => Phaser.Scene>;
    expect(Array.isArray(gameConfig.scene)).toBe(true);
    expect(scenes.map((scene) => scene.name)).toEqual([
      'BootScene',
      'PreloadScene',
      'MainMenuScene',
      'GameScene',
    ]);
  });
});
