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
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'bg-remover',
    name: 'Remove Background',
    subtitle: 'Cut out the subject locally',
    path: '/background-remover',
    icon: Cpu,
    iconBox: 'text-[#a83512] bg-[#fdf2ee] border-[#f0cec2] dark:text-[#f59471] dark:bg-[#2b1b15] dark:border-[#593527]',
  },
  {
    id: 'compressor',
    name: 'Compress Image',
    subtitle: 'Target 20, 50, or 100 KB',
    path: '/image-compressor',
    icon: ImageIcon,
    iconBox: 'text-[#1b4d7a] bg-[#eff5fa] border-[#c2d7ea] dark:text-[#80b4e0] dark:bg-[#15222e] dark:border-[#2a455e]',
  },
  {
    id: 'cropper',
    name: 'Crop Image',
    subtitle: '1:1, 4:5, 16:9 & Passport 2×2"',
    path: '/crop-image',
    icon: Crop,
    iconBox: 'text-[#a83512] bg-[#fdf2ee] border-[#f0cec2] dark:text-[#f59471] dark:bg-[#2b1b15] dark:border-[#593527]',
  },
  {
    id: 'redactor',
    name: 'Redact Photo',
    subtitle: 'Blur or mask faces and IDs',
    path: '/redact-image',
    icon: ShieldAlert,
    iconBox: 'text-[#0f5e4b] bg-[#eef7f4] border-[#bdded4] dark:text-[#63c7ad] dark:bg-[#142621] dark:border-[#264d43]',
  },
  {
    id: 'converter',
    name: 'Convert Format',
    subtitle: 'WebP, PNG, JPG & PDF merge',
    path: '/batch-converter',
    icon: Files,
    iconBox: 'text-[#1b4d7a] bg-[#eff5fa] border-[#c2d7ea] dark:text-[#80b4e0] dark:bg-[#15222e] dark:border-[#2a455e]',
  },
  {
    id: 'filters',
    name: 'Apply Filters',
    subtitle: 'Color presets and duotone',
    path: '/photo-filters',
    icon: Wand2,
    iconBox: 'text-[#8a5008] bg-[#fdf6e8] border-[#ecd5a9] dark:text-[#eab55d] dark:bg-[#282012] dark:border-[#52401e]',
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
      setErrorMsg('Choose an image file (PNG, JPG, WebP, AVIF, or SVG).');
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

  // Warm sunset studio sample for instant testing
  const handleLoadSampleImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sky = ctx.createLinearGradient(0, 0, 0, 800);
    sky.addColorStop(0, '#1f2933');
    sky.addColorStop(0.5, '#6b4c3b');
    sky.addColorStop(0.85, '#d97742');
    sky.addColorStop(1, '#f3c68f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1200, 800);

    const sun = ctx.createRadialGradient(600, 360, 16, 600, 360, 210);
    sun.addColorStop(0, '#fff7dc');
    sun.addColorStop(0.45, '#f29f58');
    sun.addColorStop(1, 'rgba(242, 159, 88, 0)');
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(600, 360, 210, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#25211e';
    ctx.beginPath();
    ctx.moveTo(0, 800);
    ctx.lineTo(0, 560);
    ctx.lineTo(290, 410);
    ctx.lineTo(540, 540);
    ctx.lineTo(830, 355);
    ctx.lineTo(1200, 530);
    ctx.lineTo(1200, 800);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#161513';
    ctx.beginPath();
    ctx.moveTo(0, 800);
    ctx.lineTo(0, 650);
    ctx.lineTo(420, 505);
    ctx.lineTo(760, 625);
    ctx.lineTo(1200, 480);
    ctx.lineTo(1200, 800);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(246, 244, 239, 0.9)';
    ctx.font = '600 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sample photo — 1200 × 800', 600, 730);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          const file = new File([blob], 'sample_landscape_1200x800.jpg', { type: 'image/jpeg' });
          handleProcessFile(file);
        }
      },
      'image/jpeg',
      0.94
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
        id="hero-file-upload"
        aria-label="Choose local image file"
      />

      {!selectedFile ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`craft-dock group p-5 sm:p-6 cursor-pointer ${
            isDragActive ? 'is-dragover' : ''
          }`}
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left min-w-0">
              <div
                className={`w-12 h-12 rounded-xl bg-[#fdf2ee] dark:bg-[#2b1b15] border border-[#f0cec2] dark:border-[#593527] text-[#b83b14] dark:text-[#f59471] flex items-center justify-center shrink-0 transition-transform duration-150 ${
                  isDragActive ? '-translate-y-0.5 scale-[1.04]' : ''
                }`}
              >
                <Upload className="w-5 h-5" />
              </div>

              <div className="min-w-0">
                <div className="font-semibold text-base text-[#161513] dark:text-[#f3f1ec] tracking-tight">
                  Drop an image here, paste with Ctrl+V, or choose a file
                </div>
                <div className="text-xs text-[#635f56] dark:text-[#969288] flex flex-wrap items-center gap-x-2 gap-y-1 justify-center sm:justify-start mt-1">
                  <span>PNG, JPG, WebP, AVIF, SVG</span>
                  <span aria-hidden="true">·</span>
                  <span>Batch up to 100 files</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#0f5e4b] dark:text-[#63c7ad] font-medium">Processed locally</span>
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
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#f6f4ef] hover:bg-[#ece8df] dark:bg-[#232320] dark:hover:bg-[#2c2c28] text-[#161513] dark:text-[#f3f1ec] border border-[#161513]/14 dark:border-[#f3f1ec]/15 text-xs font-semibold active:scale-[0.97] transition-[background-color,border-color,transform] duration-150 cursor-pointer"
              >
                <span>Load sample</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 bg-[#b83b14] hover:bg-[#9e310f] dark:bg-[#d94f22] dark:hover:bg-[#e05a2b] active:scale-[0.97] text-white text-xs font-semibold rounded-lg transition-[background-color,transform] duration-150 cursor-pointer"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>Choose image</span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <p role="alert" className="mt-3 text-xs font-medium text-[#a83512] dark:text-[#f59471] text-center">
              {errorMsg}
            </p>
          )}
        </div>
      ) : (
        <div className="dock-ready-enter rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#1c1c1a] border border-[#161513]/14 dark:border-[#f3f1ec]/14">
          {/* File Summary Bar */}
          <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-[#161513]/10 dark:border-[#f3f1ec]/10">
            <div className="flex items-center gap-3.5 min-w-0">
              {previewUrl && (
                <div className="w-14 h-14 rounded-lg border border-[#161513]/12 dark:border-[#f3f1ec]/12 overflow-hidden bg-[#161513] shrink-0">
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
                  <span className="font-semibold text-sm text-[#161513] dark:text-[#f3f1ec] truncate max-w-[200px] sm:max-w-xs">
                    {selectedFile.name}
                  </span>
                  <span className="text-[11px] font-medium text-[#0f5e4b] dark:text-[#63c7ad] bg-[#eef7f4] dark:bg-[#142621] border border-[#bdded4] dark:border-[#264d43] px-2 py-0.5 rounded-md">
                    Loaded locally
                  </span>
                </div>
                <div className="text-xs text-[#635f56] dark:text-[#969288] flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 font-mono tabular-nums">
                  <span>{formatFileSize(selectedFile.size)}</span>
                  {imageDims && (
                    <>
                      <span>·</span>
                      <span>
                        {imageDims.width} × {imageDims.height} px
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="w-11 h-11 rounded-lg text-[#635f56] hover:text-[#161513] dark:text-[#969288] dark:hover:text-[#f3f1ec] hover:bg-[#f6f4ef] dark:hover:bg-[#252522] transition-colors cursor-pointer shrink-0 flex items-center justify-center"
              aria-label="Clear selected image"
              title="Choose another image"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="text-left">
            <p className="text-xs font-semibold text-[#635f56] dark:text-[#969288] mb-3">
              Open this file in a tool:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {QUICK_ACTIONS.map((action) => {
                const ActionIcon = action.icon;
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => handleLaunchTool(action.path)}
                    className="p-3.5 min-h-[70px] rounded-xl bg-[#f6f4ef]/75 dark:bg-[#181816] border border-[#161513]/10 dark:border-[#f3f1ec]/10 hover:border-[#b83b14]/50 dark:hover:border-[#e05a2b]/60 hover:bg-white dark:hover:bg-[#232320] transition-colors group flex items-center gap-3 active:scale-[0.99] cursor-pointer text-left"
                  >
                    <div className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${action.iconBox}`}>
                      <ActionIcon className="w-4.5 h-4.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-semibold text-sm text-[#161513] dark:text-[#f3f1ec] leading-snug">
                          {action.name}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#787369] group-hover:translate-x-0.5 group-hover:text-[#b83b14] dark:group-hover:text-[#f59471] transition-all shrink-0" />
                      </div>
                      <span className="text-xs text-[#635f56] dark:text-[#969288] block mt-0.5 leading-snug">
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
