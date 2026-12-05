import { expect, test } from "@playwright/test";

test("home search returns site-wide results, supporting multi-word keywords and section filtering", async ({ page }) => {
  await page.goto("./");
  const form = page.locator(".home-search");
  await expect(form.getByRole("searchbox")).toBeVisible();
  await form.getByRole("searchbox").fill("employment permit");
  await form.getByRole("button", { name: /Search/i }).click();
  await expect(page).toHaveURL((url) => url.pathname.endsWith("/search/")
    && url.searchParams.get("q") === "employment permit"
    && url.searchParams.get("lang") === "en");
  await expect(page.locator(".site-search-result").first()).toBeVisible();
  await expect(page.locator(".site-search-result mark").first()).toBeVisible();
  const resources = page.getByRole("button", { name: /Information Hub\s*\d+/ });
  await resources.click();
  await expect(resources).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".site-search-result").first()).toBeVisible();
  await expect(page.locator(".site-search-result a").first()).toHaveAttribute("href", /resources\/\?q=/);
});

test("search results link directly to Fact or Fiction claims and reveal them", async ({ page }) => {
  await page.goto("./search/?q=71%25");
  await expect(page.locator(".site-search-result").first()).toBeVisible();
  await page.getByRole("button", { name: /Fact or Fiction\s*\d+/ }).click();
  const fact = page.locator(".site-search-result").first();
  await expect(fact.getByRole("link").first()).toHaveAttribute("href", "../fact-or-fiction/?lang=en#check-permit-equals-fairness");
  await fact.getByRole("link").first().click();
  await expect(page).toHaveURL(/fact-or-fiction\/\?lang=en#check-permit-equals-fairness/);
  await expect(page.locator("#check-permit-equals-fairness")).toHaveAttribute("open");
});

test("person matches still open the correct character", async ({ page }) => {
  await page.goto("./search/?q=Kwame");
  await expect(page.locator(".site-search-result").first()).toBeVisible();
  await page.getByRole("button", { name: /Journeys\s*\d+/ }).click();
  const matches = page.locator(".site-search-result");
  await expect(matches.first()).toBeVisible();
  await expect(matches.first().getByRole("link").first()).toHaveAttribute("href", "../?lang=en#character-kwame");
  await matches.first().getByRole("link").first().click();
  await expect(page).toHaveURL(/#character-kwame/);
  await expect(page.locator("#character-kwame")).toBeVisible();
});

test("site search is accent-tolerant and has an empty-state recovery", async ({ page }) => {
  await page.goto("./search/?q=Sofia");
  await expect(page.locator(".site-search-result h3")).toContainText(["Sofía Quispe", "Sofía Quispe ·"]);
  await page.locator("#site-search-query").fill("unfindablephrase987654321");
  await expect(page.locator(".search-no-results")).toBeVisible();
  await page.locator(".search-no-results").getByRole("button", { name: "Clear search", exact: true }).click();
  await expect(page.locator("#site-search-query")).toHaveValue("");
  await expect(page.locator(".search-suggestion-list")).toBeVisible();
});

test("natural PPS questions surface the practical source and share a selected section", async ({ page }) => {
  await page.goto("./search/?q=How%20do%20I%20get%20a%20PPS%20number");
  await expect(page.locator(".site-search-result").first().locator("h3")).toContainText("Personal Public Service number");
  const filter = page.getByRole("button", { name: /Information Hub\s*\d+/ });
  await filter.click();
  await expect(page).toHaveURL(/group=resources/);
  await page.reload();
  await expect(filter).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#site-search-query")).toHaveValue("How do I get a PPS number");
});

test("search editing creates one history entry and Back/Forward restores queries and state", async ({ page }) => {
  await page.goto("./search/?q=PPS&lang=en");
  const input = page.locator("#site-search-query");
  await expect(input).toHaveValue("PPS");
  const initialLength = await page.evaluate(() => {
    window.history.replaceState({ ...window.history.state, searchHistoryMarker: "preserve-me" }, "", window.location.href);
    return window.history.length;
  });
  await input.fill("");
  await input.pressSequentially("housing");
  await input.press("Enter");
  await expect(page.locator("#search-results-title")).toContainText("housing");
  expect(await page.evaluate(() => window.history.length)).toBe(initialLength + 1);
  expect(await page.evaluate(() => window.history.state.searchHistoryMarker)).toBe("preserve-me");

  await page.goBack();
  await expect(input).toHaveValue("PPS");
  await expect(page.locator(".site-search-result").first().locator("h3")).toContainText("Personal Public Service number");
  await page.goForward();
  await expect(input).toHaveValue("housing");
  await expect(page.locator("#search-results-title")).toContainText("housing");

  await input.fill("employment permit");
  await input.press("Enter");
  await page.getByRole("button", { name: /Information Hub\s*\d+/ }).click();
  expect(await page.evaluate(() => window.history.state.searchHistoryMarker)).toBe("preserve-me");
  await page.goBack();
  await expect(page.getByRole("button", { name: /Everything\s*\d+/ })).toHaveAttribute("aria-pressed", "true");
  await expect(input).toHaveValue("employment permit");
  await page.goBack();
  await expect(input).toHaveValue("housing");
});

test("a matching resource description appears once in its search preview", async ({ page }) => {
  await page.goto("./search/?q=PPS&lang=en");
  const result = page.locator(".site-search-result").filter({ has: page.getByRole("heading", { name: /Personal Public Service number/ }) });
  await expect(result.locator(":scope > p")).toHaveText("How a PPS number is used for public services and official transactions. It is not immigration permission.");
});

test("highlighted result titles remain readable and mobile search has a name", async ({ page }) => {
  await page.goto("./search/?q=PPS");
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.locator(".site-search-form").getByRole("button", { name: "Search", exact: true })).toBeVisible();
    const result = page.locator(".site-search-result").filter({ hasText: "Elena Petrova" }).first();
    await expect(result).toBeVisible();
    const mark = result.locator("h3 mark").first();
    expect(await mark.evaluate((node) => node.getBoundingClientRect().height <= parseFloat(getComputedStyle(node).lineHeight) * 1.4)).toBe(true);
  }
});

test("multilingual right-to-left search is readable and navigation is available on narrow screens", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("mnli-language", "ar"));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("./search/?q=%D8%A7%D9%84%D8%B3%D9%83%D9%86");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("#site-search-query")).toHaveValue("السكن");
  await expect(page.locator(".site-search-result").first()).toBeVisible();
  await page.locator(".mobile-menu-button").click();
  await expect(page.locator(".mobile-navigation-panel")).toBeVisible();
  const widths = await page.evaluate(() => ({ document: document.documentElement.scrollWidth, viewport: document.documentElement.clientWidth }));
  expect(widths.document).toBeLessThanOrEqual(widths.viewport + 1);
});

test("search handles punctuation and user input as text only", async ({ page }) => {
  await page.goto("./search/");
  await page.locator("#site-search-query").fill("<img src=x onerror=alert(1)>");
  await expect(page.locator(".search-no-results")).toBeVisible();
  expect(await page.locator("img[onerror]").count()).toBe(0);
  await expect(page.locator("#site-search-query")).toHaveValue("<img src=x onerror=alert(1)>");
});
