import { expect, test } from '@playwright/test';

// T3: the placement e2e (manual: pnpm test:e2e). Like the battlefield test it
// waits only on the seam attributes main.ts projects onto #app and taps at
// design coordinates (touch, Q1), scaled from the canvas bounding box (FIT
// letterbox math).
const DESIGN = { width: 960, height: 540 };
// Must match the Play button position in MainMenuScene.
const PLAY_BUTTON = { x: DESIGN.width / 2, y: DESIGN.height / 2 + 60 };
// Must land inside the card (its height grows to fit the description, so its
// center moves with the font metrics) and inside the Cancel button.
const CARD = { x: 131, y: 492 };
const CANCEL = { x: 298, y: 492 };
// Open terrain below the bottom band — snaps to the grid cell at (512, 464).
const VALID_TAP = { x: 504, y: 456 };
// On the top path band — snaps to (480, 144), inside the band.
const PATH_TAP = { x: 480, y: 140 };
// Open terrain below the bottom band — snaps to (672, 464), one footprint
// clear of the first tower at (512, 464) and clear of the bottom band (ends
// at y 404) and BLOCKED_AREAS.
const SECOND_VALID_TAP = { x: 672, y: 456 };

test('placement: enter, place, invalid tap, cancel, second purchase, unaffordable', async ({
  page,
}, testInfo) => {
  // Q2: collect page errors and error-level console messages.
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });

  await page.goto('/');

  const canvas = page.locator('#app canvas');
  await expect(canvas).toBeVisible();
  await page.waitForSelector('#app[data-scene="MainMenuScene"]');
  await page.waitForFunction(() => document.fonts.check('16px "Press Start 2P"'));

  const box = await canvas.boundingBox();
  if (!box) throw new Error('the canvas has no bounding box');
  const tapAt = (p: { x: number; y: number }): Promise<void> =>
    page.touchscreen.tap(
      box.x + p.x * (box.width / DESIGN.width),
      box.y + p.y * (box.height / DESIGN.height),
    );

  const app = page.locator('#app');

  // The game scene loads with no placed tower and no placement mode (G12).
  await tapAt(PLAY_BUTTON);
  await page.waitForSelector('#app[data-scene="GameScene"]');
  await expect(app).toHaveAttribute('data-game-status', 'PLAYING');
  await expect(app).toHaveAttribute('data-placed-towers', '0');
  await expect(app).toHaveAttribute('data-placement-active', 'false');
  await expect(app).toHaveAttribute('data-currency', '100');
  await testInfo.attach('game-scene', { body: await page.screenshot(), contentType: 'image/png' });

  // G38: the card tap enters placement mode.
  await tapAt(CARD);
  await expect(app).toHaveAttribute('data-placement-active', 'true');
  await testInfo.attach('placement-active', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // G41, G44: a tap on valid terrain places exactly one tower, deducts the
  // cost once, and exits the mode.
  await tapAt(VALID_TAP);
  await expect(app).toHaveAttribute('data-placed-towers', '1');
  await expect(app).toHaveAttribute('data-placement-active', 'false');
  await expect(app).toHaveAttribute('data-currency', '50');
  await testInfo.attach('tower-placed', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // G41: re-entering and tapping the path places nothing and keeps the mode
  // active — the count must still be exactly one and the currency untouched.
  await tapAt(CARD);
  await expect(app).toHaveAttribute('data-placement-active', 'true');
  await tapAt(PATH_TAP);
  expect(await app.getAttribute('data-placed-towers')).toBe('1');
  await expect(app).toHaveAttribute('data-placement-active', 'true');
  await expect(app).toHaveAttribute('data-currency', '50');
  await testInfo.attach('invalid-tap', { body: await page.screenshot(), contentType: 'image/png' });

  // G39, G47: the Cancel button exits placement mode without placing and
  // without deducting.
  await tapAt(CANCEL);
  await expect(app).toHaveAttribute('data-placement-active', 'false');
  expect(await app.getAttribute('data-placed-towers')).toBe('1');
  await expect(app).toHaveAttribute('data-currency', '50');
  await testInfo.attach('cancelled', { body: await page.screenshot(), contentType: 'image/png' });

  // G44: the second purchase — a valid tap places the second tower and takes
  // the currency from 50 to 0.
  await tapAt(CARD);
  await expect(app).toHaveAttribute('data-placement-active', 'true');
  await tapAt(SECOND_VALID_TAP);
  await expect(app).toHaveAttribute('data-placed-towers', '2');
  await expect(app).toHaveAttribute('data-placement-active', 'false');
  await expect(app).toHaveAttribute('data-currency', '0');
  await testInfo.attach('second-purchase', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  // G45, G48: at currency 0 the card is unaffordable — tapping it does not
  // flip the placement seam and the currency stays at 0.
  await tapAt(CARD);
  await expect(app).toHaveAttribute('data-placement-active', 'false');
  await expect(app).toHaveAttribute('data-currency', '0');
  expect(await app.getAttribute('data-placed-towers')).toBe('2');
  await testInfo.attach('unaffordable', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
