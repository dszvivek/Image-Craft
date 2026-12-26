---
name: ImagePlumber Studio Workbench
description: Restrained archival paper and matte darkroom workbench for 30 local browser image and PDF utilities.
colors:
  signal-vermilion: "#b83b14"
  signal-vermilion-deep: "#9e310f"
  safelight-orange: "#e05a2b"
  archival-pine: "#0f5e4b"
  ochre-brass: "#8a5008"
  blueprint-slate: "#1b4d7a"
  paper-canvas: "#f6f4ef"
  paper-tray: "#ece8df"
  paper-surface: "#ffffff"
  carbon-ink: "#161513"
  charcoal-secondary: "#47443d"
  graphite-muted: "#635f56"
  darkroom-canvas: "#111110"
  darkroom-surface: "#1c1c1a"
  ivory-ink: "#f3f1ec"
typography:
  display:
    fontFamily: "Instrument Sans, system-ui, -apple-system, sans-serif"
    fontSize: "3.4rem"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.024em"
  headline:
    fontFamily: "Instrument Sans, system-ui, -apple-system, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.024em"
  title:
    fontFamily: "Instrument Sans, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.015em"
  subhead:
    fontFamily: "Instrument Sans, system-ui, -apple-system, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Instrument Sans, system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
  mono:
    fontFamily: "IBM Plex Mono, ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    fontFeature: "'tnum' 1"
  micro:
    fontFamily: "Instrument Sans, system-ui, -apple-system, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.02em"
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  card: "14px"
  dock: "16px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "48px"
components:
  button-primary:
    backgroundColor: "{colors.signal-vermilion}"
    textColor: "{colors.paper-surface}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.signal-vermilion-deep}"
    textColor: "{colors.paper-surface}"
  button-secondary:
    backgroundColor: "{colors.paper-canvas}"
    textColor: "{colors.carbon-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
    height: "44px"
  tool-card:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.carbon-ink}"
    rounded: "{rounded.card}"
    padding: "20px"
  dropzone:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.carbon-ink}"
    rounded: "{rounded.dock}"
    padding: "24px"
  input-field:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.carbon-ink}"
    rounded: "{rounded.lg}"
    padding: "11px 15px"
    height: "44px"
---

# Design System: ImagePlumber Studio Workbench

## Overview

**Creative North Star: "The Archival Darkroom Workbench"**

ImagePlumber is built as a calm, precision instrument for local image and PDF manipulation. The visual world draws from physical prepress tables and darkroom instrumentation: warm archival paper (`#f6f4ef`) in light mode, neutral matte darkroom charcoal (`#111110`) in dark mode, crisp 1px hairlines, and a single high-contrast Signal Vermilion accent (`#b83b14`) reserved for primary actions and active states.

Because users visit to finish a concrete file task—compressing to 20 KB, removing a background, cropping a passport photo, or redacting an ID—the chrome recedes and the workbench leads. We explicitly reject generic SaaS purple-indigo gradients, gradient text, eyebrow kicker pills, pulsing status indicators, decorative dot grids, and unverified speed claims.

**Key Characteristics:**
- Warm archival paper light mode and neutral matte darkroom dark mode with zero blue/violet cast
- Border-first elevation with crisp `14px` workbench cards and `44px` ergonomic touch floors
- Restrained 4-category semantic indicators (Terracotta, Archival Pine, Ochre Brass, Blueprint Slate) without rainbow stripes
- Single UI family (`Instrument Sans`) paired strictly with tabular `IBM Plex Mono` for measurements and shortcuts

## Colors

Restrained warm neutrals carry 90% of every surface, leaving Signal Vermilion and muted studio hues to mark primary actions, category grouping, and processing states.

### Primary
- **Signal Vermilion** (`#b83b14`): Primary action buttons, focus rings, active range sliders, and link hover states in light mode (`5.9:1` contrast with white text).
- **Signal Vermilion Deep** (`#9e310f`): Hover and pressed states for primary buttons in light mode.
- **Safelight Orange** (`#e05a2b`): Primary accent and focus indicator in dark mode (`#d94f22` solid fills with white labels).

### Secondary (Category Semantic Accents)
- **Archival Pine** (`#0f5e4b` light / `#63c7ad` dark): Privacy & Docs category badges and local-processing confirmation states.
- **Ochre Brass** (`#8a5008` light / `#eab55d` dark): Creative & FX category badges and theme toggles.
- **Blueprint Slate** (`#1b4d7a` light / `#80b4e0` dark): Layout & Formats category badges and technical format tags.

### Neutral
- **Paper Canvas** (`#f6f4ef`): Base document background in light mode.
- **Paper Tray** (`#ece8df`): Recessed filter bars, tool trays, and secondary panels in light mode.
- **Paper Surface** (`#ffffff`): Elevated cards, inputs, and dropzones in light mode.
- **Carbon Ink** (`#161513`): Primary headings and active labels (`16.4:1` on Paper Canvas).
- **Charcoal Secondary** (`#47443d`) & **Graphite Muted** (`#635f56`): Body copy and supporting metadata (`>= 5.7:1` WCAG AA).
- **Darkroom Canvas** (`#111110`), **Darkroom Surface** (`#1c1c1a`), and **Ivory Ink** (`#f3f1ec`): Neutral dark-mode layers with warm contrast parity.

**The Single Accent Rule.** Reserve Signal Vermilion for primary buttons, active filters, and keyboard focus; never apply it as background wash or gradient text.

## Typography

**UI & Heading Font:** `Instrument Sans` (weights 400, 500, 600, 700, fallback `system-ui, sans-serif`) delivers clean architectural legibility for both headlines and dense tool controls without display-font noise. **Data Font:** `IBM Plex Mono` (weights 400, 500, 600) is used strictly with `tabular-nums` for pixel dimensions, file sizes, KB presets, format tags, and keyboard shortcuts.

