import assert from "node:assert/strict";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({
  appType: "custom", configFile: false, root,
  resolve: { alias: { "@": root } },
  server: { middlewareMode: true },
});
after(() => vite.close());

test("resource results stay discoverable when navigation language changes before visible copy", async () => {
  const { buildSearchDocuments } = await vite.ssrLoadModule("/app/search/search-index.ts");
  const { loadJourneyLanguage } = await vite.ssrLoadModule("/app/journey-translations/index.ts");
  const { languageHref } = await vite.ssrLoadModule("/app/url-state.ts");
  const { matchesSearchQuery } = await vite.ssrLoadModule("/app/search/query-matching.ts");
  await Promise.all([loadJourneyLanguage("fr"), loadJourneyLanguage("ar")]);

  const resourceDocuments = (language) => buildSearchDocuments(language).filter(({ group }) => group === "resources");
  const english = new Map(resourceDocuments("en").map((document) => [document.id, document]));
  const french = resourceDocuments("fr");
  const arabic = new Map(resourceDocuments("ar").map((document) => [document.id, document]));
  assert.equal(french.length, 40, "Includes ordinary, practical and moving-guide resources.");
  assert.equal(french.find(({ id }) => id === "resource-0").title, "Enregistrer son autorisation d’immigration");

  for (const displayed of french) {
    const canonical = english.get(displayed.id);
    const destination = arabic.get(displayed.id);
    // The still-French result can be clicked while Arabic is downloading.
    const url = new URL(languageHref(displayed.href, "ar"), "https://example.org/My-New-Life-in-Ireland/search/");
    assert.equal(url.pathname, "/My-New-Life-in-Ireland/resources/");
    assert.equal(url.searchParams.get("lang"), "ar");
    assert.equal(url.searchParams.get("q"), canonical.title, displayed.id);
    assert.equal(url.hash, "#resource-browser");
    assert.ok(matchesSearchQuery(url.searchParams.get("q"), [
      destination.title, destination.summary, destination.meta,
      canonical.title, canonical.summary,
    ]), `${displayed.id}: the intended resource must still match in the destination hub`);
  }
});
