# MindMate Frontend Design System

Calm, warm, low-noise visual system built for a mental-health screening and care platform used primarily on phones in Pakistan.

## Palette (WCAG AA+ verified)

| Token | Hex | Role |
|---|---|---|
| `--ground` | `#f7f4ee` | Warm linen page background (gentle at night) |
| `--surface` | `#fdfcf9` | Primary card and form surface (single 1px hairline border) |
| `--surface-sunk` | `#efeae1` | Recessed navigation rail, table header, subtle chips |
| `--ink` | `#1c231f` | Primary text (> 14:1 on `--surface`) |
| `--ink-2` | `#49524d` | Secondary prose (> 7.5:1) |
| `--ink-3` | `#5b655f` | Captions, placeholders, metadata (> 5.2:1) |
| `--sage` | `#1f5143` | Primary brand accent — calm botanical eucalyptus |
| `--amber` | `#824d0c` | Pending approval, consent notices, rate-limit warnings |
| `--crisis` | `#8c2222` | Strictly reserved for Crisis / Risk Hold safety paths |
| `--slate` | `#264d73` | Neutral informational / planned V2-V3 markers |

## Typography

- **Display headings:** `Source Serif 4` (500/600, tight `-0.02em` tracking, warm editorial authority)
- **Body, controls, chat, tables:** `Plus Jakarta Sans` (400/500/600/700, 16px base, `1.55` line height)
- **Identifiers & clinical metadata:** `JetBrains Mono` (only for session refs, DSM criterion IDs, rule IDs, SHA digests, audit actor IDs)
- Self-hosted via `@fontsource/*` (zero external font CDN dependency).

## Layout & Craft Rules

- Mobile-first (`390px` baseline), centered max-width desktop container (`1200px`), `overflow-x: clip`.
- Logical CSS properties everywhere (`ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`, `text-start`) so RTL mirrors cleanly.
- Minimum `44px` touch targets on buttons, inputs, and mobile nav items.
- Flat 1px hairline borders — no nested card-inside-card clutter, no thick colored side-stripe alerts, no eyebrows/tracked-caps labels, no emoji icons (`lucide-react` strokes only).
- `prefers-reduced-motion: reduce` honored globally; focus rings appear instantly on `:focus-visible`.
- Dates/times formatted in `Asia/Karachi` (`PKT`), currency in `PKR`.

