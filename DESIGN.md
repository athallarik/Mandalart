# DESIGN — Mandalart

Mode: **Operate** on every screen. The world lends type, palette, density and one signature move; layout, navigation and controls stay standard web patterns.

## World: *Ai-zome notebook*

Japanese study-notebook and indigo-dye (ai-zome) craft — the method's origin — translated into a calm working tool.

- **Ground:** warm paper (`--paper`), not white. Surfaces sit on it like cards of a slightly lighter stock.
- **Ink:** warm sumi black for text; muted ink for secondary text (never plain gray).
- **Indigo (ai):** the only data colour. Consistency is shown as *how deep the dye has set* — five steps from unset paper to kon (deep indigo). Primary actions use kon.
- **Shu (vermilion):** reserved for one meaning: **"done today"** — the hanko stamp on a completed day, the streak flame. Never decoration, never errors.

## Signature move — *the dye grid*

The 9×9 Mandalart is the home screen and the brand. Each cell's fill is its indigo level; the 3×3 blocks are separated by a thicker rule like a notebook's major grid. When today's target is reached, a small vermilion hanko mark appears in that cell. Zooming into an aspect on phones is a shared-layout transition from the block's own position.

## Type

- UI: **Zen Kaku Gothic New** (400/500/700), one family for labels, buttons, data. Tabular numerals for all numbers.
- Display: **Zen Old Mincho** 600 — *only* the goal title and period-summary headline.
- Scale (rem): 0.75 / 0.875 / 1 / 1.125 / 1.375 / 1.75 / 2.25. Ratio ≈1.2. Body 1rem, line-height 1.5. Inputs ≥16px.

## Colour tokens

See `src/design/tokens.css` (light + dark via `prefers-color-scheme`). Components reference semantic tokens only.

| Role | Light | Dark |
|---|---|---|
| paper (ground) | #F6F2EA | #14161B |
| surface | #FFFDF8 | #1B1E25 |
| rule (border) | #E3DCCD | #2C3039 |
| ink | #1F1C18 | #ECE6DA |
| ink-muted | #5C564C | #A9A396 |
| kon (primary) | #23407D | #8EA8E6 |
| shu (done today) | #C4412A | #EC6C52 |
| level-0…4 | #EEE8DC · #DDE4EF · #AFBFDA · #526EA4 · #23407D | #1F232B · #233150 · #2E4778 · #3F5C9A · #8EA8E6 |

Text on level-4 uses `--on-level-strong`, on level-3 `--on-level-3` (light text in light theme, ink in dark), on 0–2 ink. All pairs ≥4.5:1.

## Shape, depth, motion

- Radius 10px for controls, 14px for panels; grid cells 6px.
- Depth by tone (paper vs surface) and a 1px rule; one soft offset shadow (`0 1px 2px, 0 8px 24px -12px`) for floating elements only (FAB, sheets, popovers).
- Motion 150–250ms, ease-out `cubic-bezier(0.22, 1, 0.36, 1)`. Authored moments: grid zoom (phone) and the hanko stamp. Everything else is state feedback. Respect `prefers-reduced-motion` (cross-fade only).

## Hard rules (anti-slop)

No purple/blue gradients, no gradient text, no glassmorphism, no emoji icons (Lucide only, 1.75 stroke), no same-size icon-card grids, no eyebrow labels above headings, no hero metrics, no side-stripe callouts, no red for missed days, no modal where an inline control works, no Inter/system display voice.

## v2 — World replaced: Swiss poster (chosen by the user, replaces Ai-zome)

Everything above about indigo/vermilion and Zen fonts is superseded.

- **Type:** Archivo Variable only. `.display` (wdth 112, 800, -0.035em) for goal and page titles; `.numeral` (wdth 125, 800, tabular) for every count and percentage; `.label` (11px, 600, +0.08em, uppercase) for metadata.
- **Palette:** off-white paper #F3F2EE / ink #111, hairline rules #D9D6CE; dark: #0F0F0F / #EEECE7. One signal red (#CC2A15 light, #FF4B31 dark) only for: the goal cell, "done today" squares, the daily CTA, streak.
- **Consistency** = ink density (levels 1–4 from pale grey to solid ink). Aspects are numbered 01–08, not coloured.
- **Shape:** square corners everywhere (2px on controls), no cards: sections are opened by a 2px ink rule and a label; lists are divided by hairlines.
- **Signature move:** the Mandalart set like a Swiss poster grid — 1px rules between cells, a 2px ink frame around the core block, the goal as the one red block, big numerals in aspect cells, empty aspect blocks showing only their large outline number.
- **Motion:** unchanged (grid entrance wave, today squares fill, tab indicator bar, red stamp + haptic).

### v2.1 — whole-app consistency pass
- `Section` component (2px ink rule + label) replaces every boxed card: detail stats/chart, period summary, settings, archive.
- Segmented = ink-outlined, active filled ink; inputs 48px, ink border on focus; labels are `.label`.
- Chart: ink stepped target line, red squares = reached, hollow ink squares = below target.
- Archive list = numbered rows; empty states show a large outline numeral.
- Wizard: red step numeral, ink/red progress hairlines, step content slides in (200ms).
- Touch: every control ≥44px on phones (audited at 320px, no horizontal overflow); buttons step up 1px on hover, scale 0.97 on press.
- Dev review harness: `app-harness.html` renders the real routes with seeded data (`npm run dev`, then `/app-harness.html?path=/catat`).
