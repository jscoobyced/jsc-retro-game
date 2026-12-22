import { expect, test } from '@playwright/test';

// T3: the waves e2e (manual: pnpm test:e2e). Like the other e2e specs it
// waits only on the seam attributes main.ts projects onto #app and taps at
// design coordinates (touch, Q1), scaled from the canvas bounding box (FIT
// letterbox math). One tower fights wave 1 in real time: it defeats the
// early enemies — the bounty raises the currency seam (G60) — but it cannot
// reach all five, so the late enemies escape — the lives seam falls (G61) —
// and the wave completes when the last one exits (≈36 s after the first
// spawn). The button press then starts wave 2 (G58). The first spec to assert
// on data-lives and data-wave. Known-slow, like the combat spec.
const DESIGN = { width: 960, height: 540 };
// Must match the Play button position in MainMenuScene.
const PLAY_BUTTON = { x: DESIGN.width / 2, y: DESIGN.height / 2 + 60 };
// Must match the Start Wave / Next Wave button center in HUD.
const START_WAVE = { x: 788, y: 24 };
// Must land inside the card (its height grows to fit the description, so its
// center moves with the font metrics).
const CARD = { x: 131, y: 492 };
// Both 16-aligned (they snap to themselves), valid terrain — the footprint
// (y 56–104) sits below the HUD bar (48) and clear of the top path band
// (which starts at y 116), inside the 150 range of the first path segment
// (60 px to the centerline).
const TOWER_TAP = { x: 368, y: 80 };

test('a defeat pays, an escape costs, and the next wave starts', async ({ page }, testInfo) => {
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

  // G3, G14: the game scene loads, no wave yet (G12); the seams at their
  // starting values — wave 1 (G58), 100 lives (G63), 100 currency (G12).
  await tapAt(PLAY_BUTTON);
  await page.waitForSelector('#app[data-scene="GameScene"]');
  await expect(app).toHaveAttribute('data-game-status', 'PLAYING');
  await expect(app).toHaveAttribute('data-wave', '1');
  await expect(app).toHaveAttribute('data-lives', '100');
  await expect(app).toHaveAttribute('data-currency', '100');
  await expect(app).toHaveAttribute('data-wave-active', 'false');

  // G38, G41, G44: one tower is placed — the currency seam falls 100 → 50.
  await tapAt(CARD);
  await expect(app).toHaveAttribute('data-placement-active', 'true');
  await tapAt(TOWER_TAP);
  await expect(app).toHaveAttribute('data-placed-towers', '1');
  await expect(app).toHaveAttribute('data-currency', '50');

  // G32, G33, G58: Start Wave — wave 1 goes active with its definition's
  // to-spawn count (G54); the first spawn lands on the next tick (G29).
  await tapAt(START_WAVE);
  await expect(app).toHaveAttribute('data-wave', '1');
  await expect(app).toHaveAttribute('data-wave-active', 'true');
  await expect(app).toHaveAttribute('data-enemies-to-spawn', '4');
  await testInfo.attach('wave-one-started', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // G60: the tower defeats its first enemy — the currency seam rises by the
  // type's bounty, 50 → 60 (≈4 s in).
  await expect(app).toHaveAttribute('data-currency', '60', { timeout: 30_000 });
  await testInfo.attach('first-defeat', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // G61: one tower cannot defeat all five, so an enemy escapes — the lives
  // seam falls by the type's escape damage, 100 → 90. The first escape exits
  // ≈35 s after the wave starts; the explicit timeout keeps the 60 s test
  // budget from running out first (T3).
  await expect(app).toHaveAttribute('data-lives', '90', { timeout: 45_000 });
  await testInfo.attach('first-escape', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // G31, G57: the wave completes when its last enemy is resolved — inactive,
  // the active count at 0, the wave number advanced to 2 (G58).
  await expect(app).toHaveAttribute('data-wave-active', 'false');
  await expect(app).toHaveAttribute('data-active-enemies', '0');
  await expect(app).toHaveAttribute('data-wave', '2');
  await testInfo.attach('wave-one-complete', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // G58: the button press starts wave 2 — active, and wave 2's to-spawn count
  // (8) set from its definition before its starting delay elapses (G54).
  await tapAt(START_WAVE);
  await expect(app).toHaveAttribute('data-wave', '2');
  await expect(app).toHaveAttribute('data-wave-active', 'true');
  await expect(app).toHaveAttribute('data-enemies-to-spawn', '8');
  await testInfo.attach('wave-two-started', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
