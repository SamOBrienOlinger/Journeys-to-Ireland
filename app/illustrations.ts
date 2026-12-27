import type { ResourceTopic } from "./resources/query-state";
import type { RouteKey } from "./journey-data";

export type IllustrationCollection = "people" | "places" | "experiences";
export type Illustration = Readonly<{
  collection: IllustrationCollection;
  src: string;
  width: number;
  height: number;
  position?: string;
}>;

// File names remain stable for existing deployments and bookmarked asset URLs.
// This registry is an editorial collection, not a gallery to render in full.
export const illustrations = {
  hero: { collection: "places", src: "images/ireland-rural-dublin-hero.webp", width: 1672, height: 941 },
  oconnellStreet: { collection: "places", src: "images/recovered/oconnell-street.webp", width: 1200, height: 675 },
  hapennyBridge: { collection: "places", src: "images/recovered/hapenny-bridge.webp", width: 1200, height: 675 },
  corkRiverLee: { collection: "places", src: "images/recovered/cork-river-lee.webp", width: 1200, height: 675 },
  irishVillage: { collection: "places", src: "images/recovered/irish-village.webp", width: 1200, height: 675 },
  dublinBus: { collection: "experiences", src: "images/dublin-bus.webp", width: 1200, height: 800 },
  plan: { collection: "experiences", src: "images/chapters/plan.webp", width: 1200, height: 800, position: "50% 57%" },
  prepare: { collection: "experiences", src: "images/chapters/prepare.webp", width: 1200, height: 800, position: "50% 57%" },
  travel: { collection: "experiences", src: "images/chapters/travel.webp", width: 1200, height: 800, position: "50% 48%" },
  arrive: { collection: "experiences", src: "images/chapters/arrive.webp", width: 1200, height: 800, position: "50% 55%" },
  immigration: { collection: "experiences", src: "images/topics/immigration.webp", width: 640, height: 360 },
  protection: { collection: "experiences", src: "images/topics/protection.webp", width: 640, height: 360 },
  work: { collection: "experiences", src: "images/topics/work.webp", width: 640, height: 360 },
  study: { collection: "experiences", src: "images/topics/study.webp", width: 640, height: 360 },
  family: { collection: "experiences", src: "images/topics/family.webp", width: 640, height: 360 },
  rights: { collection: "experiences", src: "images/topics/rights.webp", width: 640, height: 360 },
} as const satisfies Record<string, Illustration>;

// A topic owns its illustration, so searching or reordering cards never changes the scene.
export const resourceTopicArt = {
  all: illustrations.oconnellStreet,
  arrival: illustrations.arrive,
  immigration: illustrations.immigration,
  protection: illustrations.protection,
  work: illustrations.work,
  study: illustrations.study,
  "daily-life": illustrations.corkRiverLee,
  family: illustrations.family,
  rights: illustrations.rights,
} as const satisfies Record<ResourceTopic, Illustration>;

export function portraitIllustration(id: string): Illustration {
  return { collection: "people", src: `images/characters/${id}.webp`, width: 320, height: 320 };
}

type ChapterArt = readonly [Illustration | null, Illustration | null, Illustration | null, Illustration | null, Illustration | null];
const ordinaryTravel: ChapterArt = [illustrations.plan, illustrations.prepare, illustrations.travel, illustrations.arrive, null];

// The same numbered stage can mean a completely different situation.
// Leave it unillustrated when the library does not contain a suitable image;
// never imply an airport, location, accessibility feature or legal outcome.
const chapterArtByRoute: Record<RouteKey, ChapterArt> = {
  critical: ordinaryTravel,
  general: ordinaryTravel,
  study: ordinaryTravel,
  family: ordinaryTravel,
  protection: [null, illustrations.plan, null, null, null],
  "protection-access": [null, null, null, null, null],
  "eu-mobility": [illustrations.plan, illustrations.plan, null, null, null],
  "family-safety": [null, null, null, null, null],
};

export function chapterIllustration(route: RouteKey, index: number): Illustration | null {
  return chapterArtByRoute[route][index] ?? null;
}