### Hierarchy
- **Display** (`700`, `3.4rem` desktop / `1.875rem` mobile, `1.08` line-height, `-0.024em` tracking): Home hero headline only (`text-wrap: balance`).
- **Headline** (`700`, `1.75rem`, `1.2` line-height, `-0.024em` tracking): Page section headings and tool titles.
- **Title** (`600`, `0.9375rem`–`1rem`, `1.35` line-height): Tool cards, accordion buttons, and control panels.
- **Body** (`400`–`500`, `0.875rem`, `1.6` line-height, `60–70ch` max measure): Descriptions, guides, and FAQ answers (`text-wrap: pretty`).
- **Mono Data** (`500`, `0.75rem`, `tabular-nums`): Dimensions (`1200 × 800 px`), file sizes, format strings, and `⌘K` keycaps.
- **Micro** (`600`, `0.6875rem` / `11px`, `1.35` line-height): Compact keycaps, tool control badges, and preview annotations (hard legibility floor — never below `11px`).

## Layout

Content lives inside a centered `max-w-7xl` (`1280px`) shell with `16px` mobile (`px-4`), `24px` tablet (`sm:px-6`), and `32px` desktop (`lg:px-8`) horizontal gutters. Section boundaries use `48px` vertical rhythm (`py-12`) separated by `1px` hairlines (`rgba(22, 21, 19, 0.1)`). Grids scale structurally: 1 column on phones (`< 640px`), 2 columns on tablets (`640px–1023px`), and 3 or 4 columns on desktop (`>= 1024px`).

## Elevation & Depth

**The Border-Once Rule.** Declare elevation once: resting workbench cards use a single `1px solid var(--border-subtle)` hairline without stacking soft ambient shadows underneath. Shadows appear only on fine-pointer hover lifts (`0 2px 8px -2px rgba(22, 21, 19, 0.08)`) and floating overlays like the Command Palette and Mega Menu (`0 20px 44px -12px rgba(22, 21, 19, 0.16)`).

**Shadow Vocabulary:**
- `--shadow-sm` (`0 2px 8px -2px rgba(22, 21, 19, 0.08)`): Subtle pointer-hover lift on interactive tool cards.
- `--shadow-lg` (`0 20px 44px -12px rgba(22, 21, 19, 0.16)`): Floating Mega Menu and `⌘K` Command Palette overlays.

## Shapes

Every surface follows a tight mechanical radius scale: `6px` for keycaps and small tags, `8px` for buttons and filter pills, `12px` for inputs and recessed toolbars, `14px` for tool cards (`crisp-tool-card`), and `16px` for dropzone docks (`craft-dock`) and modal containers. Full borders only—no one-sided colored stripes on rounded cards.

## Components

- **Primary Button:** Solid tactile trigger for file selection and primary exports. Uses `8px` radius, `min-height: 44px`, `10px 20px` padding, Signal Vermilion (`#b83b14`) background with white label; transitions in `160ms` to `#9e310f` on hover, scales `0.98` on `:active`, and shows a `2px` offset `:focus-visible` ring.
- **Secondary Button:** Quiet counterpart for sample loading, resets, and utility controls. Uses Paper Canvas (`#f6f4ef`) fill, `1px` hairline border, `8px` radius, `min-height: 44px`, shifting to Paper Tray (`#ece8df`) on hover.
- **Tool Card (`crisp-tool-card`):** Compact workbench tile with `14px` radius, `20px` padding, `1px` subtle border, category icon box (`40×40px`, `8px` radius), title, 2-line summary, and hairline footer with mono format tags. Lifts `-2px` with `--shadow-sm` on `@media (hover: hover)` only.
- **Workbench DropZone (`craft-dock`):** Primary file-intake surface using `16px` radius and `1.5px dashed` border (`--border-strong`). Hovering shifts the border to Signal Vermilion; active drag switches to a solid Signal Vermilion border with a `4px` tinted ring (`--accent-ring`) and warm tint fill (`--accent-soft`).
- **Docked Top Bar (`workbench-bar`):** Full-width sticky `64px` header with translucent Paper Canvas (`rgba(246, 244, 239, 0.92)`), `12px` backdrop blur, bottom `1px` hairline, carbon brand mark, navigation links, `⌘K` trigger, theme toggle, and single primary CTA.
- **Input & Filter Controls (`glass-input`):** `12px` radius, `min-height: 44px`, `16px` minimum font size on mobile (`< 768px`) to prevent iOS Safari zoom, solid hairline border transitioning to Signal Vermilion with a `3px` focus ring.

## Do's and Don'ts

### Do:
- **Do** use warm Paper Canvas (`#f6f4ef`) and Darkroom Canvas (`#111110`) layers with `1px` hairlines for clear surface separation.
- **Do** enforce `min-height: 44px` on interactive buttons/inputs and exponential ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`) at `160–220ms`.
- **Do** write plain, factual copy naming exact actions (`Choose image`, `Load sample`) and honest local-processing behavior.
- **Do** reserve `IBM Plex Mono` (`tabular-nums`) for dimensions, byte sizes, format strings, and keyboard shortcuts.

### Don't:
- **Don't** introduce purple, violet, indigo, or cyan gradients, or gradient text (`bg-clip-text`).
- **Don't** add eyebrow/kicker pills above headings, pulsing status dots (`animate-pulse`), or colored stripe bars along edges of rounded boxes.
- **Don't** use bounce or elastic easing curves (`drop-bounce`) or background dot grids outside an actual measuring/canvas workspace.
- **Don't** invent speed benchmarks, server latency numbers, or unverified claims.
