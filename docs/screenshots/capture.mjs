import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const output = fileURLToPath(new URL('./', import.meta.url));
const baseURL = process.env.SCREENSHOT_BASE_URL || 'http://127.0.0.1:4175/';
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}),
});

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].filter(image => image.loading !== 'lazy').map(image => image.decode().catch(() => {})));
  });
  await page.waitForTimeout(500);
}

try {
  for (const [name, viewport] of [
    ['home-desktop', { width: 1440, height: 1000 }],
    ['home-mobile', { width: 390, height: 844 }],
  ]) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'en-IE' });
    const page = await context.newPage();
    await page.goto(baseURL, { waitUntil: 'networkidle' });
    await page.locator('#character-picker-title').waitFor();
    await settle(page);
    await page.screenshot({ path: `${output}${name}.png` });
    await context.close();
  }
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'en-IE' });
  const page = await context.newPage();
  await page.goto(new URL('#character-kwame', baseURL).href, { waitUntil: 'networkidle' });
  await page.locator('#start-kwame').click();
  await page.locator('#decision-title').waitFor();
  await settle(page);
  await page.screenshot({ path: `${output}journey-desktop.png` });
  console.log(JSON.stringify({ url: page.url(), title: await page.locator('#decision-title').innerText() }));
  await context.close();
} finally {
  await browser.close();
}
