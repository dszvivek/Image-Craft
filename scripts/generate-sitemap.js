import fs from 'fs';

const siteUrl = 'https://imageplumber.com';
const currentDate = new Date().toISOString().split('T')[0];

const metadata = JSON.parse(fs.readFileSync('src/routes/metadata.json', 'utf8'));

// Exact mapping between English canonical slugs and localized slugs (bi-directional hreflang parity)
const locales = [
  {
    code: 'es',
    file: 'src/locales/es.json',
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
    file: 'src/locales/pt.json',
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
    file: 'src/locales/hi.json',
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
    file: 'src/locales/fr.json',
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
    file: 'src/locales/de.json',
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

function buildAlternateLinks(enRoute) {
  const enUrl = enRoute === '' ? `${siteUrl}/` : `${siteUrl}/${enRoute}`;
  const alternates = [];
  for (const l of locales) {
    if (l.toLocal[enRoute] !== undefined) {
      const localSlug = l.toLocal[enRoute];
      alternates.push({
        hreflang: l.code,
        href: localSlug ? `${siteUrl}/${l.code}/${localSlug}` : `${siteUrl}/${l.code}`
      });
    }
  }
  if (alternates.length === 0) return '';
  return [
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${enUrl}" />`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${enUrl}" />`,
    ...alternates.map(a => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`)
  ].join('\n') + '\n';
}

let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
`;

let totalUrls = 0;

// 1. Canonical English URLs (200 OK, zero redirects)
for (const route of Object.keys(metadata)) {
  const loc = route === '' ? `${siteUrl}/` : `${siteUrl}/${route}`;
  const altLinks = buildAlternateLinks(route);
  xml += `  <url>
    <loc>${loc}</loc>
    <lastmod>${currentDate}</lastmod>
${altLinks}  </url>\n`;
  totalUrls++;
}

// 2. Canonical Localized URLs (with matching bi-directional hreflang)
for (const l of locales) {
  const lData = JSON.parse(fs.readFileSync(l.file, 'utf8'));
  const toEn = Object.fromEntries(Object.entries(l.toLocal).map(([en, loc]) => [loc, en]));
  for (const localRoute of Object.keys(lData)) {
    const loc = localRoute === '' ? `${siteUrl}/${l.code}` : `${siteUrl}/${l.code}/${localRoute}`;
    const enRoute = toEn[localRoute] !== undefined ? toEn[localRoute] : '';
    const altLinks = buildAlternateLinks(enRoute);
    xml += `  <url>
    <loc>${loc}</loc>
    <lastmod>${currentDate}</lastmod>
${altLinks}  </url>\n`;
    totalUrls++;
  }
}

xml += `</urlset>\n`;

fs.writeFileSync('public/sitemap.xml', xml, 'utf8');
console.log(`Successfully generated clean public/sitemap.xml with ${totalUrls} canonical URLs!`);
