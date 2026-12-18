import fs from 'fs';
import path from 'path';

const distDir = path.resolve('dist');
const sourceTemplatePath = path.resolve('index.html');
const distIndexPath = path.join(distDir, 'index.html');

if (!fs.existsSync(distIndexPath)) {
  console.error(`Error: Could not find build template at ${distIndexPath}. Ensure Vite build completes first.`);
  process.exit(1);
}

// Extract Vite fingerprinted production assets from built dist/index.html
const distIndexRaw = fs.readFileSync(distIndexPath, 'utf8');
const viteAssetTags = (distIndexRaw.match(/<(script|link)[^>]*(assets|modulepreload)[^>]*>(<\/script>)?/g) || []).join('\n    ');

// Compact stylesheet for pre-rendered static content (replaces ~80KB of repeated inline styles)
const prerenderCss = `<style id="prerender-style">
      .static-seo-content{padding:2rem 1.25rem;max-width:1040px;margin:0 auto;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#334155;line-height:1.6}
      .static-seo-content h1,.static-seo-content h2,.static-seo-content h3{font-family:'Outfit',sans-serif;color:#0f172a;letter-spacing:-.02em}
      .static-seo-header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;padding-bottom:1rem;margin-bottom:2rem;border-bottom:1px solid #e2e8f0}
      .static-seo-brand{font-size:1.25rem;font-weight:800;color:#0f172a;text-decoration:none}
      .static-seo-brand span{color:#6366f1}
      .static-seo-badge{font-size:.75rem;font-weight:700;color:#059669;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:9999px;padding:.25rem .75rem}
      .static-seo-nav{display:flex;flex-wrap:wrap;gap:1.25rem;font-size:.875rem;font-weight:600;width:100%}
      .static-seo-nav a{color:#475569;text-decoration:none}
      .static-seo-hero{margin:0 auto 2.5rem;max-width:820px}
      .static-seo-hero h1{font-size:2.25rem;font-weight:900;line-height:1.2;margin:0 0 .85rem}
      .static-seo-hero p{font-size:1.05rem;color:#475569;margin:0}
      .static-seo-lead{margin-top:1.1rem;padding:.9rem 1.15rem;background:#f8fafc;border-left:4px solid #6366f1;border-radius:0 .5rem .5rem 0;font-size:.92rem}
      .static-seo-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:1.1rem;list-style:none;padding:0;margin:0}
      .static-seo-card{border:1px solid #e2e8f0;border-radius:.85rem;padding:1.15rem;background:#fff}
      .static-seo-card h3{margin:0 0 .4rem;font-size:1.02rem;font-weight:700}
      .static-seo-card h3 a{color:#4f46e5;text-decoration:none}
      .static-seo-card p{margin:0;font-size:.85rem;color:#475569}
      .static-seo-sec{margin-top:2.25rem}
      .static-seo-sec h2{font-size:1.35rem;font-weight:800;margin:0 0 1rem}
      .static-seo-box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:.85rem;padding:1.25rem}
      .static-seo-faq{border-bottom:1px solid #f1f5f9;padding-bottom:1rem;margin-bottom:1rem}
      .static-seo-faq h3{font-size:1rem;font-weight:700;margin:0 0 .35rem}
      .static-seo-faq p{margin:0;font-size:.9rem;color:#475569}
      .static-seo-links{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:.75rem;list-style:none;padding:0;margin:0}
      .static-seo-links a{color:#4f46e5;text-decoration:none;font-weight:600;font-size:.875rem}
      .static-seo-footer{margin-top:3.5rem;padding-top:1.75rem;border-top:1px solid #e2e8f0;text-align:center;font-size:.825rem;color:#64748b}
    </style>`;

// Construct pristine base template from source index.html
let sourceTemplate = fs.readFileSync(sourceTemplatePath, 'utf8');
sourceTemplate = sourceTemplate.replace(/<script type="module" src="\/src\/main\.tsx"><\/script>/, '');
sourceTemplate = sourceTemplate.replace('</head>', `    ${prerenderCss}\n    ${viteAssetTags}\n  </head>`);
const cleanBaseTemplate = sourceTemplate;

// Load central metadata database
const metadataPath = path.resolve('src/routes/metadata.json');
const routesConfig = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));

const siteUrl = 'https://imageplumber.com';

