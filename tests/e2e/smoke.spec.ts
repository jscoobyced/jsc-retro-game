import { expect, test } from '@playwright/test';

// T3: the smoke test (manual: pnpm test:e2e). It waits only on the
// data-scene / data-game-status seam that main.ts projects onto #app — never
// on the network or page load — and taps the Play button's design
// coordinates (touch, Q1), scaled from the canvas bounding box (FIT letterbox math).
const DESIGN = { width: 960, height: 540 };
// Must match the Play button position in MainMenuScene.
const PLAY_BUTTON = { x: DESIGN.width / 2, y: DESIGN.height / 2 + 60 };

test('menu, then Play reaches the game', async ({ page }, testInfo) => {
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

  // The game boots to the main menu (G1–G3), and the pixel font is loaded
  // before the menu's canvas text is drawn (V5).
  await page.waitForSelector('#app[data-scene="MainMenuScene"]');
  await page.waitForFunction(() => document.fonts.check('16px "Press Start 2P"'));
  await testInfo.attach('main-menu', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // Tap the Play button's design coordinates through the letterbox (Q1 touch).
  const box = await canvas.boundingBox();
  if (!box) throw new Error('the canvas has no bounding box');
  await page.touchscreen.tap(
    box.x + PLAY_BUTTON.x * (box.width / DESIGN.width),
    box.y + PLAY_BUTTON.y * (box.height / DESIGN.height),
  );

  // Play reaches the game: the scene switches and the state is PLAYING (G3, G14).
  await page.waitForSelector('#app[data-scene="GameScene"]');
  await expect(page.locator('#app')).toHaveAttribute('data-game-status', 'PLAYING');
  await testInfo.attach('game-scene', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
