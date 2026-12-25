import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Upload,
  Cpu,
  Crop,
  ShieldAlert,
  Files,
  Wand2,
  X,
  ArrowRight,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { setPendingTransferFile } from '../utils/sharedImageTransfer';
import { getLocaleFromPath, getLocalizedToolPath } from '../utils/i18n';

interface QuickAction {
  id: string;
  name: string;
  subtitle: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBox: string;
  cardTone: string;
  categoryLabel: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'bg-remover',
    name: 'AI Background Remover',
    subtitle: 'Instant neural subject cutout',
    path: '/background-remover',
    icon: Cpu,
    iconBox: 'text-violet-700 bg-violet-50 border-violet-200 dark:text-violet-300 dark:bg-violet-500/20 dark:border-violet-400/35',
    cardTone: 'border-violet-200/80 dark:border-violet-500/30 hover:border-violet-400 dark:hover:border-violet-400 bg-gradient-to-br from-violet-50/70 via-white to-white dark:from-violet-950/35 dark:via-[#121a2f] dark:to-[#0e1526]',
    categoryLabel: 'Photo & AI',
  },
  {
    id: 'compressor',
    name: 'Smart Compressor',
    subtitle: 'Reduce up to 90% · 20/50/100KB',
    path: '/image-compressor',
    icon: ImageIcon,
    iconBox: 'text-sky-700 bg-sky-50 border-sky-200 dark:text-sky-300 dark:bg-sky-500/20 dark:border-sky-400/35',
    cardTone: 'border-sky-200/80 dark:border-sky-500/30 hover:border-sky-400 dark:hover:border-sky-400 bg-gradient-to-br from-sky-50/70 via-white to-white dark:from-sky-950/35 dark:via-[#121a2f] dark:to-[#0e1526]',
    categoryLabel: 'Layout & Formats',
  },
  {
    id: 'cropper',
    name: 'Interactive Cropper',
    subtitle: '1:1, 4:5, 16:9 & Passport 2×2"',
    path: '/crop-image',
    icon: Crop,
    iconBox: 'text-violet-700 bg-violet-50 border-violet-200 dark:text-violet-300 dark:bg-violet-500/20 dark:border-violet-400/35',
    cardTone: 'border-violet-200/80 dark:border-violet-500/30 hover:border-violet-400 dark:hover:border-violet-400 bg-gradient-to-br from-indigo-50/70 via-white to-white dark:from-indigo-950/35 dark:via-[#121a2f] dark:to-[#0e1526]',
    categoryLabel: 'Photo & AI',
  },
  {
    id: 'redactor',
    name: 'Photo Redactor',
    subtitle: 'Permanently blur faces & IDs',
    path: '/redact-image',
    icon: ShieldAlert,
    iconBox: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/20 dark:border-emerald-400/35',
    cardTone: 'border-emerald-200/80 dark:border-emerald-500/30 hover:border-emerald-400 dark:hover:border-emerald-400 bg-gradient-to-br from-emerald-50/70 via-white to-white dark:from-emerald-950/35 dark:via-[#121a2f] dark:to-[#0e1526]',
    categoryLabel: 'Privacy & Docs',
  },
  {
    id: 'converter',
    name: 'Format & PDF Converter',
    subtitle: 'WebP, PNG, JPEG & PDF merge',
    path: '/batch-converter',
    icon: Files,
    iconBox: 'text-sky-700 bg-sky-50 border-sky-200 dark:text-sky-300 dark:bg-sky-500/20 dark:border-sky-400/35',
    cardTone: 'border-sky-200/80 dark:border-sky-500/30 hover:border-sky-400 dark:hover:border-sky-400 bg-gradient-to-br from-cyan-50/70 via-white to-white dark:from-cyan-950/35 dark:via-[#121a2f] dark:to-[#0e1526]',
    categoryLabel: 'Layout & Formats',
  },
  {
    id: 'filters',
    name: 'Photo Filters & Duotone',
    subtitle: '12 aesthetic color gradings',
    path: '/photo-filters',
    icon: Wand2,
    iconBox: 'text-fuchsia-700 bg-fuchsia-50 border-fuchsia-200 dark:text-fuchsia-300 dark:bg-fuchsia-500/20 dark:border-fuchsia-400/35',
    cardTone: 'border-fuchsia-200/80 dark:border-fuchsia-500/30 hover:border-fuchsia-400 dark:hover:border-fuchsia-400 bg-gradient-to-br from-fuchsia-50/70 via-white to-white dark:from-fuchsia-950/35 dark:via-[#121a2f] dark:to-[#0e1526]',
    categoryLabel: 'Creative & FX',
  },
];

