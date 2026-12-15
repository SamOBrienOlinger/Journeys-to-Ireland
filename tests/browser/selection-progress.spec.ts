import { expect, test } from "@playwright/test";
import { characters, stepsByRoute } from "../../app/journey-data";
import { createSavedJourney, progressStorageKey, serialiseSavedJourneys } from "../../app/journey-progress";

test("filter, layout and reset remain independent through Back and a saved journey", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./?lang=en&ref=selection#route-finder");
  const work = page.getByRole("button", { name: /^I want to work/ });
  const count = characters.filter(item => item.filter === "work").length;
  const grid = page.getByRole("button", { name: "Grid", exact: true });
  const carousel = page.getByRole("button", { name: "Carousel", exact: true });
  const cards = page.locator(".character-card");
  await work.click();
  await expect(cards).toHaveCount(count);
  await expect(carousel).toHaveAttribute("aria-pressed", "true");
  await grid.press("Enter");
  await expect(grid).toHaveAttribute("aria-pressed", "true");
  await expect(carousel).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".character-gallery .character-card")).toHaveCount(count);
  await expect(page.locator(".character-view-tools [role=status]")).toHaveCount(1);
  await expect(page.locator("#character-result-count")).toContainText("I want to work");
  await page.getByRole("button", { name: `Show all ${characters.length} journeys` }).click();
  await expect(cards).toHaveCount(characters.length);
  await expect(grid).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await expect(work).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".character-gallery .character-card")).toHaveCount(count);
  await page.goForward();
  await expect(cards).toHaveCount(characters.length);
  await page.getByRole("link", { name: "Change route" }).press("Enter");
  await expect(page.locator("#route-finder-title")).toBeFocused();
  await work.click();
  await expect(page.locator(".character-gallery .character-card")).toHaveCount(count);
  await page.locator("#start-kwame").click();
  await page.locator(".choice-card").first().click();
  await page.locator(".decision-actions .primary-button").click();
  await page.goBack();
  await expect(page.locator(".character-gallery .character-card")).toHaveCount(count);
  await expect(page.locator("#start-kwame")).toHaveAccessibleName("Continue with Kwame");
  await carousel.click();
  await expect(page.locator(".character-carousel .character-card")).toHaveCount(count);
  expect(new URL(page.url()).searchParams.get("ref")).toBe("selection");
  await page.locator("#start-kwame").click();
  await expect(page.locator(".feedback-card")).toBeVisible();
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`checked decisions drive progress through edit, resume and recap (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("./?lang=en#character-kwame");
    const steps = stepsByRoute.critical;
    const progress = page.getByRole("progressbar", { name: "Journey progress" });
    const action = page.locator(".decision-actions .primary-button");
    const check = async (index: number, done: number) => {
      const position = `Stage ${index + 1} of ${steps.length} · ${steps[index].stage}`;
      const checked = `${done} of ${steps.length} decisions checked`;
      await expect(page.locator("#stage-progress")).toHaveText(position);
      await expect(page.locator(".checked-count")).toHaveText(checked);
      await expect(progress).toHaveAttribute("aria-valuenow", String(100 * done / steps.length));
      await expect(progress).toHaveAttribute("aria-valuetext", `${position} · ${checked}`);
      await expect(page.locator(".law-card > div > a")).toHaveAttribute("href", steps[index].sourceUrl);
    };
    await page.locator("#start-kwame").click();
    await check(0, 0);
    await page.locator(".choice-card").first().click();
    await check(0, 0);
    await action.click();
    await check(0, 1);
    await expect(page.locator(".feedback-card")).toBeVisible();
    await page.locator(".choice-card").nth(1).click();
    await check(0, 0);
    await page.reload();
    await page.locator(".resume-banner button").click();
    await check(0, 0);
    await expect(page.getByRole("radio").nth(1)).toHaveAttribute("aria-checked", "true");
    for (const index of steps.keys()) {
      if (index) await page.locator(".choice-card").first().click();
      await check(index, index);
      await action.click();
      await check(index, index + 1);
      await action.click();
    }
    await expect(page.locator("#completion-title")).toBeFocused();
    await expect(page.locator(".recap-takeaways")).toBeVisible();
  });
}

test("a version 1 save without a guidance preference resumes without changing other attempts", async ({ page }) => {
  const kwame = createSavedJourney(characters.find(item => item.id === "kwame")!);
  const elena = createSavedJourney(characters.find(item => item.id === "elena")!);
  kwame.answers[0] = kwame.choiceOrder[0][0];
  kwame.checkedSteps = [0];
  kwame.stepIndex = 1;
  const legacy = JSON.parse(serialiseSavedJourneys({ kwame, elena }));
  delete legacy.journeys.kwame.guidanceMode;
  await page.addInitScript(({ key, data }) => localStorage.setItem(key, data),
    { key: progressStorageKey, data: JSON.stringify(legacy) });
  await page.goto("./?lang=en#character-kwame");
  await page.getByRole("link", { name: "Continue with Kwame", exact: true }).click();
  await expect(page.locator("#stage-progress")).toContainText(stepsByRoute.critical[1].stage);
  await expect(page.locator(".checked-count")).toHaveText(`1 of ${stepsByRoute.critical.length} decisions checked`);
  await page.locator(".choice-card").first().click();
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), progressStorageKey);
  expect(saved.version).toBe(1);
  expect(saved.journeys.elena).toEqual(elena);
  expect(saved.journeys.kwame.choiceOrder).toEqual(kwame.choiceOrder);
});
