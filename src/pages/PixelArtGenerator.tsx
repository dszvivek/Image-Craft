import React, { useState, useEffect, useRef } from 'react';
import { Download, RefreshCw, Gamepad2, Grid, Eye } from 'lucide-react';
import { DropZone } from '../components/DropZone';
import { SEO } from '../components/SEO';
import { ToolGuide } from '../components/ToolGuide';
import { DemoPreview } from '../components/DemoPreview';
import { downloadCanvasSafe, stripFileExtension, triggerBlobDownload } from '../utils/canvasExport';

interface PaletteOption {
  id: string;
  name: string;
  colors: string[] | null;
  description: string;
}

const PALETTES: PaletteOption[] = [
  {
    id: 'original',
    name: 'Full Truecolor',
    colors: null,
    description: 'Preserves original photo colors quantized into pixel blocks'
  },
  {
    id: 'gameboy',
    name: 'Nintendo Game Boy (4-Color)',
    colors: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'],
    description: 'Classic 1989 monochrome dot matrix green'
  },
  {
    id: 'pico8',
    name: 'PICO-8 Fantasy Console (16-Color)',
    colors: [
      '#000000', '#1D2B53', '#7E2553', '#008751', '#AB5236', '#5F574F',
      '#C2C3C7', '#FFF1E8', '#FF004D', '#FFA300', '#FFEC27', '#00E436',
      '#29ADFF', '#83769C', '#FF77A8', '#FFCCAA'
    ],
    description: 'Vibrant 16-color indie game development palette'
  },
  {
    id: 'c64',
    name: 'Commodore 64 (16-Color)',
    colors: [
      '#000000', '#FFFFFF', '#880000', '#AAFFEE', '#CC44CC', '#00CC55',
      '#0000AA', '#EEEE77', '#DD8855', '#664400', '#FF7777', '#333333',
      '#777777', '#AAFF66', '#0088FF', '#BBBBBB'
    ],
    description: 'Iconic 1982 home computer muted warm tones'
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk Neon (10-Color)',
    colors: [
      '#050510', '#2B0938', '#5E1156', '#9B195C', '#E22B5A',
      '#FF5376', '#FF8E80', '#FFD09B', '#00F0FF', '#7000FF'
    ],
    description: 'High-contrast synthetic violet, magenta and cyan glow'
  },
  {
    id: 'monochrome',
    name: '1-Bit Monochrome (2-Color)',
    colors: ['#000000', '#FFFFFF'],
    description: 'Pure high-contrast black and white pixel binary'
  }
];

// Helper to convert HEX to RGB
function hexToRgb(hex: string): [number, number, number] {
  const c = hex.replace('#', '');
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return [r, g, b];
}

// Find closest color in palette using Euclidean distance
function getNearestColor(r: number, g: number, b: number, palette: [number, number, number][]): [number, number, number] {
  let minDistance = Infinity;
  let nearest = palette[0];

  for (let i = 0; i < palette.length; i++) {
    const pr = palette[i][0];
    const pg = palette[i][1];
    const pb = palette[i][2];

    const dist = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
    if (dist < minDistance) {
      minDistance = dist;
      nearest = palette[i];
    }
  }
  return nearest;
}

// 4x4 Bayer Dithering Matrix
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

interface PixelArtGeneratorProps {
  pageTitle?: string;
  pageSubtitle?: string;
}

