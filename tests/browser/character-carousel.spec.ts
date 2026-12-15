import { expect, test, type Page } from "@playwright/test";
import { characters, stepsByRoute } from "../../app/journey-data";

const previous = (page: Page) => page.getByRole("button", { name: "Previous characters", exact: true });
const next = (page: Page) => page.getByRole("button", { name: "Next characters", exact: true });

async function expectVisibleCards(page: Page, ids: string[]) {
  await expect.poll(() => page.locator(".character-carousel-viewport").evaluate((viewport) => {
    const bounds = viewport.getBoundingClientRect();
    return [...viewport.querySelectorAll(".character-card")]
      .filter((card) => {
        const box = card.getBoundingClientRect();
        return box.left >= bounds.left - 2 && box.right <= bounds.right + 2;
      })
      .map((card) => card.id.replace("character-", ""));
  })).toEqual(ids);
}

async function focusNextWithKeyboard(page: Page) {
  await page.locator("#start-kwame").focus();
  await page.keyboard.press("Tab");
  await expect(page.locator("#start-mateo")).toBeFocused();
  await expectVisibleCards(page, ["mateo"]);
}

test("desktop browsing reaches every character without starting a journey", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("./#character-kwame");
  await expectVisibleCards(page, characters.slice(0, 3).map((item) => item.id));
  await expect(previous(page)).toBeDisabled();

  for (let start = 1; start <= characters.length - 3; start++) {
    await next(page).click();
    await expectVisibleCards(page, characters.slice(start, start + 3).map((item) => item.id));
  }
  await expect(next(page)).toBeDisabled();
  await expect(page.locator(".journey-shell")).toHaveCount(0);
  await expect(page.locator(".character-grid .card-action")).toHaveCount(characters.length);

  await previous(page).click();
  await expectVisibleCards(page, ["river", "adama", "elena"]);
});

test("mobile shows one card and tabbing brings the next character action into view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./#character-kwame");
  await expectVisibleCards(page, ["kwame"]);
  await focusNextWithKeyboard(page);
  await expect(page.locator(".character-grid [role=radio]")).toHaveCount(0);
  await expect(page.locator("#start-mateo")).toHaveAccessibleName("Walk with Mateo");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("route filters reset the carousel bounds and a single result needs no scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("./#character-leila");
  await expectVisibleCards(page, ["adama", "elena", "leila"]);
  await page.getByRole("button", { name: /^I want to work/ }).click();
  await expect(page.locator(".character-card")).toHaveCount(4);
  const count = page.locator("#character-result-count");
  const description = page.locator("#character-match-description");
  const heading = page.locator("#character-picker-title");
  await expect(count).toHaveAttribute("role", "status");
  await expect(count).toContainText("Journeys shown: 4");
  await expect(description).toBeVisible();
  await expect(description).toHaveText("Employment-permit journeys.");
  await expect(heading).toBeFocused();
  await expect(heading).toHaveAttribute("aria-describedby", "character-match-description");
  await expect(count).toHaveText("Journeys shown: 4 · I want to work");
  await expect(heading).toHaveAccessibleDescription("Employment-permit journeys.");

  await page.getByRole("button", { name: /^I want to study/ }).click();
  await expect(page.locator(".character-card")).toHaveCount(1);
  await expect(page.locator("#character-result-count")).toContainText("Journeys shown: 1");
  await expect(description).toHaveText("Course, visa, finance and Stamp 2 decisions.");
  await expectVisibleCards(page, ["noor"]);
  await expect(previous(page)).toBeDisabled();
  await expect(next(page)).toBeDisabled();
  await expect(page.locator("#character-picker-title")).toBeFocused();

  await page.getByRole("button", { name: /^Show everyone/ }).click();
  await expect(page.locator(".character-card")).toHaveCount(12);
  await expect(description).toHaveText("Compare all twelve fictional journeys.");
  await expect(previous(page)).toBeDisabled();
  await expect(next(page)).toBeEnabled();
});

test("a mobile deep link reveals the last character and its saved journey remains available", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("./#character-leila");
  await expect(page.locator("#start-leila")).toHaveAccessibleName("Walk with Leila");
  await expectVisibleCards(page, ["leila"]);
  await expect(next(page)).toBeDisabled();
  await page.locator("#start-leila").click();
  await expect(page.locator("#decision-title")).toHaveText(stepsByRoute["family-safety"][0].title);
  await page.getByRole("button", { name: "Change character", exact: true }).click();
  await expectVisibleCards(page, ["kwame"]);
  await expect(page.locator(".journey-shell")).toHaveCount(0);
  await expect(page.locator(".resume-banner")).toContainText("Continue with Leila");
  await page.getByRole("link", { name: "Continue with Leila", exact: true }).click();
  await expect(page.locator("#decision-title")).toHaveText(stepsByRoute["family-safety"][0].title);
  await expect(page.locator("#decision-title")).toBeFocused();
});

for (const [language, workLabel, workDescription, workCount] of [
  ["ar", "أريد أن أعمل", "رحلات تصاريح العمل.", "الرحلات المعروضة: 4"],
  ["fa", "می‌خواهم کار کنم", "مسیرهای مجوز اشتغال.", "مسیرهای نمایش‌داده‌شده: 4"],
] as const) {
  test(`${language} browsing and keyboard tabbing follow the RTL character order`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("./#character-kwame");
    await page.locator(".mobile-menu-button").click();
    await page.locator(".mobile-language-row select").selectOption(language);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await page.keyboard.press("Escape");
    await expectVisibleCards(page, ["kwame"]);
    const arrows = page.locator(".character-carousel-controls .carousel-arrow");
    await expect(arrows).toHaveCount(2);
    await expect(arrows.first()).toBeDisabled();
    await expect(arrows.last()).toHaveAccessibleName(/\S/);
    await arrows.last().click();
    await expectVisibleCards(page, ["mateo"]);
    await expect(page.locator(".journey-shell")).toHaveCount(0);
    await arrows.first().click();
    await expectVisibleCards(page, ["kwame"]);
    await focusNextWithKeyboard(page);
    await page.getByRole("button", { name: new RegExp(`^${workLabel}`) }).click();
    await expect(page.locator(".character-card")).toHaveCount(4);
    await expect(page.locator("#character-result-count")).toContainText(workCount);
    const description = page.locator("#character-match-description");
    await expect(description).toBeVisible();
    await expect(description).toHaveText(workDescription);
    const heading = page.locator("#character-picker-title");
    await expect(heading).toBeFocused();
    await expect(heading).toHaveAttribute("aria-describedby", "character-match-description");
    await expect(page.getByRole("status").filter({ hasText: workCount })).toHaveText(`${workCount} · ${workLabel}`);
    await expect(heading).toHaveAccessibleDescription(workDescription);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
}
