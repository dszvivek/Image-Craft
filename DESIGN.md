# Design System — ImagePlumber Studio Workbench

## Visual Direction

**ImagePlumber** adopts a restrained **Archival Paper & Darkroom Workbench** aesthetic calibrated for **Operate** mode (task-first utility software) with a clean, direct **Persuade** opening on the home page.

- **Light mode (Archival Paper):** Warm stone-paper canvas (`#F6F4EF`), crisp white workbench panels (`#FFFFFF`), recessed warm-neutral control trays (`#ECE8DF`), and carbon ink (`#161513`).
- **Dark mode (Matte Darkroom):** Neutral matte charcoal (`#111110`), elevated tool surfaces (`#1C1C1A`), recessed trays (`#181816`), and warm ivory ink (`#F3F1EC`).
- **Signature Accent (Signal Vermilion):** `#B83B14` in light mode (`5.9:1` with white text) and `#E05A2B` / `#F47A4F` in dark mode—inspired by physical camera instrumentation and darkroom safelights. Used intentionally for primary CTAs, active filters, and focus rings—never as decorative glow or gradient text.

## Category Spectrum (Restrained, Non-Neon)

All four tool groups use muted, high-contrast semantic hues with full borders (no rainbow top bars or gradient fills):

| Group | Light Ink / Surface / Border | Dark Ink / Surface / Border |
| :--- | :--- | :--- |
| **Photo & AI** | `#A83512` / `#FDF2EE` / `#F0CEC2` | `#F59471` / `#2B1B15` / `#593527` |
| **Privacy & Docs** | `#0F5E4B` / `#EEF7F4` / `#BDDED4` | `#63C7AD` / `#142621` / `#264D43` |
| **Creative & FX** | `#8A5008` / `#FDF6E8` / `#ECD5A9` | `#EAB55D` / `#282012` / `#52401E` |
| **Layout & Formats** | `#1B4D7A` / `#EFF5FA` / `#C2D7EA` | `#80B4E0` / `#15222E` / `#2A455E` |

## Typography

- **UI & Headings:** `Instrument Sans` (400, 500, 600, 700), system-ui fallback. Clean optical tracking (`-0.025em` on display/section headings), `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs.
- **Data & Technical Values:** `IBM Plex Mono` (400, 500, 600) with `font-variant-numeric: tabular-nums`, reserved strictly for file sizes, pixel dimensions, KB targets, format extensions, and keyboard shortcuts (`⌘K`).

## Surface, Elevation & Motion Rules

1. **Declare elevation once:** Cards use a `1px solid var(--border-subtle)` hairline border with `12px`–`14px` radius at rest; no stacked wide drop shadows under 1px borders. Shadows are reserved for hover lift on fine pointers and floating overlays/dialogs.
2. **Zero AI-slop tells:** No gradient text, no purple/violet/cyan gradients, no one-sided colored accent bars on rounded boxes, no eyebrow/kicker pills above headings, no decorative pulsing status dots, no background dot grids outside an actual canvas workspace.
3. **Motion:** Exponential ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`) at `160–220ms` for interactive state transitions only. No bounce/elastic easing. Respects `prefers-reduced-motion: reduce`.
4. **Copywriting:** Plain B2 English, concrete verbs on buttons (`Choose image`, `Load sample`, `Open`), honest local-processing facts, zero invented timings or marketing slogans.
