export interface GuideTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface GuideStep {
  title: string;
  body: string;
}

export interface GuideFaq {
  q: string;
  a: string;
}

export interface GuideCta {
  label: string;
  description: string;
  path: string;
}

export interface GuideArticle {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  category: string;
  readTime: string;
  datePublished: string;
  dateModified: string;
  directAnswer: string;
  intro: string;
  table: GuideTable;
  steps: GuideStep[];
  proTips: string[];
  faqs: GuideFaq[];
  primaryCtas: GuideCta[];
}

export const GUIDES: GuideArticle[] = [
  {
    slug: 'compress-photo-20kb-50kb-exam-forms',
    title: 'How to Compress Passport Photos & Signatures to 20KB–50KB for Exam & Visa Forms',
    metaTitle: 'Compress Photo to 20KB–50KB for Exam Forms | ImagePlumber',
    metaDescription: 'Hit exact 20KB, 50KB, or 100KB photo and signature limits for SSC, UPSC, JEE, NEET, Passport, and US Visa portals offline in your browser with zero uploads.',
    category: 'Exam & Visa Forms',
    readTime: '4 min read',
    datePublished: '2026-12-18',
    dateModified: '2026-12-18',
    directAnswer: 'To compress a passport photo or signature strictly under 20KB or 50KB without uploading personal IDs to a server, open ImagePlumber’s Target-KB Compressor, drop your image, and select the 20KB or 50KB preset. The browser runs a local binary search over JPEG quality and gently adjusts pixel dimensions only if needed to meet the exact file-size ceiling.',
    intro: 'Government recruitment portals, competitive exam forms (SSC, UPSC, NTA JEE/NEET, IBPS), and visa applications routinely reject standard smartphone photos because modern cameras produce 3MB–8MB files. Uploading your passport photo or handwritten signature to unknown cloud compressors exposes personal identity documents unnecessarily. Browser-local compression solves both strict byte limits and privacy in seconds.',
    table: {
      caption: 'Common Official Portal Photo & Signature Size Specifications',
      headers: ['Portal / Application', 'Photo Size Limit', 'Signature Size Limit', 'Recommended Dimensions / Format'],
      rows: [
        ['SSC (CGL / CHSL / GD)', '20 KB – 50 KB', '10 KB – 20 KB', '3.5 × 4.5 cm (Photo), 4.0 × 2.0 cm (Sign), JPG'],
        ['UPSC (CSE / NDA / CDS)', '20 KB – 300 KB', '20 KB – 300 KB', '350 × 350 px to 1000 × 1000 px, JPG'],
        ['NTA (JEE Main / NEET / CUET)', '10 KB – 200 KB', '4 KB – 30 KB', 'Passport 3.5 × 4.5 cm, white background, JPG'],
        ['IBPS / SBI Bank Exams', '20 KB – 50 KB', '10 KB – 20 KB', '200 × 230 px (Photo), 140 × 60 px (Sign), JPG'],
        ['US Visa (DS-160) & US Passport', '≤ 240 KB', 'N/A', '2 × 2 inch (600 × 600 px to 1200 × 1200 px), JPG'],
        ['Passport Seva / General Govt Forms', '20 KB – 50 KB', '10 KB – 20 KB', 'Square or 3.5 × 4.5 cm, plain light backdrop, JPG'],
      ],
    },
    steps: [
      {
        title: 'Crop to the official aspect ratio first',
        body: 'Before compressing bytes, crop away extra background margin so your face fills 70–80% of the frame (or tightly frame your signature on white paper). Cropping first lets the compressor preserve higher visual sharpness at 20KB–50KB.',
      },
      {
        title: 'Open the exact target-size compressor (20KB, 50KB, or 100KB)',
        body: 'Launch ImagePlumber’s Compress to 20KB (for signatures) or Compress to 50KB (for passport photos). Drop or paste your JPG/PNG directly into the browser window.',
      },
      {
        title: 'Let binary-search compression find maximum sharpness under the limit',
        body: 'Unlike fixed-quality sliders that force trial-and-error downloads, ImagePlumber searches JPEG qualities automatically to pick the highest clarity that fits strictly below your KB ceiling, scaling dimensions only when quality alone cannot fit.',
      },
      {
        title: 'Verify dimensions and download cleanly',
        body: 'Check the live "Target met" confirmation badge showing final KB size and pixel dimensions, inspect the before/after slider, and download your ready-to-upload JPG.',
      },
    ],
    proTips: [
      'Always export signatures and exam photos as JPEG (.jpg) rather than PNG — PNG is lossless and rarely fits cleanly under 20KB.',
      'Photograph signatures in bright daylight on unlined white paper so gray shadows do not waste compression bytes.',
      'Strip hidden camera GPS and EXIF metadata before submitting photos to public portals — Canvas compression automatically strips EXIF.',
    ],
    faqs: [
      {
        q: 'Why does a 50KB JPG sometimes look blurry in other compressors?',
        a: 'Basic tools crush JPEG quality to 5–10% while keeping a massive 4000×3000 phone resolution. Cropping to the right aspect ratio and gently scaling dimensions keeps facial details sharp even at 30–50KB.',
      },
      {
        q: 'Is it safe to compress my passport photo and signature in ImagePlumber?',
        a: 'Yes. All processing runs 100% inside your browser memory (HTML5 Canvas) with zero server uploads. Your photo and signature never leave your phone or computer.',
      },
      {
        q: 'Can I compress a signature under 20KB on an Android or iPhone?',
        a: 'Yes. Open /compress-image-to-20kb in Chrome or Safari on mobile, pick the photo from your gallery, and save the compressed JPG directly back to your device.',
      },
    ],
    primaryCtas: [
      { label: 'Compress Image to 20KB', description: 'Best for exam & portal signatures', path: '/compress-image-to-20kb' },
      { label: 'Compress Image to 50KB', description: 'Best for SSC, IBPS & passport photos', path: '/compress-image-to-50kb' },
      { label: 'Passport Photo Cropper (2×2)', description: 'Crop exact 2×2 in / 51×51 mm framing', path: '/passport-photo-cropper' },
      { label: 'Compress Image to 100KB', description: 'Best for higher-res form uploads', path: '/compress-image-to-100kb' },
    ],
  },
  {
    slug: 'sign-pdf-offline-without-uploading',
    title: 'How to Electronically Sign Sensitive PDF Contracts 100% Offline',
    metaTitle: 'Sign PDFs Offline Without Cloud Uploads | ImagePlumber',
    metaDescription: 'Sign NDAs, tax returns, leases, and employment contracts electronically in your browser without uploading private PDF documents to third-party servers.',
    category: 'Document Privacy',
    readTime: '3 min read',
    datePublished: '2026-12-18',
    dateModified: '2026-12-18',
    directAnswer: 'You can electronically sign multi-page PDF documents completely offline by opening ImagePlumber’s Electronic PDF Signer, loading the PDF from local storage, drawing or typing your signature, placing it on the signature line, and downloading the flattened PDF — all processed locally inside browser RAM with zero network transfer.',
    intro: 'Most free online PDF signers upload your entire document to remote cloud servers, often retaining copies for hours or gating downloads behind mandatory account walls. When signing NDAs, salary offer letters, lease agreements, or tax forms, keeping the file strictly on your own device eliminates unnecessary data exposure.',
    table: {
      caption: 'Browser-Local PDF Signing vs. Cloud Upload PDF Signers',
      headers: ['Criteria', 'ImagePlumber (Local Browser)', 'Typical Cloud PDF Signers'],
      rows: [
        ['File leaves your device?', 'Never (100% local browser memory)', 'Yes — uploaded to external servers'],
        ['Account / email required?', 'No sign-up or login', 'Often required before download'],
        ['Works offline?', 'Yes, after initial page load', 'No — requires continuous upload/download'],
        ['Watermarks or daily caps?', 'Zero watermarks, unlimited files', 'Free tiers limit docs/day or add branding'],
        ['Suitable for NDAs & tax forms?', 'High privacy — zero third-party storage', 'Creates external copy outside your control'],
      ],
    },
    steps: [
      {
        title: 'Load your PDF locally',
        body: 'Open the Electronic PDF Signer and drop your PDF file into the workspace. Multi-page contracts render instantly using client-side JavaScript without uploading a single byte.',
      },
      {
        title: 'Create a crisp signature (draw, type, or upload PNG)',
        body: 'Use your mouse, trackpad, or touchscreen to draw a smooth vector signature, type a calligraphy signature, or import a transparent PNG of your wet-ink signature.',
      },
      {
        title: 'Position and resize across any page',
        body: 'Navigate to the signature page, drag your signature directly onto the signing line, resize cleanly to match document typography, and add dates or initials if needed.',
      },
      {
        title: 'Export the signed PDF directly to disk',
        body: 'Click download to embed the signature into the PDF locally and save a clean, watermark-free signed document ready to email or archive.',
      },
    ],
    proTips: [
      'Use dark navy blue (#1e3a8a) or pure black ink for maximum legibility when recipients print signed agreements.',
      'If you also need to mask an SSN, account number, or address in a scanned document page before sharing, run it through the Image Redactor first.',
      'Once loaded, you can even disconnect Wi-Fi before dropping ultra-confidential contracts to verify zero network traffic.',
    ],
    faqs: [
      {
        q: 'Are client-side electronic signatures legally valid for standard agreements?',
        a: 'For everyday business agreements, leases, offer letters, and consent forms, standard electronic signatures are widely accepted under laws like the US ESIGN Act, UETA, and eIDAS simple electronic signatures. Regulated filings requiring cryptographic PKI/Aadhaar eSign certificates still require a certified trust provider.',
      },
      {
        q: 'Does ImagePlumber store a copy of my signed PDF or signature?',
        a: 'No. Neither the original PDF nor your drawn signature is transmitted to any backend server. Closing the browser tab clears everything from RAM.',
      },
    ],
    primaryCtas: [
      { label: 'Open Electronic PDF Signer', description: 'Draw, type, or place signatures offline', path: '/sign-pdf' },
      { label: 'Bank Statement Analyzer', description: 'Audit financial PDFs locally in RAM', path: '/bank-statement-analyzer' },
    ],
  },
  {
    slug: 'remove-exif-gps-data-from-photos',
    title: 'How to Remove Hidden GPS Location & EXIF Metadata from Photos',
    metaTitle: 'Remove Hidden GPS & EXIF Metadata from Photos | ImagePlumber',
    metaDescription: 'Inspect and permanently strip hidden GPS coordinates, phone models, timestamps, and camera EXIF metadata from photos locally before sharing online.',
    category: 'Photo Privacy',
    readTime: '4 min read',
    datePublished: '2026-12-18',
    dateModified: '2026-12-18',
    directAnswer: 'To remove hidden GPS coordinates and camera EXIF metadata from a photo before posting or emailing it, open ImagePlumber’s EXIF Metadata Stripper, drop your image to inspect all embedded GPS/device tags, and click Strip Metadata to export a clean, pixel-identical image with zero server uploads.',
    intro: 'Every photo captured by a modern smartphone or DSLR embeds an invisible header block called EXIF (Exchangeable Image File Format). By default, this metadata often includes exact GPS latitude and longitude accurate to a few meters (such as your home or workplace), capture timestamp, phone model, lens details, and sometimes device serial numbers.',
    table: {
      caption: 'Where Hidden Photo EXIF & GPS Data Commonly Leaks',
      headers: ['Sharing Channel', 'Strips EXIF Automatically?', 'Privacy Risk Without Stripping'],
      rows: [
        ['Email attachments (Gmail, Outlook)', 'No — preserves full original file', 'High: exposes exact home/office GPS & timestamp'],
        ['Messaging sent "as File / Document" (WhatsApp, Telegram)', 'No — preserves full EXIF block', 'High: recipients can extract exact coordinates'],
        ['Cloud drive links (Google Drive, Dropbox, iCloud)', 'No — original file metadata stays intact', 'High: anyone with the link sees full EXIF'],
        ['Self-hosted WordPress, forums & marketplace listings', 'Often No (depends on server plugin)', 'Medium–High: public buyers can locate item address'],
        ['Major social feeds (Instagram, X, Facebook)', 'Usually strips public copy', 'Low publicly, though platform still ingests original EXIF'],
      ],
    },
    steps: [
      {
        title: 'Inspect what your photo currently reveals',
        body: 'Drop any JPG, PNG, or WebP file into ImagePlumber’s EXIF Metadata Stripper. The tool immediately parses and displays hidden GPS coordinates, camera make/model, aperture, ISO, and capture time inside your browser.',
      },
      {
        title: 'Strip every metadata header locally in RAM',
        body: 'Trigger 1-click EXIF sanitization to re-encode the clean visual bitmap without EXIF, IPTC, XMP, or GPS tags — while preserving your visual image resolution.',
      },
      {
        title: 'Optionally redact visible identifiers too',
        body: 'Metadata is only half of photo privacy: if your image also shows faces, license plates, house numbers, or badges, blur or black them out permanently with the Image Redactor before downloading.',
      },
    ],
    proTips: [
      'Always strip EXIF before selling electronics, furniture, or vehicles on classifieds sites so buyers cannot read your home coordinates.',
      'Re-opening the cleaned download in the EXIF Metadata Stripper lets you verify zero GPS or device tags remain.',
    ],
    faqs: [
      {
        q: 'Does stripping EXIF metadata reduce my photo quality?',
        a: 'No visible quality loss occurs when stripping metadata cleanly at high quality settings. Only the hidden text/GPS headers are removed.',
      },
      {
        q: 'Why shouldn’t I use a server-based EXIF remover for private photos?',
        a: 'Uploading a photo containing your exact GPS location to an unknown server hands the server operator both the photo and your coordinates before removing them. Local browser stripping ensures the raw GPS data never leaves your device.',
      },
    ],
    primaryCtas: [
      { label: 'EXIF Metadata Stripper', description: 'Inspect & wipe GPS and camera tags', path: '/metadata-stripper' },
      { label: 'Image Redactor & Face Blur', description: 'Permanently censor faces, IDs & plates', path: '/redact-image' },
    ],
  },
  {
    slug: 'convert-bank-statement-pdf-to-excel-offline',
    title: 'How to Convert & Analyze Bank Statement PDFs to Excel/CSV Offline',
    metaTitle: 'Convert Bank Statement PDF to Excel Offline | ImagePlumber',
    metaDescription: 'Parse bank and credit card statement PDFs into clean Excel/CSV transaction tables 100% locally in your browser without uploading sensitive financial data.',
    category: 'Financial Privacy',
    readTime: '3 min read',
    datePublished: '2026-12-18',
    dateModified: '2026-12-18',
    directAnswer: 'To convert a bank or credit card statement PDF into Excel/CSV without sharing financial records with cloud converters, open ImagePlumber’s Bank Statement Analyzer, drop your statement PDF locally, review the extracted date/description/debit/credit table, and export directly to CSV or Excel — 100% inside browser memory.',
    intro: 'Bank statements contain account numbers, full names, residential addresses, employer payroll deposits, and spending habits. Yet freelancers, accountants, and taxpayers regularly paste these PDFs into random free online PDF-to-Excel converters with opaque data retention policies. Running PDF table extraction strictly client-side keeps sensitive financial ledgers completely private.',
    table: {
      caption: 'Local Browser Bank Statement Parsing vs. Cloud Converters',
      headers: ['Feature', 'ImagePlumber Bank Statement Analyzer', 'Cloud PDF-to-Excel Sites'],
      rows: [
        ['Financial PDF uploaded to server?', 'No — parsed strictly in local RAM', 'Yes — transmitted & stored remotely'],
        ['Transaction summaries & totals', 'Automatic credit/debit totals & ledger view', 'Usually raw messy cells requiring manual cleanup'],
        ['Export formats', 'Clean CSV / Excel-ready download', 'Often paywalled after 1–2 pages'],
        ['Page or file-size limits', 'Runs on your device CPU with no credit cap', 'Strict free-tier page quotas'],
      ],
    },
    steps: [
      {
        title: 'Load your text-based bank statement PDF',
        body: 'Open the Bank Statement Analyzer and drag in your monthly bank or credit card PDF. Text extraction happens locally using browser PDF parsing with zero outbound file uploads.',
      },
      {
        title: 'Audit extracted transactions and cash-flow totals',
        body: 'Review parsed rows (date, narration/description, debit, credit, balance) and inspect automated inflow/outflow breakdowns directly in the dashboard.',
      },
      {
        title: 'Export cleanly to CSV / Excel',
        body: 'Download the structured CSV file and open it straight in Microsoft Excel, Google Sheets, or accounting software for tax filing, budgeting, or expense reconciliation.',
      },
    ],
    proTips: [
      'Download digital statements directly from your bank’s web portal (text-selectable PDFs) rather than scanning paper printouts for the cleanest column accuracy.',
      'If you only have a photo or scan of a receipt or invoice, extract its text locally first using the OCR Text Extractor.',
    ],
    faqs: [
      {
        q: 'Can ImagePlumber see my bank account number or transactions?',
        a: 'No. ImagePlumber has no backend server receiving your files. All PDF parsing and CSV generation run locally inside your browser tab.',
      },
      {
        q: 'What if my bank statement PDF is password-protected?',
        a: 'Unlock/print a local unlocked copy first on your device (or enter the password locally when prompted), then analyze it offline in your browser.',
      },
    ],
    primaryCtas: [
      { label: 'Open Bank Statement Analyzer', description: 'Parse PDF statements to CSV/Excel locally', path: '/bank-statement-analyzer' },
      { label: 'OCR Text Extractor', description: 'Scan text from paper receipts & invoices', path: '/ocr-text-extractor' },
    ],
  },
  {
    slug: 'local-ai-background-remover-vs-cloud',
    title: 'Local Browser AI vs. Cloud Background Removers: Quality, Speed & Privacy',
    metaTitle: 'Local AI Background Remover vs Cloud Tools | ImagePlumber',
    metaDescription: 'Compare on-device WebAssembly AI background removal (MODNet & RMBG-1.4) against cloud tools like remove.bg — full-resolution PNG cutouts with zero uploads.',
    category: 'On-Device AI',
    readTime: '4 min read',
    datePublished: '2026-12-18',
    dateModified: '2026-12-18',
    directAnswer: 'Modern browser-based AI background removers run quantized neural networks (such as MODNet and RMBG-1.4) directly via WebAssembly and ONNX Runtime on your device. After a one-time cached model download, they cut out portraits and product photos in seconds at full export resolution with no per-image credits, no resolution paywall, and zero server uploads.',
    intro: 'Historically, removing a photo background cleanly required either manual Photoshop masking or paying per-credit cloud APIs that downscale free exports to low preview resolution (e.g., 600px). Thanks to WebAssembly SIMD and quantized vision models, deep subject segmentation now runs privately inside standard desktop and mobile browsers.',
    table: {
      caption: 'On-Device AI Cutout vs. Paid Cloud Background Removers',
      headers: ['Dimension', 'ImagePlumber Local AI (MODNet / RMBG-1.4)', 'Cloud SaaS (Freemium Tier)'],
      rows: [
        ['Privacy & Data Location', '100% on-device RAM; zero photo uploads', 'Uploaded & processed on remote GPU servers'],
        ['Full-Resolution PNG Export', 'Free — no HD credit paywall', 'Free tier restricted to low-res previews'],
        ['Model Speed vs. Detail Choice', 'Dual engine: Turbo Fast (~6.6MB) & Studio HD (~42MB)', 'Single opaque cloud pipeline'],
        ['Offline Repeat Use', 'Yes — cached in browser after 1st load', 'Always requires internet upload/download'],
        ['Cost per 100 Product Photos', '$0 (unlimited local runs)', 'Requires paid subscription or credit pack'],
      ],
    },
    steps: [
      {
        title: 'Choose Turbo Fast or Studio HD engine',
        body: 'Select Turbo Fast (MODNet) for instant e-commerce or profile cutouts on mobile, or Studio HD (RMBG-1.4) for complex hair strands, pets, and studio product photography.',
      },
      {
        title: 'Drop your portrait or product photo',
        body: 'The neural network runs inside an isolated Web Worker thread so your browser stays responsive while generating a crisp alpha mask locally.',
      },
      {
        title: 'Refine backdrop and export full-resolution PNG',
        body: 'Export a transparent PNG immediately, or swap in clean studio solid colors, gradients, or portrait blur before saving.',
      },
    ],
    proTips: [
      'After the first run, the quantized ONNX model stays cached in your browser so subsequent photos process in a couple of seconds.',
      'For Amazon, Shopify, or passport photos, combine the AI Background Remover with the Image Compressor to keep product pages blazing fast.',
    ],
    faqs: [
      {
        q: 'Why does the very first run take a few seconds longer?',
        a: 'On your very first visit, your browser downloads and caches the compact neural network weights locally so all future cutouts happen privately on your device without uploading photos.',
      },
      {
        q: 'Does ImagePlumber shrink or watermark my transparent PNG?',
        a: 'No. Every transparent PNG export is completely free, unwatermarked, and generated directly on your device.',
      },
    ],
    primaryCtas: [
      { label: 'AI Background Remover', description: 'Free local MODNet & RMBG-1.4 cutouts', path: '/background-remover' },
      { label: 'Smart Image Compressor', description: 'Optimize product PNG/WebP file sizes', path: '/image-compressor' },
    ],
  },
];

export const GUIDES_BY_SLUG: Record<string, GuideArticle> = Object.fromEntries(
  GUIDES.map((g) => [g.slug, g])
);