export const PixelArtGenerator: React.FC<PixelArtGeneratorProps> = ({
  pageTitle,
  pageSubtitle,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imageSize, setImageSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  // Settings
  const [pixelSize, setPixelSize] = useState<number>(12); // 2 to 64 px
  const [selectedPaletteId, setSelectedPaletteId] = useState<string>('gameboy');
  const [ditherMode, setDitherMode] = useState<'none' | 'floyd-steinberg' | 'bayer'>('floyd-steinberg');
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [contrastBoost, setContrastBoost] = useState<number>(15); // -50 to +50

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<'png' | 'svg' | 'webp'>('png');
  const [isComparing, setIsComparing] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const imageUrlRef = useRef<string>('');
  const quantizedGridRef = useRef<{
    gridW: number;
    gridH: number;
    blockSize: number;
    width: number;
    height: number;
    colors: [number, number, number][];
  } | null>(null);

  useEffect(() => {
    imageUrlRef.current = imageUrl;
  }, [imageUrl]);

  useEffect(() => {
    return () => {
      if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
    };
  }, []);

  const handleFilesSelected = (files: File[]) => {
    if (files.length > 0) {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
      const f = files[0];
      setFile(f);
      const url = URL.createObjectURL(f);
      setImageUrl(url);

      const img = new Image();
      img.src = url;
      img.onload = () => {
        setImageSize({ width: img.naturalWidth, height: img.naturalHeight });
      };
    }
  };

  // Render Pixel Art on Canvas
  useEffect(() => {
    if (!imageUrl || imageSize.width === 0 || imageSize.height === 0) return;

    const img = new Image();
    img.src = imageUrl;
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const w = imageSize.width;
      const h = imageSize.height;
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      // 1. Draw source image
      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;

      // Active palette RGB array
      const activePalette = PALETTES.find((p) => p.id === selectedPaletteId);
      const rgbPalette = activePalette?.colors ? activePalette.colors.map(hexToRgb) : null;

      // Downsampled low-res grid dimensions
      const blockSize = Math.max(2, pixelSize);
      const gridW = Math.ceil(w / blockSize);
      const gridH = Math.ceil(h / blockSize);

      // Create low-res buffer for pixel block averages
      const lowRes: [number, number, number][] = new Array(gridW * gridH);

      // Step A: Downsample by averaging blocks
      for (let gy = 0; gy < gridH; gy++) {
        for (let gx = 0; gx < gridW; gx++) {
          const startX = gx * blockSize;
          const startY = gy * blockSize;
          const endX = Math.min(w, startX + blockSize);
          const endY = Math.min(h, startY + blockSize);

          let rSum = 0;
          let gSum = 0;
          let bSum = 0;
          let count = 0;

          for (let y = startY; y < endY; y++) {
            for (let x = startX; x < endX; x++) {
              const idx = (y * w + x) * 4;
              rSum += data[idx];
              gSum += data[idx + 1];
              bSum += data[idx + 2];
              count++;
            }
          }

          let avgR = count > 0 ? rSum / count : 0;
          let avgG = count > 0 ? gSum / count : 0;
          let avgB = count > 0 ? bSum / count : 0;

          // Apply Contrast Boost
          if (contrastBoost !== 0) {
            const factor = (259 * (contrastBoost + 255)) / (255 * (259 - contrastBoost));
            avgR = Math.max(0, Math.min(255, factor * (avgR - 128) + 128));
            avgG = Math.max(0, Math.min(255, factor * (avgG - 128) + 128));
            avgB = Math.max(0, Math.min(255, factor * (avgB - 128) + 128));
          }

          lowRes[gy * gridW + gx] = [avgR, avgG, avgB];
        }
      }

      // Step B: Palette Quantization & Dithering
      const quantized: [number, number, number][] = new Array(gridW * gridH);

      if (rgbPalette) {
        if (ditherMode === 'floyd-steinberg') {
          // Floyd-Steinberg error diffusion on low-res grid
          const errBuffer: [number, number, number][] = lowRes.map((c) => [...c]);

          for (let gy = 0; gy < gridH; gy++) {
            for (let gx = 0; gx < gridW; gx++) {
              const idx = gy * gridW + gx;
              const [currR, currG, currB] = errBuffer[idx];

              const clampedR = Math.max(0, Math.min(255, currR));
              const clampedG = Math.max(0, Math.min(255, currG));
              const clampedB = Math.max(0, Math.min(255, currB));

              const [nearestR, nearestG, nearestB] = getNearestColor(clampedR, clampedG, clampedB, rgbPalette);
              quantized[idx] = [nearestR, nearestG, nearestB];

              const errR = clampedR - nearestR;
              const errG = clampedG - nearestG;
              const errB = clampedB - nearestB;

              // Diffuse errors: (x+1, y) 7/16, (x-1, y+1) 3/16, (x, y+1) 5/16, (x+1, y+1) 1/16
              if (gx + 1 < gridW) {
                const rightIdx = gy * gridW + (gx + 1);
                errBuffer[rightIdx][0] += errR * (7 / 16);
                errBuffer[rightIdx][1] += errG * (7 / 16);
                errBuffer[rightIdx][2] += errB * (7 / 16);
              }
              if (gy + 1 < gridH) {
                if (gx - 1 >= 0) {
                  const downLeft = (gy + 1) * gridW + (gx - 1);
                  errBuffer[downLeft][0] += errR * (3 / 16);
                  errBuffer[downLeft][1] += errG * (3 / 16);
                  errBuffer[downLeft][2] += errB * (3 / 16);
                }
                const down = (gy + 1) * gridW + gx;
                errBuffer[down][0] += errR * (5 / 16);
                errBuffer[down][1] += errG * (5 / 16);
                errBuffer[down][2] += errB * (5 / 16);
                if (gx + 1 < gridW) {
                  const downRight = (gy + 1) * gridW + (gx + 1);
                  errBuffer[downRight][0] += errR * (1 / 16);
                  errBuffer[downRight][1] += errG * (1 / 16);
                  errBuffer[downRight][2] += errB * (1 / 16);
                }
              }
            }
          }
        } else if (ditherMode === 'bayer') {
          // Bayer 4x4 Ordered Dithering
          for (let gy = 0; gy < gridH; gy++) {
            for (let gx = 0; gx < gridW; gx++) {
              const idx = gy * gridW + gx;
              const [r, g, b] = lowRes[idx];
              const bayerValue = (BAYER_4X4[gy % 4][gx % 4] / 16 - 0.5) * 45;

              const shiftedR = Math.max(0, Math.min(255, r + bayerValue));
              const shiftedG = Math.max(0, Math.min(255, g + bayerValue));
              const shiftedB = Math.max(0, Math.min(255, b + bayerValue));

              quantized[idx] = getNearestColor(shiftedR, shiftedG, shiftedB, rgbPalette);
            }
          }
        } else {
          // Direct nearest color (no dithering)
          for (let i = 0; i < lowRes.length; i++) {
            const [r, g, b] = lowRes[i];
            quantized[i] = getNearestColor(r, g, b, rgbPalette);
          }
        }
      } else {
        // Truecolor (no palette mapping)
        for (let i = 0; i < lowRes.length; i++) {
          quantized[i] = [Math.round(lowRes[i][0]), Math.round(lowRes[i][1]), Math.round(lowRes[i][2])];
        }
      }

      // Cache clean ungridded quantized colors for fast, exact SVG export
      quantizedGridRef.current = {
        gridW,
        gridH,
        blockSize,
        width: w,
        height: h,
        colors: quantized,
      };

      // Step C: Render Blocks Back to Canvas
      for (let gy = 0; gy < gridH; gy++) {
        for (let gx = 0; gx < gridW; gx++) {
          const idx = gy * gridW + gx;
          const [qr, qg, qb] = quantized[idx];
          const startX = gx * blockSize;
          const startY = gy * blockSize;
          const blockW = Math.min(blockSize, w - startX);
          const blockH = Math.min(blockSize, h - startY);

          ctx.fillStyle = `rgb(${qr},${qg},${qb})`;
          ctx.fillRect(startX, startY, blockW, blockH);

          if (showGrid && blockSize >= 4) {
            ctx.strokeStyle = 'rgba(0,0,0,0.18)';
            ctx.lineWidth = 1;
            ctx.strokeRect(startX + 0.5, startY + 0.5, blockW - 1, blockH - 1);
          }
        }
      }
    };
  }, [imageUrl, imageSize, pixelSize, selectedPaletteId, ditherMode, showGrid, contrastBoost]);

  // Export SVG Vector Grid directly from quantized color grid (no CRT grid artifacts or OOB reads)
  const generateSvgContent = (): string => {
    const grid = quantizedGridRef.current;
    if (!grid || !grid.width || !grid.height) return '';
    const { gridW, gridH, blockSize, width, height, colors } = grid;

    const parts: string[] = [
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`,
    ];

    for (let gy = 0; gy < gridH; gy++) {
      for (let gx = 0; gx < gridW; gx++) {
        const x = gx * blockSize;
        const y = gy * blockSize;
        const rectW = Math.min(blockSize, width - x);
        const rectH = Math.min(blockSize, height - y);
        const [r, g, b] = colors[gy * gridW + gx];
        const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
        parts.push(`  <rect x="${x}" y="${y}" width="${rectW}" height="${rectH}" fill="${hex}"/>`);
      }
    }
    parts.push('</svg>');
    return parts.join('\n');
  };

  const handleDownload = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsProcessing(true);
    try {
      const originalName = file ? stripFileExtension(file.name) : 'pixel-art';

      if (exportFormat === 'svg') {
        const svgString = generateSvgContent();
        if (svgString) {
          const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
          triggerBlobDownload(blob, `${originalName}-pixel-art.svg`);
        }
      } else {
        const mime = exportFormat === 'webp' ? 'image/webp' : 'image/png';
        await downloadCanvasSafe(canvas, `${originalName}-pixel-art.${exportFormat}`, mime);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    quantizedGridRef.current = null;
    setFile(null);
    setImageUrl('');
    setImageSize({ width: 0, height: 0 });
    setPixelSize(12);
    setSelectedPaletteId('gameboy');
    setDitherMode('floyd-steinberg');
  };

  const pixelSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': 'Pixel Art & 8-Bit Retro Converter - ImagePlumber',
    'applicationCategory': 'MultimediaApplication',
    'operatingSystem': 'Web Browser',
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'USD',
    },
    'description': 'Convert photos into 8-bit retro pixel art online for free. Game Boy, NES, PICO-8 palettes with Floyd-Steinberg dithering and SVG/PNG export.',
    'featureList': [
      'Pixel block size slider (2 to 64px)',
      'Game Boy, PICO-8, Commodore 64, and Cyberpunk retro palettes',
      'Floyd-Steinberg and Bayer 4x4 ordered dithering algorithms',
      'Lossless PNG, WebP, and SVG vector grid export'
    ]
  };

  return (
    <div className="py-8 md:py-12 max-w-7xl mx-auto px-4 sm:px-6">
      <SEO
        title={pageTitle || "Pixel Art Generator & 8-Bit Photo Converter Free | ImagePlumber"}
        description={pageSubtitle || "Turn photos into 8-bit retro pixel art with Game Boy, NES, and PICO-8 palettes and Floyd-Steinberg dithering. 100% private in-browser tool."}
schema={pixelSchema}
      />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fuchsia-50 dark:bg-fuchsia-500/15 border border-fuchsia-200 dark:border-fuchsia-400/30 text-fuchsia-700 dark:text-fuchsia-300 text-xs font-bold tracking-wide mb-3">
          <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
          <span>Creative Art &amp; FX · 8-Bit Retro Dither Engine</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight leading-tight mb-2.5">
          {pageTitle || 'Pixel Art & 8-Bit Converter'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-medium leading-relaxed">
          {pageSubtitle || 'Transform any image into authentic vintage console pixel art with Game Boy, NES, and PICO-8 palettes and error-diffusion dithering.'}
        </p>
      </div>

      <div className="max-w-5xl mx-auto">
        {!imageUrl ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch max-w-5xl mx-auto">
            <div className="md:col-span-7 flex">
              <DropZone
                onFilesSelected={handleFilesSelected}
                title="Drop photo to convert to 8-bit pixel art"
                subtitle="Supports JPG, PNG, WebP, HEIC up to 50MB"
              />
            </div>
            <div className="md:col-span-5 flex">
              <div className="studio-card rounded-2xl p-6 flex flex-col justify-between w-full relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-fuchsia-500 to-pink-500" />
                <div className="space-y-2.5">
                  <div className="text-[10px] font-extrabold text-fuchsia-700 dark:text-fuchsia-300 bg-fuchsia-50 dark:bg-fuchsia-500/15 border border-fuchsia-200 dark:border-fuchsia-400/30 px-2.5 py-0.5 rounded-md uppercase tracking-wider inline-block">
                    Retro Dither Lab
                  </div>
                  <h2 className="text-base font-extrabold text-slate-950 dark:text-white">Vintage Console Emulation</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                    Quantize your images into Game Boy green dot-matrix screens, NES 8-bit sprites, or PICO-8 fantasy graphics.
                  </p>
                </div>
                <DemoPreview toolId="pixelart" alt="Pixel Art Generator Preview" />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Control Sidebar (5 cols) */}
            <div className="lg:col-span-5 space-y-6 order-2 lg:order-1">
              <div className="premium-bento p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-5 shadow-xl shadow-slate-200/20 dark:shadow-none">
                
                {/* 1-Tap Presets Bar */}
                <div className="space-y-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    Quick Style Presets
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { label: '⚡ 8-Bit Retro', size: 16, pal: 'gameboy', dither: 'floyd-steinberg' },
                      { label: '✨ 16-Bit Arcade', size: 8, pal: 'pico8', dither: 'bayer' },
                      { label: '🎨 Fine Synth', size: 4, pal: 'cyberpunk', dither: 'none' },
                    ].map((preset, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setPixelSize(preset.size);
                          setSelectedPaletteId(preset.pal);
                          setDitherMode(preset.dither as any);
                        }}
                        className="py-2 px-1.5 rounded-xl text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/40 text-slate-700 dark:text-slate-300 hover:text-fuchsia-600 border border-slate-200/60 dark:border-slate-700/60 transition cursor-pointer active:scale-95 text-center truncate"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pixel Block Size with Touch Steppers */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Grid className="w-3.5 h-3.5 text-fuchsia-500" />
                      <span>Pixel Block Size</span>
                    </span>
                    <div className="flex items-center gap-1.5 font-mono text-fuchsia-600">
                      <button 
                        onClick={() => setPixelSize(Math.max(2, pixelSize - 2))}
                        className="w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-xs font-black cursor-pointer active:scale-90 transition"
                        title="Smaller pixel blocks"
                      >
                        -
                      </button>
                      <span className="min-w-[36px] text-center font-bold">{pixelSize} px</span>
                      <button 
                        onClick={() => setPixelSize(Math.min(48, pixelSize + 2))}
                        className="w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-xs font-black cursor-pointer active:scale-90 transition"
                        title="Larger pixel blocks"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="48"
                    step="2"
                    value={pixelSize}
                    onChange={(e) => setPixelSize(Number(e.target.value))}
                    className="range-styled w-full accent-fuchsia-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                    <span>Fine Detail (2px)</span>
                    <span>Blocky Retro (48px)</span>
                  </div>
                </div>

                {/* Hardware Palette Selector */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    Console Palette
                  </label>
                  <div className="space-y-1.5">
                    {PALETTES.map((pal) => (
                      <button
                        key={pal.id}
                        onClick={() => setSelectedPaletteId(pal.id)}
                        className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 active:scale-[0.98] ${
                          selectedPaletteId === pal.id
                            ? 'bg-fuchsia-50 dark:bg-fuchsia-950/40 border-fuchsia-400 dark:border-fuchsia-600 shadow-sm ring-1 ring-fuchsia-500/20'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                            {pal.name}
                          </span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate max-w-[200px]">
                            {pal.description}
                          </span>
                        </div>
                        {pal.colors && (
                          <div className="flex gap-0.5 shrink-0">
                            {pal.colors.slice(0, 5).map((c, i) => (
                              <div
                                key={i}
                                className="w-3.5 h-3.5 rounded-md border border-slate-300 dark:border-slate-700"
                                style={{ backgroundColor: c }}
                              />
                            ))}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dithering Mode */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                    Dithering Algorithm
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'floyd-steinberg', label: 'Floyd-Steinberg' },
                        { id: 'bayer', label: 'Bayer 4x4' },
                        { id: 'none', label: 'Flat (None)' }
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setDitherMode(m.id)}
                        className={`py-2 px-1 rounded-xl text-xs font-bold transition-all cursor-pointer text-center active:scale-95 ${
                          ditherMode === m.id
                            ? 'bg-fuchsia-600 text-white shadow-sm'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Options: Contrast Boost & Pixel Grid */}
                <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-600 dark:text-slate-400">
                      <span>Contrast Boost</span>
                      <div className="flex items-center gap-1.5 font-mono text-fuchsia-600">
                        <button 
                          onClick={() => setContrastBoost(Math.max(-30, contrastBoost - 5))}
                          className="w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-xs font-black cursor-pointer active:scale-90 transition"
                        >
                          -
                        </button>
                        <span className="min-w-[32px] text-center">{contrastBoost > 0 ? `+${contrastBoost}` : contrastBoost}</span>
                        <button 
                          onClick={() => setContrastBoost(Math.min(40, contrastBoost + 5))}
                          className="w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-xs font-black cursor-pointer active:scale-90 transition"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="-30"
                      max="40"
                      step="5"
                      value={contrastBoost}
                      onChange={(e) => setContrastBoost(Number(e.target.value))}
                      className="range-styled w-full accent-fuchsia-600"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      CRT Pixel Grid Lines
                    </span>
                    <button
                      onClick={() => setShowGrid(!showGrid)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer active:scale-95 ${
                        showGrid
                          ? 'bg-fuchsia-50 dark:bg-fuchsia-950/50 border-fuchsia-400 text-fuchsia-600 dark:text-fuchsia-400 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                      }`}
                    >
                      {showGrid ? 'Visible' : 'Hidden'}
                    </button>
                  </div>
                </div>

                {/* Export Options */}
                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Export Format
                    </label>
                    <div className="flex gap-1.5">
                      {(['png', 'svg', 'webp'] as const).map((fmt) => (
                        <button
                          key={fmt}
                          onClick={() => setExportFormat(fmt)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer active:scale-95 ${
                            exportFormat === fmt
                              ? 'bg-fuchsia-600 text-white shadow-xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {fmt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleReset}
                    className="flex-1 py-3 px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Reset</span>
                  </button>
                  <button
                    onClick={handleDownload}
                    disabled={isProcessing}
                    className="flex-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-700 hover:to-pink-700 text-white font-bold text-xs shadow-lg shadow-fuchsia-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download {exportFormat.toUpperCase()}</span>
                  </button>
                </div>

              </div>
            </div>

            {/* Stage (7 cols) */}
            <div ref={previewContainerRef} className="lg:col-span-7 space-y-4 order-1 lg:order-2">
              <div className="relative rounded-3xl bg-slate-950/5 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 p-4 min-h-[420px] flex items-center justify-center overflow-hidden">
                
                {/* Canvas is kept mounted at all times to prevent destroying pixel buffer */}
                <canvas
                  ref={canvasRef}
                  className={`max-w-full max-h-[600px] object-contain rounded-2xl shadow-xl transition-all select-none [image-rendering:pixelated] ${
                    isComparing ? 'opacity-0' : 'opacity-100'
                  }`}
                />

                {/* Hold to Compare Overlay */}
                {isComparing && (
                  <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none animate-fade-in z-10">
                    <img
                      src={imageUrl}
                      alt="Original"
                      className="max-w-full max-h-[600px] object-contain rounded-2xl shadow-xl select-none"
                    />
                    <span className="absolute top-7 left-7 bg-black/80 backdrop-blur-md text-amber-300 border border-amber-500/40 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg">
                      Original Photo
                    </span>
                  </div>
                )}

                {/* Hold to Compare Live Button */}
                <button
                  onMouseDown={(e) => { e.preventDefault(); setIsComparing(true); }}
                  onMouseUp={() => setIsComparing(false)}
                  onMouseLeave={() => setIsComparing(false)}
                  onTouchStart={(e) => { e.preventDefault(); setIsComparing(true); }}
                  onTouchEnd={(e) => { e.preventDefault(); setIsComparing(false); }}
                  onTouchCancel={() => setIsComparing(false)}
                  onContextMenu={(e) => e.preventDefault()}
                  className={`absolute top-4 right-4 px-2.5 py-1 rounded-xl text-[10px] font-bold border transition flex items-center gap-1 cursor-pointer select-none backdrop-blur-md shadow-sm active:scale-95 z-20 ${
                    isComparing 
                      ? 'bg-amber-500 text-white border-amber-600 ring-2 ring-amber-400/40' 
                      : 'bg-white/90 dark:bg-slate-900/90 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{isComparing ? 'Original' : 'Hold to Compare'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-2 font-medium">
                <span>Resolution: {imageSize.width} × {imageSize.height} px</span>
                <span>Hardware Quantized in Local RAM</span>
              </div>
            </div>

          </div>
        )}

        {/* Floating Mobile Bottom Action Dock */}
        {imageUrl && (
          <div className="fixed bottom-4 left-4 right-4 sm:hidden z-30 flex items-center justify-between p-2.5 bg-slate-900/90 dark:bg-slate-900/95 text-white rounded-2xl backdrop-blur-xl shadow-2xl border border-white/10 animate-fade-in">
            <button
              onClick={() => {
                previewContainerRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="py-2 px-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 transition"
            >
              <Eye className="w-4 h-4 text-fuchsia-400" />
              <span>Canvas</span>
            </button>

            <button
              onClick={handleDownload}
              disabled={isProcessing}
              className="py-2 px-4 bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer active:scale-95 transition"
            >
              <Download className="w-4 h-4" />
              <span>Export {exportFormat.toUpperCase()}</span>
            </button>
          </div>
        )}

        {/* SEO Guide Section */}
        <div className="mt-16 border-t border-slate-200/60 dark:border-slate-800 pt-12">
          <ToolGuide
            toolName="Pixel Art & 8-Bit Retro Photo Converter"
            introText="Transform modern digital photos into nostalgic 8-bit pixel art inspired by vintage gaming consoles and retro computers."
            competitorComparison={{
              alternatives: ['PixelMe', 'Piskel', 'iLoveIMG Pixelate'],
              benefit: 'Our pixel art converter features authentic hardware palette quantization (Game Boy, NES, PICO-8, Commodore 64) with Floyd-Steinberg error-diffusion dithering and lossless SVG vector grid export.',
            }}
            steps={[
              { title: 'Upload Image', description: 'Drop any photograph or graphic into the pixel art studio.' },
              { title: 'Adjust Block Size', description: 'Use the pixel size slider to choose between fine retro details or chunky 8-bit blocks.' },
              { title: 'Select Console Palette', description: 'Choose between Game Boy olive greens, PICO-8 16-color sprites, or Commodore 64 tones.' },
              { title: 'Export Lossless or SVG', description: 'Download your pixel masterpiece in crisp PNG, WebP, or scalable vector SVG.' },
            ]}
            features={[
              'Floyd-Steinberg and Bayer 4x4 ordered dithering algorithms',
              'Authentic hardware palettes for Game Boy, PICO-8, NES, and C64',
              'Vector SVG grid export for infinite scalable prints',
              '100% Client-side sandbox rendering with zero cloud uploads'
            ]}
            faq={[
              { q: 'What makes Floyd-Steinberg dithering special for pixel art?', a: 'Floyd-Steinberg dithering diffuses quantization errors across neighboring pixels, creating smooth gradient illusions even when restricted to 4 or 16 vintage hardware colors.' },
              { q: 'Can I export scalable vector SVG pixel art?', a: 'Yes! Select the SVG export format to download clean vector rectangles that scale infinitely without blurring.' }
            ]}
          />
        </div>

      </div>
    </div>
  );
};
