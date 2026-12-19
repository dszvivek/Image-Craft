# ImagePlumber — Free Privacy-First Local Image & PDF Tools Suite

ImagePlumber is a fast, responsive, 100% client-side web application offering **30 browser-based image and PDF utilities** plus step-by-step privacy guides in 6 languages (`en`, `es`, `pt`, `hi`, `fr`, `de`). Every transformation, target-KB compression, OCR scan, PDF signature, and AI background removal runs **entirely inside your browser memory** via WebAssembly (WASM), Web Workers, and ONNX Runtime Web. Your files never leave your device.

**Quick Links:** [Live App](https://imageplumber.com) · [Compress to 20KB](https://imageplumber.com/compress-image-to-20kb) · [Compress to 50KB](https://imageplumber.com/compress-image-to-50kb) · [AI Background Remover](https://imageplumber.com/background-remover) · [Offline PDF Signer](https://imageplumber.com/sign-pdf) · [Bank Statement to CSV](https://imageplumber.com/bank-statement-analyzer) · [EXIF Stripper](https://imageplumber.com/metadata-stripper) · [Guides](https://imageplumber.com/guides) · [LLMs Index](https://imageplumber.com/llms.txt) · [MIT License](LICENSE)

---

## Core Privacy, Optimization & Document Tools

- **[Smart Image Compressor](https://imageplumber.com/image-compressor)** — Compress JPEG, PNG, and WebP locally with quality controls and interactive before/after comparison.
- **[Compress Image to 20KB](https://imageplumber.com/compress-image-to-20kb)** / **[50KB](https://imageplumber.com/compress-image-to-50kb)** / **[100KB](https://imageplumber.com/compress-image-to-100kb)** — True binary-search quality optimization (with gentle dimension step-down only when needed) for strict exam, visa, and government portal limits.
- **[AI Background Remover](https://imageplumber.com/background-remover)** — Dual on-device neural engines (`MODNet` Turbo Fast & `RMBG-1.4` Studio HD) running inside Web Workers for full-resolution transparent PNG cutouts with zero uploads.
- **[Electronic PDF Signer](https://imageplumber.com/sign-pdf)** — Draw, type, or upload signatures and place them across multi-page PDF contracts offline.
- **[Bank Statement Analyzer](https://imageplumber.com/bank-statement-analyzer)** — Parse bank and credit card statement PDFs into structured CSV/Excel ledgers locally in browser RAM.
- **[OCR Text Extractor](https://imageplumber.com/ocr-text-extractor)** — Multi-language optical character recognition powered by Tesseract.js WebAssembly.
- **[Batch Image & PDF Converter](https://imageplumber.com/batch-converter)** — Bulk convert between PNG, JPG, and WebP (`png-to-jpg`, `jpg-to-png`, `webp-to-jpg`, `webp-to-png`) or merge images into a single ordered PDF/ZIP.
- **[EXIF Metadata Stripper](https://imageplumber.com/metadata-stripper)** — Inspect and permanently wipe hidden GPS coordinates, timestamps, and camera metadata before sharing.
- **[Image Redactor & Face Blur](https://imageplumber.com/redact-image)** — Permanently censor faces, IDs, credit cards, and license plates with blackout bars, Gaussian blur, or pixelation.
- **[Image Steganography](https://imageplumber.com/image-steganography)** — Hide and decode password-encrypted messages inside PNG least-significant bits.

## Editing, Social Layout & Creative Tools

- **Editing & Framing:** [Image Cropper](https://imageplumber.com/crop-image) · [Passport Photo Cropper (2×2 in)](https://imageplumber.com/passport-photo-cropper) · [Image Rotator](https://imageplumber.com/rotate-image) · [Border Expander](https://imageplumber.com/add-border-to-image) · [Image Adjuster](https://imageplumber.com/adjust-image) · [Photo Filters & Duotone](https://imageplumber.com/photo-filters) · [Color Inverter & B&W](https://imageplumber.com/invert-colors) · [Aspect Ratio Resizer](https://imageplumber.com/aspect-resizer)
- **Social & Design:** [Photo Collage Maker](https://imageplumber.com/collage-maker) · [Instagram Grid Splitter](https://imageplumber.com/instagram-grid-splitter) · [Instagram Panorama Splitter](https://imageplumber.com/instagram-panorama-splitter) · [Side-by-Side Compare](https://imageplumber.com/side-by-side-image) · [Watermark Overlay](https://imageplumber.com/watermark-overlay) · [Color Palette Extractor](https://imageplumber.com/color-palette-extractor) · [Meme Generator](https://imageplumber.com/meme-generator)
- **Vector & Generative Art:** [SVG Vectorizer](https://imageplumber.com/svg-vectorizer) · [Pixel Art Generator](https://imageplumber.com/pixel-art-generator) · [ASCII Art Generator](https://imageplumber.com/ascii-art-generator) · [Glitch Art Studio](https://imageplumber.com/glitch-image-generator) · [Photo Mosaic Generator](https://imageplumber.com/photo-mosaic-generator) · [AI Shape Art Generator](https://imageplumber.com/shape-art-generator) · [Ambient Visuals](https://imageplumber.com/ambient)

## Privacy & Workflow Guides

- [Compress Passport Photos & Signatures to 20KB–50KB for Exam & Visa Forms](https://imageplumber.com/guides/compress-photo-20kb-50kb-exam-forms)
- [How to Electronically Sign Sensitive PDF Contracts 100% Offline](https://imageplumber.com/guides/sign-pdf-offline-without-uploading)
- [How to Remove Hidden GPS Location & EXIF Metadata from Photos](https://imageplumber.com/guides/remove-exif-gps-data-from-photos)
- [Convert & Analyze Bank Statement PDFs to Excel/CSV Offline](https://imageplumber.com/guides/convert-bank-statement-pdf-to-excel-offline)
- [Local Browser AI vs. Cloud Background Removers Compared](https://imageplumber.com/guides/local-ai-background-remover-vs-cloud)

## Browser Extension (`v1.1.0`)

A lightweight Manifest V3 popup extension (zero permissions required) lives in [`chrome-extension/`](chrome-extension/) and is packaged at `chrome-extension/imageplumber-chrome-extension-v1.1.0.zip` for quick 1-click access from Chrome and Microsoft Edge.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7
- **Local AI & WASM:** ONNX Runtime Web (`@huggingface/transformers` — MODNet & RMBG-1.4), Tesseract.js
- **Document & Archive:** jsPDF, JSZip, exifr
- **Hosting & SEO:** Cloudflare Pages, flat `.html` static prerendering (`scripts/prerender.js`), genuine `404.html`, Schema.org `@graph`, bi-directional `hreflang`, IndexNow (`scripts/submit-indexnow.js`), and strict `llmstxt.org`-compliant `/llms.txt`

---

## Local Development & Build

```bash
npm install
npm run dev        # Start local dev server
npm run build      # TypeScript check + Vite build + flat .html static prerender
npm run audit:seo  # Verify canonicals, titles, descriptions, JSON-LD & sitemap parity
npm run indexnow   # Submit canonical sitemap URLs to IndexNow
```

---

## Security & Privacy Guarantee

ImagePlumber operates with **zero backend servers**. Open DevTools (`F12`) → **Network** while processing any image or PDF to verify that zero file bytes are uploaded.

---

## License

Released under the [MIT License](LICENSE) © 2026 Vivek Gupta (ImagePlumber).