export const LANGUAGES = [
  {
    code: 'es',
    ogLocale: 'es_ES',
    name: 'Spanish',
    file: 'src/locales/es.json',
    toEn: {
      '': '',
      'comprimir-imagen': 'image-compressor',
      'quitar-fondo': 'background-remover',
      'convertidor-por-lotes': 'batch-converter',
      'firmar-pdf': 'sign-pdf',
      'png-a-jpg': 'png-to-jpg',
      'jpg-a-png': 'jpg-to-png',
      'recortar-imagen': 'crop-image',
      'rotar-imagen': 'rotate-image',
      'agregar-borde-imagen': 'add-border-to-image',
      'filtros-fotos': 'photo-filters',
      'invertir-colores': 'invert-colors',
      'ajustar-imagen': 'adjust-image',
      'generador-memes': 'meme-generator',
      'marca-de-agua': 'watermark-overlay',
      'eliminar-metadatos': 'metadata-stripper',
      'arte-pixel': 'pixel-art-generator',
      'arte-ascii': 'ascii-art-generator',
      'efecto-glitch': 'glitch-image-generator',
      'comparar-fotos': 'side-by-side-image',
      'panoramica-instagram': 'instagram-panorama-splitter',
      'cuadricula-fotos': 'collage-maker',
      'censurar-foto': 'redact-image',
      'esteganografia-imagenes': 'image-steganography',
      'analizador-extractos-bancarios': 'bank-statement-analyzer',
      'extractor-texto-ocr': 'ocr-text-extractor',
      'vectorizador-svg': 'svg-vectorizer',
      'arte-formas': 'shape-art-generator',
      'visuales-ambientales': 'ambient'
    },
    toLocal: {
      '': '',
      'image-compressor': 'comprimir-imagen',
      'background-remover': 'quitar-fondo',
      'batch-converter': 'convertidor-por-lotes',
      'sign-pdf': 'firmar-pdf',
      'png-to-jpg': 'png-a-jpg',
      'jpg-to-png': 'jpg-a-png',
      'crop-image': 'recortar-imagen',
      'rotate-image': 'rotar-imagen',
      'add-border-to-image': 'agregar-borde-imagen',
      'photo-filters': 'filtros-fotos',
      'invert-colors': 'invertir-colores',
      'adjust-image': 'ajustar-imagen',
      'meme-generator': 'generador-memes',
      'watermark-overlay': 'marca-de-agua',
      'metadata-stripper': 'eliminar-metadatos',
      'pixel-art-generator': 'arte-pixel',
      'ascii-art-generator': 'arte-ascii',
      'glitch-image-generator': 'efecto-glitch',
      'side-by-side-image': 'comparar-fotos',
      'instagram-panorama-splitter': 'panoramica-instagram',
      'collage-maker': 'cuadricula-fotos',
      'redact-image': 'censurar-foto',
      'image-steganography': 'esteganografia-imagenes',
      'bank-statement-analyzer': 'analizador-extractos-bancarios',
      'ocr-text-extractor': 'extractor-texto-ocr',
      'svg-vectorizer': 'vectorizador-svg',
      'shape-art-generator': 'arte-formas',
      'ambient': 'visuales-ambientales'
    }
  },
  {
    code: 'pt',
    ogLocale: 'pt_BR',
    name: 'Portuguese',
    file: 'src/locales/pt.json',
    toEn: {
      '': '',
      'comprimir-imagem': 'image-compressor',
      'remover-fundo': 'background-remover',
      'conversor-em-lote': 'batch-converter',
      'assinar-pdf': 'sign-pdf',
      'png-para-jpg': 'png-to-jpg',
      'jpg-para-png': 'jpg-to-png',
      'cortar-imagem': 'crop-image',
      'girar-imagem': 'rotate-image',
      'adicionar-borda-imagem': 'add-border-to-image',
      'filtros-fotos': 'photo-filters',
      'inverter-cores': 'invert-colors',
      'ajustar-imagem': 'adjust-image',
      'gerador-memes': 'meme-generator',
      'marca-dagua': 'watermark-overlay',
      'remover-metadados': 'metadata-stripper',
      'arte-pixel': 'pixel-art-generator',
      'arte-ascii': 'ascii-art-generator',
      'efeito-glitch': 'glitch-image-generator',
      'comparar-fotos': 'side-by-side-image',
      'panoramica-instagram': 'instagram-panorama-splitter',
      'grade-fotos': 'collage-maker',
      'censurar-foto': 'redact-image',
      'esteganografia-imagem': 'image-steganography',
      'analisador-extrato-bancario': 'bank-statement-analyzer',
      'extrator-texto-ocr': 'ocr-text-extractor',
      'vetorizador-svg': 'svg-vectorizer',
      'arte-formas': 'shape-art-generator',
      'visuais-ambientais': 'ambient'
    },
    toLocal: {
      '': '',
      'image-compressor': 'comprimir-imagem',
      'background-remover': 'remover-fundo',
      'batch-converter': 'conversor-em-lote',
      'sign-pdf': 'assinar-pdf',
      'png-to-jpg': 'png-para-jpg',
      'jpg-to-png': 'jpg-para-png',
      'crop-image': 'cortar-imagem',
      'rotate-image': 'girar-imagem',
      'add-border-to-image': 'adicionar-borda-imagem',
      'photo-filters': 'filtros-fotos',
      'invert-colors': 'inverter-cores',
      'adjust-image': 'ajustar-imagem',
      'meme-generator': 'gerador-memes',
      'watermark-overlay': 'marca-dagua',
      'metadata-stripper': 'remover-metadados',
      'pixel-art-generator': 'arte-pixel',
      'ascii-art-generator': 'arte-ascii',
      'glitch-image-generator': 'efeito-glitch',
      'side-by-side-image': 'comparar-fotos',
      'instagram-panorama-splitter': 'panoramica-instagram',
      'collage-maker': 'grade-fotos',
      'redact-image': 'censurar-foto',
      'image-steganography': 'esteganografia-imagem',
      'bank-statement-analyzer': 'analisador-extrato-bancario',
      'ocr-text-extractor': 'extrator-texto-ocr',
      'svg-vectorizer': 'vetorizador-svg',
      'shape-art-generator': 'arte-formas',
      'ambient': 'visuais-ambientais'
    }
  },
  {
    code: 'hi',
    ogLocale: 'hi_IN',
    name: 'Hindi',
    file: 'src/locales/hi.json',
    toEn: {
      '': '',
      'photo-compress-kare': 'image-compressor',
      'background-hataye': 'background-remover',
      'batch-converter': 'batch-converter',
      'pdf-sign-kare': 'sign-pdf',
      'png-se-jpg': 'png-to-jpg',
      'jpg-se-png': 'jpg-to-png',
      'photo-crop-kare': 'crop-image',
      'photo-rotate-kare': 'rotate-image',
      'border-lagaye': 'add-border-to-image',
      'photo-filters': 'photo-filters',
      'color-invert-kare': 'invert-colors',
      'photo-brightness-contrast': 'adjust-image',
      'meme-generator': 'meme-generator',
      'watermark-lagaye': 'watermark-overlay',
      'exif-metadata-hataye': 'metadata-stripper',
      'pixel-art-generator': 'pixel-art-generator',
      'ascii-art-generator': 'ascii-art-generator',
      'glitch-art-studio': 'glitch-image-generator',
      'photo-compare-kare': 'side-by-side-image',
      'instagram-panorama-splitter': 'instagram-panorama-splitter',
      'photo-grid-maker': 'collage-maker',
      'photo-censor-kare': 'redact-image',
      'image-steganography': 'image-steganography',
      'bank-statement-analyzer': 'bank-statement-analyzer',
      'ocr-text-extractor': 'ocr-text-extractor',
      'svg-vectorizer': 'svg-vectorizer',
      'shape-art-generator': 'shape-art-generator',
      'ambient-visuals': 'ambient'
    },
    toLocal: {
      '': '',
      'image-compressor': 'photo-compress-kare',
      'background-remover': 'background-hataye',
      'batch-converter': 'batch-converter',
      'sign-pdf': 'pdf-sign-kare',
      'png-to-jpg': 'png-se-jpg',
      'jpg-to-png': 'jpg-se-png',
      'crop-image': 'photo-crop-kare',
      'rotate-image': 'photo-rotate-kare',
      'add-border-to-image': 'border-lagaye',
      'photo-filters': 'photo-filters',
      'invert-colors': 'color-invert-kare',
      'adjust-image': 'photo-brightness-contrast',
      'meme-generator': 'meme-generator',
      'watermark-overlay': 'watermark-lagaye',
      'metadata-stripper': 'exif-metadata-hataye',
      'pixel-art-generator': 'pixel-art-generator',
      'ascii-art-generator': 'ascii-art-generator',
      'glitch-image-generator': 'glitch-art-studio',
      'side-by-side-image': 'photo-compare-kare',
      'instagram-panorama-splitter': 'instagram-panorama-splitter',
      'collage-maker': 'photo-grid-maker',
      'redact-image': 'photo-censor-kare',
      'image-steganography': 'image-steganography',
      'bank-statement-analyzer': 'bank-statement-analyzer',
      'ocr-text-extractor': 'ocr-text-extractor',
      'svg-vectorizer': 'svg-vectorizer',
      'shape-art-generator': 'shape-art-generator',
      'ambient': 'ambient-visuals'
    }
  },
  {
    code: 'fr',
    ogLocale: 'fr_FR',
    name: 'French',
    file: 'src/locales/fr.json',
    toEn: {
      '': '',
      'compresser-image': 'image-compressor',
      'supprimer-arriere-plan': 'background-remover',
      'convertisseur-par-lots': 'batch-converter',
      'signer-pdf': 'sign-pdf',
      'png-en-jpg': 'png-to-jpg',
      'jpg-en-png': 'jpg-to-png',
      'recadrer-image': 'crop-image',
      'pivoter-image': 'rotate-image',
      'ajouter-bordure-image': 'add-border-to-image',
      'filtres-photos': 'photo-filters',
      'inverser-couleurs': 'invert-colors',
      'ajuster-image': 'adjust-image',
      'generateur-memes': 'meme-generator',
      'filigrane-image': 'watermark-overlay',
      'supprimer-metadonnees': 'metadata-stripper',
      'pixel-art': 'pixel-art-generator',
      'art-ascii': 'ascii-art-generator',
      'effet-glitch': 'glitch-image-generator',
      'comparer-photos': 'side-by-side-image',
      'panorama-instagram': 'instagram-panorama-splitter',
      'grille-photos': 'collage-maker',
      'censurer-photo': 'redact-image',
      'steganographie-image': 'image-steganography',
      'analyseur-releve-bancaire': 'bank-statement-analyzer',
      'extracteur-texte-ocr': 'ocr-text-extractor',
      'vectoriseur-svg': 'svg-vectorizer',
      'art-formes': 'shape-art-generator',
      'visuels-ambiance': 'ambient'
    },
    toLocal: {
      '': '',
      'image-compressor': 'compresser-image',
      'background-remover': 'supprimer-arriere-plan',
      'batch-converter': 'convertisseur-par-lots',
      'sign-pdf': 'signer-pdf',
      'png-to-jpg': 'png-en-jpg',
      'jpg-to-png': 'jpg-en-png',
      'crop-image': 'recadrer-image',
      'rotate-image': 'pivoter-image',
      'add-border-to-image': 'ajouter-bordure-image',
      'photo-filters': 'filtres-photos',
      'invert-colors': 'inverser-couleurs',
      'adjust-image': 'ajuster-image',
      'meme-generator': 'generateur-memes',
      'watermark-overlay': 'filigrane-image',
      'metadata-stripper': 'supprimer-metadonnees',
      'pixel-art-generator': 'pixel-art',
      'ascii-art-generator': 'art-ascii',
      'glitch-image-generator': 'effet-glitch',
      'side-by-side-image': 'comparer-photos',
      'instagram-panorama-splitter': 'panorama-instagram',
      'collage-maker': 'grille-photos',
      'redact-image': 'censurer-photo',
      'image-steganography': 'steganographie-image',
      'bank-statement-analyzer': 'analyseur-releve-bancaire',
      'ocr-text-extractor': 'extracteur-texte-ocr',
      'svg-vectorizer': 'vectoriseur-svg',
      'shape-art-generator': 'art-formes',
      'ambient': 'visuels-ambiance'
    }
  },
  {
    code: 'de',
    ogLocale: 'de_DE',
    name: 'German',
    file: 'src/locales/de.json',
    toEn: {
      '': '',
      'bild-komprimieren': 'image-compressor',
      'hintergrund-entfernen': 'background-remover',
      'stapel-konverter': 'batch-converter',
      'pdf-unterschreiben': 'sign-pdf',
      'png-in-jpg': 'png-to-jpg',
      'jpg-in-png': 'jpg-to-png',
      'bild-zuschneiden': 'crop-image',
      'bild-drehen': 'rotate-image',
      'rahmen-hinzufuegen': 'add-border-to-image',
      'fotofilter': 'photo-filters',
      'farben-invertieren': 'invert-colors',
      'bild-anpassen': 'adjust-image',
      'meme-generator': 'meme-generator',
      'wasserzeichen-hinzufuegen': 'watermark-overlay',
      'metadaten-entfernen': 'metadata-stripper',
      'pixel-art-generator': 'pixel-art-generator',
      'ascii-art-generator': 'ascii-art-generator',
      'glitch-effekt': 'glitch-image-generator',
      'bilder-vergleichen': 'side-by-side-image',
      'instagram-panorama-teiler': 'instagram-panorama-splitter',
      'fotogitter-erstellen': 'collage-maker',
      'bild-zensieren': 'redact-image',
      'bild-steganographie': 'image-steganography',
      'kontoauszug-analysieren': 'bank-statement-analyzer',
      'ocr-texterkennung': 'ocr-text-extractor',
      'svg-vektorisierer': 'svg-vectorizer',
      'formen-kunst': 'shape-art-generator',
      'ambient-visuals': 'ambient'
    },
    toLocal: {
      '': '',
      'image-compressor': 'bild-komprimieren',
      'background-remover': 'hintergrund-entfernen',
      'batch-converter': 'stapel-konverter',
      'sign-pdf': 'pdf-unterschreiben',
      'png-to-jpg': 'png-in-jpg',
      'jpg-to-png': 'jpg-in-png',
      'crop-image': 'bild-zuschneiden',
      'rotate-image': 'bild-drehen',
      'add-border-to-image': 'rahmen-hinzufuegen',
      'photo-filters': 'fotofilter',
      'invert-colors': 'farben-invertieren',
      'adjust-image': 'bild-anpassen',
      'meme-generator': 'meme-generator',
      'watermark-overlay': 'wasserzeichen-hinzufuegen',
      'metadata-stripper': 'metadaten-entfernen',
      'pixel-art-generator': 'pixel-art-generator',
      'ascii-art-generator': 'ascii-art-generator',
      'glitch-image-generator': 'glitch-effekt',
      'side-by-side-image': 'bilder-vergleichen',
      'instagram-panorama-splitter': 'instagram-panorama-teiler',
      'collage-maker': 'fotogitter-erstellen',
      'redact-image': 'bild-zensieren',
      'image-steganography': 'bild-steganographie',
      'bank-statement-analyzer': 'kontoauszug-analysieren',
      'ocr-text-extractor': 'ocr-texterkennung',
      'svg-vectorizer': 'svg-vektorisierer',
      'shape-art-generator': 'formen-kunst',
      'ambient': 'ambient-visuals'
    }
  }
];

