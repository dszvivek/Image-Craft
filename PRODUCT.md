# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

*(Inferred from codebase)* Everyday users, students/job applicants preparing strict KB-sized exam or visa photos, designers/photographers handling quick image edits, and privacy-conscious individuals processing sensitive IDs, contracts, or bank statements who do not want files uploaded to remote servers.

## Product Purpose

ImagePlumber provides 30 free browser-based image and PDF utilities (compression, AI background removal, cropping, redaction, format conversion, OCR, EXIF stripping, PDF signing, creative effects, and layout generators) that execute locally in browser memory with zero file uploads.

## Positioning

All 30 tools run 100% client-side using HTML5 Canvas, WebAssembly, Tesseract.js, and ONNX/Transformers.js inside browser Web Workers—files never leave the user's device, work offline once loaded, and carry no upload limits, watermarks, or account walls.

## Operating Context

*(Inferred from codebase)* Task-driven utility sessions across desktop, tablet, and mobile browsers (Chrome, Safari, Firefox, Edge), including quick drag-and-drop or clipboard paste (`Ctrl+V` / `⌘V`) workflows, strict form upload workflows (20 KB / 50 KB / 100 KB / 2×2 passport), and multilingual usage (`en`, `es`, `pt`, `hi`, `fr`, `de`).

## Capabilities and Constraints

- 30 client-side tools across 4 workflow groups: Photo & AI, Privacy & Docs, Creative & FX, and Layout & Formats.
- React 19 + Vite + TypeScript + Tailwind CSS v4 SPA with prerendered static SEO routes (`scripts/prerender.js`) and 6-language route localization.
- Light and dark theme persistence via `localStorage` (`theme` key + `.dark` root class).
- Must preserve all existing localized routes, SEO structured data, AdSense slot scaffolding, and client-side tool logic without regressions.
- Never fabricate speed benchmarks, server timings, testimonials, or unverified claims.

## Brand Commitments

- Product name: **ImagePlumber** (repository workspace `Image Craft`).
- Open-source MIT License (`github.com/dszvivek/Image-Craft`).
- Voice: Plain, factual, direct B2 English—describe what a tool does and where files stay without marketing hype.

## Evidence on Hand

- 30 working tool pages under `src/pages/` and shared utilities under `src/utils/` and `src/workers/`.
- 6 localized translation packs under `src/locales/` and `src/utils/i18n.ts`.
- Interactive canvas demos (`src/components/DemoPreview.tsx`) and static guide playbooks (`src/data/guides.ts`).
- No customer testimonials, user counts, or lab benchmark timings on hand—do not invent them.

## Product Principles

1. **Task first, chrome second:** Users arrive to process a file; the dropzone and tool controls must be immediately clear and reachable within seconds.
2. **Honest local privacy:** State plainly that processing happens on-device without over-claiming unmeasured timings.
3. **Consistent workbench controls:** Buttons, borders, states, and focus affordances behave predictably across all 30 tools.
4. **Accessible across devices:** Readable contrast, 44px+ touch targets, keyboard navigation (`⌘K`, Escape, focus rings), and reduced-motion support.

## Accessibility & Inclusion

- Target WCAG 2.2 AA contrast (`>= 4.5:1` body text, `>= 3:1` UI/large text), visible `:focus-visible` outlines, `min-height: 44px` touch targets, `>= 16px` mobile inputs to prevent iOS zoom, and `@media (prefers-reduced-motion: reduce)` compliance.
