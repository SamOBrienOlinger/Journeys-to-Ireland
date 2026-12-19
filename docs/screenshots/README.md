# Current interface screenshots

Captured on **19 December 2026** from a local GitHub Pages build of commit [`04e0948`](https://github.com/SamOBrienOlinger/Journeys-to-Ireland/commit/04e09488aa821e09b532efdad122798cfe43b12c). These show the repository source at that revision; they are not a claim about a separately deployed version.

| Image | Viewport | Page and state |
| --- | --- | --- |
| [Desktop homepage](home-desktop.png) | 1440 × 1000 | `/`, English, fresh browser context |
| [Mobile homepage](home-mobile.png) | 390 × 844 | `/`, English, fresh browser context |
| [Character journey](journey-desktop.png) | 1440 × 1000 | `/?lang=en#character-kwame`, after choosing **Walk with Kwame**; Stage 1 of 5, **Plan**; no decision selected |

Captures use Chromium, device scale factor 1 and the reduced-motion preference. Fonts and visible artwork were allowed to load. Images show the viewport, rather than the entire long page.

To refresh them after installing the project's dependencies:

```bash
npm run build:pages
npm run preview:pages -- --host 127.0.0.1 --port 4175
```

In another terminal:

```bash
node docs/screenshots/capture.mjs
```

The capture script uses Playwright's installed Chromium by default. To use a compatible system browser, set `CHROMIUM_EXECUTABLE_PATH`; use `SCREENSHOT_BASE_URL` to select another local preview URL. Review the resulting images and update this date and source revision when refreshing them.