const filesMap = {
  'background-remover': 'src/pages/BackgroundRemover.tsx',
  'aspect-resizer': 'src/pages/AspectResizer.tsx',
  'batch-converter': 'src/pages/BatchConverter.tsx',
  'collage-maker': 'src/pages/CollageMaker.tsx',
  'image-compressor': 'src/pages/Compressor.tsx',
  'compress-image-to-100kb': 'src/pages/Compressor.tsx',
  'compress-image-to-50kb': 'src/pages/Compressor.tsx',
  'compress-image-to-20kb': 'src/pages/Compressor.tsx',
  'instagram-grid-splitter': 'src/pages/GridSplitter.tsx',
  'meme-generator': 'src/pages/MemeGenerator.tsx',
  'metadata-stripper': 'src/pages/MetadataStripper.tsx',
  'photo-mosaic-generator': 'src/pages/MosaicGenerator.tsx',
  'shape-art-generator': 'src/pages/ShapeArtGenerator.tsx',
  'ocr-text-extractor': 'src/pages/OcrExtractor.tsx',
  'color-palette-extractor': 'src/pages/PaletteExtractor.tsx',
  'svg-vectorizer': 'src/pages/SvgVectorizer.tsx',
  'watermark-overlay': 'src/pages/WatermarkOverlay.tsx',
  'bank-statement-analyzer': 'src/pages/StatementAnalyzer.tsx',
  'sign-pdf': 'src/pages/PdfSigner.tsx',
  'ambient': 'src/pages/AmbientVisuals.tsx',
  'png-to-jpg': 'src/pages/BatchConverter.tsx',
  'jpg-to-png': 'src/pages/BatchConverter.tsx',
  'webp-to-jpg': 'src/pages/BatchConverter.tsx',
  'webp-to-png': 'src/pages/BatchConverter.tsx',
  'crop-image': 'src/pages/ImageCropper.tsx',
  'passport-photo-cropper': 'src/pages/ImageCropper.tsx',
  'rotate-image': 'src/pages/ImageRotator.tsx',
  'add-border-to-image': 'src/pages/BorderExpander.tsx',
  'photo-filters': 'src/pages/PhotoFilterStudio.tsx',
  'invert-colors': 'src/pages/ColorInverter.tsx',
  'adjust-image': 'src/pages/ImageAdjuster.tsx',
  'pixel-art-generator': 'src/pages/PixelArtGenerator.tsx',
  'ascii-art-generator': 'src/pages/AsciiArtGenerator.tsx',
  'glitch-image-generator': 'src/pages/GlitchArtStudio.tsx',
  'side-by-side-image': 'src/pages/SideBySideCompare.tsx',
  'instagram-panorama-splitter': 'src/pages/InstagramPanoramaSplitter.tsx',
  'redact-image': 'src/pages/ImageRedactor.tsx',
  'image-steganography': 'src/pages/ImageSteganography.tsx'
};

