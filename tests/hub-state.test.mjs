import assert from "node:assert/strict";
import test from "node:test";
import { readResourceFilters, resourceFiltersUrl } from "../app/resources/query-state.ts";

test("resource URLs restore query and topic, with safe defaults for invalid topics", () => {
  assert.deepEqual(readResourceFilters("?topic=work&q=work+permit&lang=fr"), { topic: "work", query: "work permit" });
  assert.deepEqual(readResourceFilters("?topic=unknown&q=PPS"), { topic: "all", query: "PPS" });
  assert.deepEqual(readResourceFilters(""), { topic: "all", query: "" });
});

test("changing resource filters preserves the base path, language, other parameters and anchor", () => {
  const updated = resourceFiltersUrl("https://example.org/My-New-Life-in-Ireland/resources/?lang=ar&utm_source=partner&topic=work#resource-browser", { topic: "arrival", query: "رقم PPS" });
  const url = new URL(updated, "https://example.org");
  assert.equal(url.pathname, "/My-New-Life-in-Ireland/resources/");
  assert.equal(url.searchParams.get("lang"), "ar");
  assert.equal(url.searchParams.get("utm_source"), "partner");
  assert.equal(url.searchParams.get("topic"), "arrival");
  assert.equal(url.searchParams.get("q"), "رقم PPS");
  assert.equal(url.hash, "#resource-browser");
});

test("clearing resource filters removes only the query and topic", () => {
  const updated = resourceFiltersUrl("/resources/?q=PPS&lang=en&topic=arrival&ref=guide#resource-browser", { topic: "all", query: "" });
  const url = new URL(updated, "https://example.org");
  assert.equal(url.searchParams.has("q"), false);
  assert.equal(url.searchParams.has("topic"), false);
  assert.equal(url.searchParams.get("lang"), "en");
  assert.equal(url.searchParams.get("ref"), "guide");
  assert.equal(url.hash, "#resource-browser");
});
