# Ms. Cici Qiao’s teaching portfolio

An elementary teaching portfolio built with Astro 5, CSS and browser JavaScript. The home page is a linen desk with five embroidered links and a taped portrait. The open book leads to a denim binder with three lessons, and the pink journal opens an album of six recommendation letters.

Hover over a desk object or focus it with Tab to see its name in Chinese, pinyin and English. The felt sea otter dives between open areas of the desk. Hover over it or use Tab for the counting prompt, or tap it to practice counting to ten. Ocean objects form each Chinese number. Three fish trace the strokes of 三, for example. Follow the shape clues, then shuffle the numbers and try from memory. The Listen button uses a local Mandarin voice when one is available. The activity also works with just the printed tone marks.

Tap the patchwork name to play a tune, or drag on the linen to draw in thread. The denim buttons control sound and motion. Sound effects start off. The desk respects reduced motion. Progress and preferences last for the browser tab.

[Live site](https://kriszhli.github.io/CC-Portfolio_in_Astro/)

## Local development

Use Node.js 20 or later. Run the following from the repository root.

```sh
npm ci
npm run dev
```

Open the URL printed by Astro, including the `/CC-Portfolio_in_Astro/` base path. Run `npm run build` and then `npm run preview` to check the static site before deployment.

## Editing the portfolio

| File | Purpose |
|---|---|
| `src/layouts/Layout.astro` | Desk materials, home link, metadata and résumé dialog |
| `src/styles/global.css` | Colors, type, common controls and focus styles |
| `src/pages/index.astro` | Placement of the portrait, name and embroidered links at each aspect ratio |
| `src/components/DeskPlay.astro`, `WordBubble.astro` | Sea otter link and vocabulary bubbles |
| `src/components/Counting.astro`, `src/scripts/counting.ts` | Number words, shape clues, review and pronunciation |
| `src/components/SeaOtter.astro`, `src/scripts/otter.ts` | Layered water, dive timing and positions that avoid the links |
| `src/components/PatchworkName.astro` | Individual cloth letters shared by the animated title and the compact header |
| `src/components/PlayControls.astro` | Pause and sound buttons shared across pages |
| `src/scripts/` | Desk reactions, otter dives, title keys, stitching, sound and confetti |
| `src/assets/play/` | Felt otter, embroidered water, ocean numerals and denim controls |
| `src/data/lessons.ts` | Lesson titles, descriptions, illustrations and document links |
| `src/components/InteractiveElement.astro` | Pixel bounds of each object in the shared transparent embroidery sheet |
| `src/components/DeskNotes.astro` | About, teaching philosophy, credentials and the lunch vote |
| `src/components/Note.astro` | Three-hole loose-leaf pages, ruling and tape for the desk notes |
| `src/components/LunchSurvey.astro` | Short bar graph activity based on the math plan |
| `src/pages/lesson-plan.astro` | PDF.js preview with keyboard tabs for `#reading`, `#math` and `#social-studies` |
| `src/pages/recommendations.astro` | Scans, excerpts and controls for `#students` and `#professional` |
| `src/assets/PNGs/` | Original portrait, Seedream artwork, résumé and redacted scans |
| `src/assets/materials/` | Linen backgrounds, embroidery sheet, patchwork name, tape, stationery, sewn button and cloth label |
| `src/assets/lessons/` | Generated fabric illustrations of the cookie jar, lunchbox and shoes |
| `public/assets/PDFs/` | Lesson PDFs with stable URLs |

The patchwork name uses a separate window for each letter, with transparent space around each complete patch. When replacing the letters, update the source bounds in `PatchworkName.astro`. Keep each lowercase i and its dot together as a single patch.

The embroidery sheet uses transparent gutters around each piece. When replacing it, update the pixel bounds in `InteractiveElement.astro`. The links use the visible dimensions of each piece and share one WebP request. The original portrait and all document scans remain separate from the generated art.

Caveat, Kalam, Nunito and PDF.js are bundled locally. Direct links to the original documents work without JavaScript. Use the arrow keys to switch lesson tabs or browse letters. Escape closes the current viewer or note.

## Deployment

A push to `main` runs [the GitHub Pages workflow](.github/workflows/deploy.yml). The workflow builds the static site and publishes `dist/`. Other branches can be reviewed without triggering a production deployment.

## Changelog

### Mobile Resume Viewer & Recommendations Page (04/15/2026)

- **Mobile resume viewer** — portrait devices get a morph animation where the resume button transitions into a letter-size (8.5:11) document; orientation-based breakpoint ensures iPads are covered.
- **Resume rendering fixes** — z-index layering, blink prevention, and person graphic sync resolved cross-device glitches on the desktop/mobile split layout.
- **Recommendations page** — 3D-stacked image carousel with a professional/student toggle and a magnifier panel for viewing recommendation letters.

### Lesson Plan Binder (04/16/2026)

- **Binder UI** — lesson-plan page styled as an interactive physical binder (spine, ring holes, and side tabs) to reinforce a school-supply theme.
- **Glass & lighting** — unified glassmorphism system across spine and tabs; reactive light blooms and spine tint shift color (pink → green → blue) based on the active lesson.
- **PDF.js pipeline** — custom canvas renderer replaces `<iframe>` embeds; pages scale to fit width at `devicePixelRatio` resolution with lazy loading per tab and debounced resize re-rendering.
- **Animations** — 3D `rotateY` page-turn on tab switch; smooth tab slide, color, and bloom transitions throughout.

### Lesson Plan & Recommendations Refinements (04/17/2026)

- **Binder page-flip fix** — corrected the 3D `rotateY` page-turn animation sequencing so pages always complete their exit before the next page enters.
- **Tab scroll reset** — switching binder tabs now scrolls the PDF viewer back to the top of the document.
- **Lesson-plan → home transition** — added a white-fade-out on the back button click to match the rest of the site's navigation feel; removed legacy custom cursor code.
- **Mobile resume viewport** — resolved remaining glitch where the PDF container could overflow the screen; CSS cascade order fixed so portrait-specific overrides reliably win over shared styles; `global.css` viewport geometry tightened.
- **Recommendations magnifier** — desktop view now has a drag-to-pan magnifying viewport that renders a zoomed-in region of the currently selected letter; hover to reveal, drag to move the focus point.