const i18nHeadings = {
  en: {
    badge: '100% Client-Side Privacy',
    home: 'Home',
    about: 'About Us',
    faq: 'Help FAQ',
    privacy: 'Privacy Policy',
    contact: 'Contact Us',
    howItWorks: 'How It Works: Step-by-Step Guide',
    keyFeatures: 'Key Features & Privacy',
    faqTitle: 'Frequently Asked Questions',
    otherTools: 'Related Free Browser Tools',
    footerRights: 'All rights reserved. Your files stay on your device.',
    footerDesc: 'All files are processed locally inside your browser using WebAssembly and HTML5 Canvas with zero cloud uploads.'
  },
  es: {
    badge: '100% en el Navegador • Sin Subidas',
    home: 'Inicio',
    about: 'Sobre Nosotros',
    faq: 'Preguntas Frecuentes',
    privacy: 'Privacidad',
    contact: 'Contacto',
    howItWorks: 'Cómo Funciona: Guía Paso a Paso',
    keyFeatures: 'Características Principales y Seguridad',
    faqTitle: 'Preguntas Frecuentes',
    otherTools: 'Otras Herramientas Gratuitas',
    footerRights: 'Todos los derechos reservados.',
    footerDesc: 'Todos los archivos se procesan 100% localmente en tu navegador mediante WebAssembly y Canvas sin subir datos a servidores.'
  },
  pt: {
    badge: '100% Local • Sem Uploads',
    home: 'Início',
    about: 'Sobre Nós',
    faq: 'Ajuda e FAQ',
    privacy: 'Privacidade',
    contact: 'Contato',
    howItWorks: 'Como Funciona: Guia Passo a Passo',
    keyFeatures: 'Recursos Principais e Segurança',
    faqTitle: 'Perguntas Frequentes',
    otherTools: 'Outras Ferramentas Gratuitas',
    footerRights: 'Todos os direitos reservados.',
    footerDesc: 'Todos os arquivos são processados diretamente na memória do seu navegador via WebAssembly sem uploads externos.'
  },
  hi: {
    badge: '100% सुरक्षित • ज़ीरो सर्वर अपलोड',
    home: 'होम',
    about: 'हमारे बारे में',
    faq: 'मदद व सवाल',
    privacy: 'प्राइवेसी पॉलिसी',
    contact: 'संपर्क करें',
    howItWorks: 'कैसे इस्तेमाल करें: आसान गाइड',
    keyFeatures: 'प्रमुख विशेषताएं और सुरक्षा',
    faqTitle: 'अक्सर पूछे जाने वाले सवाल (FAQ)',
    otherTools: 'अन्य फ्री व प्राइवेट टूल्स देखें',
    footerRights: 'सर्वाधिकार सुरक्षित।',
    footerDesc: 'सभी फाइलें आपके ब्राउज़र में WebAssembly और लोकल मेमोरी द्वारा प्रोसेस होती हैं — कोई सर्वर अपलोड नहीं।'
  },
  fr: {
    badge: '100% dans le Navigateur • Zéro Upload',
    home: 'Accueil',
    about: 'À Propos',
    faq: 'Aide & FAQ',
    privacy: 'Confidentialité',
    contact: 'Contact',
    howItWorks: 'Mode d’Emploi : Guide Étape par Étape',
    keyFeatures: 'Fonctionnalités Clés et Confidentialité',
    faqTitle: 'Foire Aux Questions',
    otherTools: 'Autres Outils Gratuits',
    footerRights: 'Tous droits réservés.',
    footerDesc: 'Tous vos fichiers sont traités localement dans votre navigateur via WebAssembly sans aucun transfert vers un serveur.'
  },
  de: {
    badge: '100% im Browser • Keine Server-Uploads',
    home: 'Startseite',
    about: 'Über Uns',
    faq: 'Hilfe & FAQ',
    privacy: 'Datenschutz',
    contact: 'Kontakt',
    howItWorks: 'So Funktioniert Es: Schritt-für-Schritt',
    keyFeatures: 'Wichtige Funktionen & Datenschutz',
    faqTitle: 'Häufig Gestellte Fragen',
    otherTools: 'Weitere Kostenlose Tools',
    footerRights: 'Alle Rechte vorbehalten.',
    footerDesc: 'Alle Dateien werden lokal im Arbeitsspeicher Ihres Browsers via WebAssembly und Canvas verarbeitet — ohne Cloud-Upload.'
  }
};

