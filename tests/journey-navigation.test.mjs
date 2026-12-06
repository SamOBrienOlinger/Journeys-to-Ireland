import assert from "node:assert/strict";
import test from "node:test";
import { journeyNavigationHref, journeyNavigationKey, landingHeadingId, landingTarget, linkedCharacterId, readJourneyHistory, withJourneyHistory } from "../app/journey-navigation.ts";

test("shared character fragments identify a card without granting an active story state", () => {
  assert.equal(linkedCharacterId("#character-kwame"), "kwame");
  assert.equal(landingTarget("#character-kwame"), "#character-kwame");
  assert.equal(landingHeadingId("#character-kwame"), "start-kwame");
  assert.equal(readJourneyHistory(null, "#character-kwame"), undefined);
  assert.equal(linkedCharacterId("#character-unknown"), undefined);
  assert.equal(landingTarget("#character-unknown"), "#top");
});

test("history accepts only a valid view whose target matches the actual fragment", () => {
  const entry = { version: 1, id: "visit-one", view: "story", characterId: "kwame" };
  const state = withJourneyHistory({}, entry);
  assert.deepEqual(readJourneyHistory(state, "#character-kwame"), entry);
  assert.equal(readJourneyHistory(state, "#character-elena"), undefined);
  assert.equal(readJourneyHistory(state, "#learning-journal"), undefined);
  const home = { version: 1, id: "visit-two", view: "landing", target: "#top" };
  assert.deepEqual(readJourneyHistory(withJourneyHistory(null, home), ""), home);
  assert.deepEqual(readJourneyHistory(withJourneyHistory(null, home), "#top"), home);
  for (const invalid of [null, [], "story", { version: 2, id: "a", view: "story", characterId: "kwame" }, { version: 1, id: "", view: "story", characterId: "kwame" }, { version: 1, id: "a", view: "landing", target: "#missing" }]) {
    assert.equal(readJourneyHistory({ [journeyNavigationKey]: invalid }, "#character-kwame"), undefined);
  }
});

test("view metadata preserves foreign history fields and excludes answers and notes", () => {
  const entry = { version: 1, id: "visit-three", view: "landing", target: "#learning-journal" };
  const foreign = { framework: { key: "keep" }, searchHistoryMarker: "preserve-me", [journeyNavigationKey]: { invalid: true } };
  const next = withJourneyHistory(foreign, entry);
  assert.deepEqual(next.framework, foreign.framework);
  assert.equal(next.searchHistoryMarker, "preserve-me");
  assert.deepEqual(next[journeyNavigationKey], entry);
  assert.deepEqual(foreign[journeyNavigationKey], { invalid: true });
  assert.equal(JSON.stringify(next).includes("answers"), false);
  assert.equal(JSON.stringify(next).includes("reflection"), false);
});

test("view navigation changes only the fragment and resolves meaningful focus targets", () => {
  assert.equal(journeyNavigationHref("https://example.test/My-New-Life-in-Ireland/?lang=ar&ref=lesson#character-kwame", "#learning-journal"), "/My-New-Life-in-Ireland/?lang=ar&ref=lesson#learning-journal");
  assert.equal(landingHeadingId("#learning-journal"), "learning-journal-title");
  assert.equal(landingHeadingId("#choose-character"), "character-picker-title");
  assert.equal(landingHeadingId("#official-guidance"), "official-guidance-title");
});
