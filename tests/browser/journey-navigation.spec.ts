import { expect, test, type Page } from "@playwright/test";
import { stepsByRoute } from "../../app/journey-data";

const action = (page: Page) => page.locator(".decision-actions .primary-button");
const savedBytes = (page: Page) => page.evaluate(() => ["mnli-journey-progress", "mnli-completed-journeys", "mnli-learning-journal"].map((key) => localStorage.getItem(key)));
const currentOrder = (page: Page) => page.locator('.choice-list [role="radio"]').evaluateAll((choices) => choices.map((choice) => choice.id));

async function begin(page: Page) {
  const start = page.locator("#start-kwame");
  await expect(start).toBeEnabled();
  await start.focus();
  await start.press("Enter");
  await expect(page.locator("#decision-title")).toHaveText(stepsByRoute.critical[0].title);
}

async function complete(page: Page) {
  await begin(page);
  for (const [index, step] of stepsByRoute.critical.entries()) {
    await page.locator(`[id="${index}-${step.choices.find((choice) => choice.correct)!.id}"]`).click();
    await action(page).click();
    await action(page).click();
  }
  await expect(page.locator("#completion-title")).toBeFocused();
}

test("story exits update their targets and Back/Forward restore decisions without storage writes", async ({ page }) => {
  await page.goto("./?lang=en&ref=history-review#character-leila");
  await expect(page.locator("#start-leila")).toBeEnabled();
  const work = page.getByRole("button", { name: /^I want to work/ });
  await work.click();
  await expect(work).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".character-card")).toHaveCount(4);
  await page.evaluate(() => window.history.replaceState({ ...window.history.state, foreignMarker: "preserve-me" }, "", window.location.href));
  await begin(page);
  await page.locator('[id="0-verify"]').click();
  await action(page).click();
  await action(page).click();
  await page.locator('[id="1-agent"]').click();
  await action(page).click();
  const order = await currentOrder(page);
  const before = await savedBytes(page);

  for (const destination of [
    { selector: ".journey-topbar .brand-button", hash: "#top", heading: "#home-title" },
    { selector: ".journal-nav-link", hash: "#learning-journal", heading: "#learning-journal-title" },
    { selector: ".journey-tools button[aria-label='Change character']", hash: "#choose-character", heading: "#character-picker-title" },
    { selector: ".journey-footer .footer-nav-link:nth-child(4)", hash: "#official-guidance", heading: "#official-guidance-title" },
  ]) await test.step(destination.hash, async () => {
    await page.locator(destination.selector).click();
    await expect(page.locator(destination.heading)).toBeFocused();
    expect(new URL(page.url()).hash).toBe(destination.hash);
    expect(new URL(page.url()).searchParams.get("lang")).toBe("en");
    expect(new URL(page.url()).searchParams.get("ref")).toBe("history-review");
    await page.goBack();
    await expect(page.locator("#decision-title")).toHaveText(stepsByRoute.critical[1].title);
    await expect(page.locator("#decision-title")).toBeFocused();
    await expect(page.locator('[id="1-agent"]')).toHaveAttribute("aria-checked", "true");
    await expect(page.locator(".feedback-card")).toBeVisible();
    expect(await currentOrder(page)).toEqual(order);
    expect(await savedBytes(page)).toEqual(before);
    await page.goForward();
    await expect(page.locator(destination.heading)).toBeFocused();
    await page.goBack();
    await expect(page.locator("#decision-title")).toBeFocused();
    expect(await page.evaluate(() => window.history.state.foreignMarker)).toBe("preserve-me");
  });
  const skip = page.getByRole("link", { name: "Skip to content", exact: true });
  await skip.focus();
  await skip.press("Enter");
  await expect(page.locator("#decision-title")).toBeFocused();
  // The original shared fragment must not override the later filtered context.
  await page.goBack();
  await expect(page.locator(".journey-shell")).toHaveCount(0);
  await expect(work).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".character-card")).toHaveCount(4);
  await expect(page.locator("#character-leila")).toHaveCount(0);
  await expect(page.locator("#character-picker-title")).toBeFocused();
  expect(new URL(page.url()).hash).toBe("#character-leila");
  expect(await savedBytes(page)).toEqual(before);
});

