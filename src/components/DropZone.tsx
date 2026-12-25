import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Upload, Image as ImageIcon, FileText } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { popPendingTransferFile } from '../utils/sharedImageTransfer';
import { GUIDE_UI_COPY, parseRouteLocale } from '../utils/localeLoader';
import { getCategoryThemeForPathname } from '../data/toolsCatalog';
import { getLocalizedToolPath } from '../utils/i18n';

interface DropZoneProps {
  onFilesSelected: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  maxSizeMB?: number;
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  icon?: LucideIcon;
}

// Active DropZone tracking for multi-instance paste disambiguation
let activeDropZoneId: string | null = null;
let activeDropZoneCount = 0;

function resolveSmartCtaLabel(accept: string, multiple: boolean, explicit?: string): string {
  if (explicit) return explicit;
  const lower = (accept || '').toLowerCase();
  const acceptsPdf = lower.includes('pdf');
  const acceptsSpreadsheet = lower.includes('csv') || lower.includes('xlsx') || lower.includes('xls');
  const acceptsImage = lower.includes('image') || lower.includes('png') || lower.includes('jpg') || lower.includes('webp');

  if (acceptsSpreadsheet && acceptsPdf) return 'Select Statement File';
  if (acceptsPdf && !acceptsImage) return multiple ? 'Select Local PDFs' : 'Select Local PDF';
  if (acceptsPdf && acceptsImage) return multiple ? 'Select Files or Images' : 'Select Image or PDF';
  return multiple ? 'Select Local Images' : 'Select Local Image';
}

