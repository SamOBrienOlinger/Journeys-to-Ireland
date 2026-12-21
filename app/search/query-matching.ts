/** Shared browser-local matching for site search and the information filters. */
export function normaliseSearch(value: string): string {
  return value.normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[\u200c\u200d]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Search aliases improve discovery; they never merge different permissions. */
export function canonicalSearch(value: string): string {
  return normaliseSearch(value)
    .replace(/\bpersonal public services? numbers?\b/g, "pps")
    .replace(/\bpps numbers?\b/g, "pps")
    .replace(/\bppsn\b/g, "pps")
    .replace(/\birish residence permits?\b/g, "irp")
    .replace(/\birp cards?\b/g, "irp")
    .replace(/\b(?:work|employment) permits?\b/g, "employment permit")
    .replace(/\basylum\b/g, "international protection")
    .replace(/\blabor market\b/g, "labour market")
    .replace(/\bhealth care\b/g, "healthcare")
    .replace(/\b(?:register|registering|registered)\b/g, "registration");
}

// Remove question scaffolding only from queries, never from indexed content.
// Other languages keep their meaningful words and Unicode matching unchanged.
const questionWords = new Set([
  "a", "an", "the", "how", "what", "where", "when", "why", "who", "do", "does", "did",
  "can", "could", "would", "should", "i", "me", "my", "we", "our", "you", "your",
  "to", "of", "for", "in", "on", "at", "as", "is", "are", "am", "be", "been",
  "have", "has", "had", "get", "getting", "find", "need", "please", "tell", "about",
  "apply", "applying",
]);

export function searchTerms(query: string): string[] {
  return [...new Set(canonicalSearch(query).split(/\s+/u)
    .filter((term) => term && !questionWords.has(term)))];
}

/** Empty queries leave a filtered list intact; meaningful terms must all match. */
export function matchesSearchQuery(query: string, text: string | readonly string[]): boolean {
  const terms = searchTerms(query);
  if (!terms.length) return true;
  const searchable = canonicalSearch(typeof text === "string" ? text : text.join(" "));
  return terms.every((term) => searchable.includes(term));
}

/** Rank titles before descriptions and body mentions, using the same aliases. */
export function searchMatchScore(query: string, fields: { title: string; summary?: string; text?: string }): number | null {
  const terms = searchTerms(query);
  if (!terms.length) return null;
  const title = canonicalSearch(fields.title);
  const summary = canonicalSearch(fields.summary ?? "");
  const body = canonicalSearch(fields.text ?? "");
  if (!terms.every((term) => title.includes(term) || summary.includes(term) || body.includes(term))) return null;
  const phrase = terms.join(" ");
  let score = title === phrase ? 80 : title.startsWith(phrase) ? 70 : title.includes(phrase) ? 45 : 0;
  if (summary.includes(phrase)) score += 15;
  for (const term of terms) {
    if (title.includes(term)) score += 12;
    if (summary.includes(term)) score += 4;
    if (body.includes(term)) score += 1;
  }
  return score;
}
