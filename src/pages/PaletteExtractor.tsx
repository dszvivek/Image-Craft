import React, { useState, useEffect, useRef } from 'react';
import { Palette, Copy, RefreshCw, Check, FileCode, ImageIcon, ShieldCheck } from 'lucide-react';
import { DropZone } from '../components/DropZone';
import { extractDominantColors } from '../utils/colorExtractor';
import type { ColorSwatch } from '../types';
import { SEO } from '../components/SEO';
import { ToolGuide } from '../components/ToolGuide';
import { DemoPreview } from '../components/DemoPreview';

export const PaletteExtractor: React.FC = () => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string>('');
  const [palette, setPalette] = useState<ColorSwatch[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedType, setCopiedType] = useState<'hex' | 'rgb' | null>(null);
  const [paletteCount, setPaletteCount] = useState<number>(6);

  const handleFilesSelected = (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      setOriginalFile(file);
      setOriginalUrl(URL.createObjectURL(file));
    }
  };

  useEffect(() => {
    if (!originalUrl) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsProcessing(true);
    const img = new Image();
    img.src = originalUrl;
    img.onload = () => {
      const colors = extractDominantColors(img, paletteCount);
      setPalette(colors);
      setIsProcessing(false);
    };
    img.onerror = () => {
      setIsProcessing(false);
    };
  }, [originalUrl, paletteCount]);

  const handleCopyText = (text: string, index: number, type: 'hex' | 'rgb') => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setCopiedType(type);
    setTimeout(() => {
      setCopiedIndex(null);
      setCopiedType(null);
    }, 1500);
  };

  const downloadJSON = () => {
    if (palette.length === 0 || !originalFile) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(palette, null, 2));
    const lastDot = originalFile.name.lastIndexOf('.');
    const baseName = lastDot > 0 ? originalFile.name.substring(0, lastDot) : originalFile.name;
    const link = document.createElement('a');
    link.href = dataStr;
    link.download = `${baseName}_palette.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadCSS = () => {
    if (palette.length === 0 || !originalFile) return;
    let cssContent = `/* Color Palette Extracted from ${originalFile.name} */\n:root {\n`;
    palette.forEach((color, i) => {
      cssContent += `  --color-dominant-${i + 1}: ${color.hex};\n`;
    });
    cssContent += `}\n`;

    const blob = new Blob([cssContent], { type: 'text/css;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const lastDot = originalFile.name.lastIndexOf('.');
    const baseName = lastDot > 0 ? originalFile.name.substring(0, lastDot) : originalFile.name;
    const link = document.createElement('a');
    link.href = url;
    link.download = `${baseName}_palette.css`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const downloadPNGSwatch = () => {
    if (palette.length === 0 || !originalFile) return;

    const canvas = document.createElement('canvas');
    const swatchWidth = 200;
    const swatchHeight = 350;
    canvas.width = swatchWidth * palette.length;
    canvas.height = swatchHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    palette.forEach((color, index) => {
      const x = index * swatchWidth;
      ctx.fillStyle = color.hex;
      ctx.fillRect(x, 0, swatchWidth, swatchHeight * 0.7);
      ctx.fillStyle = '#F4F7FB';
      ctx.fillRect(x, swatchHeight * 0.7, swatchWidth, swatchHeight * 0.3);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(color.hex.toUpperCase(), x + swatchWidth / 2, swatchHeight * 0.82);
      ctx.fillStyle = '#475569';
      ctx.font = '12px monospace';
      ctx.fillText(color.rgb, x + swatchWidth / 2, swatchHeight * 0.92);
    });

    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const lastDot = originalFile.name.lastIndexOf('.');
        const baseName = lastDot > 0 ? originalFile.name.substring(0, lastDot) : originalFile.name;
        const link = document.createElement('a');
        link.href = url;
        link.download = `${baseName}_palette.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    }, 'image/png');
  };

  const handleReset = () => {
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    setOriginalFile(null);
    setOriginalUrl('');
    setPalette([]);
  };

  const originalUrlRef = useRef<string>(originalUrl);
  useEffect(() => {
    originalUrlRef.current = originalUrl;
  }, [originalUrl]);

  useEffect(() => {
    return () => {
      if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current);
    };
  }, []);

  const paletteSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Color Palette Extractor - ImagePlumber',
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Web Browser',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    description:
      'Extract dominant color schemes and hex color codes from design mockups, images, and photos. Online color palette generator that runs 100% offline in your browser.',
    featureList: [
      'Extract 4–10 dominant color swatches',
      'K-Means color quantization analysis',
      'Copy HEX/RGB values with one click',
      'Export to CSS root variables, JSON, and PNG swatch cards',
    ],
  };

  return (
    <div className="w-full">
      <SEO
        title="Free Color Palette Extractor - Coolors Alternative"
        description="Extract dominant color schemes and HEX/RGB codes from images locally in your browser. A free, offline alternative to Coolors and Adobe Color."
        keywords="color palette extractor, extract colors from image, color scheme generator, HEX code finder, image color picker, RGB values, color swatches, design asset colors, Coolors alternative"
        schema={paletteSchema}
      />

      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-violet-50 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-400/30 rounded-full text-xs font-bold text-violet-700 dark:text-violet-300 shadow-2xs mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
            <span>Photo &amp; AI Studio · K-Means Color Analysis</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white mt-1 mb-2 tracking-tight">
            Color Palette Extractor
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium max-w-xl mx-auto leading-relaxed">
            Generate harmonized HEX, RGB, and CSS swatches from any image. Executed 100% locally inside browser memory.
          </p>
        </div>

        {!originalFile ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch max-w-5xl mx-auto">
            <div className="md:col-span-7 flex">
              <DropZone
                onFilesSelected={handleFilesSelected}
                title="Drop image to extract palette"
                subtitle="Supports JPEG, PNG, WebP, SVG"
              />
            </div>
            <div className="md:col-span-5 flex">
              <div className="studio-card rounded-2xl p-6 flex flex-col justify-between w-full relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-violet-500 to-indigo-500" />
                <div className="space-y-2.5">
                  <div className="text-[10px] font-extrabold text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-400/30 px-2.5 py-0.5 rounded-md uppercase tracking-wider inline-block">
                    Demo Preview
                  </div>
                  <h2 className="text-base font-extrabold text-slate-950 dark:text-white">How Palette Extractor Works</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                    Analyze dominant colors and generate harmonized swatches locally. Copy HEX/RGB codes or export JSON, CSS custom properties, and PNG swatch cards instantly.
                  </p>
                </div>
                <DemoPreview toolId="palette" alt="Color Palette Extractor Demo" />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-4 order-2 lg:order-1">
              <span className="text-xs font-extrabold text-slate-600 dark:text-slate-400 uppercase tracking-wider block">
                Source Design File
              </span>
              <div className="w-full h-[320px] bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex items-center justify-center p-2">
                <img src={originalUrl} alt="Source" className="max-w-full max-h-full object-contain rounded-lg shadow-md" />
              </div>

              <div className="studio-card p-5 rounded-2xl space-y-3">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <label htmlFor="palette-count-slider" className="text-slate-600 dark:text-slate-300 font-bold">
                    Swatches to Extract
                  </label>
                  <span className="font-bold font-mono tabular-nums text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-400/30 px-2.5 py-0.5 rounded-md">
                    {paletteCount} Colors
                  </span>
                </div>
                <input
                  id="palette-count-slider"
                  type="range"
                  min="4"
                  max="10"
                  value={paletteCount}
                  onChange={(e) => setPaletteCount(Number(e.target.value))}
                  className="range-styled w-full cursor-pointer"
                  style={{ '--slider-pct': `${((paletteCount - 4) / 6) * 100}%` } as React.CSSProperties}
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4 order-1 lg:order-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 studio-card rounded-2xl px-4 py-3">
                <span className="text-xs font-bold text-slate-900 dark:text-white">Extracted Swatches</span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" /> Local K-Means Analysis
                </span>
              </div>

              {isProcessing ? (
                <div className="w-full h-[250px] border border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-100/70 dark:bg-slate-900/70 flex items-center justify-center">
                  <div className="flex flex-col items-center gap-2.5">
                    <RefreshCw className="w-8 h-8 text-violet-600 dark:text-violet-400 animate-spin" />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Analyzing pixels...</span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {palette.map((color, index) => (
                    <div
                      key={index}
                      className="studio-card p-3.5 rounded-2xl flex items-center justify-between gap-4 hover:border-violet-400 dark:hover:border-violet-500/50 transition-all"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div
                          className="w-12 h-12 rounded-xl shadow-inner border border-slate-200 dark:border-slate-700 shrink-0"
                          style={{ backgroundColor: color.hex }}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white uppercase">
                              {color.hex}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyText(color.hex, index, 'hex')}
                              className="p-2 hover:bg-violet-50 dark:hover:bg-violet-500/15 rounded-lg text-slate-500 dark:text-slate-400 hover:text-violet-700 dark:hover:text-violet-300 transition cursor-pointer"
                              aria-label={`Copy HEX ${color.hex}`}
                              title="Copy HEX"
                            >
                              {copiedIndex === index && copiedType === 'hex' ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 truncate">
                              {color.rgb}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyText(color.rgb, index, 'rgb')}
                              className="p-1.5 hover:bg-violet-50 dark:hover:bg-violet-500/15 rounded-lg text-slate-500 dark:text-slate-400 hover:text-violet-700 dark:hover:text-violet-300 transition cursor-pointer"
                              aria-label={`Copy RGB ${color.rgb}`}
                              title="Copy RGB"
                            >
                              {copiedIndex === index && copiedType === 'rgb' ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {color.percentage !== undefined && (
                        <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shrink-0 tabular-nums">
                          {color.percentage}%
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {palette.length > 0 && (
                <div className="studio-card p-5 rounded-2xl space-y-4">
                  <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-400 uppercase tracking-widest block">
                    Export Palette
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={downloadPNGSwatch}
                      className="py-2.5 min-h-[44px] px-3 bg-slate-50 dark:bg-slate-800 hover:bg-violet-50 dark:hover:bg-violet-500/15 border border-slate-200 dark:border-slate-700 hover:border-violet-400 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ImageIcon className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                      PNG Swatch
                    </button>

                    <button
                      type="button"
                      onClick={downloadCSS}
                      className="py-2.5 min-h-[44px] px-3 bg-slate-50 dark:bg-slate-800 hover:bg-violet-50 dark:hover:bg-violet-500/15 border border-slate-200 dark:border-slate-700 hover:border-violet-400 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FileCode className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                      CSS Root
                    </button>

                    <button
                      type="button"
                      onClick={downloadJSON}
                      className="py-2.5 min-h-[44px] px-3 bg-slate-50 dark:bg-slate-800 hover:bg-violet-50 dark:hover:bg-violet-500/15 border border-slate-200 dark:border-slate-700 hover:border-violet-400 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Palette className="w-4 h-4 text-fuchsia-600 dark:text-fuchsia-400" />
                      JSON File
                    </button>
                  </div>

                  <div className="border-t border-slate-200/80 dark:border-slate-800 pt-3.5 flex justify-end">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="py-2.5 min-h-[44px] px-5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100 rounded-xl transition flex items-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Reset Extractor
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <ToolGuide
          toolName="Color Palette Extractor"
          introText="Extract perfect color schemes from design mockups, branding assets, or landscape photography using mathematical K-Means quantization computed on-device."
          competitorComparison={{
            alternatives: ['Coolors', 'Adobe Color Palette', 'Colormind'],
            benefit:
              'Most cloud-based palette generators limit export formats behind premium memberships or process uploads on remote databases. ImagePlumber extracts color swatches inside your browser window with zero logins.',
          }}
          steps={[
            {
              title: 'Upload Image',
              description: 'Select a photo, design asset, screenshot, or brand file to read colors.',
            },
            {
              title: 'Extract Palette',
              description:
                'The canvas sweeps pixel clusters using K-Means grouping to identify the top dominant colors along with their coverage percentage.',
            },
            {
              title: 'Export Swatches',
              description:
                'Click any individual color to copy its HEX/RGB format, or download CSS Root Variables, JSON array, or a visual PNG swatch card.',
            },
          ]}
          features={[
            'Precision color clustering engine with weight coverage percentage.',
            'Copy HEX and RGB color formats to clipboard with a single click.',
            'Download formatted code packages (JSON and CSS root declarations).',
            'Download visual swatch cards (PNG) for direct Figma/Photoshop imports.',
            'Runs completely client-side to ensure intellectual design assets stay private.',
          ]}
          faq={[
            {
              q: 'How does it find the dominant colors?',
              a: 'It scans the pixel array of the uploaded image and applies K-Means color quantization to group adjacent hues and return the centroids of the largest clusters.',
            },
            {
              q: 'Can I extract colors from SVGs?',
              a: 'Yes, any raster or SVG asset rendered on a canvas can be parsed to extract dominant color profiles.',
            },
            {
              q: 'Is my design asset secure?',
              a: 'Absolutely. All pixel scanning runs inside your browser canvas sandbox with zero external uploads.',
            },
          ]}
        />
      </div>
    </div>
  );
};
