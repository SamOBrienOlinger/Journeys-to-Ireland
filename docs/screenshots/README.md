# Live interface walkthrough

Captured directly from **[journeystoireland.socialfabricsoftware.com](https://journeystoireland.socialfabricsoftware.com/)** on **19 December 2026**. These images document the live interface and the fictional learning flow on that date. They do not assert that the deployed site matches a particular repository commit.

| Image | Viewport | Live page and state |
| --- | --- | --- |
| [Desktop homepage](home-desktop.png) | 1440 × 1000 | [`/?lang=en`](https://journeystoireland.socialfabricsoftware.com/?lang=en); fresh browser context |
| [Homepage hero](home-hero.png) | 1440 × 1000; output 1440 × 780 | Same live homepage; bounded capture from `(0, 0)` to the hero's actual bottom at `y = 780`, keeping the complete navigation, heading, scene and search; excludes the next section. Captured at 13:34:50 UTC on 19 December 2026. |
| [Mobile homepage](home-mobile.png) | 390 × 844 | Same homepage on a phone-sized viewport |
| [Character grid](character-grid.png) | 1440 × 1000 | Homepage, **Grid** selected, all twelve fictional journeys available; first three cards and the next row appear in the viewport |
| [Character journey](journey-desktop.png) | 1440 × 1000 | [`/?lang=en#character-kwame`](https://journeystoireland.socialfabricsoftware.com/?lang=en#character-kwame), after **Walk with Kwame**; Stage 1 of 5, **Plan**; no decision selected |
| [Checked decision](decision-feedback.png) | 1440 × 1000 | Kwame's Plan stage after checking the answer to verify the occupation, pay, contract and employer; consequences, next step and alternate-choice disclosure |
| [Journey journal](journey-journal.png) | 1440 × 1000 | [`/?lang=en#learning-journal`](https://journeystoireland.socialfabricsoftware.com/?lang=en#learning-journal), completed Kwame journey and saved example reflection expanded |
| [Information Hub](information-hub.png) | 1440 × 1000 | [`/resources/?lang=en&topic=work#resource-browser`](https://journeystoireland.socialfabricsoftware.com/resources/?lang=en&topic=work#resource-browser), Work topic selected; seven resource cards |
| [Search results](search-results.png) | 1440 × 1000 | [`/search/?lang=en&q=PPS+number`](https://journeystoireland.socialfabricsoftware.com/search/?lang=en&q=PPS+number), eight results across site content |
| [Mobile reading tools](reading-tools.png) | 390 × 844 | Kwame's Plan stage, **Reading and learning options** expanded; reading mode, guidance choice and useful words. This capture device has no speech voice, so the interface displays its audio availability message and **Check voices again**. |

The journal example is fictional: “Example reflection: I will check official guidance before making decisions.” It was entered through the live interface in an isolated browser context and saved only in that context's local browser storage. The script makes no contact-form submissions or account changes.

Captures use Chromium 156, device scale factor 1 and the reduced-motion preference. Fonts and visible artwork were allowed to load. Every image was visually reviewed. Images show the viewport, rather than the entire long page; `home-hero.png` is clipped directly during browser capture to the live hero's DOM bounds, with no top or side crop and no raster editing. Exact capture URLs, viewport sizes, clip bounds, browser version and UTC time are recorded in [capture-metadata.json](capture-metadata.json).

To refresh them after installing the project's dependencies and Playwright's Chromium:

```bash
node docs/screenshots/capture.mjs
```

The default target is the public live site. To use a compatible system browser, set `CHROMIUM_EXECUTABLE_PATH`; use `SCREENSHOT_BASE_URL` to select another target explicitly. The capture script starts a fresh browser context, follows the fictional Kwame learning journey, saves an example reflection locally, and closes the context. Review the resulting images and update this document when refreshing them.
