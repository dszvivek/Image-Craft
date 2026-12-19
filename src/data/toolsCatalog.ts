import {
  Cpu,
  Image as ImageIcon,
  Maximize2,
  LayoutGrid,
  FileText,
  Lock,
  Files,
  Fingerprint,
  Copyright,
  Crop,
  Smile,
  Feather,
  CreditCard,
  PenTool,
  Sparkles,
  Sliders,
  Moon,
  RotateCw,
  Square,
  Wand2,
  Gamepad2,
  Terminal,
  Zap,
  ArrowLeftRight,
  ShieldAlert,
  Palette,
  Grid,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { SupportedLocale } from '../utils/i18n';

export type ToolCategoryId =
  | 'photo-editing'
  | 'privacy-security'
  | 'creative-art'
  | 'layout-formats';

export interface CategoryTheme {
  id: ToolCategoryId;
  icon: LucideIcon;
  name: Record<SupportedLocale, string>;
  shortName: Record<SupportedLocale, string>;
  description: Record<SupportedLocale, string>;
  /** Luminous 2px top-edge spectrum bar on cards */
  topBar: string;
  /** Subtle ambient dot indicator */
  dot: string;
  /** Icon container styling */
  iconBox: string;
  /** Eyebrow / badge chip styling (WCAG AA Light & Dark) */
  badge: string;
  /** Active filter pill styling */
  pillActive: string;
  /** Hover border accent on cards */
  cardHoverBorder: string;
  /** Text accent on hover / highlight */
  accentText: string;
  /** Primary button / CTA gradient for tools in this studio */
  ctaGradient: string;
  /** DropZone border & surface glow class */
  dropzoneRing: string;
  /** Subtle tint wash for category headers */
  headerTint: string;
}

export const CATEGORY_THEMES: Record<ToolCategoryId, CategoryTheme> = {
  'photo-editing': {
    id: 'photo-editing',
    icon: Wand2,
    name: {
      en: 'Photo & AI Studio',
      es: 'Estudio Foto e IA',
      pt: 'Estúdio Foto e IA',
      hi: 'फोटो व AI स्टूडियो',
      fr: 'Studio Photo & IA',
      de: 'Foto & KI-Studio',
    },
    shortName: {
      en: 'Photo & AI',
      es: 'Foto e IA',
      pt: 'Foto e IA',
      hi: 'फोटो व AI',
      fr: 'Photo & IA',
      de: 'Foto & KI',
    },
    description: {
      en: 'AI cutout, crop, color & filters',
      es: 'Recorte, IA, filtros y color',
      pt: 'Recorte, IA, filtros e cor',
      hi: 'क्रॉप, AI, फिल्टर्स व कलर',
      fr: 'Détourage IA, recadrage & filtres',
      de: 'KI-Freisteller, Zuschnitt & Filter',
    },
    topBar: 'from-violet-500 via-indigo-500 to-purple-500',
    dot: 'bg-violet-500 dark:bg-violet-400',
    iconBox:
      'text-violet-700 bg-violet-50 border-violet-200/90 dark:text-violet-300 dark:bg-violet-500/15 dark:border-violet-400/30',
    badge:
      'text-violet-700 bg-violet-50 border-violet-200/90 dark:text-violet-300 dark:bg-violet-500/15 dark:border-violet-400/30',
    pillActive:
      'bg-violet-600 text-white border-violet-600 shadow-md shadow-violet-600/25 dark:bg-violet-500 dark:border-violet-400',
    cardHoverBorder:
      'hover:border-violet-300 dark:hover:border-violet-500/50 hover:shadow-violet-500/10',
    accentText: 'text-violet-700 dark:text-violet-300',
    ctaGradient:
      'from-violet-600 via-indigo-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 shadow-violet-600/25',
    dropzoneRing:
      'border-violet-300/80 dark:border-violet-500/40 hover:border-violet-500 dark:hover:border-violet-400',
    headerTint:
      'from-violet-500/10 via-indigo-500/5 to-transparent dark:from-violet-500/15 dark:via-indigo-500/5',
  },
  'privacy-security': {
    id: 'privacy-security',
    icon: ShieldAlert,
    name: {
      en: 'Privacy, Security & Docs',
      es: 'Privacidad y Docs',
      pt: 'Privacidade e Docs',
      hi: 'प्राइवेसी व डॉक्स',
      fr: 'Sécurité & Docs',
      de: 'Privatsphäre & Docs',
    },
    shortName: {
      en: 'Privacy & Docs',
      es: 'Privacidad',
      pt: 'Privacidade',
      hi: 'प्राइवेसी व Docs',
      fr: 'Sécurité & Docs',
      de: 'Privatsphäre',
    },
    description: {
      en: 'Redact, EXIF, PDF sign & OCR',
      es: 'Censurar, EXIF, firmas y OCR',
      pt: 'Censurar, EXIF, assinaturas e OCR',
      hi: 'ब्लर, EXIF, सिग्नेचर व OCR',
      fr: 'Censure, EXIF, signature & OCR',
      de: 'Zensur, EXIF, Signatur & OCR',
    },
    topBar: 'from-emerald-500 via-teal-500 to-cyan-500',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
    iconBox:
      'text-emerald-700 bg-emerald-50 border-emerald-200/90 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-400/30',
    badge:
      'text-emerald-800 bg-emerald-50 border-emerald-200/90 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-400/30',
    pillActive:
      'bg-emerald-700 text-white border-emerald-700 shadow-md shadow-emerald-600/25 dark:bg-emerald-600 dark:border-emerald-500',
    cardHoverBorder:
      'hover:border-emerald-300 dark:hover:border-emerald-500/50 hover:shadow-emerald-500/10',
    accentText: 'text-emerald-700 dark:text-emerald-300',
    ctaGradient:
      'from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-600/25',
    dropzoneRing:
      'border-emerald-300/80 dark:border-emerald-500/40 hover:border-emerald-500 dark:hover:border-emerald-400',
    headerTint:
      'from-emerald-500/10 via-teal-500/5 to-transparent dark:from-emerald-500/15 dark:via-teal-500/5',
  },
  'creative-art': {
    id: 'creative-art',
    icon: Sparkles,
    name: {
      en: 'Creative Art & Pixel FX',
      es: 'Arte y Efectos FX',
      pt: 'Arte e Efeitos FX',
      hi: 'क्रिएटिव आर्ट व FX',
      fr: 'Art & Effets FX',
      de: 'Kreativkunst & FX',
    },
    shortName: {
      en: 'Creative & FX',
      es: 'Arte & FX',
      pt: 'Arte & FX',
      hi: 'क्रिएटिव FX',
      fr: 'Art & FX',
      de: 'Kreativ & FX',
    },
    description: {
      en: 'Pixel art, ASCII, glitch & vector',
      es: 'Pixel art, ASCII, glitch y SVG',
      pt: 'Pixel art, ASCII, glitch e SVG',
      hi: 'पिक्सेल आर्ट, ASCII, ग्लिच व SVG',
      fr: 'Pixel art, ASCII, glitch & SVG',
      de: 'Pixel-Art, ASCII, Glitch & SVG',
    },
    topBar: 'from-fuchsia-500 via-pink-500 to-rose-500',
    dot: 'bg-fuchsia-500 dark:bg-fuchsia-400',
    iconBox:
      'text-fuchsia-700 bg-fuchsia-50 border-fuchsia-200/90 dark:text-fuchsia-300 dark:bg-fuchsia-500/15 dark:border-fuchsia-400/30',
    badge:
      'text-fuchsia-700 bg-fuchsia-50 border-fuchsia-200/90 dark:text-fuchsia-300 dark:bg-fuchsia-500/15 dark:border-fuchsia-400/30',
    pillActive:
      'bg-fuchsia-600 text-white border-fuchsia-600 shadow-md shadow-fuchsia-600/25 dark:bg-fuchsia-500 dark:border-fuchsia-400',
    cardHoverBorder:
      'hover:border-fuchsia-300 dark:hover:border-fuchsia-500/50 hover:shadow-fuchsia-500/10',
    accentText: 'text-fuchsia-700 dark:text-fuchsia-300',
    ctaGradient:
      'from-fuchsia-600 via-pink-600 to-rose-600 hover:from-fuchsia-500 hover:to-rose-500 shadow-fuchsia-600/25',
    dropzoneRing:
      'border-fuchsia-300/80 dark:border-fuchsia-500/40 hover:border-fuchsia-500 dark:hover:border-fuchsia-400',
    headerTint:
      'from-fuchsia-500/10 via-pink-500/5 to-transparent dark:from-fuchsia-500/15 dark:via-pink-500/5',
  },
  'layout-formats': {
    id: 'layout-formats',
    icon: LayoutGrid,
    name: {
      en: 'Layout, Social & Formats',
      es: 'Diseño y Formatos',
      pt: 'Design e Formatos',
      hi: 'लेआउट व फॉर्मेट्स',
      fr: 'Mise en Page & Formats',
      de: 'Layout & Formate',
    },
    shortName: {
      en: 'Layout & Formats',
      es: 'Formatos',
      pt: 'Formatos',
      hi: 'लेआउट व फॉर्मेट्स',
      fr: 'Formats',
      de: 'Layout & Formate',
    },
    description: {
      en: 'Compress, convert, grids & frames',
      es: 'Comprimir, convertir y collages',
      pt: 'Comprimir, converter e colagens',
      hi: 'कंप्रेसर, कन्वर्टर, पैनोरमा व कोलाज',
      fr: 'Compression, conversion & grilles',
      de: 'Komprimieren, Konvertieren & Raster',
    },
    topBar: 'from-sky-500 via-cyan-500 to-blue-500',
    dot: 'bg-sky-500 dark:bg-sky-400',
    iconBox:
      'text-sky-700 bg-sky-50 border-sky-200/90 dark:text-sky-300 dark:bg-sky-500/15 dark:border-sky-400/30',
    badge:
      'text-sky-800 bg-sky-50 border-sky-200/90 dark:text-sky-300 dark:bg-sky-500/15 dark:border-sky-400/30',
    pillActive:
      'bg-sky-700 text-white border-sky-700 shadow-md shadow-sky-700/25 dark:bg-sky-600 dark:border-sky-500',
    cardHoverBorder:
      'hover:border-sky-300 dark:hover:border-sky-500/50 hover:shadow-sky-500/10',
    accentText: 'text-sky-700 dark:text-sky-300',
    ctaGradient:
      'from-sky-700 via-blue-700 to-cyan-700 hover:from-sky-600 hover:to-cyan-600 shadow-sky-700/25',
    dropzoneRing:
      'border-sky-300/80 dark:border-sky-500/40 hover:border-sky-500 dark:hover:border-sky-400',
    headerTint:
      'from-sky-500/10 via-cyan-500/5 to-transparent dark:from-sky-500/15 dark:via-cyan-500/5',
  },
};

export interface ToolCatalogItem {
  id: string;
  name: string;
  path: string;
  icon: LucideIcon;
  category: ToolCategoryId;
  description: string;
  badge: string;
  formatTag: string;
  spotlight?: boolean;
  /** Optional override accent for special alert tools (e.g., Redaction) */
  alertAccent?: boolean;
}

export const TOOL_CATALOG: ToolCatalogItem[] = [
  // 1. Photo & AI Studio (8 tools — Electric Violet / Indigo)
  {
    id: 'background-remover',
    name: 'AI Background Remover',
    path: '/background-remover',
    icon: Cpu,
    category: 'photo-editing',
    description: 'Isolate subjects and erase backgrounds automatically with local on-device neural AI cutout.',
    badge: 'On-Device AI',
    formatTag: 'PNG · WEBGPU',
    spotlight: true,
  },
  {
    id: 'crop-image',
    name: 'Interactive Image Cropper',
    path: '/crop-image',
    icon: Crop,
    category: 'photo-editing',
    description: 'Crop images with 8-handle touch canvas, 1:1, 4:5, 16:9, and official passport 2×2 in aspect ratios.',
    badge: 'Social & Passport',
    formatTag: '1:1 · 4:5 · 16:9',
    spotlight: true,
  },
  {
    id: 'rotate-image',
    name: 'Image Rotator & Straightener',
    path: '/rotate-image',
    icon: RotateCw,
    category: 'photo-editing',
    description: 'Rotate 90°/180°, mirror flip horizontally or vertically, and level crooked horizon angles with grid guides.',
    badge: 'Precision Angle',
    formatTag: '90° · 180° · FLIP',
  },
  {
    id: 'adjust-image',
    name: 'Image Adjuster & Color Tuner',
    path: '/adjust-image',
    icon: Sliders,
    category: 'photo-editing',
    description: 'Fine-tune exposure, contrast, saturation, temperature, tint, and sharpness with live split preview.',
    badge: 'Pro Grading',
    formatTag: 'EXPOSURE · HSL',
  },
  {
    id: 'photo-filters',
    name: 'Photo Filter & Duotone Studio',
    path: '/photo-filters',
    icon: Wand2,
    category: 'photo-editing',
    description: 'Apply 12 aesthetic presets or craft custom dual-gradient duotone maps entirely in client memory.',
    badge: '12 Aesthetics',
    formatTag: 'DUOTONE · LUT',
  },
  {
    id: 'invert-colors',
    name: 'Color Inverter & B&W Converter',
    path: '/invert-colors',
    icon: Moon,
    category: 'photo-editing',
    description: 'Invert RGB channels to film negatives, solarize, or convert to 1-bit high-contrast Otsu black & white.',
    badge: 'Film Negative',
    formatTag: 'NEGATIVE · B&W',
  },
  {
    id: 'aspect-resizer',
    name: 'Smart Aspect Resizer',
    path: '/aspect-resizer',
    icon: Maximize2,
    category: 'photo-editing',
    description: 'Resize and adapt photos to social media templates with frosted blur-padding and zero distortion.',
    badge: 'Social Presets',
    formatTag: 'IG · YT · STORY',
  },
  {
    id: 'color-palette-extractor',
    name: 'Color Palette Extractor',
    path: '/color-palette-extractor',
    icon: Palette,
    category: 'photo-editing',
    description: 'Extract dominant HEX, RGB, and CSS palettes from any photo using fast local K-Means clustering.',
    badge: 'K-Means HEX',
    formatTag: 'HEX · RGB · CSS',
  },

  // 2. Privacy, Security & Docs (7 tools — Signal Emerald / Teal)
  {
    id: 'redact-image',
    name: 'Photo Redactor & Censor',
    path: '/redact-image',
    icon: ShieldAlert,
    category: 'privacy-security',
    description: 'Permanently censor private data, blur faces, and blackout ID numbers with irreversible pixel obliteration.',
    badge: 'Zero Leak',
    formatTag: 'BLACKOUT · BLUR',
    spotlight: true,
    alertAccent: true,
  },
  {
    id: 'sign-pdf',
    name: 'Electronic PDF Signer',
    path: '/sign-pdf',
    icon: PenTool,
    category: 'privacy-security',
    description: 'Draw, type, or upload electronic signatures to sign PDF contracts and documents 100% offline.',
    badge: 'Offline Sign',
    formatTag: 'PDF · DRAW · TYPE',
    spotlight: true,
  },
  {
    id: 'metadata-stripper',
    name: 'EXIF Metadata Stripper',
    path: '/metadata-stripper',
    icon: Fingerprint,
    category: 'privacy-security',
    description: 'Inspect and purge GPS coordinates, camera serials, and privacy headers before sharing photos online.',
    badge: 'Purge GPS',
    formatTag: 'EXIF · GPS · DATE',
  },
  {
    id: 'image-steganography',
    name: 'Image Steganography',
    path: '/image-steganography',
    icon: Lock,
    category: 'privacy-security',
    description: 'Invisibly hide encrypted secret messages and recovery phrases inside PNG photos with LSB encoding.',
    badge: 'Encrypted LSB',
    formatTag: 'AES · PNG STEGO',
  },
  {
    id: 'watermark-overlay',
    name: 'Batch Watermark Overlay',
    path: '/watermark-overlay',
    icon: Copyright,
    category: 'privacy-security',
    description: 'Stamp custom logos, tiled copyright text, and security marks across multiple images with ZIP export.',
    badge: 'Copyright Stamp',
    formatTag: 'LOGO · TEXT · ZIP',
  },
  {
    id: 'bank-statement-analyzer',
    name: 'Bank Statement Analyzer',
    path: '/bank-statement-analyzer',
    icon: CreditCard,
    category: 'privacy-security',
    description: 'Audit and convert PDF bank statements to Excel and CSV spreadsheets without cloud server exposure.',
    badge: 'Local Finance',
    formatTag: 'PDF · CSV · XLSX',
  },
  {
    id: 'ocr-text-extractor',
    name: 'OCR Text Extractor',
    path: '/ocr-text-extractor',
    icon: FileText,
    category: 'privacy-security',
    description: 'Extract multi-lingual text from receipts, scans, and screenshots using local Tesseract WASM.',
    badge: 'Local OCR',
    formatTag: 'TXT · TESSERACT',
  },

  // 3. Creative Art & Pixel FX (8 tools — Cyber Fuchsia / Magenta)
  {
    id: 'pixel-art-generator',
    name: 'Pixel Art & 8-Bit Studio',
    path: '/pixel-art-generator',
    icon: Gamepad2,
    category: 'creative-art',
    description: 'Convert photos to 8-bit retro pixel art with Game Boy, NES, and PICO-8 Floyd-Steinberg dithering.',
    badge: '8-Bit Retro',
    formatTag: 'GAME BOY · PICO-8',
  },
  {
    id: 'ascii-art-generator',
    name: 'ASCII & Text Art Studio',
    path: '/ascii-art-generator',
    icon: Terminal,
    category: 'creative-art',
    description: 'Convert photos into terminal ASCII character artwork with Matrix phosphor green and ANSI colors.',
    badge: 'Matrix ASCII',
    formatTag: 'ANSI · MONOSPACE',
  },
  {
    id: 'glitch-image-generator',
    name: 'Glitch Art & CRT Studio',
    path: '/glitch-image-generator',
    icon: Zap,
    category: 'creative-art',
    description: 'Generate RGB chromatic aberration, datamoshing slice corruption, and retro CRT television scanlines.',
    badge: 'Cyberpunk FX',
    formatTag: 'RGB SPLIT · CRT',
  },
  {
    id: 'svg-vectorizer',
    name: 'SVG Path Vectorizer',
    path: '/svg-vectorizer',
    icon: Feather,
    category: 'creative-art',
    description: 'Trace and digitize raster files (JPG/PNG) into scalable clean SVG vector paths right in your browser.',
    badge: 'Vector Paths',
    formatTag: 'AUTOTRACE · SVG',
  },
  {
    id: 'meme-generator',
    name: 'Instant Meme Generator',
    path: '/meme-generator',
    icon: Smile,
    category: 'creative-art',
    description: 'Design custom memes with bold Impact captions, multi-layer draggable text, and zero watermarks.',
    badge: 'Meme Studio',
    formatTag: 'IMPACT · LAYERS',
  },
  {
    id: 'shape-art-generator',
    name: 'AI Shape Art Generator',
    path: '/shape-art-generator',
    icon: Sparkles,
    category: 'creative-art',
    description: 'Transform photos into computational artwork made of cosmic stars, blossoms, and geometric particles.',
    badge: 'Particle Art',
    formatTag: 'PARTICLES · MESH',
  },
  {
    id: 'photo-mosaic-generator',
    name: 'Photo Mosaic Generator',
    path: '/photo-mosaic-generator',
    icon: Grid,
    category: 'creative-art',
    description: 'Rebuild target photos out of hundreds of color-matched photo tiles entirely in local memory.',
    badge: 'Tile Mosaic',
    formatTag: 'MOSAIC · HD PNG',
  },
  {
    id: 'ambient',
    name: 'Ambient Generative Visuals',
    path: '/ambient',
    icon: Sparkles,
    category: 'creative-art',
    description: 'A quiet space on the internet. Continuously evolving generative artwork for deep focus and calm.',
    badge: 'Focus Canvas',
    formatTag: 'GENERATIVE · 60FPS',
  },

  // 4. Layout, Social & Formats (7 tools — Solar Sky / Cyan)
  {
    id: 'image-compressor',
    name: 'Smart Image Compressor',
    path: '/image-compressor',
    icon: ImageIcon,
    category: 'layout-formats',
    description: 'Reduce JPEG, PNG, and WebP file sizes up to 90% locally with exact 20KB/50KB/100KB target-size tuning.',
    badge: 'Most Popular',
    formatTag: 'JPG · PNG · WEBP',
    spotlight: true,
  },
  {
    id: 'batch-converter',
    name: 'Batch Format & PDF Converter',
    path: '/batch-converter',
    icon: Files,
    category: 'layout-formats',
    description: 'Convert and merge single or multiple images into PDF, WebP, PNG, or JPEG formats in bulk.',
    badge: 'Batch Ready',
    formatTag: 'WEBP · PNG · PDF',
    spotlight: true,
  },
  {
    id: 'instagram-panorama-splitter',
    name: 'Instagram Panorama Splitter',
    path: '/instagram-panorama-splitter',
    icon: Maximize2,
    category: 'layout-formats',
    description: 'Split wide panoramic landscape photos into seamless 4:5 portrait and 1:1 square swipe carousels.',
    badge: 'Seamless Swipe',
    formatTag: 'CAROUSEL · 4:5',
  },
  {
    id: 'side-by-side-image',
    name: 'Side-by-Side Combiner',
    path: '/side-by-side-image',
    icon: ArrowLeftRight,
    category: 'layout-formats',
    description: 'Combine two photos horizontally or vertically with customizable Before/After badges and divider borders.',
    badge: 'Before / After',
    formatTag: 'DUAL STITCH',
  },
  {
    id: 'collage-maker',
    name: 'Photo Collage Maker',
    path: '/collage-maker',
    icon: LayoutGrid,
    category: 'layout-formats',
    description: 'Assemble multiple photos into dynamic grid templates with custom gap spacing and corner rounding.',
    badge: 'Grid Templates',
    formatTag: 'GRIDS · COLLAGE',
  },
  {
    id: 'instagram-grid-splitter',
    name: 'Instagram Grid Splitter',
    path: '/instagram-grid-splitter',
    icon: LayoutGrid,
    category: 'layout-formats',
    description: 'Slice high-resolution photos into 3×3, 3×2, or 3×1 square grid tiles for creative profile feed layouts.',
    badge: '3×3 Grid',
    formatTag: '9-TILE SLICE',
  },
  {
    id: 'add-border-to-image',
    name: 'Canvas Border Expander',
    path: '/add-border-to-image',
    icon: Square,
    category: 'layout-formats',
    description: 'Add colored frames, frosted glass blurred padding, and soft drop shadows for social media feeds.',
    badge: 'Frames & Blur',
    formatTag: 'FRAMING · PADDING',
  },
];

export const CATEGORY_ORDER: ToolCategoryId[] = [
  'photo-editing',
  'privacy-security',
  'creative-art',
  'layout-formats',
];

/** Maps alias or localized paths to canonical English tool paths for category lookup */
const ROUTE_ALIAS_TO_TOOL_PATH: Record<string, string> = {
  '/compress-image-to-100kb': '/image-compressor',
  '/compress-image-to-50kb': '/image-compressor',
  '/compress-image-to-20kb': '/image-compressor',
  '/png-to-jpg': '/batch-converter',
  '/jpg-to-png': '/batch-converter',
  '/webp-to-jpg': '/batch-converter',
  '/webp-to-png': '/batch-converter',
  '/passport-photo-cropper': '/crop-image',
};

export function findToolByPathname(
  pathname: string,
  localizedLookup?: (toolPath: string) => string
): ToolCatalogItem | undefined {
  const clean = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const aliasTarget = ROUTE_ALIAS_TO_TOOL_PATH[clean];
  if (aliasTarget) {
    return TOOL_CATALOG.find((t) => t.path === aliasTarget);
  }
  return TOOL_CATALOG.find(
    (t) => t.path === clean || (localizedLookup && localizedLookup(t.path) === clean)
  );
}

export function getCategoryThemeForPathname(
  pathname: string,
  localizedLookup?: (toolPath: string) => string
): CategoryTheme {
  const tool = findToolByPathname(pathname, localizedLookup);
  if (tool) return CATEGORY_THEMES[tool.category];
  return CATEGORY_THEMES['photo-editing'];
}
