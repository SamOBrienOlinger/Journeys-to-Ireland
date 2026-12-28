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
  assert.equal(french.length, 51, "Includes protection guidance, practical resources and moving guides.");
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

test("site search and Hub distinguish the protection routes in every language", async () => {
  const { buildSearchDocuments, searchDocuments } = await vite.ssrLoadModule("/app/search/search-index.ts");
  const { hubResources } = await vite.ssrLoadModule("/app/resources/page.tsx");
  const { loadJourneyLanguage } = await vite.ssrLoadModule("/app/journey-translations/index.ts");
  const { protectionUrls } = await import("../app/protection-guidance.ts");
  const originals = hubResources("en").filter(({ id }) => id.startsWith("guidance-"));
  assert.equal(originals.length, 11);
  for (const language of ["en", "ga", "ar", "zh", "fr", "pt", "es", "nl", "fa", "xh", "ln", "yo", "sw", "tr", "ps"]) {
    await loadJourneyLanguage(language);
    const cards = hubResources(language);
    const docs = buildSearchDocuments(language).filter(({ group }) => group === "resources");
    assert.equal(new Set(cards.map(({ href }) => href)).size, 51);
    for (const original of originals) {
      const card = cards.find(({ href }) => href === original.href);
      assert.ok(card.title && card.description);
      if (language !== "en") {
        assert.notEqual(card.title, original.title);
        assert.notEqual(card.description, original.description);
      }
      assert.equal(searchDocuments(docs, card.title)[0].sourceUrl, original.href);
    }
    if (language === "en") {
      assert.equal(searchDocuments(docs, "temporary protection")[0].sourceUrl, protectionUrls.temporary);
    }
    for (const [q, url] of [
      ["asylum seekers right to work", protectionUrls.labour], ["reunite with family", protectionUrls.family],
      ["Ukraine IRP renewal", protectionUrls.renewal], ["LMAP", protectionUrls.labour],
      ["asylum seeker work", protectionUrls.labour], ["temporary protection work", protectionUrls.temporaryWork],
      ["family reunification refugee", protectionUrls.family],
      ["TARA asylum appeal", protectionUrls.tara], ["IPAT appeal", protectionUrls.ipat],
      ["apply online PPSN", protectionUrls.pps], ["employment permit salary", protectionUrls.permits],
      ["citizenship refugee", protectionUrls.citizenship], ["Traveller WRC", protectionUrls.equality],
    ]) {
      const results = searchDocuments(docs, q);
      assert.ok(results.some((result) => result.sourceUrl === url), language + ": " + q);
    }
  }
});
