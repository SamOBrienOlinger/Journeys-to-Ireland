import { expect, test } from "@playwright/test";

test("hub filters survive refresh and browser history without losing language or other URL state", async ({ page }) => {
  await page.goto("./resources/?lang=en&ref=discovery#resource-browser");
  const search = page.getByRole("searchbox", { name: "Search resources", exact: true });
  await expect(page.locator(".resource-card")).toHaveCount(40);
  await page.getByRole("button", { name: "Work", exact: true }).click();
  await search.fill("work permit");
  await expect(page.locator(".resource-card")).not.toHaveCount(0);
  await expect.poll(() => new URL(page.url()).searchParams.get("q")).toBe("work permit");
  expect(new URL(page.url()).searchParams.get("lang")).toBe("en");
  expect(new URL(page.url()).searchParams.get("ref")).toBe("discovery");
  expect(new URL(page.url()).hash).toBe("#resource-browser");
  await page.reload();
  await expect(search).toHaveValue("work permit");
  await expect(page.getByRole("button", { name: "Work", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.locator(".resource-result-heading").getByRole("button", { name: "Clear filters", exact: true }).click();
  await expect(search).toHaveValue("");
  await expect(page.locator(".resource-card")).toHaveCount(40);
  await page.goBack();
  await expect(search).toHaveValue("work permit");
  await expect(page.getByRole("button", { name: "Work", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.goForward();
  await expect(search).toHaveValue("");
  await expect(page.locator(".resource-card")).toHaveCount(40);
});

test("hub search recognises PPS aliases and keeps unverified source dates honest", async ({ page }) => {
  await page.goto("./resources/?lang=en&q=How+do+I+get+a+PPS+number");
  await expect(page.getByRole("searchbox")).toHaveValue("How do I get a PPS number");
  const pps = page.locator(".resource-card").filter({ has: page.getByRole("heading", { name: "Personal Public Service number", exact: true }) });
  await expect(pps).toBeVisible();
  await expect(pps.locator(".source-review-details > summary")).toContainText("Consultation date not recorded");
  await pps.locator(".source-review-details > summary").click();
  await expect(pps.locator(".source-details")).toBeVisible();
  await expect(pps.locator("time")).toHaveCount(0);
  await expect(page.locator("#understanding-immigration")).not.toHaveAttribute("open");
});

test("optional learning questions remain reachable through their existing deep links", async ({ page }) => {
  await page.goto("./resources/?lang=en#question-documents-and-services");
  await expect(page.locator("#understanding-immigration")).toHaveAttribute("open");
  await expect(page.locator("#question-documents-and-services")).toHaveAttribute("open");
  await expect(page.locator("#question-documents-and-services .immigration-question-body")).toBeVisible();
});

test("mobile topic, query, result count and language follow the same history", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./resources/?lang=en&ref=mobile#resource-browser");
  const search = page.getByRole("searchbox");
  const topics = page.locator(".topic-picker select");
  const label = page.locator('.topic-picker span[aria-hidden="true"]');
  const cards = page.locator(".resource-card");
  const count = page.locator(".resource-result-heading [role=status]");
  const clear = page.locator(".resource-result-heading .resource-clear");
  await expect(label).toHaveText("All topics");
  await expect(topics).toHaveAccessibleName("Browse by need");
  const total = await cards.count();
  await search.press("Tab");
  await expect(topics).toBeFocused();
  await expect(page.locator(".topic-picker")).toHaveCSS("outline-style", "solid");
  await topics.selectOption({ label: "Family" });
  await expect(label).toHaveText("Family");
  await expect(cards.first().locator("a[target=_blank]").last()).toHaveAttribute("href", "https://www.irishimmigration.ie/coming-to-join-family-in-ireland/");
  const family = await cards.count();
  expect(family).toBeLessThan(total);
  expect(family).toBeGreaterThan(1);
  await expect(count).toContainText(String(family));
  await search.pressSequentially("Nasc");
  await expect(search).toBeFocused();
  await expect(cards).toHaveCount(1);
  await expect(cards.locator("a[target=_blank]").last()).toHaveAttribute("href", "https://nascireland.org/");
  await search.fill("zzzznomatch");
  await expect(cards).toHaveCount(0);
  await expect(count).toContainText("0");
  await expect(page.locator(".resource-empty .mobile-retry")).toContainText("All topics");
  await clear.press("Enter");
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("");
  await expect(topics).toHaveValue("all");
  await expect(cards).toHaveCount(total);
  await page.goBack();
  await expect(search).toHaveValue("zzzznomatch");
  await expect(topics).toHaveValue("family");
  await page.goForward();
  await expect(cards).toHaveCount(total);
  await topics.selectOption("family");
  await search.fill("Nasc");
  await page.locator(".mobile-menu-button").click();
  await page.locator(".mobile-language-row select").selectOption("ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.keyboard.press("Escape");
  await expect(search).toHaveValue("Nasc");
  await expect(label).toHaveText("الأسرة");
  await expect(cards).toHaveCount(1);
  expect(Object.fromEntries(new URL(page.url()).searchParams)).toMatchObject({
    lang: "ar", topic: "family", q: "Nasc", ref: "mobile",
  });
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page.locator('.topic-tabs [aria-pressed="true"]')).toHaveText("الأسرة");
});
