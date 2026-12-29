import { expect, test, type Page } from "@playwright/test";

const pages = [
  { url: "./", current: "Home" },
  { url: "./about/", current: "About" },
  { url: "./resources/", current: "Information hub" },
  { url: "./fact-or-fiction/", current: "Fact or Fiction" },
  { url: "./search/", current: "Search" },
] as const;

async function footerLinkData(page: Page, selector: string) {
  return page.locator(selector).evaluateAll((elements) =>
    elements.map((element) => ({
      label: (element.textContent || "").trim(),
      href: element.getAttribute("href"),
    })),
  );
}

async function scrollBeforeFooter(page: Page) {
  const footerButton = page.locator(".footer-back-to-top");
  const position = await footerButton.evaluate((button) => {
    const minimum = Math.max(480, window.innerHeight * 0.75);
    const footerTop = button.getBoundingClientRect().top + window.scrollY;
    const lastPositionBeforeFooter = footerTop - window.innerHeight - 24;
    return { minimum, target: Math.min(minimum + 128, lastPositionBeforeFooter) };
  });
  // Compact layouts can already expose the footer at an absolute 900px scroll.
  // Exercise the shortcut only where it is needed, and fail if this fixture
  // has no room to cover that state rather than silently skipping the check.
  expect(position.target, "The page has a scrolled position before the footer enters view").toBeGreaterThan(position.minimum);
  await page.evaluate((top) => window.scrollTo(0, top), position.target);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(position.minimum);
  await expect(footerButton).not.toBeInViewport();
}

test("footer navigation matches the mobile menu on every public page and Back to the top preserves the route", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const item of pages) await test.step(item.url, async () => {
    await page.goto(item.url);
    const nav = page.getByRole("navigation", { name: "Journeys to Ireland: Footer navigation" });
    await expect(nav).toBeVisible();
    await expect(nav.locator("a")).toHaveCount(7);
    const active = nav.locator('a[aria-current="page"]');
    await expect(active).toHaveCount(1);
    await expect(active).toHaveText(item.current);

    await page.locator(".mobile-menu-button").click();
    const mobileLinks = await footerLinkData(page, ".mobile-navigation-links a");
    const footerLinks = await footerLinkData(page, ".footer-navigation .footer-nav-link");
    expect(footerLinks, "Same link labels and destinations as mobile menu").toEqual(mobileLinks);
    await page.locator(".mobile-menu-button").click();

    const before = page.url();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    await page.locator(".footer-back-to-top").click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThanOrEqual(2);
    await expect(page.locator("main").first()).toBeFocused();
    expect(page.url()).toBe(before);
  });
});

test("the footer QR stays square beside the credits and links to the full-size image", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const src = new URL("images/journeys-to-ireland-qr.svg", baseURL).href;
  for (const url of ["./", "./explanations/?character=elena&stage=3"]) {
    await page.goto(url);
    const link = page.getByRole("link", { name: "Journeys to Ireland – Enlarge QR code" });
    await expect(link).toBeVisible();
    const image = link.locator("img");
    await image.evaluate((img: HTMLImageElement) => img.decode());
    await expect(image).toHaveJSProperty("src", src);
    await expect(link).toHaveJSProperty("href", src);
    await expect(image).toHaveCSS("width", "82px");
    await expect(image).toHaveCSS("height", "82px");
    expect(await page.locator(".footer-credits").evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});

test("footer offers keyboard-accessible links with 44px targets and an accessible top button", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("./resources/");
  const nav = page.getByRole("navigation", { name: "Journeys to Ireland: Footer navigation" });
  const controls = nav.locator("a");
  await expect(controls).toHaveCount(7);
  const sizes = await controls.evaluateAll((links) => links.map((link) => {
    const rect = link.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  }));
  expect(sizes.every((size) => size.width >= 44 && size.height >= 44)).toBe(true);
  await page.locator(".footer-back-to-top").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("main").first()).toBeFocused();
  await nav.getByRole("link", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/\/search\/\?lang=en$/);
  await expect(page.getByRole("heading", { name: "Search the entire site" })).toBeVisible();
});

test("Back to the top on an active character journey does not restart the story", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("link", { name: "Walk with Kwame", exact: true }).first().click();
  await expect(page.locator("#decision-title")).toBeVisible();
  await expect(page.locator(".journey-footer .footer-nav-link")).toHaveCount(7);
  await expect(page.locator('.journey-footer .footer-nav-link[aria-current="page"]')).toHaveText("Journeys");
  const title = await page.locator("#decision-title").innerText();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.locator(".journey-footer .footer-back-to-top").click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThanOrEqual(2);
  await expect(page.locator("#decision-title")).toHaveText(title);
  await expect(page.locator("main")).toBeFocused();
});

