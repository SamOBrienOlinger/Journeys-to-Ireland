import type { LearningCopy } from "./learning-copy/en.ts";
import type { ResourceTopic } from "./resources/query-state.ts";

// One destination per task, shared by the Hub, homepage and learning material.
export const protectionUrls = {
  temporary: "https://www.irishimmigration.ie/information-on-temporary-protection-for-people-fleeing-the-conflict-in-ukraine/",
  renewal: "https://www.irishimmigration.ie/irp-card-renewal-update-for-beneficiaries-of-temporary-protection-ukraine-response/",
  labour: "https://www.irishimmigration.ie/my-situation-has-changed-since-i-arrived-in-ireland/labour-market-access-permission/",
  temporaryWork: "https://www.irishimmigration.ie/faqs-for-ukraine-nationals-and-residents-of-ukraine/",
  family: "https://www.irishimmigration.ie/coming-to-join-family-in-ireland/family-reunification-of-international-protection-holders/",
} as const;

export const isdPublisher = "Immigration Service Delivery";
export const ipoApplicationUrl = "https://ipo.irishimmigration.ie/my-application/applying-after-12-june-2026/before-you-apply/";

type GuidanceId = keyof typeof protectionUrls;
type Guidance = {
  id: GuidanceId;
  topic: "protection" | "work" | "family";
  alsoIn: ResourceTopic[];
  keywords: string;
};

const guidance: Guidance[] = [
  { id: "temporary", topic: "protection", alsoIn: ["immigration"], keywords: "Ukraine Ukrainian eligibility documents BOTP" },
  { id: "renewal", topic: "protection", alsoIn: ["immigration"], keywords: "Ukraine Ukrainian BOTP extension TPTS registration" },
  { id: "labour", topic: "work", alsoIn: ["protection", "rights"], keywords: "LMAP employment access right to work in Ireland while waiting asylum seekers" },
  { id: "temporaryWork", topic: "work", alsoIn: ["protection", "rights"], keywords: "Ukraine Ukrainian BOTP employment access right to work permission letter" },
  { id: "family", topic: "family", alsoIn: ["protection", "rights"], keywords: "join family reunion reunite with family Ireland sponsor waivers children spouse" },
];

export function protectionResources(copy: LearningCopy) {
  return guidance.map((item) => ({
    ...item, ...copy.protectionGuidance[item.id],
    href: protectionUrls[item.id], organisation: isdPublisher,
  }));
}
