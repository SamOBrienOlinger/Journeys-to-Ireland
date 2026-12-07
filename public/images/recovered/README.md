# Recovered artwork (17 November 2026)

The original rural Ireland and Dublin homepage hero and responsive layout are restored. All five recovered everyday-life illustrations, including the approved Dublin Bus artwork from commit `f826091`, are placed below the practical-information topic links, rather than altering the five established journey chapters.

| File | Recovered illustration |
| --- | --- |
| `../dublin-bus.webp` | Quiet Ride on the Dublin Bus |
| `oconnell-street.webp` | Weekday Footsteps on O’Connell Street |
| `hapenny-bridge.webp` | Crossing Dublin’s Ha’penny Bridge |
| `cork-river-lee.webp` | Afternoon Along Cork’s River Lee |
| `irish-village.webp` | Rain-Cleared Irish Village Street |

The four supplementary assets are exported at 1200 × 675 pixels from the recovered 1672 × 941 PNG originals. The approved bus asset is 1200 × 800. The supplementary illustrations are lazy-loaded, are decorative (empty alt text) and are displayed at their natural aspect ratios, with no text overlays or forced crop. The bus is also lazy-loaded as a supplementary illustration at its original 3:2 aspect ratio, with reserved dimensions. The original hero uses the established desktop background and responsive mobile image. The established journey chapter and character assets are unchanged.

Run `npm run test:browser` to exercise the new asset and responsive checks in Chromium, Firefox and WebKit along with existing tests. The asset checks must pass before merging: missing or misidentified assets must not be published.