test("language history stays in the active story and shared or reloaded character URLs stay selection-only", async ({ page, browser }) => {
  await page.goto("./?lang=en#character-kwame");
  await expect(page.locator("#start-kwame")).toBeEnabled();
  await expect(page.locator(".journey-shell")).toHaveCount(0);
  await begin(page);
  await page.locator('[id="0-verify"]').click();
  await action(page).click();
  const before = await savedBytes(page);
  await page.locator(".journey-topbar select").selectOption("fr");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await page.goBack();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator('[id="0-verify"]')).toHaveAttribute("aria-checked", "true");
  await expect(page.locator(".feedback-card.correct")).toBeVisible();
  await page.goForward();
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  expect(await savedBytes(page)).toEqual(before);
  expect(new URL(page.url()).searchParams.has("mnliNavigation")).toBe(false);

  const context = await browser.newContext();
  try {
    const shared = await context.newPage();
    await shared.goto(page.url());
    await expect(shared.locator("html")).toHaveAttribute("lang", "fr");
    await expect(shared.locator("#start-kwame")).toBeEnabled();
    await expect(shared.locator(".journey-shell")).toHaveCount(0);
  } finally { await context.close(); }
  await page.reload();
  await expect(page.locator("#start-kwame")).toBeEnabled();
  await expect(page.locator(".journey-shell")).toHaveCount(0);
  expect(await savedBytes(page)).toEqual(before);
});

test("completed recaps, reflection and review survive newer attempts and comparison history", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("./?lang=en#character-kwame");
  await complete(page);
  await page.locator(".recap-reflection > summary").click();
  await page.getByLabel("My reflection", { exact: true }).fill("I will check the current source.");
  await page.getByRole("button", { name: "Save reflection", exact: true }).click();
  await page.getByRole("button", { name: "Choose another person", exact: true }).click();
  await begin(page);
  await page.locator('[id="0-contract"]').click();
  await action(page).click();
  const newAttempt = await savedBytes(page);
  await page.goBack();
  await expect(page.locator("#character-picker-title")).toBeFocused();
  await page.goBack();
  await expect(page.locator("#completion-title")).toBeFocused();
  expect(await savedBytes(page)).toEqual(newAttempt);
  await page.locator(".recap-reflection > summary").click();
  await expect(page.getByLabel("My reflection", { exact: true })).toHaveValue("I will check the current source.");

  await page.locator(".recap-decisions > summary").click();
  const decision = page.locator(".decision-recap").first();
  await decision.locator(":scope > summary").click();
  await decision.locator(".recap-answer-actions button").click();
  await expect(page.locator(".recap-return")).toBeEnabled();
  await page.locator(".journal-nav-link").click();
  const review = await savedBytes(page);
  await page.goBack();
  await expect(page.locator("#decision-title")).toBeFocused();
  await expect(page.locator(".recap-return")).toBeEnabled();
  await expect(page.locator('[id="0-verify"]')).toHaveAttribute("aria-checked", "true");
  expect(await savedBytes(page)).toEqual(review);
  await page.locator(".recap-return").click();

  await page.locator(".comparison-disclosure > summary").click();
  await page.locator(".journey-comparison").getByRole("button", { name: "Walk with Elena", exact: true }).click();
  const elenaChoice = stepsByRoute["eu-mobility"][0].choices.find((choice) => choice.correct)!;
  await page.locator(`[id="0-${elenaChoice.id}"]`).click();
  await action(page).click();
  const comparison = await savedBytes(page);
  await page.goBack();
  await expect(page.locator("#completion-title")).toBeFocused();
  await expect(page.locator(".story-person-heading h1")).toHaveText("Kwame Mensah");
  await page.goForward();
  await expect(page.locator("#decision-title")).toHaveText(stepsByRoute["eu-mobility"][0].title);
  await expect(page.locator(`[id="0-${elenaChoice.id}"]`)).toHaveAttribute("aria-checked", "true");
  expect(await savedBytes(page)).toEqual(comparison);
});

test("history restores the current in-memory attempt when browser storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    let writes = 0;
    Object.defineProperty(window, "historyTestWrites", { get: () => writes });
    Storage.prototype.getItem = () => { throw new Error("Storage unavailable"); };
    Storage.prototype.setItem = (key) => { if (key !== "mnli-language") writes += 1; throw new Error("Storage unavailable"); };
  });
  await page.goto("./?lang=en#character-kwame");
  await begin(page);
  await page.locator('[id="0-contract"]').click();
  await action(page).click();
  const order = await currentOrder(page);
  const writes = await page.evaluate(() => (window as unknown as { historyTestWrites: number }).historyTestWrites);
  await page.locator(".journal-nav-link").click();
  await expect(page.locator("#learning-journal-title")).toBeFocused();
  await page.goBack();
  await expect(page.locator("#decision-title")).toBeFocused();
  await expect(page.locator('[id="0-contract"]')).toHaveAttribute("aria-checked", "true");
  await expect(page.locator(".feedback-card")).toBeVisible();
  expect(await currentOrder(page)).toEqual(order);
  await page.goForward();
  await expect(page.locator("#learning-journal-title")).toBeFocused();
  await page.goBack();
  await expect(page.locator('[id="0-contract"]')).toHaveAttribute("aria-checked", "true");
  expect(await page.evaluate(() => (window as unknown as { historyTestWrites: number }).historyTestWrites)).toBe(writes);
});
