import assert from "node:assert/strict";
import test from "node:test";
import { characters, stepsByRoute } from "../app/journey-data.ts";
import { resolveExplanation } from "../app/explanations/explanation-route.ts";

test("every published character stage resolves without journey state", () => {
  for (const character of characters) {
    stepsByRoute[character.route].forEach((step, index) => {
      const result = resolveExplanation(`character=${character.id}&stage=${index + 1}&lang=ar`);
      assert.equal(result.character.id, character.id);
      assert.equal(result.stageIndex, index);
      assert.equal(result.step.title, step.title);
    });
  }
});

test("missing, ambiguous and malformed explanations are rejected", () => {
  for (const query of ["", "character=elena", "stage=3", "character=unknown&stage=1",
    "character=elena&stage=0", "character=elena&stage=6", "character=elena&stage=-1",
    "character=elena&stage=3x", "character=elena&stage=1.5", "character=elena&stage=01",
    "character=elena&stage=Infinity", "character=elena&stage=1&stage=3",
    "character=elena&character=kwame&stage=1"]) {
    assert.equal(resolveExplanation(query), null, query);
  }
});
