export const resourceTopicIds = [
  "all", "arrival", "immigration", "protection", "work", "study", "daily-life", "family", "rights",
] as const;

export type ResourceTopic = (typeof resourceTopicIds)[number];
export type ResourceFilters = { topic: ResourceTopic; query: string };

export function readResourceFilters(search: string): ResourceFilters {
  const params = new URLSearchParams(search);
  const requestedTopic = params.get("topic");
  const topic = resourceTopicIds.find((item) => item === requestedTopic) ?? "all";
  return { topic, query: params.get("q") ?? "" };
}

/** Change only the hub controls: language, referral parameters and anchors survive. */
export function resourceFiltersUrl(currentUrl: string, filters: ResourceFilters): string {
  const url = new URL(currentUrl, "https://journeys.example");
  if (filters.topic === "all") url.searchParams.delete("topic");
  else url.searchParams.set("topic", filters.topic);
  if (filters.query) url.searchParams.set("q", filters.query);
  else url.searchParams.delete("q");
  return `${url.pathname}${url.search}${url.hash}`;
}
