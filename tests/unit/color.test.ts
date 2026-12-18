import { describe, expect, it } from 'vitest';
import { hexColor } from '../../src/game/utils/color.js';
import { ACCENT, INK, PAGE_BG, UI_TEXT } from '../../src/game/utils/constants.js';

describe('hexColor', () => {
  it('parses #rrggbb palette tokens to the numbers Phaser 4 shapes take (A4)', () => {
    expect(hexColor(ACCENT)).toBe(0xe5b94f);
    expect(hexColor(INK)).toBe(0x262b33);
    expect(hexColor(PAGE_BG)).toBe(0x14161c);
    expect(hexColor(UI_TEXT)).toBe(0xe8e6df);
  });
});
