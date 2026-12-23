import { expect, test } from '@playwright/test';

// T3: the upgrades e2e (manual: pnpm test:e2e). Like the other e2e specs it
// waits only on the seam attributes main.ts projects onto #app and taps at
// design coordinates (touch, Q1), scaled from the canvas bounding box (FIT
// letterbox math). One tower places at 50, fights wave 1, and a defeat pays
// the bounty (G60); the tower is then selected and upgraded — the currency
// seam falls by the level-2 cost of 60 (G71) and the tower-levels seam rises
// 1 → 2 (G70, G72). The upgraded tower (more damage, range and speed) still
// defeats enemies, so the wave completes (G52), and the Next Wave press
// starts wave 2 (G58). Known-slow, like the waves spec.
const DESIGN = { width: 960, height: 540 };
// Q1: a landscape phone.
test.use({ viewport: { width: 844, height: 390 } });
// Must match the Play button position in MainMenuScene.
const PLAY_BUTTON = { x: DESIGN.width / 2, y: DESIGN.height / 2 + 60 };
// Must match the Start Wave / Next Wave button center in HUD.
const START_WAVE = { x: 788, y: 24 };
// Must land inside the card (its height grows to fit the description, so its
// center moves with the font metrics).
const CARD = { x: 131, y: 492 };
// Both 16-aligned (they snap to themselves), valid terrain — the same cell
// waves.spec's tower fights from (below the HUD, clear of the top path band,
// inside the first path segment's range).
const TOWER_TAP = { x: 368, y: 80 };
// The upgrade panel's Upgrade button — the panel occupies 16–260 × 364–524,
// the button's right edge sits at the content's right (248) and its foot is
// centered at y 500, so any point well inside its right half works.
const UPGRADE = { x: 200, y: 500 };

test('an upgrade pays, takes effect, and the campaign continues', async ({ page }, testInfo) => {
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
  // starting values — wave 1 (G58), 100 lives (G63), 100 currency (G12), no
  // placed towers (the tower-levels seam empty).
  await tapAt(PLAY_BUTTON);
  await page.waitForSelector('#app[data-scene="GameScene"]');
  await expect(app).toHaveAttribute('data-game-status', 'PLAYING');
  await expect(app).toHaveAttribute('data-wave', '1');
  await expect(app).toHaveAttribute('data-lives', '100');
  await expect(app).toHaveAttribute('data-currency', '100');
  await expect(app).toHaveAttribute('data-wave-active', 'false');
  await expect(app).toHaveAttribute('data-tower-levels', '');

  // G38, G41, G44, G70: one tower is placed — the currency seam falls
  // 100 → 50 and the tower-levels seam reads its level, 1.
  await tapAt(CARD);
  await expect(app).toHaveAttribute('data-placement-active', 'true');
  await tapAt(TOWER_TAP);
  await expect(app).toHaveAttribute('data-placed-towers', '1');
  await expect(app).toHaveAttribute('data-currency', '50');
  await expect(app).toHaveAttribute('data-tower-levels', '1');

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

  // G42: the tap on the placed tower selects it — the dock's surface is the
  // upgrade panel (G74), and the button is affordable (the bounty raised the
  // currency to the level-2 cost of 60).
  await tapAt(TOWER_TAP);

  // G71, G70, G72: the Upgrade tap is one atomic purchase — the currency
  // seam falls by the level-2 cost, 60, and the tower-levels seam rises
  // 1 → 2. The defeat may have paid a second bounty by now, so the fall is
  // asserted relative to the seam's value at the tap.
  const currencyBefore = Number(await app.getAttribute('data-currency'));
  expect(currencyBefore).toBeGreaterThanOrEqual(60);
  await tapAt(UPGRADE);
  await expect(app).toHaveAttribute('data-currency', String(currencyBefore - 60));
  await expect(app).toHaveAttribute('data-tower-levels', '2');
  await testInfo.attach('tower-upgraded', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // G52, G31, G57: the upgraded tower — more damage, range and speed than
  // level 1 — still defeats enemies, so the defeated seam rises past its
  // value at the upgrade and the wave completes: inactive, the active count
  // at 0, the wave number advanced to 2 (G58). The last enemy is usually
  // beyond the single tower's range window and walks the whole path out — an
  // escape, like the waves spec — and a wave completes on escapes as well as
  // defeats (G31), so the wait covers a full path traversal (2560 px at 80
  // px/s, plus the late spawn), not just the combat.
  const defeatedBefore = Number(await app.getAttribute('data-defeated-enemies'));
  await expect(app).toHaveAttribute('data-wave-active', 'false', { timeout: 60_000 });
  await expect(app).toHaveAttribute('data-active-enemies', '0');
  expect(Number(await app.getAttribute('data-defeated-enemies'))).toBeGreaterThan(defeatedBefore);
  await expect(app).toHaveAttribute('data-wave', '2');
  await testInfo.attach('wave-one-complete', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // G58: the Next Wave press starts wave 2 — active, and wave 2's to-spawn
  // count (8) set from its definition before its starting delay elapses (G54).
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
