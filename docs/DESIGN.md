# DESIGN — Mandalart

Mode: **Operate** on every screen. Layout, navigation and controls stay standard web patterns; the world lends palette, type and one signature move.

## World: *Kalender Terakota*

A paper wall-calendar on a wooden desk. Warm and calm, never dark.

| Token | Value | Use |
|---|---|---|
| `--paper` | `#F3EDE2` | page ground |
| `--surface` | `#FFFCF6` | cards |
| `--ink` / `--ink-muted` | `#2B2620` / `#6E655A` | text |
| `--rule` | `#E2D8C7` | card borders, dividers |
| `--kon` (terracotta) | `#B4502C` | goal, primary buttons, the daily CTA, aspect numbers |
| `--done` (sage) | `#5F7F5B` | achieved today, streaks |
| `--level-0..4` | `#EEE6D7 → #4F6E4B` | consistency, light to deep sage |

Why these: terracotta (warm) and sage (cool) are both earth tones of similar strength, so they contrast without fighting. Terracotta means *act*; sage means *done*.

## Type

- **Instrument Sans** (variable) for everything readable.
- **Anton** for numerals only (`.numeral`): tallies, percentages, dates, aspect numbers. Like the big date on a tear-off calendar.
- Labels: 11px, 600, uppercase, `0.1em` tracking (`.label`).

## Shape

- Cards: 12px radius, 1px `--rule` border, soft shadow (`.card`). Controls: 8px radius, 44px tall.
- Calendar-sheet header (`.sheet-head`): a dark or terracotta strip on top of a card, used for "Lembar hari ini" and archive periods.

## Signature move — *the sage grid*

The 9×9 Mandalart is home and brand. Each 3×3 block is a card; cells are rounded tiles filled by consistency level. The core block has a 2px ink border with the goal in terracotta. A cell reached today gets a sage ring and a small sage seal.

## Navigation

- Tabs: **Catat · Grid · Arsip**. Catat is the landing page (`/` redirects to `/catat`); the grid lives at `/grid`.
- Account lives behind the avatar (top right): Akun & pengaturan, Maskot mode, Keluar.
- Header shows today's date and **"Hari ke N"** of the active period. Phones: 3-tab bottom bar, avatar in the header.

## Catat: the period map

- A GitHub-style map of the whole period, from the start date to the end date. Days before the start are never drawn, so a new Mandalart has no "Kemarin".
- Cell colour = share of the day's sheet achieved (5 steps). Future days are outlined only. Today has a terracotta ring, the open day an ink ring.
- Only the last 7 days (and never before day 1) are clickable; they carry a small terracotta dot. Older days explain themselves on hover: "Hari ke 23 · 12 Des · 12/18 tercapai".
- Periods up to 14 weeks get big, numbered cells. On phones the map scrolls and starts at this week.
- Below the map: "Hari ke N · 3 hari lalu" with ‹ › and "Kembali ke hari ini".

## Tunas (mascot)

An original terracotta pot with a sage sprout. Lives on **Catat** (bottom-right card) and grows on the grid sidebar.

- Moments, biggest wins: lembar penuh (12/12, the only confetti) > naik target (flower) > beruntun 3/7/14/30 (new leaf, once per period) > aspek penuh > balik setelah bolong ≥2 hari > 1 aksi (max once per 10 minutes).
- Lines are picked at random from 5–7 per moment and never repeat back to back.
- Akun → Maskot: **Aktif / Kalem** (no motion) **/ Mati**. Reduced-motion users get Kalem motion automatically.
- Motion is transform-only and stays under ~1s per loop; cards pause their timer while hovered.

## Motion

`--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`. Press = `scale(0.97)`. Grid cells enter once with a short non-uniform stagger. Nothing animates on keyboard-driven repeats.
