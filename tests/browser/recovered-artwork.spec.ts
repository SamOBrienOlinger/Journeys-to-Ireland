import { expect, test, type Locator } from "@playwright/test";
import { illustrations, chapterIllustration, portraitIllustration, resourceTopicArt } from "../../app/illustrations";
import { resourceTopicIds } from "../../app/resources/query-state";
import { characters } from "../../app/journey-data";

const retained = Object.values(illustrations).filter(asset => asset !== illustrations.hero);
const retiredSelector = 'img[src*="chapters/build-a-life.webp"]';

async function expectContextualImage(image: Locator) {
  await image.scrollIntoViewIfNeeded();
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
  await expect(image).toHaveAttribute("alt", "");
  await expect(image).toHaveAttribute("loading", "lazy");
  await expect.poll(() => image.evaluate((node: HTMLImageElement) => {
    const rect = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    const ratio = rect.width / rect.height;
    return rect.left >= -2 && rect.right <= document.documentElement.clientWidth + 2
      && Math.abs(ratio - node.naturalWidth / node.naturalHeight) < 0.035
      && style.objectFit === "contain";
  })).toBe(true);
}

test("all retained illustration collections contain real, optimized same-origin WebP assets", async ({ page }) => {
  await page.goto("./?lang=en");
  const homeUrl = page.url();
  for (const asset of [illustrations.hero, ...retained, ...characters.map(character => portraitIllustration(character.id))]) {
    const response = await page.request.get(new URL(asset.src, homeUrl).href);
    expect(response.ok(), asset.src).toBe(true);
    expect(response.headers()["content-type"], asset.src).toContain("image/webp");
    expect((await response.body()).byteLength, asset.src).toBeLessThan(320 * 1024);
  }
  await expect(page.locator(".recovered-artwork-gallery")).toHaveCount(0);
  await expect(page.locator(retiredSelector)).toHaveCount(0);
  await expect(page.locator("#top .hero-mobile-image")).toHaveAttribute("src", illustrations.hero.src);
  await expect(page.locator("#top img[src*='dublin-bus']")).toHaveCount(0);
  for (const asset of retained) {
    await expect(page.locator(`#information-hub-topics img[src="${asset.src}"]`)).toHaveCount(0);
  }
  await page.getByRole("button", { name: "Grid", exact: true }).click();
  await expect(page.locator('.character-gallery img[data-illustration-collection="people"]')).toHaveCount(characters.length);
});

test("specialist scenarios do not inherit an irrelevant airport or settlement illustration", () => {
  expect(chapterIllustration("critical", 2)).toEqual(illustrations.travel);
  for (const route of ["protection", "protection-access", "eu-mobility", "family-safety"] as const) {
    expect(chapterIllustration(route, 2)).toBeNull();
    expect(chapterIllustration(route, 3)).toBeNull();
  }
  for (const character of characters) {
    expect(chapterIllustration(character.route, 4)).toBeNull();
  }
});

for (const viewport of [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1024, height: 768 }, { width: 1440, height: 900 }]) {
  test(`hero and contextual place artwork remain responsive at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("./?lang=en");
    const hero = page.locator("#top");
    const mobileHero = hero.locator(".hero-mobile-image");
    await expect(mobileHero).toHaveAttribute("src", illustrations.hero.src);
    await expect(mobileHero).toHaveAttribute("fetchpriority", "high");
    if (viewport.width <= 1024) {
      await expect(mobileHero).toBeVisible();
      await expect.poll(() => mobileHero.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
    } else {
      await expect(mobileHero).toBeHidden();
      await expect(hero).toHaveCSS("background-image", /ireland-rural-dublin-hero\.webp/);
    }
    await expect(page.locator("#home-title")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);

    await page.goto("./resources/?lang=en");
    const artwork = page.locator(".resource-result-heading .editorial-artwork--topic");
    await expect(artwork).toHaveAttribute("src", "../" + illustrations.oconnellStreet.src);
    await expectContextualImage(artwork);
    if (viewport.width <= 760) await page.locator(".topic-picker select").selectOption("daily-life");
    else await page.getByRole("button", { name: "Daily life", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Coming to live in Ireland", exact: true })).toBeVisible();
    await expect(artwork).toHaveAttribute("src", "../" + illustrations.corkRiverLee.src);
    await expectContextualImage(artwork);
    await expect(page.locator(".resource-card img")).toHaveCount(0);
    await page.getByRole("searchbox").fill("Coming to live in Ireland");
    await expect(page.locator(".resource-card")).not.toHaveCount(0);
    await expect(artwork).toHaveAttribute("src", "../" + illustrations.corkRiverLee.src);
    await expect(page.locator(".resource-card img")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  });
}

test("each resource topic has one distinct illustration immediately above its uniform cards", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./resources/?lang=en");
  const sources = new Set<string>();
  for (const topic of resourceTopicIds) {
    await page.locator(".topic-picker select").selectOption(topic);
    const image = page.locator(".resource-result-heading img");
    const src = "../" + resourceTopicArt[topic].src;
    await expect(image).toHaveAttribute("src", src);
    await expectContextualImage(image);
    await expect(page.locator("main > section img")).toHaveCount(1);
    await expect(page.locator(".resource-result-heading + .resource-grid .resource-card")).not.toHaveCount(0);
    await expect(page.locator(".resource-card img")).toHaveCount(0);
    sources.add(src);
  }
  expect(sources.size).toBe(resourceTopicIds.length);
});

test("contextual artwork remains decorative and reflows in RTL at enlarged text size", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./resources/?lang=ar");
  await expect(page.locator("main")).toHaveAttribute("dir", "rtl");
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  const image = page.locator(".resource-result-heading .editorial-artwork--topic");
  await expectContextualImage(image);
  await expect(image).not.toHaveAttribute("tabindex", /.+/);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
});