const geoSnippets = {
  en: 'is a free, privacy-first browser tool by ImagePlumber that processes your files 100% locally using WebAssembly and HTML5 Canvas with zero cloud uploads.',
  es: 'es una herramienta web gratuita y 100% privada de ImagePlumber para procesar archivos localmente en tu navegador mediante WebAssembly sin subir datos a servidores.',
  pt: 'é uma ferramenta web 100% gratuita e privada do ImagePlumber para processar arquivos localmente no navegador via WebAssembly sem uploads externos.',
  hi: 'ImagePlumber का एक 100% फ्री और सुरक्षित ऑनलाइन टूल है जिससे आप बिना किसी सर्वर अपलोड के सीधे अपने ब्राउज़र में फाइल्स प्रोसेस कर सकते हैं।',
  fr: 'est un outil web 100% gratuit et privé par ImagePlumber pour traiter vos fichiers localement dans votre navigateur sans aucun téléversement cloud.',
  de: 'ist ein 100% kostenloses und datenschutzfreundliches Online-Tool von ImagePlumber zur lokalen Dateiverarbeitung direkt im Browser ohne Server-Uploads.'
};

const localizedFaqTemplates = {
  es: (toolName) => [
    {
      q: `¿${toolName} es 100% gratis y seguro?`,
      a: `Sí, ${toolName} en ImagePlumber es completamente gratuito sin suscripciones, marcas de agua ni límites de uso. Tus archivos nunca salen de tu dispositivo.`
    },
    {
      q: '¿Mis archivos o fotos se suben a la nube?',
      a: 'No. Todo el procesamiento se realiza 100% de forma local en tu navegador web utilizando WebAssembly y JavaScript. Ningún dato se transfiere ni se almacena en servidores.'
    },
    {
      q: '¿Funciona en dispositivos móviles y sin conexión?',
      a: 'Sí. Una vez cargada la página en tu navegador, funciona en teléfonos, tabletas y ordenadores directamente en la memoria local.'
    }
  ],
  pt: (toolName) => [
    {
      q: `O ${toolName} é 100% gratuito e seguro?`,
      a: `Sim, o ${toolName} no ImagePlumber é totalmente gratuito, sem assinaturas, sem marcas d'água e sem limites de arquivos. Seus dados permanecem privados.`
    },
    {
      q: 'Meus arquivos são enviados para algum servidor externo?',
      a: 'Não. Todas as conversões e processamentos ocorrem diretamente na memória do seu navegador através de WebAssembly. Zero arquivos enviados à nuvem.'
    },
    {
      q: 'Posso utilizar esta ferramenta no celular?',
      a: 'Sim! O ImagePlumber é totalmente compatível com navegadores em smartphones (Android, iOS), tablets e computadores.'
    }
  ],
  hi: (toolName) => [
    {
      q: `क्या ${toolName} पूरी तरह फ्री और सुरक्षित है?`,
      a: `हाँ, ImagePlumber पर ${toolName} 100% मुफ्त है। बिना किसी सब्सक्रिप्शन, वॉटरमार्क या रजिस्ट्रेशन के आप इसे जितनी बार चाहें इस्तेमाल कर सकते हैं।`
    },
    {
      q: 'क्या मेरी फोटो या डॉक्यूमेंट्स सर्वर पर अपलोड होते हैं?',
      a: 'बिल्कुल नहीं। सभी कार्य सीधे आपके वेब ब्राउज़र में WebAssembly और लोकल डिवाइस मेमोरी में होते हैं। आपका डेटा कभी भी सर्वर पर नहीं भेजा जाता।'
    },
    {
      q: 'क्या यह मोबाइल और कंप्यूटर दोनों पर काम करता है?',
      a: 'हाँ, यह टूल स्मार्टफोन (Android, iPhone), टैबलेट और लैपटॉप/PC के सभी मॉडर्न ब्राउज़रों पर पूरी स्पीड से चलता है।'
    }
  ],
  fr: (toolName) => [
    {
      q: `L'outil ${toolName} est-il totalement gratuit ?`,
      a: `Oui, ${toolName} sur ImagePlumber est 100% gratuit, sans abonnement, sans filigrane et sans limite de fichiers. Vos documents restent entièrement privés.`
    },
    {
      q: 'Mes photos ou documents sont-ils téléversés sur un serveur ?',
      a: 'Non. Tous les calculs s’exécutent localement dans le bac à sable de votre navigateur grâce à WebAssembly. Aucun fichier n’est transféré ni stocké sur le cloud.'
    },
    {
      q: 'Cette application fonctionne-t-elle sur mobile et tablette ?',
      a: 'Oui, ImagePlumber est optimisé pour les smartphones (iOS, Android), les tablettes et les ordinateurs de bureau.'
    }
  ],
  de: (toolName) => [
    {
      q: `Ist ${toolName} wirklich kostenlos und sicher?`,
      a: `Ja, ${toolName} auf ImagePlumber ist zu 100% kostenlos ohne Abonnements, ohne Wasserzeichen und ohne Registrierung. Ihre Privatsphäre bleibt geschützt.`
    },
    {
      q: 'Werden meine Bilder oder Dokumente auf Server hochgeladen?',
      a: 'Nein. Alle Vorgänge laufen vollständig lokal im Arbeitsspeicher Ihres Browsers mittels WebAssembly und Canvas ab. Keine Cloud-Übertragung.'
    },
    {
      q: 'Funktioniert das Tool auch auf Smartphones?',
      a: 'Ja, ImagePlumber ist für Mobiltelefone (iOS, Android), Tablets sowie Desktop-Computer gleichermaßen optimiert.'
    }
  ]
};

function escapeAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function generateStaticBodyContent(route, meta, faqs, langCode = 'en', allToolsInLang = []) {
  const isHome = route === '' || route === langCode;
  const currentYear = new Date().getFullYear();
  const h = i18nHeadings[langCode] || i18nHeadings.en;
  const homeLink = langCode === 'en' ? '/' : `/${langCode}`;
  const displayTitle = (meta.title || 'ImagePlumber').replace(/\s*[|—-]\s*ImagePlumber\s*$/i, '').trim();

  const navHtml = `
    <header class="static-seo-header">
      <a href="${homeLink}" class="static-seo-brand">Image<span>Plumber</span></a>
      <span class="static-seo-badge">${escapeHtml(h.badge)}</span>
      <nav class="static-seo-nav" aria-label="Primary">
        <a href="${homeLink}">${escapeHtml(h.home)}</a>
        <a href="/guides">Guides</a>
        <a href="/about">${escapeHtml(h.about)}</a>
        <a href="/faq">${escapeHtml(h.faq)}</a>
        <a href="/privacy">${escapeHtml(h.privacy)}</a>
        <a href="/contact">${escapeHtml(h.contact)}</a>
      </nav>
    </header>`;

  const footerHtml = `
    <footer class="static-seo-footer">
      <p><strong>&copy; ${currentYear} ImagePlumber.</strong> ${escapeHtml(h.footerRights)}</p>
      <p>${escapeHtml(h.footerDesc)}</p>
    </footer>`;

  if (isHome) {
    const toolsGridHtml = (allToolsInLang || []).map(t => `
      <li class="static-seo-card">
        <h3><a href="${escapeAttr(t.path)}">${escapeHtml(t.name)}</a></h3>
        <p>${escapeHtml(t.desc)}</p>
      </li>`).join('');

    const faqsHtml = faqs.length > 0 ? `
      <section class="static-seo-sec">
        <h2>${escapeHtml(h.faqTitle)}</h2>
        ${faqs.map(f => `<div class="static-seo-faq"><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></div>`).join('')}
      </section>` : '';

    return `
      <div class="static-seo-content">
        ${navHtml}
        <main>
          <div class="static-seo-hero">
            <h1>${escapeHtml(meta.title)}</h1>
            <p>${escapeHtml(meta.description)}</p>
            <div class="static-seo-lead"><strong>ImagePlumber</strong> ${escapeHtml(geoSnippets[langCode] || geoSnippets.en)}</div>
          </div>
          <section aria-label="Tools Directory">
            <ul class="static-seo-grid">${toolsGridHtml}</ul>
          </section>
          ${faqsHtml}
        </main>
        ${footerHtml}
      </div>`;
  }

  const features = Array.isArray(meta.features)
    ? meta.features
    : (Array.isArray(meta.schema?.featureList) ? meta.schema.featureList : []);

  const howToHtml = Array.isArray(meta.howTo) && meta.howTo.length > 0 ? `
    <section class="static-seo-sec static-seo-box">
      <h2>${escapeHtml(h.howItWorks)}</h2>
      <ol>${meta.howTo.map(s => `<li><strong>${escapeHtml(s.name)}:</strong> ${escapeHtml(s.text)}</li>`).join('')}</ol>
    </section>` : '';

  const featuresHtml = features.length > 0 ? `
    <section class="static-seo-sec">
      <h2>${escapeHtml(h.keyFeatures)}</h2>
      <ul>${features.map(f => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
    </section>` : '';

  const faqsSectionHtml = faqs.length > 0 ? `
    <section class="static-seo-sec">
      <h2>${escapeHtml(h.faqTitle)}</h2>
      ${faqs.map(f => `<div class="static-seo-faq"><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></div>`).join('')}
    </section>` : '';

  const currentPath = langCode === 'en' ? (route ? `/${route}` : '/') : (route ? `/${langCode}/${route}` : `/${langCode}`);
  const otherTools = (allToolsInLang || []).filter(t => t.path !== currentPath).slice(0, 8);
  const otherToolsHtml = otherTools.length > 0 ? `
    <section class="static-seo-sec">
      <h2>${escapeHtml(h.otherTools)}</h2>
      <ul class="static-seo-links">${otherTools.map(t => `<li><a href="${escapeAttr(t.path)}">${escapeHtml(t.name)} &rarr;</a></li>`).join('')}</ul>
    </section>` : '';

  return `
    <div class="static-seo-content">
      ${navHtml}
      <main>
        <div class="static-seo-hero">
          <h1>${escapeHtml(displayTitle)}</h1>
          <p>${escapeHtml(meta.description)}</p>
          <div class="static-seo-lead"><strong>${escapeHtml(displayTitle)}</strong> ${escapeHtml(geoSnippets[langCode] || geoSnippets.en)}</div>
        </div>
        ${howToHtml}
        ${featuresHtml}
        ${faqsSectionHtml}
        ${otherToolsHtml}
      </main>
      ${footerHtml}
    </div>`;
}

function buildPageGraph({ canonical, fullTitle, meta, langCode, isHome, isToolPage, isArticlePage = false, faqs }) {
  const graph = [];
  const homeUrl = langCode === 'en' ? `${siteUrl}/` : `${siteUrl}/${langCode}`;
  const homeLabel = i18nHeadings[langCode]?.home || 'Home';
  const cleanName = meta.title.replace(/\s*[|—-]\s*ImagePlumber\s*$/i, '').trim();

  graph.push({
    '@type': 'WebPage',
    '@id': `${canonical}#webpage`,
    'name': fullTitle,
    'description': meta.description,
    'url': canonical,
    'inLanguage': langCode,
    'isPartOf': { '@id': `${siteUrl}/#website` }
  });

  if (isArticlePage) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': `${siteUrl}/` },
        { '@type': 'ListItem', 'position': 2, 'name': 'Guides', 'item': `${siteUrl}/guides` },
        { '@type': 'ListItem', 'position': 3, 'name': cleanName }
      ]
    });
    graph.push({
      '@type': 'TechArticle',
      '@id': `${canonical}#article`,
      'headline': cleanName,
      'description': meta.description,
      'url': canonical,
      'inLanguage': langCode,
      'datePublished': '2026-12-18',
      'dateModified': '2026-12-18',
      'image': `${siteUrl}/og-image.png`,
      'author': { '@id': `${siteUrl}/#organization` },
      'publisher': { '@id': `${siteUrl}/#organization` },
      'mainEntityOfPage': { '@id': `${canonical}#webpage` }
    });
  } else if (!isHome) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': homeLabel, 'item': homeUrl },
        { '@type': 'ListItem', 'position': 2, 'name': cleanName }
      ]
    });
  } else if (langCode !== 'en') {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': `${siteUrl}/` },
        { '@type': 'ListItem', 'position': 2, 'name': LANGUAGES.find(l => l.code === langCode)?.name || langCode }
      ]
    });
  }

  if (isToolPage) {
    const cleanSchema = meta.schema ? { ...meta.schema } : {};
    delete cleanSchema.aggregateRating;
    delete cleanSchema['@context'];
    graph.push({
      '@type': 'WebApplication',
      '@id': `${canonical}#app`,
      'name': cleanSchema.name || meta.title.replace(/\s*[|—-]\s*ImagePlumber\s*$/i, '').trim(),
      'url': canonical,
      'inLanguage': langCode,
      'applicationCategory': cleanSchema.applicationCategory || 'MultimediaApplication',
      'operatingSystem': 'All',
      'browserRequirements': cleanSchema.browserRequirements || 'Requires modern web browser with HTML5 Canvas and WebAssembly',
      'isAccessibleForFree': true,
      'offers': {
        '@type': 'Offer',
        'price': '0',
        'priceCurrency': 'USD'
      },
      'publisher': { '@id': `${siteUrl}/#organization` },
      'description': meta.description,
      ...(Array.isArray(meta.features) && meta.features.length > 0
        ? { 'featureList': meta.features }
        : (Array.isArray(cleanSchema.featureList) ? { 'featureList': cleanSchema.featureList } : {}))
    });
  }

  if (faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      'mainEntity': faqs.map(f => ({
        '@type': 'Question',
        'name': f.q,
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': f.a
        }
      }))
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph
  };
}

