import { characters, stepsByRoute, type Character, type Step } from "../journey-data.ts";

export type ExplanationRoute = { character: Character; step: Step; stageIndex: number };

/** Resolve only published characters and complete, 1-based stage numbers. */
export function resolveExplanation(search: string | URLSearchParams): ExplanationRoute | null {
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  if (params.getAll("character").length !== 1 || params.getAll("stage").length !== 1) return null;
  const character = characters.find((item) => item.id === params.get("character"));
  const stage = params.get("stage") ?? "";
  if (!character || !/^[1-9]\d*$/.test(stage)) return null;
  const stageIndex = Number(stage) - 1;
  const step = stepsByRoute[character.route][stageIndex];
  return step ? { character, step, stageIndex } : null;
}
