import { characters } from "./journey-data.ts";

export const journeyNavigationKey = "mnliNavigation";

export type LandingTarget = "#top" | "#route-finder" | "#choose-character" | "#learning-journal" | "#official-guidance" | `#character-${string}`;
export type JourneyHistoryEntry =
  | { version: 1; id: string; view: "landing"; target: LandingTarget }
  | { version: 1; id: string; view: "story"; characterId: string };

const landingHeadings: Record<string, string> = {
  "#top": "home-title", "#route-finder": "route-finder-title",
  "#choose-character": "character-picker-title", "#learning-journal": "learning-journal-title",
  "#official-guidance": "official-guidance-title",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function linkedCharacterId(hash: string): string | undefined {
  return characters.find((character) => hash === `#character-${character.id}`)?.id;
}

export function landingTarget(hash: string): LandingTarget {
  return Object.hasOwn(landingHeadings, hash) || linkedCharacterId(hash) ? hash as LandingTarget : "#top";
}

export function landingHeadingId(target: LandingTarget): string {
  const characterId = linkedCharacterId(target);
  return characterId ? `start-${characterId}` : landingHeadings[target] ?? "home-title";
}

/** A plain shared character fragment selects a card; only our state can identify an active story. */
export function readJourneyHistory(state: unknown, hash: string): JourneyHistoryEntry | undefined {
  if (!isRecord(state)) return;
  const entry = state[journeyNavigationKey];
  if (!isRecord(entry) || entry.version !== 1 || typeof entry.id !== "string" || !entry.id || entry.id.length > 100) return;
  if (entry.view === "story" && typeof entry.characterId === "string" && linkedCharacterId(hash) === entry.characterId) {
    return { version: 1, id: entry.id, view: "story", characterId: entry.characterId };
  }
  if (entry.view === "landing" && typeof entry.target === "string" && landingTarget(entry.target) === entry.target
      && (hash === entry.target || (!hash && entry.target === "#top"))) {
    return { version: 1, id: entry.id, view: "landing", target: entry.target as LandingTarget };
  }
}

/** Keep framework and other feature state; no answers or reflections enter the URL or history metadata. */
export function withJourneyHistory(state: unknown, entry: JourneyHistoryEntry): Record<string, unknown> {
  return { ...(isRecord(state) ? state : {}), [journeyNavigationKey]: entry };
}

export function journeyNavigationHref(currentUrl: string, target: string): string {
  const url = new URL(currentUrl, "https://journeys.example");
  return `${url.pathname}${url.search}${target}`;
}
