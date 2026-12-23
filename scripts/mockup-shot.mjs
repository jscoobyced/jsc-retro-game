// One-off: screenshot the Design-stage mockup HTML files at 960x540.
// Run: PLAYWRIGHT_BROWSERS_PATH=/tmp/opencode/mspw node scripts/mockup-shot.mjs <files...>
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';

const files = process.argv.slice(2).map((f) => resolve(f));
if (files.length === 0) {
  console.error('usage: node scripts/mockup-shot.mjs <file.html>...');
  process.exit(1);
}
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
for (const file of files) {
  await page.goto('file://' + file, { waitUntil: 'load' });
  // let the local woff2 finish loading so the pixel font is in the shot
  await page.waitForTimeout(300);
  await page.screenshot({ path: file.replace(/\.html$/, '.png') });
  console.log('shot ' + file);
}
await browser.close();
