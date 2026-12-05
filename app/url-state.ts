import type { Language } from "./i18n";

/** Keep internal destinations relative to either deployment's base directory. */
export function languageHref(href: string, language: Language): string {
  if (!href || href.startsWith("#") || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return href;
  const hashAt = href.indexOf("#");
  const hash = hashAt < 0 ? "" : href.slice(hashAt);
  const destination = hashAt < 0 ? href : href.slice(0, hashAt);
  const queryAt = destination.indexOf("?");
  const path = queryAt < 0 ? destination : destination.slice(0, queryAt);
  const params = new URLSearchParams(queryAt < 0 ? "" : destination.slice(queryAt + 1));
  params.set("lang", language);
  return `${path}?${params.toString()}${hash}`;
}

/** Mutate only language, preserving query, fragment and the current history state. */
export function writeLanguageToUrl(language: Language, method: "push" | "replace" = "replace") {
  const url = new URL(window.location.href);
  if (url.searchParams.get("lang") === language) return;
  url.searchParams.set("lang", language);
  window.history[method === "push" ? "pushState" : "replaceState"](
    window.history.state, "", `${url.pathname}${url.search}${url.hash}`,
  );
}