export const DropZone: React.FC<DropZoneProps> = ({
  onFilesSelected,
  accept = 'image/*',
  multiple = false,
  maxSizeMB = 100,
  title = 'Drag & drop image here',
  subtitle = 'Supports PNG, JPEG, WebP, GIF',
  ctaLabel,
  icon: CustomIcon,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const instanceIdRef = useRef(`dz-${Math.random().toString(36).slice(2, 9)}`);
  const location = useLocation();
  const { locale } = parseRouteLocale(location.pathname);
  const dzCopy = GUIDE_UI_COPY[locale] || GUIDE_UI_COPY.en;
  const catTheme = getCategoryThemeForPathname(location.pathname, (p) => getLocalizedToolPath(p, locale));

  const [isDragActive, setIsDragActive] = useState(false);
  const [justDropped, setJustDropped] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const instanceId = instanceIdRef.current;
    activeDropZoneCount++;
    activeDropZoneId = instanceId;
    return () => {
      activeDropZoneCount--;
      if (activeDropZoneId === instanceId) {
        activeDropZoneId = null;
      }
    };
  }, []);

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

  const validateFiles = useCallback((files: File[]): File[] => {
    const validFiles: File[] = [];
    const maxBytes = maxSizeMB * 1024 * 1024;
    const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.svg', '.avif', '.heic', '.heif', '.ico', '.tif', '.tiff'];

    const matchesAccept = (file: File, acceptStr: string): boolean => {
      if (!acceptStr || acceptStr === '*') return true;
      const patterns = acceptStr.split(',').map(p => p.trim().toLowerCase());
      const fileName = file.name.toLowerCase();
      const fileType = file.type.toLowerCase();

      return patterns.some(pattern => {
        if (pattern.startsWith('.')) {
          return fileName.endsWith(pattern);
        }
        if (pattern.endsWith('/*')) {
          const baseType = pattern.slice(0, -2);
          if (fileType.startsWith(baseType + '/')) return true;
          if (!fileType && baseType === 'image') {
            return IMAGE_EXTENSIONS.some(ext => fileName.endsWith(ext));
          }
          return false;
        }
        if (fileType === pattern) return true;
        if (!fileType) {
          if (pattern === 'application/pdf' && fileName.endsWith('.pdf')) return true;
          if (pattern === 'text/csv' && fileName.endsWith('.csv')) return true;
        }
        return false;
      });
    };

    for (const file of files) {
      if (accept && !matchesAccept(file, accept)) {
        setError(`Invalid file type: ${file.name}. Only ${accept} files are allowed.`);
        return [];
      }
      if (file.size > maxBytes) {
        setError(`File too large: ${file.name}. Max size is ${maxSizeMB}MB.`);
        return [];
      }
      validFiles.push(file);
    }
    setError(null);
    return validFiles;
  }, [accept, maxSizeMB]);

  // Automatically pick up pending file passed from hero dropzone
  useEffect(() => {
    const pending = popPendingTransferFile();
    if (pending) {
      const valid = validateFiles([pending]);
      if (valid.length > 0) {
        setJustDropped(true);
        setTimeout(() => setJustDropped(false), 400);
        onFilesSelected(valid);
      }
    }
  }, [validateFiles, onFilesSelected]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      const filteredFiles = multiple ? droppedFiles : [droppedFiles[0]];
      const validFiles = validateFiles(filteredFiles);
      if (validFiles.length > 0) {
        setJustDropped(true);
        setTimeout(() => setJustDropped(false), 400);
        onFilesSelected(validFiles);
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      const validFiles = validateFiles(selectedFiles);
      if (validFiles.length > 0) {
        onFilesSelected(validFiles);
      }
    }
    e.target.value = '';
  };

  // Clipboard paste listener (Ctrl+V / Cmd+V)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (activeDropZoneCount > 1 && activeDropZoneId !== instanceIdRef.current) {
        return;
      }

      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || (activeEl as HTMLElement).isContentEditable)) {
        if (activeEl !== fileInputRef.current) {
          return;
        }
      }

      if (!e.clipboardData) return;
      const items = Array.from(e.clipboardData.items);
      const pastedFiles: File[] = [];

      for (const item of items) {
        if (item.kind === 'file') {
          const file = item.getAsFile();
          if (file) {
            pastedFiles.push(file);
          }
        }
      }

      if (pastedFiles.length > 0) {
        const filteredFiles = multiple ? pastedFiles : [pastedFiles[0]];
        const validFiles = validateFiles(filteredFiles);
        if (validFiles.length > 0) {
          setJustDropped(true);
          setTimeout(() => setJustDropped(false), 400);
          onFilesSelected(validFiles);
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [multiple, validateFiles, onFilesSelected]);

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const isPdfOnly = accept.toLowerCase().includes('pdf') && !accept.toLowerCase().includes('image');
  const IconComponent = CustomIcon ?? (isPdfOnly ? FileText : multiple ? ImageIcon : Upload);
  const resolvedCta = locale === 'en' ? resolveSmartCtaLabel(accept, multiple, ctaLabel) : dzCopy.dropCta;

  return (
    <div className="w-full h-full flex flex-col">
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
        onMouseEnter={() => { activeDropZoneId = instanceIdRef.current; }}
        className={`craft-dock relative flex-1 min-h-[280px] p-7 sm:p-9 text-center cursor-pointer flex flex-col items-center justify-center gap-4 transition-all duration-200 select-none overflow-hidden ${catTheme.dropzoneRing} ${
          isDragActive ? 'is-dragover scale-[1.01]' : ''
        }`}
      >
        {/* Subtle Luminous Category Top Accent Strip */}
        <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${catTheme.topBar} opacity-80`} />

        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept={accept}
          multiple={multiple}
          onChange={handleFileInputChange}
          aria-label={title}
        />

        {/* Icon Capsule */}
        <div className={`w-15 h-15 rounded-2xl flex items-center justify-center border transition-all duration-200 shadow-xs ${catTheme.iconBox} ${
          isDragActive || justDropped ? 'scale-110 shadow-md' : ''
        }`}>
          <IconComponent className={`w-7 h-7 transition-all ${isDragActive ? 'animate-pulse' : ''}`} />
        </div>

        {/* Text */}
        <div className="flex flex-col gap-1 max-w-md">
          <span className={`font-extrabold text-lg sm:text-xl tracking-tight transition-colors ${
            isDragActive ? catTheme.accentText : 'text-slate-900 dark:text-white'
          }`}>
            {isDragActive ? dzCopy.dropRelease : (locale === 'en' ? title : dzCopy.dropCta)}
          </span>
          <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
            {dzCopy.dropHint}
          </span>
        </div>

        {/* Single Semantic Primary CTA Button (Eliminates nested button a11y conflicts) */}
        <div className="pt-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onButtonClick();
            }}
            onFocus={() => { activeDropZoneId = instanceIdRef.current; }}
            className={`px-6 py-3 min-h-[46px] bg-gradient-to-r ${catTheme.ctaGradient} text-white text-xs sm:text-sm font-bold rounded-xl shadow-md active:scale-[0.98] transition-all inline-flex items-center gap-2 cursor-pointer tracking-wide`}
          >
            <Upload className="w-4 h-4 shrink-0" />
            <span>{resolvedCta}</span>
          </button>
        </div>

        {/* Clean Format & Privacy Metadata Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          {locale === 'en' && (
            <span className="px-3 py-1 rounded-full bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80">
              {subtitle}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-400/30">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            <span>{dzCopy.localRamTag}</span>
          </span>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-3 p-3.5 rounded-xl text-xs sm:text-sm text-center animate-fade-in flex items-center justify-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-300 font-medium">
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          {error}
        </div>
      )}
    </div>
  );
};