function applyTemplate({ langCode, fullTitle, description, canonical, hreflangTags, ogLocale, alternateOgLocales, imageAlt, pageGraph, staticBodyHtml, robotsDirective = null }) {
  let html = cleanBaseTemplate;
  html = html.replace(/<html lang="en">/, `<html lang="${langCode}">`);
  html = html.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(fullTitle)}</title>`);
  html = html.replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${escapeAttr(description)}" />`);

  if (robotsDirective) {
    html = html.replace(/<meta name="robots" content=".*?" \/>/, `<meta name="robots" content="${escapeAttr(robotsDirective)}" />`);
  }

  html = html.replace(
    /<link rel="canonical" href=".*?" \/>\s*<link rel="alternate" hreflang="x-default" href=".*?" \/>\s*<link rel="alternate" hreflang="en" href=".*?" \/>/,
    hreflangTags.length > 0
      ? `<link rel="canonical" href="${escapeAttr(canonical)}" />\n    ${hreflangTags.join('\n    ')}`
      : `<link rel="canonical" href="${escapeAttr(canonical)}" />`
  );

  const ogLocaleBlock = [
    `<meta property="og:locale" content="${ogLocale}" />`,
    ...alternateOgLocales.map(l => `<meta property="og:locale:alternate" content="${l}" />`)
  ].join('\n    ');

  html = html.replace(/<meta property="og:locale" content=".*?" \/>/, ogLocaleBlock);
  html = html.replace(/<meta property="og:title" content=".*?" \/>/, `<meta property="og:title" content="${escapeAttr(fullTitle)}" />`);
  html = html.replace(/<meta property="og:description" content=".*?" \/>/, `<meta property="og:description" content="${escapeAttr(description)}" />`);
  html = html.replace(/<meta property="og:url" content=".*?" \/>/, `<meta property="og:url" content="${escapeAttr(canonical)}" />`);
  html = html.replace(/<meta property="og:image:alt" content=".*?" \/>/, `<meta property="og:image:alt" content="${escapeAttr(imageAlt)}" />`);

  html = html.replace(/<meta name="twitter:title" content=".*?" \/>/, `<meta name="twitter:title" content="${escapeAttr(fullTitle)}" />`);
  html = html.replace(/<meta name="twitter:description" content=".*?" \/>/, `<meta name="twitter:description" content="${escapeAttr(description)}" />`);
  html = html.replace(/<meta name="twitter:image:alt" content=".*?" \/>/, `<meta name="twitter:image:alt" content="${escapeAttr(imageAlt)}" />`);

  if (pageGraph) {
    const graphScript = `<script type="application/ld+json" id="page-jsonld">${JSON.stringify(pageGraph)}</script>`;
    html = html.replace('</head>', `    ${graphScript}\n  </head>`);
  }

  html = html.replace('<div id="root"></div>', `<div id="root">${staticBodyHtml}</div>`);
  return html;
}

const allOgLocales = ['en_US', 'es_ES', 'pt_BR', 'hi_IN', 'fr_FR', 'de_DE'];

// Clean stale nested HTML directories from prior builds before emitting flat .html files
console.log('Generating flat .html static prerendered pages (zero Cloudflare 308 trailing-slash loops)...');

const englishToolsList = Object.entries(routesConfig)
  .filter(([r]) => r !== '' && !['about', 'privacy', 'contact', 'faq', 'guides'].includes(r) && !r.startsWith('guides/'))
  .map(([r, m]) => ({
    name: m.title.replace(/\s*[|—-]\s*ImagePlumber\s*$/i, '').trim(),
    path: `/${r}`,
    desc: m.description
  }));

let countEn = 0;
for (const [route, meta] of Object.entries(routesConfig)) {
  const isHome = route === '';
  const isInfoPage = ['about', 'privacy', 'contact', 'faq', 'guides'].includes(route);
  const isArticlePage = route.startsWith('guides/');
  const pageCanonical = isHome ? `${siteUrl}/` : `${siteUrl}/${route}`;
  const fullTitle = isHome || meta.title.includes('ImagePlumber') ? meta.title : `${meta.title} | ImagePlumber`;

  // Extract visible FAQs from component source so JSON-LD strictly matches rendered page content
  const faqs = [];
  const fileRelativePath = filesMap[route];
  if (fileRelativePath) {
    const absolutePath = path.resolve(fileRelativePath);
    if (fs.existsSync(absolutePath)) {
      const content = fs.readFileSync(absolutePath, 'utf8');
      const faqMatch = content.match(/faq=\{\[\s*([\s\S]*?)\s*\]\}/);
      if (faqMatch) {
        const itemRegex = /\{\s*q:\s*['"`]([\s\S]*?)['"`]\s*,\s*a:\s*['"`]([\s\S]*?)['"`]\s*\}/g;
        let match;
        while ((match = itemRegex.exec(faqMatch[1])) !== null) {
          faqs.push({
            q: match[1].replace(/\\'/g, "'").replace(/\\"/g, '"').trim(),
            a: match[2].replace(/\\'/g, "'").replace(/\\"/g, '"').trim()
          });
        }
      }
    }
  }

  // Bi-directional hreflang tags (ONLY emitted when localized equivalents exist, or self-only on EN-only pages)
  const hreflangTags = [
    `<link rel="alternate" hreflang="x-default" href="${pageCanonical}" />`,
    `<link rel="alternate" hreflang="en" href="${pageCanonical}" />`
  ];
  const alternateOg = [];
  for (const lang of LANGUAGES) {
    const localRoute = lang.toLocal[route];
    if (localRoute !== undefined) {
      hreflangTags.push(`<link rel="alternate" hreflang="${lang.code}" href="${siteUrl}/${lang.code}${localRoute ? `/${localRoute}` : ''}" />`);
      alternateOg.push(lang.ogLocale);
    }
  }

  const pageGraph = buildPageGraph({
    canonical: pageCanonical,
    fullTitle,
    meta,
    langCode: 'en',
    isHome,
    isToolPage: !isHome && !isInfoPage && !isArticlePage,
    isArticlePage,
    faqs
  });

  const staticBodyHtml = generateStaticBodyContent(route, meta, faqs, 'en', englishToolsList);
  const imageAlt = isHome ? 'ImagePlumber — Free Privacy-First Browser Image & PDF Tools' : fullTitle;

  const html = applyTemplate({
    langCode: 'en',
    fullTitle,
    description: meta.description,
    canonical: pageCanonical,
    hreflangTags,
    ogLocale: 'en_US',
    alternateOgLocales: alternateOg,
    imageAlt,
    pageGraph,
    staticBodyHtml
  });

  // Flat .html output: dist/index.html for "/", dist/<route>.html for all inner pages
  const outputFile = isHome ? path.join(distDir, 'index.html') : path.join(distDir, `${route}.html`);
  fs.mkdirSync(path.dirname(outputFile), { recursive: true });
  fs.writeFileSync(outputFile, html, 'utf8');
  countEn++;
}
console.log(` - Prerendered ${countEn} English canonical pages (flat .html)`);

