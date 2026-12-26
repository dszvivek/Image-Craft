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

<!-- impeccable:design-map -->
Name: ImagePlumber Studio Workbench
Colors: primary: signal-vermilion #b83b14; secondary: archival-pine #0f5e4b; neutral: paper-canvas #f6f4ef; primary: signal-vermilion-deep #9e310f; primary: safelight-orange #e05a2b (+10 more in the sidecar)
Fonts: Instrument Sans (display, headline, title, subhead, body, micro); IBM Plex Mono (mono)
Type sizes: display 3.4rem, headline 1.75rem, title 1rem, subhead 1.125rem, body 0.875rem, mono 0.75rem, micro 0.6875rem
Spacing: xs 4px, sm 8px, md 16px, lg 24px, xl 32px, section 48px
Radius: sm 6px, md 8px, lg 12px, card 14px, dock 16px, pill 9999px
North Star: "The Archival Darkroom Workbench"
Rules:
- The Single Accent Rule. Reserve Signal Vermilion for primary buttons, active filters, and keyboard focus; never apply it as background wash or gradient text.
- The Border-Once Rule. Declare elevation once: resting workbench cards use a single `1px solid var(--border-subtle)` hairline without stacking soft ambient shadows underneath.
Don't:
- Don't introduce purple, violet, indigo, or cyan gradients, or gradient text (`bg-clip-text`).
- Don't add eyebrow/kicker pills above headings, pulsing status dots (`animate-pulse`), or colored stripe bars along edges of rounded boxes.
- Don't use bounce or elastic easing curves (`drop-bounce`) or background dot grids outside an actual measuring/canvas workspace.
- Don't invent speed benchmarks, server latency numbers, or unverified claims.
Do:
- Do use warm Paper Canvas (`#f6f4ef`) and Darkroom Canvas (`#111110`) layers with `1px` hairlines for clear surface separation.
- Do enforce `min-height: 44px` on interactive buttons/inputs and exponential ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`) at `160–220ms`.
- Do write plain, factual copy naming exact actions (`Choose image`, `Load sample`) and honest local-processing behavior.
- Do reserve `IBM Plex Mono` (`tabular-nums`) for dimensions, byte sizes, format strings, and keyboard shortcuts.
Components (7): Primary Button, Secondary Button, Tool Card (`crisp-tool-card`), Workbench DropZone (`craft-dock`), Studio Tool Card, Workbench DropZone, Search Input
Full: .impeccable/design-full.md (read a section when you need its detail)
