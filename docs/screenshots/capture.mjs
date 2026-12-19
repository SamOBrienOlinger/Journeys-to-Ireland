import { chromium, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const output = fileURLToPath(new URL('./', import.meta.url));
const baseURL = process.env.SCREENSHOT_BASE_URL || 'https://journeystoireland.socialfabricsoftware.com/';
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}),
});
const captures = [];

async function context(viewport = { width: 1440, height: 1000 }) {
  return browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'en-IE' });
}
async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].filter(image => {
      const box = image.getBoundingClientRect();
      return box.bottom > 0 && box.top < innerHeight;
    }).map(image => image.decode().catch(() => {})));
  });
  await page.waitForTimeout(600);
}
async function align(page, selector, offset = 32) {
  await page.locator(selector).evaluate((element, top) => {
    window.scrollTo({ top: window.scrollY + element.getBoundingClientRect().top - top, behavior: 'instant' });
  }, offset);
}
async function capture(page, name, state, clip) {
  await settle(page);
  await page.screenshot({ path: `${output}${name}.png`, ...(clip ? { clip } : {}) });
  captures.push({ file: `${name}.png`, url: page.url(), viewport: page.viewportSize(), state, ...(clip ? { clip } : {}) });
}
async function beginKwame(page) {
  await page.goto(new URL('#character-kwame', baseURL).href, { waitUntil: 'networkidle' });
  await page.locator('#start-kwame').click();
  await expect(page.locator('#decision-title')).toContainText('A strong offer is only the beginning');
}

try {
  const desktop = await context();
  const page = await desktop.newPage();
  await page.goto(baseURL, { waitUntil: 'networkidle' });
  await page.locator('#character-picker-title').waitFor();
  await capture(page, 'home-desktop', 'English homepage; fresh browser context');
  const heroClip = await page.locator('.hero-section').evaluate(element => ({
    x: 0, y: 0, width: innerWidth,
    height: Math.ceil(scrollY + element.getBoundingClientRect().bottom),
  }));
  await capture(page, 'home-hero', 'English homepage hero, including navigation, heading, scene and search; clipped at the actual hero bottom', heroClip);

  await page.getByRole('button', { name: 'Grid', exact: true }).click();
  await align(page, '#choose-character');
  await capture(page, 'character-grid', 'All twelve fictional journeys; Grid selected; first three cards and the next row appear in the viewport');

  await beginKwame(page);
  await capture(page, 'journey-desktop', 'Kwame, Stage 1 of 5: Plan; guidance visible; no decision selected');
  await page.locator('[id="0-verify"]').click();
  await page.getByRole('button', { name: 'Check decision', exact: true }).click();
  await expect(page.locator('.feedback-card')).toBeVisible();
  await align(page, '.feedback-status', 90);
  await capture(page, 'decision-feedback', 'Kwame Plan; check job, pay, contract and employer answer selected and checked; explanation and next step');

  for (let stage = 0; stage < 5; stage++) {
    if (stage > 0) {
      await page.locator('.choice-list [role="radio"]').first().click();
      await page.getByRole('button', { name: 'Check decision', exact: true }).click();
    }
    await page.locator('.decision-actions .primary-button').click();
  }
  await expect(page.locator('#completion-title')).toBeVisible();
  await page.locator('.recap-reflection > summary').click();
  await page.getByLabel('My reflection', { exact: true }).fill('Example reflection: I will check official guidance before making decisions.');
  await page.getByRole('button', { name: 'Save reflection', exact: true }).click();
  await page.locator('.journal-nav-link').click();
  const item = page.locator('.journal-library-item').filter({ has: page.locator('summary strong', { hasText: 'Kwame Mensah' }) });
  await item.locator(':scope > summary').click();
  await align(page, '#learning-journal');
  await capture(page, 'journey-journal', 'Completed Kwame journey; saved example reflection; journal expanded');

  await page.goto(new URL('resources/?lang=en&topic=work#resource-browser', baseURL).href, { waitUntil: 'networkidle' });
  await expect(page.locator('.resource-card').first()).toBeVisible();
  await align(page, '#resource-browser');
  await capture(page, 'information-hub', 'Information Hub with Work topic selected; official and specialist resource cards');

  await page.goto(new URL('search/?lang=en&q=PPS+number', baseURL).href, { waitUntil: 'networkidle' });
  await expect(page.locator('#site-search-query')).toHaveValue('PPS number');
  await expect(page.locator('#search-results-title')).toBeVisible();
  await capture(page, 'search-results', 'Site search for PPS number; source-linked results');
  await desktop.close();

  const mobile = await context({ width: 390, height: 844 });
  const phone = await mobile.newPage();
  await phone.goto(baseURL, { waitUntil: 'networkidle' });
  await phone.locator('#character-picker-title').waitFor();
  await capture(phone, 'home-mobile', 'English mobile homepage; fresh browser context');
  await beginKwame(phone);
  await phone.locator('.journey-reading-options > summary').click();
  await align(phone, '.journey-reading-options', 24);
  await capture(phone, 'reading-tools', 'Mobile Kwame Plan; Reading and learning options expanded, showing audio, reading mode and guidance controls');
  await mobile.close();

  await writeFile(`${output}capture-metadata.json`, `${JSON.stringify({ capturedAt: new Date().toISOString(), baseURL, browser: browser.version(), captures }, null, 2)}\n`);
  console.log(JSON.stringify(captures));
} finally {
  await browser.close();
}
