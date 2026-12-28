import type { LearningCopy } from "./learning-copy/en.ts";
import type { ResourceTopic } from "./resources/query-state.ts";

// One destination per task, shared by the Hub, homepage and learning material.
export const protectionUrls = {
  temporary: "https://www.irishimmigration.ie/information-on-temporary-protection-for-people-fleeing-the-conflict-in-ukraine/",
  renewal: "https://www.irishimmigration.ie/irp-card-renewal-update-for-beneficiaries-of-temporary-protection-ukraine-response/",
  labour: "https://www.irishimmigration.ie/my-situation-has-changed-since-i-arrived-in-ireland/labour-market-access-permission/",
  temporaryWork: "https://www.irishimmigration.ie/faqs-for-ukraine-nationals-and-residents-of-ukraine/",
  family: "https://www.irishimmigration.ie/coming-to-join-family-in-ireland/family-reunification-of-international-protection-holders/",
  citizenship: "https://www.irishimmigration.ie/changes-to-citizenship-for-people-granted-international-protection/",
  tara: "https://asylumappeals.ie/international-protection-appeals/",
  ipat: "https://www.protectionappeals.ie/how-to-appeal/international-protection-appeals/",
  pps: "https://services.mywelfare.ie/en/topics/identity-services/personal-public-service-pps-number/",
  permits: "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/latest-updates/",
  equality: "https://www.workplacerelations.ie/en/what_you_should_know/equal-status-and-employment-equality/equal-status/",
} as const;

export const isdPublisher = "Immigration Service Delivery";
export const ipoApplicationUrl = "https://ipo.irishimmigration.ie/my-application/applying-after-12-june-2026/before-you-apply/";

type GuidanceId = keyof typeof protectionUrls;
type Guidance = {
  id: GuidanceId;
  topic: Exclude<ResourceTopic, "all">;
  alsoIn: ResourceTopic[];
  keywords: string;
  organisation?: string;
};

export const authorities = {
  tara: "Tribunal for Asylum and Returns Appeals (TARA)",
  ipat: "International Protection Appeals Tribunal (IPAT)",
  pps: "Department of Social Protection",
  permits: "Department of Enterprise, Tourism and Employment",
  equality: "Workplace Relations Commission",
};

const guidance: Guidance[] = [
  { id: "temporary", topic: "protection", alsoIn: ["immigration"], keywords: "Ukraine Ukrainian eligibility documents BOTP" },
  { id: "renewal", topic: "protection", alsoIn: ["immigration"], keywords: "Ukraine Ukrainian BOTP extension TPTS registration" },
  { id: "labour", topic: "work", alsoIn: ["protection", "rights"], keywords: "LMAP IPA certificate TRC employment access right to work in Ireland while waiting asylum seekers" },
  { id: "temporaryWork", topic: "work", alsoIn: ["protection", "rights"], keywords: "Ukraine Ukrainian BOTP employment access right to work permission letter" },
  { id: "family", topic: "family", alsoIn: ["protection", "rights"], keywords: "join family reunion reunite with family Ireland sponsor waivers children spouse refugee subsidiary protection section 205" },
  { id: "citizenship", topic: "immigration", alsoIn: ["protection"], keywords: "naturalisation naturalization Irish refugee subsidiary protection residency" },
  { id: "tara", topic: "protection", alsoIn: ["rights"], organisation: authorities.tara, keywords: "asylum decision appeal refusal deadline time limit 2026 Act" },
  { id: "ipat", topic: "protection", alsoIn: ["rights"], organisation: authorities.ipat, keywords: "asylum decision appeal refusal deadline time limit earlier applications 2015 Act" },
  { id: "pps", topic: "arrival", alsoIn: ["daily-life"], organisation: authorities.pps, keywords: "PPSN MyWelfare MyGovID apply online application documents" },
  { id: "permits", topic: "work", alsoIn: ["immigration"], organisation: authorities.permits, keywords: "DETE minimum annual remuneration salary thresholds eligibility quotas critical skills general work permit" },
  { id: "equality", topic: "daily-life", alsoIn: ["rights"], organisation: authorities.equality, keywords: "WRC equal status ES1 Traveller Roma discrimination renting accommodation education services complaints" },
];

export function protectionResources(copy: LearningCopy) {
  return guidance.map((item) => ({
    ...item, ...copy.protectionGuidance[item.id],
    href: protectionUrls[item.id], organisation: item.organisation ?? isdPublisher,
  }));
}
