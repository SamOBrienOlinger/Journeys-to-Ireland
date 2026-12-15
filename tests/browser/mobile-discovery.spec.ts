import { expect, test } from "@playwright/test";
import { characters, routeFilters } from "../../app/journey-data";
import { journeySelectionCopy } from "../../app/journey-selection-copy";
import { createSavedJourney, progressStorageKey, serialiseSavedJourneys } from "../../app/journey-progress";
import { resourceTopicIds } from "../../app/resources/query-state";

for (const language of ["en", "ar"]) {
  test(`opening keeps the illustration, actions and search reachable in ${language} with and without a save`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const saved of [false, true]) {
      if (saved) {
        const kwame = createSavedJourney(characters.find(item => item.id === "kwame")!);
        await page.evaluate(({ key, data }) => localStorage.setItem(key, data),
          { key: progressStorageKey, data: serialiseSavedJourneys({ kwame }) });
      }
      await page.goto(`./?lang=${language}`);
      await expect(page.locator("main")).toHaveAttribute("lang", language);
      await expect(page.locator("#start-kwame")).not.toHaveAttribute("aria-disabled", "true");
      await expect(page.locator(".resume-banner")).toHaveCount(saved ? 1 : 0);
      const headline = page.locator("#home-title");
      const image = page.locator(".hero-mobile-image");
      await image.evaluate((img: HTMLImageElement) => img.decode());
      const box = (await headline.boundingBox())!;
      const photo = (await image.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(photo.y);
      expect(photo.width / photo.height).toBeCloseTo(await image.evaluate((img: HTMLImageElement) => img.naturalWidth / img.naturalHeight), 1);
      await expect(page.locator(".hero-copy")).toBeVisible();
      await expect(page.locator(".hero-actions a")).toHaveCount(2);
      for (const action of await page.locator(".hero-actions a, .resume-banner button, .home-search input[type=search]").all()) {
        await expect(action).toBeInViewport();
        await action.click({ trial: true });
      }
      await page.locator(".home-search button").click({ trial: true });
    }
  });
}

for (const [language, copy] of Object.entries(journeySelectionCopy)) {
  test(`translated selection and topic controls reflow at 200% in ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const checkLayout = async (selectors: string) => {
      const clipped = await page.evaluate(selector => {
        const root = document.documentElement;
        const issues = root.scrollWidth > root.clientWidth + 1 ? ["document"] : [];
        for (const node of document.querySelectorAll(selector)) {
          const rect = node.getBoundingClientRect();
          if (rect.left < -1 || rect.right > root.clientWidth + 1 || node.scrollWidth > node.clientWidth + 2) {
            issues.push(node.className);
          }
        }
        return issues;
      }, selectors);
      expect(clipped).toEqual([]);
    };
    await page.goto(`./?lang=${language}`);
    await expect(page.locator("main")).toHaveAttribute("lang", language);
    await expect(page.locator("main")).toHaveAttribute("dir", ["ar", "fa", "ps"].includes(language) ? "rtl" : "ltr");
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");
    await page.locator(".hero-button").click();
    await expect(page.locator("#route-finder")).toBeInViewport();
    const work = page.locator(".route-filter").nth(routeFilters.findIndex(item => item.id === "work"));
    await work.scrollIntoViewIfNeeded();
    await expect(work).toBeInViewport();
    await work.click();
    await expect(work).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#character-picker-title")).toBeFocused();
    const group = page.getByRole("group", { name: copy.layout, exact: true });
    await group.getByRole("button", { name: copy.grid, exact: true }).click();
    await expect(work).toHaveAttribute("aria-pressed", "true");
    await expect(group.getByRole("button", { name: copy.carousel, exact: true })).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator(".route-actions a")).toHaveText(copy.changeRoute);
    await expect(page.locator(".route-actions button")).toHaveText(copy.showAll.replace("{count}", String(characters.length)));
    await checkLayout("#home-title, .hero-actions, .home-search, .route-filter, .learning-progress-card, .route-actions, .route-actions button, .journey-layout-switch, .journey-layout-switch button");
    await page.goto(`./resources/?lang=${language}`);
    await expect(page.locator("main")).toHaveAttribute("lang", language);
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    const topics = page.locator(".topic-picker select");
    expect(await topics.locator("option").evaluateAll(items => items.map(item => (item as HTMLOptionElement).value))).toEqual(resourceTopicIds);
    await topics.selectOption("family");
    await expect(page.locator('.topic-picker span[aria-hidden="true"]')).toHaveText(await topics.locator("option:checked").innerText());
    await expect(page.locator(".resource-clear")).toBeVisible();
    await checkLayout(".topic-picker, .resource-result-heading, .resource-clear");
  });
}