test("active-journey footer links restore and focus home sections while preserving the saved answer and language", async ({ page }) => {
  await page.goto("./?lang=fr&from=footer-review");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await page.locator("#start-kwame").click();
  await page.locator('[id="0-verify"]').click();
  await page.locator(".decision-actions .primary-button").click();
  await expect(page.locator(".feedback-card.correct")).toBeVisible();

  for (const destination of [
    { index: 1, hash: "#route-finder", heading: "#route-finder-title" },
    { index: 3, hash: "#official-guidance", heading: "#official-guidance-title" },
    { index: 0, hash: "#top", heading: "#home-title" },
  ]) await test.step(destination.hash, async () => {
    const savedBefore = await page.evaluate(() => JSON.parse(localStorage.getItem("mnli-journey-progress")!).journeys.kwame);
    const link = page.locator(".journey-footer .footer-nav-link").nth(destination.index);
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".journey-shell")).toHaveCount(0);
    await expect(page.locator(destination.heading)).toBeFocused();
    await expect(page.locator(destination.hash)).toBeVisible();
    const location = new URL(page.url());
    expect(location.hash).toBe(destination.hash);
    expect(location.searchParams.get("lang")).toBe("fr");
    expect(location.searchParams.get("from")).toBe("footer-review");
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("mnli-journey-progress")!).journeys.kwame)).toEqual(savedBefore);

    await page.locator("#start-kwame").click();
    await expect(page.locator("#decision-title")).toBeFocused();
    await expect(page.locator('[id="0-verify"]')).toHaveAttribute("aria-checked", "true");
    await expect(page.locator(".feedback-card.correct")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  });
});

test("Arabic RTL footer is responsive and back-to-top uses the chosen language", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("mnli-language", "ar"));
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("./fact-or-fiction/");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const back = page.locator(".footer-back-to-top");
  await expect(back).toHaveText("العودة إلى أعلى الصفحة");
  await expect(back).toBeVisible();
  const nav = page.locator(".footer-navigation");
  await expect(nav.locator("a")).toHaveCount(7);
  await page.locator(".mobile-menu-button").click();
  expect(await footerLinkData(page, ".footer-navigation a")).toEqual(await footerLinkData(page, ".mobile-navigation-links a"));
  await page.locator(".mobile-menu-button").click();
  const sizes = await nav.locator("a").evaluateAll((links) => links.map((element) => {
    const rect = element.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  }));
  expect(sizes.every(({ width, height }) => width >= 44 && height >= 44)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await back.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThanOrEqual(2);
});

test("all primary footer links resolve under the GitHub Pages base", async ({ page }) => {
  await page.goto("./about/");
  const anchors = page.locator(".footer-navigation a");
  const urls = await anchors.evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).pathname));
  expect(urls.every((path) => path.startsWith("/") && !path.startsWith("/My-New-Life-in-Ireland/"))).toBe(true);
  await expect(anchors).toHaveCount(7);
});

test("the wide-screen shortcut stays in the margin and hides at the footer", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 844 });
  for (const location of ["./", "./about/", "./resources/", "./fact-or-fiction/", "./search/?q=work"]) {
    await test.step(location, async () => {
      await page.goto(location);
      // Search restores its URL query on the next animation frame. Its
      // initial suggestions are shorter than the results we need to measure.
      const query = new URL(page.url()).searchParams.get("q");
      if (query) {
        await expect(page.locator("#search-results-title .search-quoted-query")).toContainText(query);
        await expect(page.locator(".site-search-result").first()).toBeVisible();
      }
      const floating = page.locator(".floating-back-to-top");
      await expect(floating).toBeHidden();
      await scrollBeforeFooter(page);
      await expect(floating).toBeVisible();
      await expect(floating).toHaveText("Back to the top");
      const size = await floating.boundingBox();
      expect(size!.width).toBeGreaterThanOrEqual(44);
      expect(size!.height).toBeGreaterThanOrEqual(44);
      expect(await floating.evaluate((button) => {
        const rect = button.getBoundingClientRect();
        return [...document.querySelectorAll("a, button, input, select, summary, [tabindex]")].some((el) => {
          if (el === button || el.contains(button)) return false;
          const box = el.getBoundingClientRect();
          return box.width && box.height && box.left < rect.right && box.right > rect.left &&
            box.top < rect.bottom && box.bottom > rect.top;
        });
      })).toBe(false);
      const url = page.url();
      await floating.click();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThanOrEqual(2);
      await expect(page.locator("main").first()).toBeFocused();
      expect(page.url()).toBe(url);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await expect(page.locator(".footer-back-to-top")).toBeVisible();
      await expect(floating).toBeHidden();
    });
  }
});

test("the floating shortcut preserves an active journey and works with a keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 844 });
  await page.goto("./");
  await page.getByRole("link", { name: "Walk with Kwame", exact: true }).first().click();
  await page.locator('[id="0-verify"]').click();
  await page.locator(".decision-actions .primary-button").click();
  await expect(page.locator(".feedback-card.correct")).toBeVisible();
  const previous = await page.locator("#decision-title").innerText();
  const saved = await page.evaluate(() => localStorage.getItem("mnli-journey-progress"));
  await scrollBeforeFooter(page);
  const floating = page.locator(".floating-back-to-top");
  await expect(floating).toBeVisible();
  await floating.focus();
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThanOrEqual(2);
  await expect(page.locator("main")).toBeFocused();
  await expect(page.locator("#decision-title")).toHaveText(previous);
  await expect(page.locator('[id="0-verify"]')).toHaveAttribute("aria-checked", "true");
  await expect(page.locator(".feedback-card.correct")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("mnli-journey-progress"))).toBe(saved);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator(".footer-back-to-top")).toBeInViewport();
  await expect(floating).toBeHidden();
});