// Prerender localized pages (dist/<lang>.html and dist/<lang>/<localRoute>.html)
let countLocal = 0;
for (const lang of LANGUAGES) {
  const langMetadataPath = path.resolve(lang.file);
  if (!fs.existsSync(langMetadataPath)) continue;

  const langRoutesConfig = JSON.parse(fs.readFileSync(langMetadataPath, 'utf8'));
  const localToolsList = Object.entries(langRoutesConfig)
    .filter(([r]) => r !== '')
    .map(([r, m]) => ({
      name: m.title.replace(/\s*[|—-]\s*ImagePlumber\s*$/i, '').trim(),
      path: `/${lang.code}/${r}`,
      desc: m.description
    }));

  // Ensure subfolder exists for sub-routes
  fs.mkdirSync(path.join(distDir, lang.code), { recursive: true });

  for (const [localRoute, localMeta] of Object.entries(langRoutesConfig)) {
    const isLocalHome = localRoute === '';
    const pageCanonical = isLocalHome ? `${siteUrl}/${lang.code}` : `${siteUrl}/${lang.code}/${localRoute}`;
    const enEquivalent = lang.toEn[localRoute] !== undefined ? lang.toEn[localRoute] : '';
    const enUrl = enEquivalent ? `${siteUrl}/${enEquivalent}` : `${siteUrl}/`;

    const localHreflangTags = [
      `<link rel="alternate" hreflang="x-default" href="${enUrl}" />`,
      `<link rel="alternate" hreflang="en" href="${enUrl}" />`
    ];
    for (const otherLang of LANGUAGES) {
      const otherLocalRoute = otherLang.toLocal[enEquivalent];
      if (otherLocalRoute !== undefined) {
        localHreflangTags.push(
          `<link rel="alternate" hreflang="${otherLang.code}" href="${siteUrl}/${otherLang.code}${otherLocalRoute ? `/${otherLocalRoute}` : ''}" />`
        );
      }
    }

    const toolShortName = localMeta.title.replace(/\s*[|—-]\s*ImagePlumber\s*$/i, '').trim();
    const localFaqs = !isLocalHome && localizedFaqTemplates[lang.code]
      ? localizedFaqTemplates[lang.code](toolShortName)
      : [];

    const pageGraph = buildPageGraph({
      canonical: pageCanonical,
      fullTitle: localMeta.title,
      meta: localMeta,
      langCode: lang.code,
      isHome: isLocalHome,
      isToolPage: !isLocalHome,
      faqs: localFaqs
    });

    const staticBodyHtml = generateStaticBodyContent(localRoute, localMeta, localFaqs, lang.code, localToolsList);

    const html = applyTemplate({
      langCode: lang.code,
      fullTitle: localMeta.title,
      description: localMeta.description,
      canonical: pageCanonical,
      hreflangTags: localHreflangTags,
      ogLocale: lang.ogLocale,
      alternateOgLocales: allOgLocales.filter(l => l !== lang.ogLocale),
      imageAlt: localMeta.title,
      pageGraph,
      staticBodyHtml
    });

    // Flat .html: dist/es.html for /es, dist/es/comprimir-imagen.html for /es/comprimir-imagen
    const outputFile = isLocalHome
      ? path.join(distDir, `${lang.code}.html`)
      : path.join(distDir, lang.code, `${localRoute}.html`);
    fs.writeFileSync(outputFile, html, 'utf8');
    countLocal++;
  }
}
console.log(` - Prerendered ${countLocal} localized pages (es, pt, hi, fr, de — flat .html)`);

// Generate true HTTP 404 page (dist/404.html) so Cloudflare Pages serves genuine 404 status (zero Soft 404s)
const notFoundBody = `
  <div class="static-seo-content">
    <header class="static-seo-header">
      <a href="/" class="static-seo-brand">Image<span>Plumber</span></a>
      <span class="static-seo-badge">100% Client-Side Privacy</span>
    </header>
    <main>
      <div class="static-seo-hero">
        <h1>Page Not Found (404)</h1>
        <p>The page or tool URL you requested does not exist. Explore our free, privacy-first browser tools below.</p>
      </div>
      <section class="static-seo-sec">
        <h2>Popular Tools</h2>
        <ul class="static-seo-links">
          <li><a href="/">All ImagePlumber Tools &rarr;</a></li>
          <li><a href="/image-compressor">Image Compressor &rarr;</a></li>
          <li><a href="/background-remover">AI Background Remover &rarr;</a></li>
          <li><a href="/batch-converter">Batch Image &amp; PDF Converter &rarr;</a></li>
          <li><a href="/ocr-text-extractor">OCR Text Extractor &rarr;</a></li>
          <li><a href="/sign-pdf">Electronic PDF Signer &rarr;</a></li>
          <li><a href="/crop-image">Interactive Image Cropper &rarr;</a></li>
        </ul>
      </section>
    </main>
  </div>`;

const notFoundHtml = applyTemplate({
  langCode: 'en',
  fullTitle: 'Page Not Found (404) | ImagePlumber',
  description: 'The requested page could not be found on ImagePlumber. Browse our free privacy-first browser image and PDF tools.',
  canonical: `${siteUrl}/404`,
  hreflangTags: [],
  ogLocale: 'en_US',
  alternateOgLocales: [],
  imageAlt: 'ImagePlumber — Page Not Found',
  pageGraph: null,
  staticBodyHtml: notFoundBody,
  robotsDirective: 'noindex, follow'
});

fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf8');
console.log(' - Generated true HTTP 404 page: dist/404.html (noindex, follow)');
console.log(`\nPrerender complete! Total pages: ${countEn + countLocal} indexable + 404.html`);
