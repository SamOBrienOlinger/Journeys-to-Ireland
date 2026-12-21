import { expect, test } from "@playwright/test";
import { characters, stepsByRoute } from "../../app/journey-data";
import { createSavedJourney, serialiseSavedJourneys } from "../../app/journey-progress";
import { createJournalEntry, serialiseJournal } from "../../app/journey-journal";

test("a stage result opens its explanation and never changes saved learning", async ({ page }) => {
  const saved = createSavedJourney(characters.find(({ id }) => id === "kwame")!, 1000);
  saved.answers = { 0: "verify" };
  saved.checkedSteps = [0];
  saved.stepIndex = 1;
  const answers = Object.fromEntries(stepsByRoute.study.map((step, index) => [index, step.choices.find(({ correct }) => correct)!.id]));
  const entry = createJournalEntry("noor", answers, [0, 1, 2, 3, 4], 1000, "My saved reflection")!;
  const stored = {
    "mnli-journey-progress": serialiseSavedJourneys({ kwame: saved }),
    "mnli-completed-journeys": JSON.stringify(["noor"]),
    "mnli-learning-journal": serialiseJournal({ noor: entry }),
  };
  await page.goto("./search/?q=PPS&lang=en");
  await page.evaluate((values) => { for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value); }, stored);
  const result = page.locator(".site-search-result").filter({ hasText: "Elena Petrova" }).first().getByRole("link").first();
  await expect(result).toHaveAttribute("href", "../explanations/?character=elena&stage=3&lang=en");
  await result.click();
  await expect(page.locator("#explanation-title")).toHaveText(stepsByRoute["eu-mobility"][2].title);
  await expect(page.locator(".explanation-source-link")).toHaveAttribute("href", stepsByRoute["eu-mobility"][2].sourceUrl);
  await expect(page.locator(".explanation-journey-link")).toHaveAttribute("href", "../?lang=en#character-elena");
  await page.locator(".explanation-choice summary").last().click();
  await page.locator(".explanation-stages a").last().click();
  await expect(page.locator("#explanation-title")).toHaveText(stepsByRoute["eu-mobility"][4].title);
  await page.reload();
  expect(await page.evaluate((keys) => Object.fromEntries(keys.map((key) => [key, localStorage.getItem(key)])), Object.keys(stored))).toEqual(stored);
  await expect(page.locator(".choice-list, .decision-actions, textarea")).toHaveCount(0);
});

test("shared explanations retain language and provide useful invalid-link recovery", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("./explanations/?character=elena&stage=3&lang=ar");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator(".explanation-stages a").last()).toHaveAttribute("href", "./?character=elena&stage=5&lang=ar");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  await page.goto("./explanations/?character=elena&stage=30&lang=en");
  await expect(page.locator("#explanation-title")).toHaveText("This explanation could not be found");
  await expect(page.locator(".explanation-empty").getByRole("link", { name: "Search", exact: true })).toBeVisible();
  await expect(page.locator(".explanation-article")).toHaveCount(0);
});

test("Elena’s shared housing explanation pairs IHREC housing rights with WRC complaint steps", async ({ page }) => {
  await page.goto("./explanations/?character=elena&stage=4&lang=en");
  await expect(page.locator(".insight-source-link")).toHaveAttribute("href", "https://www.ihrec.ie/your-rights/race/housing");
  const card = page.locator(".stage-practical-resources .learning-resource-card");
  await expect(card).toHaveCount(1);
  await expect(card.getByRole("heading")).toHaveText("Housing discrimination complaints");
  await expect(card.getByRole("link")).toHaveAttribute("href", "https://www.workplacerelations.ie/en/what_you_should_know/equal-status-and-employment-equality/equal-status/");
  await expect(page.locator(".journey-insight")).not.toContainText("Revenue");
});
