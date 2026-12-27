# Editorial illustration collections

The project uses a warm, textured painterly editorial style to support understanding, humanisation and reflection. These fictional illustrations are not documentary photographs, evidence of eligibility or a representation of an actual service location. The adjacent translated content is authoritative for the learning experience; official sources remain authoritative for real-world decisions.

## People — individual lives and identities

**Existing collection:** the twelve fictional character portraits in `characters/` (WebP with JPEG fallbacks). Use the same portrait consistently in character selection, the journey, journal/comparison and published explanations. Avoid assigning stereotypical features, emotions, occupations or outcomes by national origin or protected characteristics. Never present portraits as real people.

**Expansion briefs:** situational portraits and small interactions showing people as workers, students, parents, neighbours and service users, with varied ages, disabilities and social backgrounds. Keep each named character visually consistent; do not generate variants unless needed by a specific narrative.

## Places — orientation, context and reflection

| Asset | Purpose and placement |
| --- | --- |
| `ireland-rural-dublin-hero.webp` | Landing-page identity and orientation; retain established responsive treatment |
| `recovered/oconnell-street.webp` | All information, above the Information Hub results |
| `recovered/hapenny-bridge.webp` | Journey completion, after the educational recap; a transition metaphor, never a successful immigration outcome |
| `recovered/cork-river-lee.webp` | Daily life, above the Information Hub results |
| `recovered/irish-village.webp` | Reserved for a future, specific community or regional resource; not a generic filler image |

**Expansion briefs:** urban and regional towns, local streets and public spaces, community centres, libraries and neighbourhoods. Show Ireland beyond Dublin; include ordinary weather, realistic buildings and inclusive public spaces. Check recognizable settings for accuracy; avoid presenting fictional locations as official service buildings.

## Experiences — situations and decisions

| Asset | Purpose and placement |
| --- | --- |
| `chapters/plan.webp` | Planning, checking information or gathering evidence when appropriate |
| `chapters/prepare.webp` | Preparing for a conventional relocation |
| `chapters/travel.webp` | A conventional departure or border journey only |
| `chapters/arrive.webp` | Ordinary arrival orientation |
| `dublin-bus.webp` | Reserved for directly relevant transport content, not proof of accessibility or a specific service |

The former community-courtyard illustration has been removed. The route-aware registry deliberately leaves stages without artwork when there is no suitable asset. No generic airport artwork is shown for an in-country move, a housing discrimination scenario or a domestic-abuse safety scenario.

**Prioritised expansion briefs** (not yet commissioned or generated):

1. Accessible reception accommodation and navigating health, education and services — Adama. Show practical access needs without implying that all accommodation is accessible.
2. Workplace equality and housing enquiries — Elena. Show ordinary work/housing settings, not stereotypical harassment scenes or an assured resolution.
3. Private communication and independent specialist support — Leila. Restrained, non-graphic, trauma-informed surroundings without exposing identifying details or implying one prescribed safe action.
4. Employment, study, health, housing, transport and community participation — reusable editorial situations paired with relevant narrative or practical guidance.

## Information Hub topic illustrations

The moving guide sits directly below the page header. Each topic has one illustration between the filters and the resource grid. Searching within a topic leaves that illustration in place. The topic heading and count are translated. Individual resource cards share the same icon and text layout.

| Topic | Scene | File |
| --- | --- | --- |
| All information | O’Connell Street | `recovered/oconnell-street.webp` |
| Planning and arrival | A bag at an Irish bus stop | `chapters/arrive.webp` |
| Immigration | A folder and travel booklet on a desk | `topics/immigration.webp` |
| Protection | A private space for a conversation | `topics/protection.webp` |
| Work | Two café colleagues | `topics/work.webp` |
| Study | Students in a college library | `topics/study.webp` |
| Daily life | A walk along the River Lee in Cork | `recovered/cork-river-lee.webp` |
| Family | Three generations walking together | `topics/family.webp` |
| Rights and advice | A visitor and an adviser reviewing papers | `topics/rights.webp` |

The six new scenes in `topics/` are fictional illustrations generated with OpenAI image generation using the site's existing artwork as a visual reference. Each was exported as a 640 × 360 WebP. The buildings and people are illustrative. No official service, document, decision or outcome is depicted. The topic mapping lives in `app/illustrations.ts`.

## Usage and acceptance criteria

- Keep repeated cards consistent. Each character has a portrait. Each resource has a topic icon. Place a shared illustration in the section it introduces so a single resource never looks like a featured recommendation.
- Start from the adjacent text and learning goal; choose art only when it supports orientation, humanisation, contextualisation, explanation or reflection.
- One purposeful illustration is preferable to a stacked gallery. Keep search, filters, source links and decision controls prominent; use no generic illustration on evidence-only or utility screens.
- Avoid clues to a correct choice, stereotypes, guaranteed outcomes, false documentary claims, misleading service locations and unnecessarily distressing imagery.
- Keep the established ivory, burgundy, teal/sage and ochre palette, natural proportions and calm editorial composition. Avoid in-image text, logos and invented documents. Ensure important visual content survives intended crops; retain natural aspect ratios for editorial images.
- Use same-origin optimized WebP, explicit dimensions, descriptive alternative text if meaning is not conveyed by adjacent copy, and empty alt text for redundant decorative art. Lazy-load below-fold illustrations; preserve the hero priority and eager current-stage art. Check RTL, enlarged text, narrow screens and the keyboard path.
- Register assets in `app/illustrations.ts`; record the intended context, review the actual illustration, and update relevant Playwright coverage when adding or moving an image. Do not display reserved assets until the corresponding content exists.

Artwork generation metadata and historical prompts are maintained in the collection-specific README files. The existing physical paths are preserved to avoid deployment churn.
