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
