import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { immigrationQuestions, immigrationQuestionsReviewed, filterImmigrationQuestions } from "../app/resources/immigration-questions.ts";

const topics = new Set(["arrival", "immigration", "protection", "work", "study", "daily-life", "family", "rights"]);

test("the guide has ten uniquely anchored, sourced questions with both perspectives", () => {
  assert.equal(immigrationQuestions.length, 10);
  assert.equal(new Set(immigrationQuestions.map(({ id }) => id)).size, 10);
  assert.match(immigrationQuestionsReviewed, /^\d{4}-\d{2}-\d{2}$/);
  for (const question of immigrationQuestions) {
    assert.match(question.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    for (const key of ["title", "keywords", "explanation", "forNewcomers", "forOthers", "nextStep"]) assert.ok(question[key].trim(), `${question.id}: ${key}`);
    assert.ok(question.topics.length && question.topics.every((topic) => topics.has(topic)));
    assert.ok(question.sources.length);
    for (const source of question.sources) {
      assert.equal(new URL(source.href).protocol, "https:");
      assert.ok(source.title && source.publisher);
    }
  }
});
test("empty and whitespace queries show all questions", () => {
  assert.equal(filterImmigrationQuestions().length, 10);
  assert.equal(filterImmigrationQuestions("all", "  ").length, 10);
});
test("every existing hub topic has relevant learning questions", () => {
  for (const topic of topics) {
    const matches = filterImmigrationQuestions(topic);
    assert.ok(matches.length, topic);
    assert.ok(matches.every((question) => question.topics.includes(topic)));
  }
});
test("search covers aliases, explanations and source publishers, case-insensitively", () => {
  assert.ok(filterImmigrationQuestions("all", "PPSN").some(({ id }) => id === "documents-and-services"));
  assert.ok(filterImmigrationQuestions("all", "NARIC").some(({ id }) => id === "education-and-qualifications"));
  assert.ok(filterImmigrationQuestions("all", "  MEDICAL   CARD ").some(({ id }) => id === "healthcare-and-medical-cards"));
  assert.ok(filterImmigrationQuestions("all", "HIQA").some(({ id }) => id === "language-and-interpreting"));
});
test("topic and query filters combine without mutating the source", () => {
  assert.equal(filterImmigrationQuestions("work", "habitual residence").length, 0);
  assert.equal(filterImmigrationQuestions("all", "no-such-question-xyz").length, 0);
  assert.equal(filterImmigrationQuestions("unknown-topic").length, 0);
  assert.equal(immigrationQuestions.length, 10);
});
test("the panel discloses scope, ranking limits and its English fallback", () => {
  const panel = readFileSync(new URL("../app/resources/immigration-questions-panel.tsx", import.meta.url), "utf8");
  assert.match(panel, /not a statistical ranking/);
  assert.match(panel, /Republic of Ireland, not Northern Ireland/);
  assert.match(panel, /lang="en" dir="ltr"/);
  assert.match(panel, /currently available in English/);
  assert.match(panel, /<details/);
  assert.match(panel, /<summary/);
});
test("the resource page connects the guide to the existing controls", () => {
  const page = readFileSync(new URL("../app/resources/page.tsx", import.meta.url), "utf8");
  assert.match(page, /import \{ ImmigrationQuestionsPanel \} from "\.\/immigration-questions-panel"/);
  assert.match(page, /<ImmigrationQuestionsPanel topic=\{topic\} query=\{query\} language=\{language\} \/>/);
});

test("the learning guide, work decision and fact checks lead to the relevant official procedure", async () => {
  const { protectionUrls, ipoApplicationUrl } = await import("../app/protection-guidance.ts");
  const { stepsByRoute } = await import("../app/journey-data.ts");
  const { factEntries, evidenceSources } = await import("../app/fact-or-fiction/facts.ts");
  const questionUrls = (id) => immigrationQuestions.find((item) => item.id === id).sources.map(({ href }) => href);
  const identity = questionUrls("status-and-identity");
  assert.ok(identity.includes(protectionUrls.temporary) && identity.includes(protectionUrls.renewal));
  assert.ok(identity.includes(ipoApplicationUrl));
  const family = questionUrls("documents-and-services");
  assert.ok(family.includes(protectionUrls.family));
  assert.ok(family.includes("https://www.irishimmigration.ie/coming-to-join-family-in-ireland/"));
  const work = questionUrls("work-permission-and-rights");
  assert.ok(work.includes(protectionUrls.labour) && work.includes(protectionUrls.temporaryWork));
  assert.ok(work.includes("https://www.workplacerelations.ie/en/what_you_should_know/"));
  assert.equal(stepsByRoute.protection[4].sourceUrl, protectionUrls.labour);
  const fact = factEntries.find(({ id }) => id === "asylum-employment");
  assert.equal(evidenceSources[fact.evidenceIds[0]].url, protectionUrls.labour);
});

test("appeals use the protection application date and family cases distinguish the two waits", async () => {
  const { protectionUrls } = await import("../app/protection-guidance.ts");
  const [status, family, work] = immigrationQuestions;
  const appeal = url => status.sources.find(source => source.href === url).title;
  assert.match(appeal(protectionUrls.tara), /on or after 12 June 2026/);
  assert.match(appeal(protectionUrls.ipat), /before 12 June 2026/);
  assert.match(status.nextStep, /appeal deadline/);
  assert.match(status.guidance[1].text, /5 August 2026.*Ukraine.*EU country/);
  assert.match(family.guidance[0].text, /two years from the grant.*unaccompanied minor.*section 206/);
  assert.match(family.guidance[1].text, /after the sponsor entered.*cannot be waived/);
  assert.match(family.guidance[2].text, /already in Ireland.*section 204.*before 12 June 2026/);
  assert.match(work.guidance[0].text, /five months.*six months.*Wait for permission/);
  assert.deepEqual(filterImmigrationQuestions("work", "IPA Certificate").map(item => item.id), [work.id]);
  assert.deepEqual(filterImmigrationQuestions("family", "unaccompanied minor").map(item => item.id), [family.id]);
});

test("each task has a single logged destination, with review dates only for retrieved pages", async () => {
  const { protectionResources, protectionUrls, isdPublisher } = await import("../app/protection-guidance.ts");
  const { sourceVerificationLog, sourceInfo } = await import("../app/source-info.ts");
  const { default: en } = await import("../app/learning-copy/en.ts");
  const tasks = protectionResources(en);
  assert.deepEqual(new Set(tasks.map(task => task.href)), new Set(Object.values(protectionUrls)));
  for (const task of tasks) {
    const records = sourceVerificationLog.filter(item => item.url === task.href);
    assert.equal(records.length, 1, task.href);
    assert.equal(records[0].publisher, task.organisation);
    assert.equal(records[0].status === "retrieved", Boolean(sourceInfo(task.href).checkedAt));
    assert.ok(immigrationQuestions.some(question => question.sources.some(source => source.href === task.href)), task.href);
  }
  assert.equal(sourceInfo(protectionUrls.citizenship).publisher, isdPublisher);
  assert.equal(sourceInfo(protectionUrls.citizenship).checkedAt, undefined);
  assert.equal(sourceInfo(protectionUrls.pps).checkedAt, "2026-12-28");
  const citizens = sourceVerificationLog.filter(item => item.publisher === "Citizens Information");
  assert.equal(citizens.length, 19);
  assert.ok(citizens.every(item => item.checkedAt === "2026-12-28"));
});
