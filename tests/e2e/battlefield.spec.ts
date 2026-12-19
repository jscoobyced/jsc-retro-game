import { expect, test } from '@playwright/test';

// T3: the battlefield e2e (manual: pnpm test:e2e). Like the smoke test it waits
// only on the seam attributes main.ts projects onto #app — never on the network
// or page load — and taps buttons at their design coordinates (touch, Q1),
// scaled from the canvas bounding box (FIT letterbox math). A full wave runs in
// real time (≈36 s of game time), so this is a known-slow test.
const DESIGN = { width: 960, height: 540 };
// Must match the Play button position in MainMenuScene.
const PLAY_BUTTON = { x: DESIGN.width / 2, y: DESIGN.height / 2 + 60 };
// Must match the Start Wave button center in HUD.
const START_WAVE = { x: 788, y: 24 };

test('a wave runs end to end', async ({ page }, testInfo) => {
  // Q2: collect page errors and error-level console messages.
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  await page.goto('/');

  // The Phaser canvas is visible.
  const canvas = page.locator('#app canvas');
  await expect(canvas).toBeVisible();

  // The game boots to the main menu (G1–G3) and the pixel font is loaded
  // before any canvas text is drawn (V5).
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

  // Tap Play (G3, G14): the game scene loads and no wave has started (G12).
  await tapAt(PLAY_BUTTON);
  await page.waitForSelector('#app[data-scene="GameScene"]');
  await expect(page.locator('#app')).toHaveAttribute('data-game-status', 'PLAYING');
  await expect(page.locator('#app')).toHaveAttribute('data-wave-active', 'false');
  await testInfo.attach('battlefield', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // Tap Start Wave (G32): the wave goes active (G33).
  await tapAt(START_WAVE);
  await expect(page.locator('#app')).toHaveAttribute('data-wave-active', 'true');
  // The first spawn lands on the next tick: to-spawn drops 5 → 4 (G29).
  await expect(page.locator('#app')).toHaveAttribute('data-enemies-to-spawn', '4');

  // A second tap mid-wave must not restart the wave (G33): read the count
  // immediately — a duplicate start would reset it to 5, and the next natural
  // decrement is a full second away, so it cannot masquerade as a reset.
  await tapAt(START_WAVE);
  expect(await page.locator('#app').getAttribute('data-enemies-to-spawn')).not.toBe('5');

  // All five enemies are active by the fifth spawn (≈4 s in) (G29, G30).
  await expect(page.locator('#app')).toHaveAttribute('data-active-enemies', '5');
  await testInfo.attach('wave-in-progress', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // The last enemy exits ≈36 s after the wave starts; the explicit 50 s
  // timeout keeps the 60 s test budget from running out first (T3).
  await expect(page.locator('#app')).toHaveAttribute('data-wave-active', 'false', {
    timeout: 50_000,
  });
  await expect(page.locator('#app')).toHaveAttribute('data-escaped-enemies', '5');
  await testInfo.attach('wave-complete', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
