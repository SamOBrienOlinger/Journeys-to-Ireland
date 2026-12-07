import { expect, test } from "@playwright/test";

const scenes = [
  "images/dublin-bus.webp",
  "images/recovered/oconnell-street.webp",
  "images/recovered/hapenny-bridge.webp",
  "images/recovered/cork-river-lee.webp",
  "images/recovered/irish-village.webp",
] as const;

test("all five approved/recovered illustrations are real, optimized, same-origin WebP assets", async ({ page }) => {
  await page.goto("./?lang=en");
  await expect(page.locator("#top .hero-mobile-image")).toHaveAttribute("src", "images/ireland-rural-dublin-hero.webp");
  await expect(page.locator("#top img[src=\"images/dublin-bus.webp\"]")).toHaveCount(0);
  await expect(page.locator(".recovered-artwork-gallery img")).toHaveCount(5);
  for (const [index, path] of scenes.entries()) {
    const response = await page.request.get(new URL(path, page.url()).href);
    expect(response.ok(), path).toBe(true);
    expect(response.headers()["content-type"], path).toContain("image/webp");
    const bytes = await response.body();
    expect(bytes.byteLength, path).toBeLessThan(320 * 1024);
    const image = page.locator(`.recovered-artwork-gallery img[src="${path}"]`);
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0), { message: path }).toBe(true);
    await expect(image).toHaveAttribute("alt", "");
    await expect(image).toHaveAttribute("width", "1200");
    await expect(image).toHaveAttribute("height", index === 0 ? "800" : "675");
    await expect(image).toHaveAttribute("loading", "lazy");
  }
});

for (const viewport of [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1024, height: 768 }, { width: 1440, height: 900 }]) {
  test(`recovered artwork fits and retains its full aspect ratio at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("./?lang=en");
    const hero = page.locator("#top");
    const mobileHero = hero.locator(".hero-mobile-image");
    await expect(hero).not.toHaveClass(/recovered-artwork-hero/);
    await expect(mobileHero).toHaveAttribute("src", "images/ireland-rural-dublin-hero.webp");
    await expect(mobileHero).toHaveAttribute("fetchpriority", "high");
    const heroResponse = await page.request.get(new URL("images/ireland-rural-dublin-hero.webp", page.url()).href);
    expect(heroResponse.ok()).toBe(true);
    expect(heroResponse.headers()["content-type"]).toContain("image/webp");
    if (viewport.width <= 1024) {
      await expect(mobileHero).toBeVisible();
      await expect.poll(() => mobileHero.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
    } else {
      await expect(mobileHero).toBeHidden();
      await expect(hero).toHaveCSS("background-image", /ireland-rural-dublin-hero\.webp/);
    }
    for (const path of scenes) {
      const image = page.locator(`.recovered-artwork-gallery img[src="${path}"]`);
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
      await expect.poll(() => image.evaluate((node: HTMLImageElement) => {
        const rect = node.getBoundingClientRect();
        const style = getComputedStyle(node);
        const horizontalBorder = parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
        const verticalBorder = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
        const ratio = (rect.width - horizontalBorder) / (rect.height - verticalBorder);
        return rect.left >= -2 && rect.right <= document.documentElement.clientWidth + 2
          && Math.abs(ratio - node.naturalWidth / node.naturalHeight) < 0.035
          && style.objectFit === "contain";
      }), { message: path }).toBe(true);
    }
    await expect(page.locator("#home-title")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  });
}

test("artwork remains decorative and reflows in RTL at enlarged text size", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./?lang=ar");
  await expect(page.locator("main")).toHaveAttribute("dir", "rtl");
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  await expect(page.locator("#home-title")).toBeVisible();
  await expect(page.locator(".recovered-artwork-gallery img[alt=\"\"]")).toHaveCount(5);
  await expect(page.locator(".recovered-artwork-gallery :is(a, button, input, select, [tabindex])")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
});
