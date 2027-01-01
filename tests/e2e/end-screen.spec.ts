import { expect, test } from '@playwright/test';

// T3: the end-screen regression e2e (manual: pnpm test:e2e). Known-slow, like
// the waves spec: two real waves run with no towers in real time. Wave 1's
// five basics escape — the lives seam falls 100 → 50 (G61, G63) and the last
// one exits ≈36 s after the first spawn (path 2560 px at 80 px/s). Wave 2's
// eight runners (160 px/s, 2 s start delay, 800 ms interval, 8 lives each)
// land lives at 0 on the 7th escape — clamped (G63) — at ≈23 s after the
// wave starts, and the status becomes GAME_OVER (G63).
//
// The regression itself (G66): the Play hit area (480×330, 220×64) fully
// contains the end screen's Menu button (480×341), so a tap that presses
// Menu is still held down when the main menu appears, and its release lands
// on Play. Menu is therefore pressed and held — a CDP touchStart at the
// Menu's design coordinates, the touch tap a real finger makes (Q1; the
// hasTouch context's mouse input is ignored by the game's input, so the
// hold is a touch, not a mouse) — until the scene seam flips to
// MainMenuScene (the seam projects on poststep, after the menu's create),
// and only then released (a CDP touchEnd at the same spot). The game must
// stay on the main menu in its initial state (G12, G66). A fresh, separate
// touch tap on Play (Q1) then starts a new game (G3, G14). Waits are on the
// seam attributes only.
const DESIGN = { width: 960, height: 540 };
// Must match the Play button position in MainMenuScene.
const PLAY_BUTTON = { x: DESIGN.width / 2, y: DESIGN.height / 2 + 60 };
// Must match the end screen's Menu button center in GameScene.
const MENU_BUTTON = { x: DESIGN.width / 2, y: 341 };
// Must match the Start Wave / Next Wave button center in HUD.
const START_WAVE = { x: 788, y: 24 };

test('the Menu release cannot start a new game', async ({ page }, testInfo) => {
  // The two real waves take ≈62 s in real time — over the 60 s default.
  test.setTimeout(90_000);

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

  // G32, G33: Start Wave — wave 1 goes active with its definition's
  // to-spawn count (G54); the first spawn lands on the next tick (G29).
  await tapAt(START_WAVE);
  await expect(app).toHaveAttribute('data-wave', '1');
  await expect(app).toHaveAttribute('data-wave-active', 'true');
  await expect(app).toHaveAttribute('data-enemies-to-spawn', '4');

  // G61, G63: no towers — all five basics escape, each costing its type's
  // escape damage (10): the lives seam falls 100 → 50. The last escape exits
  // ≈36 s after the first spawn; the explicit timeout keeps the 90 s test
  // budget from running out first (T3).
  await expect(app).toHaveAttribute('data-lives', '50', { timeout: 45_000 });
  await testInfo.attach('wave-one-complete', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // G31, G57, G58: the wave completes when its last enemy is resolved —
  // inactive, the wave number advanced to 2.
  await expect(app).toHaveAttribute('data-wave-active', 'false');
  await expect(app).toHaveAttribute('data-active-enemies', '0');
  await expect(app).toHaveAttribute('data-wave', '2');

  // G33, G58: Next Wave starts wave 2 — active, and wave 2's to-spawn count
  // (8) set from its definition before its starting delay elapses (G54).
  await tapAt(START_WAVE);
  await expect(app).toHaveAttribute('data-wave', '2');
  await expect(app).toHaveAttribute('data-wave-active', 'true');
  await expect(app).toHaveAttribute('data-enemies-to-spawn', '8');

  // G61, G63: the runners escape — 8 lives each. The 7th escape (≈23 s in)
  // takes the 50 remaining lives below zero, which clamps at 0 (G63), and
  // the status becomes GAME_OVER. The explicit timeout keeps the 90 s test
  // budget from running out first (T3).
  await expect(app).toHaveAttribute('data-game-status', 'GAME_OVER', { timeout: 35_000 });
  await expect(app).toHaveAttribute('data-lives', '0');
  await testInfo.attach('end-screen', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // G66: the regression. Press and hold the Menu button — a CDP touchStart
  // at its design coordinates (no touchEnd yet, the finger stays down). The
  // touchStart fires Menu: the state resets (G12) and the main menu starts.
  // Hold until the scene seam flips — it projects on poststep, after the
  // menu's create, so by the time it reads MainMenuScene the Play button is
  // created and interactive under the still-held touch — and only then
  // release (a bare CDP touchEnd, the same clear the Harness note names):
  // the release lands on the Play hit area, which contains the Menu's
  // position.
  const cdp = await page.context().newCDPSession(page);
  const mx = box.x + MENU_BUTTON.x * (box.width / DESIGN.width);
  const my = box.y + MENU_BUTTON.y * (box.height / DESIGN.height);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: mx, y: my, id: 1 }],
  });
  await page.waitForSelector('#app[data-scene="MainMenuScene"]');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });

  // The game stays on the main menu in its initial state (G12, G66): the
  // release of the tap that pressed Menu cannot fire Play, whatever the
  // frame timing.
  await expect(app).toHaveAttribute('data-scene', 'MainMenuScene');
  await expect(app).toHaveAttribute('data-game-status', 'MENU');
  await expect(app).toHaveAttribute('data-wave', '1');
  await expect(app).toHaveAttribute('data-lives', '100');
  await expect(app).toHaveAttribute('data-currency', '100');
  await testInfo.attach('menu-after-release', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // G3, G14: a fresh, separate touch tap on Play starts a new game with no
  // residue of the finished one — a fresh state at the initial seams (G12).
  await tapAt(PLAY_BUTTON);
  await page.waitForSelector('#app[data-scene="GameScene"]');
  await expect(app).toHaveAttribute('data-game-status', 'PLAYING');
  await expect(app).toHaveAttribute('data-wave', '1');
  await expect(app).toHaveAttribute('data-lives', '100');
  await expect(app).toHaveAttribute('data-currency', '100');
  await expect(app).toHaveAttribute('data-wave-active', 'false');
  await testInfo.attach('fresh-game', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
