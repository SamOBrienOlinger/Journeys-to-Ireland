import { protectionUrls } from "../../app/protection-guidance";
import { expect, test } from "@playwright/test";
import { stepsByRoute } from "../../app/journey-data";

test("homepage, Information Hub and Elena explanation render from root-path modules", async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => {
    const url = new URL(response.url());
    if (url.origin === origin && ["script", "stylesheet"].includes(response.request().resourceType()) && response.status() >= 400) {
      errors.push(`${response.status()} ${url.href}`);
    }
  });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [route, selector] of [
    ["./?lang=en", "#home-title"],
    ["./resources/?lang=en", ".resource-card"],
    ["./explanations/?character=elena&stage=3&lang=en", "#explanation-title"],
  ]) {
    const response = await page.goto(route);
    expect(response?.ok(), route).toBe(true);
    expect(new URL(page.url()).origin, route).toBe(origin);
    await expect(page.locator(selector).first()).toBeVisible();
    const scripts = await page.locator('script[type="module"][src]').evaluateAll(nodes =>
      nodes.map(node => (node as HTMLScriptElement).src));
    // Cloudflare can inject its own analytics beacon; it is not an app module.
    const appScripts = scripts.map(src => new URL(src)).filter(url =>
      url.origin !== "https://static.cloudflareinsights.com");
    expect(appScripts.length, route + ": application module entrypoint").toBeGreaterThan(0);
    for (const url of appScripts) {
      expect(url.origin).toBe(origin);
      expect(url.pathname).toMatch(/^\/assets\//);
      expect(url.pathname).not.toContain("/My-New-Life-in-Ireland/");
    }
    if (selector === "#home-title") {
      const hero = page.locator("#top .hero-mobile-image");
      await expect(hero).toHaveAttribute("src", "images/ireland-rural-dublin-hero.webp");
      await expect.poll(() => hero.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
    }
    if (selector === ".resource-card") {
      // A pull request's live check runs against the previously published site.
      // Preview and post-deployment checks must see the new sources.
      if (process.env.TEST_BASE_URL && process.env.GITHUB_EVENT_NAME === "pull_request") {
        const publishedCount = await page.locator(selector).count();
        expect(publishedCount).toBeGreaterThanOrEqual(40);
        await expect(page.locator(".result-count")).toHaveText("Showing " + publishedCount + " resources");
      } else {
        await expect(page.locator(selector)).toHaveCount(45);
        for (const url of Object.values(protectionUrls)) {
          await expect(page.locator(`.resource-card a[href="${url}"]`)).toHaveCount(1);
        }
      }
    }
    if (selector === "#explanation-title") await expect(page.locator(selector)).toHaveText(stepsByRoute["eu-mobility"][2].title);
  }
  expect(errors).toEqual([]);
});

test("production HTTP redirects to the canonical HTTPS origin", async ({ baseURL }) => {
  if (!process.env.TEST_BASE_URL) return; // Local preview is intentionally HTTP.
  const canonical = "https://journeystoireland.socialfabricsoftware.com";
  expect(new URL(baseURL!).origin).toBe(canonical);
  const response = await fetch(canonical.replace("https:", "http:") + "/", {
    redirect: "manual", signal: AbortSignal.timeout(20000),
  });
  expect([301, 302, 307, 308]).toContain(response.status);
  expect(new URL(response.headers.get("location")!, canonical).origin).toBe(canonical);
});

// Verify the actual legacy addresses, not just the custom-domain homepage.
for (const project of ["Journeys-to-Ireland"]) {
  test(`legacy Pages project ${project} redirects to the canonical route`, async ({ baseURL }) => {
    test.skip(!process.env.TEST_BASE_URL, "Production-only redirect audit");
    for (const route of ["", "resources/?lang=en"]) {
      const legacy = new URL(route, `https://samobrienolinger.github.io/${project}/`);
      const expected = new URL(route, baseURL!);
      const initial = await fetch(legacy, { redirect: "manual", signal: AbortSignal.timeout(20000) });
      expect([301, 302, 307, 308], legacy.href).toContain(initial.status);
      const final = await fetch(legacy, { redirect: "follow", signal: AbortSignal.timeout(20000) });
      expect(final.ok, legacy.href).toBe(true);
      expect(final.url, legacy.href).toBe(expected.href);
    }
  });
}

// GitHub documents that project-site URLs are not automatically redirected
// after a repository rename. Report the retired address separately; a 404
// is a recorded compatibility limitation, never a successful redirect.
test("report the retired pre-rename Pages address", async ({ baseURL }) => {
  test.skip(!process.env.TEST_BASE_URL, "Production-only compatibility audit");
  for (const route of ["", "resources/?lang=en"]) {
    const retired = new URL(route, "https://samobrienolinger.github.io/My-New-Life-in-Ireland/");
    const response = await fetch(retired, { redirect: "manual", signal: AbortSignal.timeout(20000) });
    if (response.status === 404) {
      const description = retired.href + " returns HTTP 404 (retired repository path; not redirected)";
      test.info().annotations.push({ type: "known-legacy-limitation", description });
      console.warn(description);
      continue;
    }
    expect([301, 302, 307, 308], retired.href).toContain(response.status);
    const final = await fetch(retired, { redirect: "follow", signal: AbortSignal.timeout(20000) });
    expect(final.ok, retired.href).toBe(true);
    expect(final.url, retired.href).toBe(new URL(route, baseURL!).href);
  }
});
