import assert from "node:assert/strict";
import test from "node:test";
import { languageHref, writeLanguageToUrl } from "../app/url-state.ts";

test("shared links preserve the deployment-relative path, query and fragment", () => {
  assert.equal(languageHref("../resources/?topic=arrival&q=PPS#resource-browser", "ar"), "../resources/?topic=arrival&q=PPS&lang=ar#resource-browser");
  assert.equal(languageHref("./?lang=fr#character-kwame", "en"), "./?lang=en#character-kwame");
  assert.equal(languageHref("search/", "ga"), "search/?lang=ga");
  assert.equal(languageHref("?q=work+permit", "tr"), "?q=work+permit&lang=tr");
});

test("same-page anchors and external destinations are unchanged", () => {
  for (const href of ["#route-finder", "https://www.gov.ie/en/?lang=en", "//example.org/page", "mailto:example@example.org", ""]) {
    assert.equal(languageHref(href, "ar"), href);
  }
});

test("language history updates preserve unrelated state and avoid duplicate entries", () => {
  const calls = [];
  const state = { activeTopic: "arrival" };
  const original = globalThis.window;
  globalThis.window = {
    location: { href: "https://example.org/My-New-Life-in-Ireland/resources/?q=PPS&topic=arrival#resource-browser" },
    history: {
      state,
      replaceState: (...args) => calls.push(["replace", ...args]),
      pushState: (...args) => calls.push(["push", ...args]),
    },
  };
  try {
    writeLanguageToUrl("ar");
    assert.deepEqual(calls[0], ["replace", state, "", "/My-New-Life-in-Ireland/resources/?q=PPS&topic=arrival&lang=ar#resource-browser"]);
    writeLanguageToUrl("en", "push");
    assert.equal(calls[1][0], "push");
    globalThis.window.location.href += "&lang=ar"; // A fragment is not a query parameter.
    writeLanguageToUrl("ar");
    assert.equal(calls.length, 3);
    globalThis.window.location.href = "https://example.org/?lang=ar#route-finder";
    writeLanguageToUrl("ar", "push");
    assert.equal(calls.length, 3);
  } finally {
    if (original === undefined) delete globalThis.window;
    else globalThis.window = original;
  }
});