export const HeroDropZone: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const locale = getLocaleFromPath(location.pathname);

  const [isDragActive, setIsDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageDims, setImageDims] = useState<{ width: number; height: number } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleProcessFile = useCallback((file: File) => {
    const lowerName = file.name.toLowerCase();
    const isImageFile =
      file.type.startsWith('image/') ||
      (!file.type && /\.(png|jpe?g|webp|gif|bmp|svg|avif|heic|heif|ico|tiff?)$/.test(lowerName));
    if (!isImageFile) {
      setErrorMsg('Please select an image file (PNG, JPG, WebP, AVIF, or SVG).');
      return;
    }

    setErrorMsg(null);
    setSelectedFile(file);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    const img = new Image();
    img.onload = () => {
      setImageDims({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      setImageDims(null);
    };
    img.src = url;
  }, [previewUrl]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
        setIsDragActive(false);
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleProcessFile(e.target.files[0]);
    }
    e.target.value = '';
  };

  // Clipboard paste listener
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) return;
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            handleProcessFile(file);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleProcessFile]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleLaunchTool = (toolPath: string) => {
    if (selectedFile) {
      setPendingTransferFile(selectedFile);
    }
    const targetUrl = getLocalizedToolPath(toolPath, locale);
    navigate(targetUrl);
  };

  const handleReset = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setImageDims(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // High-contrast artistic studio sample for instant testing across every viewport
  const handleLoadSampleImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Vivid scenic sky & horizon gradient (looks crisp even at 56px thumbnail)
    const sky = ctx.createLinearGradient(0, 0, 1200, 800);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(0.45, '#4f46e5');
    sky.addColorStop(0.75, '#a855f7');
    sky.addColorStop(1, '#06b6d4');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1200, 800);

    // Luminous sun orb
    const orb = ctx.createRadialGradient(600, 320, 20, 600, 320, 240);
    orb.addColorStop(0, '#fef08a');
    orb.addColorStop(0.45, '#fb7185');
    orb.addColorStop(1, 'rgba(251, 113, 133, 0)');
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(600, 320, 240, 0, Math.PI * 2);
    ctx.fill();

    // Crisp geometric mountain range silhouette
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(0, 800);
    ctx.lineTo(0, 560);
    ctx.lineTo(290, 390);
    ctx.lineTo(540, 540);
    ctx.lineTo(830, 340);
    ctx.lineTo(1200, 540);
    ctx.lineTo(1200, 800);
    ctx.closePath();
    ctx.fill();

    // Foreground ridge accent
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.moveTo(0, 800);
    ctx.lineTo(0, 650);
    ctx.lineTo(420, 490);
    ctx.lineTo(760, 620);
    ctx.lineTo(1200, 470);
    ctx.lineTo(1200, 800);
    ctx.closePath();
    ctx.fill();

    // Watermark studio pill
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ImagePlumber Studio Sample', 600, 725);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], 'studio_landscape_sample.jpg', { type: 'image/jpeg' });
          handleProcessFile(file);
        }
      },
      'image/jpeg',
      0.94
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 my-5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
        id="hero-file-upload"
        aria-label="Select local image file"
      />

      {!selectedFile ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`craft-dock relative group p-5 sm:p-6 transition-all duration-200 cursor-pointer overflow-hidden ${
            isDragActive ? 'is-dragover scale-[1.01]' : ''
          }`}
        >
          {/* Luminous Prism Top Edge */}
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-violet-500 via-sky-500 to-emerald-500 opacity-90" />

          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-3.5 text-center sm:text-left min-w-0">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-violet-500/15 via-indigo-500/15 to-sky-500/15 border border-indigo-200 dark:border-indigo-500/35 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                <Upload className="w-5 h-5" />
              </div>

              <div className="min-w-0">
                <div className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white tracking-tight">
                  Drop, paste (Ctrl+V), or select an image to start instantly
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 font-medium flex flex-wrap items-center gap-x-2 gap-y-1 justify-center sm:justify-start mt-1">
                  <span>Auto format detection</span>
                  <span aria-hidden="true">·</span>
                  <span>Batch up to 100 files</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold">100% Local RAM</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleLoadSampleImage();
                }}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 text-xs font-bold transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
                <span>Try Sample</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-600 hover:from-violet-500 hover:to-sky-500 active:scale-[0.98] text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-600/25 transition-all cursor-pointer uppercase tracking-wider"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>Select Images</span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="mt-3 text-xs font-semibold text-rose-600 dark:text-rose-400 text-center">
              {errorMsg}
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-3xl p-5 sm:p-6 bg-white dark:bg-[#0e1526] border border-slate-200 dark:border-slate-700/80 shadow-xl animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-violet-500 via-emerald-500 to-sky-500" />

          {/* Top File Summary Bar */}
          <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-200/70 dark:border-slate-800">
            <div className="flex items-center gap-3.5 min-w-0">
              {previewUrl && (
                <div className="w-14 h-14 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-900 shrink-0 shadow-xs">
                  <img
                    src={previewUrl}
                    alt="Selected file thumbnail"
                    width={56}
                    height={56}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="min-w-0 text-left">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-extrabold text-sm text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-xs">
                    {selectedFile.name}
                  </span>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 px-2 py-0.5 rounded-md">
                    Ready in RAM
                  </span>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 font-medium font-mono tabular-nums">
                  <span>{formatFileSize(selectedFile.size)}</span>
                  {imageDims && (
                    <>
                      <span>·</span>
                      <span>
                        {imageDims.width} × {imageDims.height} px
                      </span>
                    </>
                  )}
                  <span>·</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-sans font-bold">Zero Upload</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="w-11 h-11 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 flex items-center justify-center"
              aria-label="Clear selected image"
              title="Change image"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Tool Selector Grid (Full Readable Titles — Zero Truncation) */}
          <div className="text-left">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Send directly to a studio workspace:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {QUICK_ACTIONS.map((action) => {
                const ActionIcon = action.icon;
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => handleLaunchTool(action.path)}
                    className={`p-3.5 min-h-[72px] rounded-2xl border ${action.cardTone} transition-all duration-200 group flex items-center gap-3 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.985] cursor-pointer text-left`}
                  >
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${action.iconBox} group-hover:scale-105 transition-transform`}>
                      <ActionIcon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-extrabold text-[13px] text-slate-900 dark:text-white leading-snug">
                          {action.name}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-all shrink-0" />
                      </div>
                      <span className="text-[11px] text-slate-600 dark:text-slate-400 block font-medium mt-0.5 leading-snug">
                        {action.subtitle}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
