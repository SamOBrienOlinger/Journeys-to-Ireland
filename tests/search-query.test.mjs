import assert from "node:assert/strict";
import test from "node:test";
import { matchesSearchQuery, searchTerms, searchMatchScore } from "../app/search/query-matching.ts";

const ppsSource = {
  title: "Personal Public Service number",
  summary: "How a PPS number is used for public services and official transactions.",
  text: "Department of Social Protection",
};

test("natural PPS questions and known aliases find the same practical source", () => {
  for (const query of ["PPS", "PPSN", "PPS number", "How do I get a PPS number?", "Where can I apply for my personal public service number?"]) {
    assert.ok(matchesSearchQuery(query, Object.values(ppsSource)), query);
    assert.ok(searchMatchScore(query, ppsSource) > 0, query);
  }
  assert.deepEqual(searchTerms("How do I get a PPS number?"), ["pps"]);
});

test("aliases improve discovery without treating distinct permissions as interchangeable", () => {
  assert.ok(matchesSearchQuery("work permit", "Employment permits and applications"));
  assert.ok(matchesSearchQuery("Irish Residence Permit", "Your IRP card"));
  assert.ok(matchesSearchQuery("asylum", "International protection process"));
  assert.equal(matchesSearchQuery("PPS", "Irish Residence Permit"), false);
  assert.equal(matchesSearchQuery("visa", "employment permit"), false);
  assert.equal(matchesSearchQuery("IRP", "Personal Public Service number"), false);
});

test("query words can match separate fields and still constrain the result", () => {
  assert.ok(matchesSearchQuery("housing family", ["Family life", "Finding housing"]));
  assert.ok(matchesSearchQuery("family housing", ["Family life", "Finding housing"]));
  assert.equal(matchesSearchQuery("housing healthcare", ["Family life", "Finding housing"]), false);
  assert.equal(matchesSearchQuery("unfindablephrase987654321", Object.values(ppsSource)), false);
});

test("matching preserves accent-tolerant and non-Latin searches", () => {
  assert.ok(matchesSearchQuery("Sofia", "Sofía Quispe"));
  assert.ok(matchesSearchQuery("السكن", "العثور على السكن في أيرلندا"));
  assert.ok(matchesSearchQuery("住房", "有关住房的实用信息"));
  assert.ok(matchesSearchQuery("71%", "71% of respondents"));
});

test("a source title ranks ahead of an incidental mention in an explanation", () => {
  const sourceScore = searchMatchScore("How do I get a PPS number?", ppsSource);
  const storyScore = searchMatchScore("How do I get a PPS number?", {
    title: "Kwame · Registration turns permission into evidence",
    summary: "A PPS number does not replace immigration registration.",
  });
  assert.ok(sourceScore > storyScore);
});

test("empty filters show their list while site search needs a meaningful term", () => {
  assert.ok(matchesSearchQuery("  ", "Any resource"));
  assert.equal(searchMatchScore("  ", ppsSource), null);
  assert.equal(searchMatchScore("how do I", ppsSource), null);
});

test("an asylum query does not direct applicants to the temporary protection work route", () => {
  assert.equal(matchesSearchQuery("asylum work", "Working with temporary protection"), false);
  assert.equal(matchesSearchQuery("international protection work", "Working with temporary protection"), false);
  assert.ok(matchesSearchQuery("labor market access", "Labour Market Access Permission"));
});
