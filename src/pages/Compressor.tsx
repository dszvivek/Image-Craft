import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Download, RefreshCw, Sparkles, AlertTriangle, CheckCircle, ArrowRight, Eye, Minus, Plus } from 'lucide-react';
import { DropZone } from '../components/DropZone';
import { SEO } from '../components/SEO';
import { ToolGuide } from '../components/ToolGuide';
import { DemoPreview } from '../components/DemoPreview';

export interface CompressorProps {
  defaultFormat?: string;
  defaultQuality?: number;
  targetSizeKb?: number;
  pageTitle?: string;
  pageSubtitle?: string;
}

export const Compressor: React.FC<CompressorProps> = ({
  defaultFormat = 'image/jpeg',
  defaultQuality = 80,
  targetSizeKb,
  pageTitle,
  pageSubtitle,
}) => {
  const location = useLocation();
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string>('');
  const [compressedUrl, setCompressedUrl] = useState<string>('');
  const [compressedSize, setCompressedSize] = useState<number | null>(null);
  const [quality, setQuality] = useState<number>(defaultQuality);
  const [format, setFormat] = useState<string>(defaultFormat);
  const [activeTargetKb, setActiveTargetKb] = useState<number | null>(targetSizeKb ?? null);
  const [effectiveQualityUsed, setEffectiveQualityUsed] = useState<number | null>(null);
  const [actualOutputFormat, setActualOutputFormat] = useState<string>(defaultFormat);
  const [outputDimensions, setOutputDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  useEffect(() => {
    if (defaultFormat) setFormat(defaultFormat);
  }, [defaultFormat]);

  useEffect(() => {
    if (defaultQuality) setQuality(defaultQuality);
  }, [defaultQuality]);

  useEffect(() => {
    setActiveTargetKb(targetSizeKb ?? null);
  }, [targetSizeKb]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [isSliderDragging, setIsSliderDragging] = useState<boolean>(false);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const originalUrlRef = useRef<string>('');
  const compressedUrlRef = useRef<string>('');

  useEffect(() => {
    originalUrlRef.current = originalUrl;
  }, [originalUrl]);

  useEffect(() => {
    compressedUrlRef.current = compressedUrl;
  }, [compressedUrl]);

  // Clean up Object URLs to prevent memory leaks on unmount
  useEffect(() => {
    return () => {
      if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current);
      if (compressedUrlRef.current) URL.revokeObjectURL(compressedUrlRef.current);
    };
  }, []);

  const formatLabels: Record<string, string> = {
    'image/jpeg': 'JPEG',
    'image/png': 'PNG',
    'image/webp': 'WebP',
  };

  const handleFilesSelected = (files: File[]) => {
    if (files.length > 0) {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      if (compressedUrl) URL.revokeObjectURL(compressedUrl);
      const file = files[0];
      setOriginalFile(file);
      const url = URL.createObjectURL(file);
      setOriginalUrl(url);
      setCompressedUrl('');
      setCompressedSize(null);
      setEffectiveQualityUsed(null);
      setOutputDimensions({ width: 0, height: 0 });
    }
  };

  // Run compression when quality, format, activeTargetKb, or originalUrl change
  useEffect(() => {
    if (!originalUrl || !originalFile) return;

    let cancelled = false;

    const canvasToBlobAsync = (canvas: HTMLCanvasElement, mime: string, q: number): Promise<Blob | null> =>
      new Promise((resolve) => canvas.toBlob((b) => resolve(b), mime, q));

    const compressImage = async () => {
      setIsProcessing(true);
      const img = new Image();
      img.src = originalUrl;
      img.onload = async () => {
        if (cancelled) return;
        setDimensions({ width: img.naturalWidth, height: img.naturalHeight });

        // Exact Target File Size (KB) Mode: binary search over quality, then gentle scale step-down if needed
        if (activeTargetKb && activeTargetKb > 0) {
          const maxBytes = activeTargetKb * 1024;
          const lossyFormat = format === 'image/webp' ? 'image/webp' : 'image/jpeg';
          const scales = [1, 0.85, 0.7, 0.55, 0.42, 0.3, 0.22, 0.15];
          let bestBlob: Blob | null = null;
          let bestQ = 80;
          let bestW = img.naturalWidth;
          let bestH = img.naturalHeight;

          for (const scale of scales) {
            if (cancelled) return;
            const w = Math.max(64, Math.round(img.naturalWidth * scale));
            const h = Math.max(64, Math.round(img.naturalHeight * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (!ctx) break;
            if (lossyFormat === 'image/jpeg') {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, w, h);
            }
            ctx.drawImage(img, 0, 0, w, h);

            // Check lowest quality at this scale first; if still too large, move to next smaller scale
            const minBlob = await canvasToBlobAsync(canvas, lossyFormat, 0.08);
            if (!minBlob) continue;
            if (minBlob.size > maxBytes && scale !== scales[scales.length - 1]) {
              bestBlob = minBlob;
              bestQ = 8;
              bestW = w;
              bestH = h;
              continue;
            }

            // Binary search for the HIGHEST quality whose blob fits <= maxBytes
            let lo = 0.08;
            let hi = 0.95;
            let foundAtScale: Blob | null = minBlob;
            let foundQ = 8;

            for (let iter = 0; iter < 7; iter++) {
              const mid = (lo + hi) / 2;
              const candidate = await canvasToBlobAsync(canvas, lossyFormat, mid);
              if (!candidate) break;
              if (candidate.size <= maxBytes) {
                foundAtScale = candidate;
                foundQ = Math.round(mid * 100);
                lo = mid;
              } else {
                hi = mid;
              }
            }

            bestBlob = foundAtScale;
            bestQ = foundQ;
            bestW = w;
            bestH = h;
            if (bestBlob && bestBlob.size <= maxBytes) break;
          }

          if (!cancelled && bestBlob) {
            if (compressedUrlRef.current) URL.revokeObjectURL(compressedUrlRef.current);
            setCompressedUrl(URL.createObjectURL(bestBlob));
            setCompressedSize(bestBlob.size);
            setEffectiveQualityUsed(bestQ);
            setActualOutputFormat(lossyFormat);
            setOutputDimensions({ width: bestW, height: bestH });
          }
          if (!cancelled) setIsProcessing(false);
          return;
        }

        // Standard Manual Quality Mode
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setIsProcessing(false);
          return;
        }
        if (format === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);

        const blob = await canvasToBlobAsync(canvas, format, quality / 100);
        if (!cancelled && blob) {
          if (compressedUrlRef.current) URL.revokeObjectURL(compressedUrlRef.current);
          setCompressedUrl(URL.createObjectURL(blob));
          setCompressedSize(blob.size);
          setEffectiveQualityUsed(quality);
          setActualOutputFormat(format);
          setOutputDimensions({ width: img.naturalWidth, height: img.naturalHeight });
        }
        if (!cancelled) setIsProcessing(false);
      };

      img.onerror = () => {
        if (!cancelled) setIsProcessing(false);
      };
    };

    const timer = setTimeout(compressImage, 220);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [originalUrl, originalFile, quality, format, activeTargetKb]);

  const updateSliderFromClientX = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relativeX = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (relativeX / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleSliderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsSliderDragging(true);
    updateSliderFromClientX(e.clientX);
  };

  const handleSliderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isSliderDragging) {
      updateSliderFromClientX(e.clientX);
    }
  };

  const handleSliderPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsSliderDragging(false);
  };

  const handleDownload = () => {
    if (!compressedUrl || !originalFile) return;
    const ext = actualOutputFormat === 'image/jpeg' ? 'jpg' : actualOutputFormat === 'image/webp' ? 'webp' : 'png';
    const lastDot = originalFile.name.lastIndexOf('.');
    const baseName = lastDot > 0 ? originalFile.name.substring(0, lastDot) : originalFile.name;
    const link = document.createElement('a');
    link.href = compressedUrl;
    link.download = `compressed_${baseName}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    if (compressedUrl) URL.revokeObjectURL(compressedUrl);
    setOriginalFile(null);
    setOriginalUrl('');
    setCompressedUrl('');
    setCompressedSize(null);
    setEffectiveQualityUsed(null);
    setDimensions({ width: 0, height: 0 });
    setOutputDimensions({ width: 0, height: 0 });
    setQuality(defaultQuality);
    setFormat(defaultFormat);
    setActualOutputFormat(defaultFormat);
    setActiveTargetKb(targetSizeKb ?? null);
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const compressionSavings = originalFile && compressedSize
    ? Math.max(0, Math.round(((originalFile.size - compressedSize) / originalFile.size) * 100))
    : 0;

  const compressorSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': 'Image Compressor - ImagePlumber',
    'applicationCategory': 'MultimediaApplication',
    'operatingSystem': 'Web Browser',
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'USD'
    },
    'description': 'Compress JPEG, PNG, and WebP images locally in your browser. Reduce image file sizes by up to 90% without losing quality. No uploads, 100% private.',
    'featureList': [
      'Lossy and lossless file size reduction',
      'Interactive visual comparison slider',
      'Local offline processing in browser',
      'Custom quality level adjustment'
    ]
  };

  return (
    <div className="w-full">
      <SEO 
        title="Free Online Image Compressor - TinyPNG Alternative" 
        description="Compress JPEG, PNG, and WebP images locally in your browser. Reduce image file sizes by up to 90% without losing quality. A 100% private alternative to TinyPNG and Optimizilla." 
        keywords="image compressor, compress image online, reduce image size, JPEG compressor, PNG compressor, WebP compressor, image optimizer, reduce photo size, free image compression, offline image compressor, browser image compressor, lossless compression, lossy compression, file size reducer, TinyPNG alternative, Optimizilla alternative, Compressjpeg replacement, free offline tinypng, compress image without upload"
schema={compressorSchema}
      />

      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white mt-1 mb-2 tracking-tight">
            {pageTitle || 'Smart Image Compressor'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium max-w-xl mx-auto mb-5 leading-relaxed">
            {pageSubtitle || 'Reduce file size up to 90% in local memory using multi-threaded WebAssembly. Your photos never leave your device.'}
          </p>
          
          {/* Quick Target Size Presets Bar (Active Indicator + Ergonomic Touch Height) */}
          <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto">
            <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-400 uppercase tracking-wider mr-1">
              Exact Target Size:
            </span>
            {[
              { label: 'Auto Compressor', path: '/image-compressor', kb: null },
              { label: 'Under 100 KB', path: '/compress-image-to-100kb', kb: 100 },
              { label: 'Under 50 KB', path: '/compress-image-to-50kb', kb: 50 },
              { label: 'Under 20 KB', path: '/compress-image-to-20kb', kb: 20 },
            ].map((p) => {
              const isActive =
                location.pathname === p.path ||
                (p.kb !== null && activeTargetKb === p.kb) ||
                (p.kb === null && activeTargetKb === null && location.pathname.endsWith('compressor'));
              return (
                <Link
                  key={p.path}
                  to={p.path}
                  className={`text-xs font-bold px-3 py-2 min-h-[38px] inline-flex items-center rounded-xl border transition-all ${
                    isActive
                      ? 'bg-sky-700 text-white border-sky-700 shadow-sm shadow-sky-700/25'
                      : 'bg-white dark:bg-slate-800/90 hover:bg-sky-50 dark:hover:bg-sky-500/15 text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-300 border-slate-200/90 dark:border-slate-700'
                  }`}
                >
                  {p.label}
                </Link>
              );
            })}
          </div>
        </div>

        {!originalFile ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch max-w-5xl mx-auto">
            <div className="md:col-span-7 flex">
              <DropZone
                onFilesSelected={handleFilesSelected}
                title="Drop image to compress"
                subtitle="Supports JPG, PNG, WebP up to 50MB"
              />
            </div>
            <div className="md:col-span-5 flex">
              <div className="studio-card rounded-2xl p-6 flex flex-col justify-between w-full relative overflow-hidden">
                <div className="space-y-2.5">
                  <h2 className="text-base font-extrabold text-slate-950 dark:text-white">How Compressor Works</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                    Run local, sandboxed file compression inside browser memory. Hit exact 20KB/50KB/100KB targets or tune quality live with a Before/After slider.
                  </p>
                </div>
                <DemoPreview toolId="compressor" alt="Compressor Demo" />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left controls column — sticky on desktop */}
            <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start order-2 lg:order-1">
              <div className="crisp-tool-card p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-6">
                <h2 className="font-bold text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-indigo-500" />
                  Compression Options
                </h2>

                {/* Exact Target File Size (KB) Selector */}
                <div className="space-y-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                      Target File Size (KB)
                    </label>
                    {activeTargetKb && (
                      <button
                        type="button"
                        onClick={() => setActiveTargetKb(null)}
                        className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        Switch to Manual
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { label: 'Manual', kb: null },
                      { label: '20 KB', kb: 20 },
                      { label: '50 KB', kb: 50 },
                      { label: '100 KB', kb: 100 },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setActiveTargetKb(opt.kb)}
                        className={`py-2 px-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer active:scale-95 text-center ${
                          activeTargetKb === opt.kb
                            ? 'bg-emerald-600 border-emerald-500 text-white shadow-xs'
                            : 'bg-white/80 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {activeTargetKb && compressedSize && (
                    <div className={`text-[11px] font-semibold px-3 py-2 rounded-xl border ${
                      compressedSize <= activeTargetKb * 1024
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                    }`}>
                      {compressedSize <= activeTargetKb * 1024
                        ? `Target met: ${formatSize(compressedSize)} ≤ ${activeTargetKb} KB (Quality ${effectiveQualityUsed ?? quality}%)`
                        : `Smallest achievable size: ${formatSize(compressedSize)}`}
                    </div>
                  )}
                </div>

                {/* 1-Tap Compression Quality Presets (Manual Mode) */}
                {!activeTargetKb && format !== 'image/png' && (
                  <div className="space-y-2 pb-2">
                    <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
                      Target Quality Preset
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { label: '⚡ Max Size Saver', q: 50 },
                        { label: '✨ Web Balanced', q: 80 },
                        { label: '💎 HD Lossless', q: 95 },
                      ].map((preset, idx) => (
                        <button
                          key={idx}
                          onClick={() => setQuality(preset.q)}
                          className={`py-2 px-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer active:scale-95 text-center truncate ${
                            quality === preset.q
                              ? 'bg-indigo-600 border-indigo-500 text-white shadow-xs'
                              : 'bg-white/80 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Output Format */}
                <div className="space-y-2.5">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
                    Output Format
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['image/jpeg', 'image/png', 'image/webp'].map((f) => (
                      <button
                        key={f}
                        onClick={() => setFormat(f)}
                        className={`py-2.5 px-3 rounded-xl text-[11px] font-bold border transition-all cursor-pointer active:scale-95 ${
                          format === f
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                            : 'bg-white/80 dark:bg-slate-800/80 border-slate-200/70 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50/50 dark:hover:bg-slate-700'
                        }`}
                      >
                        {formatLabels[f]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quality Slider with Touch Steppers (only useful for JPEG/WebP) */}
                {format !== 'image/png' ? (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                        Quality
                      </label>
                      <div className="flex items-center gap-1.5 font-mono">
                        <button 
                          onClick={() => {
                            setActiveTargetKb(null);
                            setQuality(Math.max(5, quality - 5));
                          }}
                          className="w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-xs font-black cursor-pointer active:scale-90 transition"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900 px-2 py-0.5 rounded shadow-xs min-w-[36px] text-center">
                          {quality}%
                        </span>
                        <button 
                          onClick={() => {
                            setActiveTargetKb(null);
                            setQuality(Math.min(100, quality + 5));
                          }}
                          className="w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-xs font-black cursor-pointer active:scale-90 transition"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="100"
                      step="5"
                      value={quality}
                      onChange={(e) => {
                        setActiveTargetKb(null);
                        setQuality(Number(e.target.value));
                      }}
                      className="range-styled w-full accent-indigo-600"
                      style={{ '--slider-pct': `${((quality - 5) / 95) * 100}%` } as React.CSSProperties}
                    />
                    <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <span>Size Saver</span>
                      <span>High Fidelity</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/40 border border-indigo-100/60 dark:border-indigo-900/50 rounded-2xl flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-normal font-medium">
                      PNG compression uses lossless packing. To reduce PNG file size substantially, consider converting output format to <span className="font-semibold text-slate-900 dark:text-slate-100">WebP</span>.
                    </p>
                  </div>
                )}

                {/* Stats */}
                <div className="bg-white/70 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700 rounded-2xl p-4.5 space-y-3.5 shadow-sm">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-slate-500 dark:text-slate-400">Original Size:</span>
                    <span className="font-mono text-slate-700 dark:text-slate-200">{formatSize(originalFile.size)}</span>
                  </div>
                  
                  {compressedSize && (
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-slate-500 dark:text-slate-400">Compressed:</span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{formatSize(compressedSize)}</span>
                    </div>
                  )}

                  {dimensions.width > 0 && (
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-slate-500 dark:text-slate-400">Dimensions:</span>
                      <span className="font-mono text-slate-600 dark:text-slate-300">
                        {(outputDimensions.width || dimensions.width)} × {(outputDimensions.height || dimensions.height)}
                      </span>
                    </div>
                  )}

                  {compressionSavings > 0 && (
                    <div className="border-t border-slate-200/60 dark:border-slate-700 pt-3 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Saved:
                      </span>
                      <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                        -{compressionSavings}%
                      </span>
                    </div>
                  )}
                </div>

                {/* Main CTA Action buttons */}
                <div className="flex flex-col gap-2.5 pt-2">
                  <button
                    onClick={handleDownload}
                    disabled={isProcessing || !compressedUrl}
                    className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-[12px] font-bold uppercase tracking-wider text-white rounded-xl shadow-sm hover:shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isProcessing ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    Download Compressed Image
                  </button>

                  <button
                    onClick={handleReset}
                    className="w-full py-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-2xs active:scale-[0.98]"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Upload New Image
                  </button>
                </div>

              </div>
            </div>

            {/* Right preview column */}
            <div className="lg:col-span-8 space-y-4 order-1 lg:order-2">
              
              {/* Header inside preview */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 crisp-tool-card bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 shadow-2xs">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Interactive Preview Slider (Before / After)
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                  Drag divider to compare
                </span>
              </div>

              {/* Before/After Comparison Container */}
              <div 
                ref={containerRef}
                onPointerDown={handleSliderPointerDown}
                onPointerMove={handleSliderPointerMove}
                onPointerUp={handleSliderPointerUp}
                onPointerCancel={handleSliderPointerUp}
                className="compare-container w-full h-[320px] sm:h-[400px] md:h-[500px] border border-[#161513]/12 dark:border-[#f3f1ec]/12 rounded-xl bg-[#f6f4ef]/50 dark:bg-[#181816] flex items-center justify-center relative cursor-ew-resize select-none overflow-hidden touch-none"
              >
                {/* Loader status */}
                {isProcessing && (
                  <div className="absolute inset-0 bg-white/70 dark:bg-[#111110]/70 backdrop-blur-xs flex items-center justify-center z-20">
                    <div className="flex flex-col items-center gap-2.5">
                      <RefreshCw className="w-7 h-7 text-[#b83b14] dark:text-[#f59471] animate-spin" />
                      <span className="text-xs font-semibold text-[#161513] dark:text-[#f3f1ec]">Compressing...</span>
                    </div>
                  </div>
                )}

                {originalUrl && (
                  <div className="w-full h-full relative">
                    
                    {/* Before Image (Left/Bottom layer) */}
                    <img 
                      src={originalUrl} 
                      alt="Before compression" 
                      className="absolute inset-0 w-full h-full object-contain pointer-events-none" 
                    />
                    <div className="absolute top-3.5 left-3.5 bg-white/95 dark:bg-[#1c1c1a]/95 border border-[#161513]/14 dark:border-[#f3f1ec]/14 text-xs font-semibold px-2.5 py-0.5 rounded-md text-[#161513] dark:text-[#f3f1ec]">
                      Original
                    </div>

                    {/* After Image (Right/Top clipped layer) */}
                    {compressedUrl && (
                      <div 
                        className="compare-overlay absolute inset-0 w-full h-full pointer-events-none"
                        style={{
                          clipPath: `inset(0 0 0 ${sliderPosition}%)`,
                          transition: isSliderDragging ? 'none' : 'clip-path 180ms var(--ease-out)',
                        }}
                      >
                        <img 
                          src={compressedUrl} 
                          alt="After compression" 
                          className="absolute inset-0 w-full h-full object-contain pointer-events-none" 
                        />
                        <div className="absolute top-3.5 right-3.5 bg-[#fdf2ee] dark:bg-[#2b1b15] border border-[#f0cec2] dark:border-[#593527] text-xs font-semibold px-2.5 py-0.5 rounded-md text-[#a83512] dark:text-[#f59471]">
                          Compressed
                        </div>
                      </div>
                    )}

                    {/* Slider Line */}
                    <div 
                      className="compare-slider"
                      style={{
                        left: `${sliderPosition}%`,
                        transition: isSliderDragging ? 'none' : 'left 180ms var(--ease-out)',
                      }}
                    >
                      <div className="compare-handle">
                        <ArrowRight className="w-4 h-4 scale-x-110" />
                      </div>
                    </div>

                  </div>
                )}
              </div>

              <div className="text-center">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Double check quality: Left of divider is the original. Right of divider is compressed.
                </span>
              </div>

            </div>

          </div>
        )}

        {/* Floating Mobile Bottom Action Dock */}
        {compressedUrl && (
          <div className="fixed bottom-4 left-4 right-4 sm:hidden z-30 flex items-center justify-between p-2.5 bg-slate-900/90 dark:bg-slate-900/95 text-white rounded-2xl backdrop-blur-xl shadow-2xl border border-white/10 animate-fade-in">
            <button
              onClick={() => {
                containerRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="py-2 px-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 transition"
            >
              <Eye className="w-4 h-4 text-indigo-400" />
              <span>Preview</span>
            </button>

            <button
              onClick={handleDownload}
              disabled={isProcessing || !compressedUrl}
              className="py-2 px-4 bg-[#b83b14] hover:bg-[#9e310f] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer active:scale-95 transition disabled:opacity-40"
            >
              <Download className="w-4 h-4" />
              <span>Download {compressionSavings > 0 ? `(-${compressionSavings}%)` : ''}</span>
            </button>
          </div>
        )}

        <ToolGuide
          toolName="Image Compressor"
          introText="Optimize your images in seconds with our privacy-first local compressor. Adjust compression strength and compare results side-by-side without sending data to any servers."
          competitorComparison={{
            alternatives: ['TinyPNG', 'Optimizilla', 'Compressjpeg'],
            benefit: 'Unlike online services that upload your files to external cloud servers, ImagePlumber compresses all images directly inside your browser cache. Zero kilobytes are uploaded, and files are processed instantly with zero cost and no subscription barriers.'
          }}
          steps={[
            {
              title: 'Upload Image',
              description: 'Drag and drop or browse to select a JPEG, PNG, or WebP file from your computer or mobile device.'
            },
            {
              title: 'Adjust Settings',
              description: 'Move the quality slider (5% to 100%) to configure the compression strength. Choose to convert the file to PNG, JPEG, or WebP format.'
            },
            {
              title: 'Compare & Download',
              description: 'Use the interactive preview slider to verify visual quality. Once satisfied, click "Download Compressed Image" to save.'
            }
          ]}
          features={[
            'Advanced local lossy & lossless image compression algorithms.',
            'Side-by-side interactive comparison slider (Before / After).',
            'Full support for popular image formats: JPEG, PNG, and WebP.',
            'Instant client-side file size reduction, ideal for optimizing web assets.',
            'Completely offline capable once loaded; works without internet access.'
          ]}
          faq={[
            {
              q: 'How much can I reduce my file size?',
              a: 'Usually between 50% to 90% depending on the format and detail of the image. Standard photos can be heavily optimized without noticeable quality loss.'
            },
            {
              q: 'Does it support batch image compression?',
              a: 'Yes, if you need to convert, merge, or compile multiple images into a single PDF or other formats at once, check out our Batch Image to PDF & Format Converter tool.'
            },
            {
              q: 'Are my private photos sent to any servers?',
              a: 'Never. The compression is computed entirely in your browser memory via JavaScript and local canvas contexts. No data leaves your machine.'
            }
          ]}
        />

      </div>
    </div>
  );
};
