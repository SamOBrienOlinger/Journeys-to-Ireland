import { expect, test } from "@playwright/test";

test("a shared language wins over device preference and survives language Back/Forward", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("mnli-language", "fr"));
  await page.goto("./resources/?topic=arrival&q=PPS&lang=ar#resource-browser");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const language = page.locator(".resources-nav > .language-control select");
  await language.selectOption("en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  let url = new URL(page.url());
  expect(url.searchParams.get("q")).toBe("PPS");
  expect(url.searchParams.get("topic")).toBe("arrival");
  expect(url.searchParams.get("lang")).toBe("en");
  expect(url.hash).toBe("#resource-browser");
  await page.goBack();
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await page.goForward();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  url = new URL(page.url());
  expect(url.searchParams.get("q")).toBe("PPS");
});

test("navigation carries the current language into a fresh browser context", async ({ page, browser }) => {
  await page.goto("./about/?lang=ps");
  await expect(page.locator("html")).toHaveAttribute("lang", "ps");
  const destination = await page.locator('.about-topbar .nav-links a[href*="resources/"]').getAttribute("href");
  expect(destination).toContain("lang=ps");
  const shared = new URL(destination!, page.url()).href;
  const otherContext = await browser.newContext();
  try {
    const other = await otherContext.newPage();
    await other.goto(shared);
    await expect(other.locator("html")).toHaveAttribute("lang", "ps");
    await expect(other.locator("html")).toHaveAttribute("dir", "rtl");
  } finally { await otherContext.close(); }
});

test("shared language links work when preference storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error("Storage unavailable"); };
    Storage.prototype.setItem = () => { throw new Error("Storage unavailable"); };
  });
  await page.goto("./search/?lang=ar&q=PPS");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator(".site-search-result").first()).toBeVisible();
});

test("keyboard users can skip navigation to a meaningful task on every public page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const pages = [
    ["./?lang=en", "#home-title"],
    ["./about/?lang=en", "#about-title"],
    ["./resources/?lang=en", "#resources-title"],
    ["./fact-or-fiction/?lang=en", "#facts-title"],
    ["./search/?lang=en", "#search-title"],
    ["./explanations/?character=kwame&stage=2&lang=en", "#explanation-title"],
  ];
  for (const [url, target] of pages) await test.step(url, async () => {
    await page.goto(url);
    await expect(page.locator(target)).toBeAttached();
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content", exact: true });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.locator(target)).toBeFocused();
    await expect(page.locator(target)).toBeInViewport();
  });
});

test("review information states the translation limitation and provides a correction route", async ({ page }) => {
  await page.goto("./about/?lang=en");
  const note = page.locator(".translation-review");
  await note.locator("summary").click();
  await expect(note).toContainText("await independent review");
  await expect(note.getByRole("link", { name: "Suggest a correction" })).toHaveAttribute("href", /#contact$/);
});
