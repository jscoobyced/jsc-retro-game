import { expect, test } from '@playwright/test';

// T3: the combat e2e (manual: pnpm test:e2e). Like the other e2e specs it
// waits only on the seam attributes main.ts projects onto #app and taps at
// design coordinates (touch, Q1), scaled from the canvas bounding box (FIT
// letterbox math). Two towers fight one full wave in real time (≈20 s of
// game time), so this is a known-slow test.
const DESIGN = { width: 960, height: 540 };
// Must match the Play button position in MainMenuScene.
const PLAY_BUTTON = { x: DESIGN.width / 2, y: DESIGN.height / 2 + 60 };
// Must match the Start Wave button center in HUD.
const START_WAVE = { x: 788, y: 24 };
// Must land inside the card (its height grows to fit the description, so its
// center moves with the font metrics).
const CARD = { x: 131, y: 492 };
// Both 16-aligned (they snap to themselves), valid terrain — the footprint
// (y 56–104) sits below the HUD bar (48) and clear of the top path band
// (which starts at y 116) and the terrain cluster at (480, 64), one
// footprint apart (80 > 48), and both within the 150 range of the first path
// segment (60 px to the centerline).
const TOWER_A_TAP = { x: 368, y: 80 };
const TOWER_B_TAP = { x: 448, y: 80 };

test('two towers defeat the whole wave', async ({ page }, testInfo) => {
  // Q2: collect page errors and error-level console messages.
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  await page.goto('/');

  // The Phaser canvas is visible, the game boots to the main menu (G1–G3)
  // and the pixel font is loaded (V5).
  const canvas = page.locator('#app canvas');
  await expect(canvas).toBeVisible();
  await page.waitForSelector('#app[data-scene="MainMenuScene"]');
  await page.waitForFunction(() => document.fonts.check('16px "Press Start 2P"'));

  // Design coordinates through the letterbox (Q1 touch).
  const box = await canvas.boundingBox();
  if (!box) throw new Error('the canvas has no bounding box');
  const tapAt = (p: { x: number; y: number }): Promise<void> =>
    page.touchscreen.tap(
      box.x + p.x * (box.width / DESIGN.width),
      box.y + p.y * (box.height / DESIGN.height),
    );

  const app = page.locator('#app');

  // G3, G14: the game scene loads, no wave yet (G12), the currency seam at
  // its starting value (G44).
  await tapAt(PLAY_BUTTON);
  await page.waitForSelector('#app[data-scene="GameScene"]');
  await expect(app).toHaveAttribute('data-game-status', 'PLAYING');
  await expect(app).toHaveAttribute('data-wave-active', 'false');
  await expect(app).toHaveAttribute('data-currency', '100');

  // G38, G41, G44: both towers are placed — the currency seam falls
  // 100 → 50 → 0, one cost per tower.
  await tapAt(CARD);
  await expect(app).toHaveAttribute('data-placement-active', 'true');
  await tapAt(TOWER_A_TAP);
  await expect(app).toHaveAttribute('data-placed-towers', '1');
  await expect(app).toHaveAttribute('data-placement-active', 'false');
  await expect(app).toHaveAttribute('data-currency', '50');

  await tapAt(CARD);
  await expect(app).toHaveAttribute('data-placement-active', 'true');
  await tapAt(TOWER_B_TAP);
  await expect(app).toHaveAttribute('data-placed-towers', '2');
  await expect(app).toHaveAttribute('data-placement-active', 'false');
  await expect(app).toHaveAttribute('data-currency', '0');
  await testInfo.attach('towers-placed', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // G32, G33: Start Wave — the wave goes active and the first spawn lands
  // on the next tick (G29).
  await tapAt(START_WAVE);
  await expect(app).toHaveAttribute('data-wave-active', 'true');
  await expect(app).toHaveAttribute('data-enemies-to-spawn', '4');

  // G49–G52: every enemy is defeated by the towers — the defeated seam rises
  // to the wave size while the escaped seam stays at 0 (a defeated enemy is
  // never counted as escaped, G28).
  await expect(app).toHaveAttribute('data-defeated-enemies', '5', { timeout: 45_000 });
  await expect(app).toHaveAttribute('data-escaped-enemies', '0');
  await testInfo.attach('wave-defeated', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // G31, G33: the wave completes on the defeats — inactive, the active
  // count at 0, and the Start Wave button re-enables (it is disabled only
  // while a wave is active, G34).
  await expect(app).toHaveAttribute('data-wave-active', 'false');
  await expect(app).toHaveAttribute('data-active-enemies', '0');

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
