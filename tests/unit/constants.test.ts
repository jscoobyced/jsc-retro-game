import { describe, expect, it } from 'vitest';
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
} from '../../src/game/utils/constants.js';

describe('design constants (A4, A8)', () => {
  it('uses the 960x540 design resolution', () => {
    expect(DESIGN_WIDTH).toBe(960);
    expect(DESIGN_HEIGHT).toBe(540);
  });
});

describe('palette tokens (V2)', () => {
  it('mirrors the visual-design table exactly', () => {
    expect(PAGE_BG).toBe('#14161c');
    expect(INK).toBe('#262b33');
    expect(GROUND).toBe('#4f7a58');
    expect(GROUND_SHADOW).toBe('#3f6649');
    expect(PATH).toBe('#c9a86a');
    expect(TOWER).toBe('#6d8fb3');
    expect(ENEMY).toBe('#c9553e');
    expect(UI_BG).toBe('#2b2f3a');
    expect(UI_TEXT).toBe('#e8e6df');
    expect(ACCENT).toBe('#e5b94f');
  });
});
