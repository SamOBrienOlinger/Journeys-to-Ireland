import { expect, test } from "@playwright/test";
import { characters, routeFilters } from "../../app/journey-data";

test.use({ hasTouch: true });

for (const language of ["en", "ar"]) {
  for (const { width, height, id } of [
    { width: 390, height: 844, id: "eu" },
    { width: 320, height: 640, id: "study" },
  ]) {
    test(`route centre and edges stay tappable at ${width}px in ${language}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const route = page.locator(".route-filter").nth(routeFilters.findIndex(item => item.id === id));
      for (const edge of ["centre", "start", "end"]) {
        await page.goto(`./?lang=${language}`);
        await expect(page.locator("main")).toHaveAttribute("lang", language);
        await page.locator(".hero-button").tap();
        await expect(page.locator("#route-finder")).toBeInViewport();
        await expect(page.locator(".floating-back-to-top")).toBeHidden();
        if (edge === "end") {
          await page.locator("#home-keyword-search").tap();
          // Simulate the smaller visual area while the keyboard is open.
          await page.setViewportSize({ width, height: Math.round(height * .6) });
          await expect(page.locator("#home-keyword-search")).toBeFocused();
          await expect(page.locator(".floating-back-to-top")).toBeHidden();
          await page.setViewportSize({ width, height });
        }
        await route.scrollIntoViewIfNeeded();
        const point = await route.evaluate((button, edge) => {
          const r = button.getBoundingClientRect();
          const x = edge === "centre" ? r.width / 2 : edge === "start" ? 5 : r.width - 5;
          const y = edge === "centre" ? r.height / 2 : r.height - 12;
          return { x: x + r.left, y: y + r.top, clear: button.contains(document.elementFromPoint(x + r.left, y + r.top)) };
        }, edge);
        expect(point.clear).toBe(true);
        await page.touchscreen.tap(point.x, point.y);
        await expect(route).toHaveAttribute("aria-pressed", "true");
        await expect(page.locator("#character-picker-title")).toBeFocused();
        await expect(page.locator(".character-card")).toHaveCount(characters.filter(c => c.filter === id).length);
        await page.locator(".inline-back-to-top").first().tap();
        await expect(page.locator("main")).toBeFocused();
        await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThanOrEqual(1);
        await expect(route).toHaveAttribute("aria-pressed", "true");
      }
    });
  }
}

test("source link stays legible and helper text contrasts with its actual surface", async ({ page }) => {
  await page.goto("./?lang=en");
  const source = page.locator(".source-method-link");
  await source.hover();
  await expect(source).toHaveCSS("text-decoration-line", "underline");
  await expect(source).toHaveCSS("color", "rgb(255, 244, 234)");
  await source.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(source).toBeFocused();
  await expect(source).toHaveCSS("outline-style", "solid");
  for (const [path, selectors] of [
    ["./", [".source-method-link", ".route-finder-copy p:last-child", ".route-filter.selected small",
      "#character-match-description", ".hub-preview > div > p:last-of-type"]],
    ["./resources/", [".moving-guide-intro p:last-child", ".result-count"]],
  ] as const) {
    await page.goto(path);
    for (const selector of selectors) {
      const ratio = await page.locator(selector).evaluate(node => {
        function luminance(rgb: string) {
          const [red, green, blue] = rgb.match(/\d+/g)!.map(Number).map(c => {
            const v = c / 255;
            return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
          });
          return red * .2126 + green * .7152 + blue * .0722;
        }
        let surface = node;
        while (getComputedStyle(surface).backgroundColor === "rgba(0, 0, 0, 0)") surface = surface.parentElement!;
        const text = luminance(getComputedStyle(node).color);
        const background = luminance(getComputedStyle(surface).backgroundColor);
        return (Math.max(text, background) + .05) / (Math.min(text, background) + .05);
      });
      expect(ratio, selector).toBeGreaterThanOrEqual(4.5);
    }
  }
});
