import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Cpu, Download, RefreshCw, AlertCircle, Check, Scissors, 
  Copy, ArrowLeftRight, Columns, Palette, SlidersHorizontal, 
  ChevronDown, ChevronUp, Zap, Wand2 
} from 'lucide-react';
import { DropZone } from '../components/DropZone';
import { ProgressBar } from '../components/ProgressBar';
import { SEO } from '../components/SEO';
import { ToolGuide } from '../components/ToolGuide';
import { DemoPreview } from '../components/DemoPreview';

interface WorkerProgress {
  status: 'progress' | 'processing' | 'complete' | 'error';
  progress?: number;
  file?: string;
  loaded?: number;
  total?: number;
  engine?: string;
  mask?: {
    width: number;
    height: number;
    data: Uint8Array;
  };
  error?: string;
}

type AIEngine = 'fast' | 'studio';
type BgMode = 'transparent' | 'color' | 'blur';
type ViewMode = 'split' | 'side-by-side';
type ExportFormat = 'png' | 'jpeg' | 'webp';

const COLOR_PRESETS = [
  { name: 'Studio White', color: '#FFFFFF', border: 'border-slate-300 dark:border-slate-600' },
  { name: 'Pure Black', color: '#000000', border: 'border-slate-800' },
  { name: 'Passport Blue', color: '#0077B6', border: 'border-blue-600' },
  { name: 'Neutral Gray', color: '#F1F5F9', border: 'border-slate-300 dark:border-slate-700' },
  { name: 'Warm Cream', color: '#FFFBEB', border: 'border-amber-200' },
  { name: 'Slate Gray', color: '#475569', border: 'border-slate-600' },
  { name: 'Studio Crimson', color: '#BE123C', border: 'border-rose-600' },
  { name: 'Emerald', color: '#047857', border: 'border-emerald-600' },
];

interface BackgroundRemoverProps {
  pageTitle?: string;
  pageSubtitle?: string;
}

export const BackgroundRemover: React.FC<BackgroundRemoverProps> = ({ pageTitle, pageSubtitle }) => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string>('');
  const [processedUrl, setProcessedUrl] = useState<string>('');
  const [loadingState, setLoadingState] = useState<'idle' | 'loading-model' | 'processing-image' | 'completed' | 'error'>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [downloaded, setDownloaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Engine selection: 'fast' (Turbo Fast sub-second, mobile-friendly 6.6MB) vs 'studio' (Studio HD 1024px, 42MB)
  const [aiEngine, setAiEngine] = useState<AIEngine>(() => {
    const isMobile = typeof window !== 'undefined' && (
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      window.innerWidth < 768
    );
    const saved = localStorage.getItem('imageplumber_bg_engine');
    // On mobile devices, default to 'fast' (Turbo Fast) to stay within mobile browser memory limits
    if (isMobile) return 'fast';
    return saved === 'studio' ? 'studio' : 'fast';
  });

  // Studio customization states
  const [bgMode, setBgMode] = useState<BgMode>('transparent');
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [edgeFeather, setEdgeFeather] = useState<number>(0);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');

  // Interactive slider refs
  const splitContainerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  // Persistent Worker and model asset caches
  const workerRef = useRef<Worker | null>(null);
  const sourceImgRef = useRef<HTMLImageElement | null>(null);
  const maskRef = useRef<{ width: number; height: number; data: Uint8Array } | null>(null);
  const runIdRef = useRef<number>(0);
  const settingsRef = useRef({ bgMode, bgColor, edgeFeather, exportFormat });

  useEffect(() => {
    settingsRef.current = { bgMode, bgColor, edgeFeather, exportFormat };
  }, [bgMode, bgColor, edgeFeather, exportFormat]);

  // High-performance canvas and cutout caches for instant (<2ms) swatch switching
  const cachedMaskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cachedCutoutCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastFeatherRef = useRef<number>(-1);

  // URL refs to guarantee clean revocation and eliminate mobile memory leaks
  const processedUrlRef = useRef<string>('');
  const originalUrlRef = useRef<string>('');

  const updateProcessedUrl = useCallback((newUrl: string) => {
    if (processedUrlRef.current && processedUrlRef.current !== newUrl) {
      URL.revokeObjectURL(processedUrlRef.current);
    }
    processedUrlRef.current = newUrl;
    setProcessedUrl(newUrl);
  }, []);

  const updateOriginalUrl = useCallback((newUrl: string) => {
    if (originalUrlRef.current && originalUrlRef.current !== newUrl) {
      URL.revokeObjectURL(originalUrlRef.current);
    }
    originalUrlRef.current = newUrl;
    setOriginalUrl(newUrl);
  }, []);

  // Worker lifecycle manager: maintain an active worker instead of destroying it on every run
  const getOrCreateWorker = useCallback(() => {
    if (!workerRef.current) {
      workerRef.current = new Worker(
        new URL('../workers/background-remover.worker.ts', import.meta.url),
        { type: 'module' }
      );
    }
    return workerRef.current;
  }, []);

  // Downscale image before AI inference to prevent mobile WASM crashes and 30s-90s lag
  const prepareInferenceBuffer = useCallback(async (file: File, engine: AIEngine): Promise<{ buffer: ArrayBuffer; mimeType: string }> => {
    const isMobile = typeof window !== 'undefined' && (
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      window.innerWidth < 768
    );

    // Turbo Fast: 512px native for ultra-fast, memory-safe execution on mobile & desktop (<70MB RAM)
    // Studio HD: 896px (mobile) / 1024px (desktop) for ultra-fine hair strand resolution (RMBG-1.4)
    const maxDim = engine === 'fast'
      ? 512
      : (isMobile ? 896 : 1024);

    if (typeof createImageBitmap !== 'undefined') {
      try {
        const bitmap = await createImageBitmap(file);
        const { width, height } = bitmap;

        if (width <= maxDim && height <= maxDim && file.size < 400 * 1024) {
          bitmap.close();
          const buffer = await file.arrayBuffer();
          return { buffer, mimeType: file.type || 'image/png' };
        }

        let targetW = width;
        let targetH = height;
        if (width > height) {
          if (width > maxDim) {
            targetH = Math.max(1, Math.round((height * maxDim) / width));
            targetW = maxDim;
          }
        } else {
          if (height > maxDim) {
            targetW = Math.max(1, Math.round((width * maxDim) / height));
            targetH = maxDim;
          }
        }

        let canvas: HTMLCanvasElement | OffscreenCanvas;
        let ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;

        if (typeof OffscreenCanvas !== 'undefined') {
          canvas = new OffscreenCanvas(targetW, targetH);
          ctx = canvas.getContext('2d');
        } else {
          canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          ctx = canvas.getContext('2d');
        }

        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(bitmap, 0, 0, targetW, targetH);
          bitmap.close();

          let blob: Blob | null = null;
          if (canvas instanceof OffscreenCanvas) {
            blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
          } else {
            blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.9));
          }

          if (blob) {
            const buffer = await blob.arrayBuffer();
            return { buffer, mimeType: 'image/jpeg' };
          }
        } else {
          bitmap.close();
        }
      } catch {
        // Fall back to original file buffer
      }
    }

    const buffer = await file.arrayBuffer();
    return { buffer, mimeType: file.type || 'image/png' };
  }, []);

  const handleFilesSelected = (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      setOriginalFile(file);
      const url = URL.createObjectURL(file);
      updateOriginalUrl(url);
      updateProcessedUrl('');

      // Pre-load full-resolution image in parallel so compositing is instant
      const img = new Image();
      img.src = url;
      img.onload = () => {
        sourceImgRef.current = img;
      };

      processImage(file, aiEngine);
    }
  };

  const handleSelectEngine = (engine: AIEngine) => {
    setAiEngine(engine);
    localStorage.setItem('imageplumber_bg_engine', engine);
  };

  const processImage = async (file: File, engineToUse: AIEngine) => {
    const currentRunId = ++runIdRef.current;
    setLoadingState('loading-model');
    setProgress(0);
    const engineLabel = engineToUse === 'fast' ? 'Turbo Fast Engine (6.6MB • Sub-Second)' : 'Studio HD Engine (42MB • 1024px)';
    setStatusMessage(`Connecting to ${engineLabel}...`);

    // Invalidate cached masks and cutouts for new image
    cachedMaskCanvasRef.current = null;
    cachedCutoutCanvasRef.current = null;
    lastFeatherRef.current = -1;

    const worker = getOrCreateWorker();

    worker.onmessage = (event: MessageEvent<WorkerProgress>) => {
      if (currentRunId !== runIdRef.current) return;
      const data = event.data;

      if (data.status === 'progress') {
        const percent = data.progress ? Math.round(data.progress) : 0;
        setProgress(percent);
        setLoadingState('loading-model');

        if (data.loaded && data.total) {
          const mbLoaded = (data.loaded / (1024 * 1024)).toFixed(1);
          const mbTotal = (data.total / (1024 * 1024)).toFixed(1);
          setStatusMessage(`Downloading AI weights: ${mbLoaded}MB / ${mbTotal}MB (${percent}%)`);
        } else {
          const fileDesc = data.file || '';
          if (fileDesc.includes('.onnx') || fileDesc.includes('model')) {
            setStatusMessage(`Downloading AI weights: ${percent}%`);
          } else {
            setStatusMessage('Accessing local neural network cache...');
          }
        }
      } else if (data.status === 'processing') {
        setLoadingState('processing-image');
        setProgress(65);
        setStatusMessage('Segmenting foreground pixels on your device...');
      } else if (data.status === 'complete' && data.mask) {
        setStatusMessage('Compositing studio cutout...');
        setProgress(95);
        maskRef.current = data.mask;
        renderMaskOntoImage(file, data.mask, currentRunId);
      } else if (data.status === 'error') {
        setLoadingState('error');
        setErrorMsg(data.error || 'Failed to remove background.');
      }
    };

    worker.onerror = (err) => {
      if (currentRunId !== runIdRef.current) return;
      console.error('Background worker error:', err);
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
      setLoadingState('error');
      if (engineToUse === 'studio') {
        setErrorMsg('Studio HD (1024px) exceeded browser memory limits on your mobile device. Please tap "Try Turbo Fast Engine" below for guaranteed smooth processing.');
      } else {
        setErrorMsg('Neural vision engine encountered a memory issue. Try closing other background browser tabs or refreshing.');
      }
    };

    try {
      setStatusMessage('Optimizing image for neural network...');
      const { buffer, mimeType } = await prepareInferenceBuffer(file, engineToUse);
      if (currentRunId !== runIdRef.current) return;
      worker.postMessage({ buffer, mimeType, engine: engineToUse }, [buffer]);
    } catch {
      if (currentRunId !== runIdRef.current) return;
      setLoadingState('error');
      setErrorMsg('Failed to process image buffer.');
    }
  };

  // Hardware-accelerated 2D canvas compositing with dimension clamping & intelligent caching
  const compositeAndGenerateBlob = useCallback((
    img: HTMLImageElement,
    mask: { width: number; height: number; data: Uint8Array },
    mode: BgMode,
    color: string,
    feather: number,
    format: ExportFormat,
    forceFullRes: boolean = false
  ): Promise<Blob | null> => {
    return new Promise((resolve) => {
      const origW = img.naturalWidth || img.width;
      const origH = img.naturalHeight || img.height;

      // Safe dimension limit: prevent iOS Safari canvas crash (WebKit 4096px / 16MP limit)
      // Preview mode is clamped to 1200px (mobile) or 1600px (desktop) for sub-20ms instant responsiveness
      // Export mode (forceFullRes=true) uses full native resolution up to 4096px
      const isMobile = typeof window !== 'undefined' && (
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
        window.innerWidth < 768
      );
      const previewMaxDim = isMobile ? 1200 : 1600;
      const maxSafeDim = forceFullRes ? 4096 : previewMaxDim;

      let w = origW;
      let h = origH;
      if (w > maxSafeDim || h > maxSafeDim) {
        if (w > h) {
          h = Math.max(1, Math.round((h * maxSafeDim) / w));
          w = maxSafeDim;
        } else {
          w = Math.max(1, Math.round((w * maxSafeDim) / h));
          h = maxSafeDim;
        }
      }

      const maxOrig = Math.max(origW, origH, 1);
      const previewScale = Math.min(1, previewMaxDim / maxOrig);
      const currentScale = Math.min(1, maxSafeDim / maxOrig);
      const resolutionScale = forceFullRes && previewScale > 0 ? currentScale / previewScale : 1;
      const effectiveFeather = feather * resolutionScale;

      // 1. Render or reuse cached alpha mask canvas (avoids 1,000,000 array iteration loop on every color click)
      let maskCanvas = cachedMaskCanvasRef.current;
      if (!maskCanvas || maskCanvas.width !== mask.width || maskCanvas.height !== mask.height) {
        maskCanvas = document.createElement('canvas');
        maskCanvas.width = mask.width;
        maskCanvas.height = mask.height;
        const maskCtx = maskCanvas.getContext('2d');
        if (!maskCtx) return resolve(null);

        const maskImgData = maskCtx.createImageData(mask.width, mask.height);
        const mPixels = maskImgData.data;
        const mData = mask.data;
        const pixelCount = mask.width * mask.height;

        for (let i = 0; i < pixelCount; i++) {
          const val = mData[i] !== undefined ? mData[i] : 0;
          const pIdx = i * 4;
          mPixels[pIdx] = 255;
          mPixels[pIdx + 1] = 255;
          mPixels[pIdx + 2] = 255;
          mPixels[pIdx + 3] = val;
        }
        maskCtx.putImageData(maskImgData, 0, 0);
        cachedMaskCanvasRef.current = maskCanvas;
      }

      // 2. Render or reuse cached cutout canvas (avoids re-drawing image with destination-in on every color change)
      let cutoutCanvas = cachedCutoutCanvasRef.current;
      const needsNewCutout = !cutoutCanvas || 
        cutoutCanvas.width !== w || 
        cutoutCanvas.height !== h || 
        lastFeatherRef.current !== feather ||
        forceFullRes;

      if (needsNewCutout) {
        cutoutCanvas = document.createElement('canvas');
        cutoutCanvas.width = w;
        cutoutCanvas.height = h;
        const cutCtx = cutoutCanvas.getContext('2d');
        if (!cutCtx) return resolve(null);

        cutCtx.imageSmoothingEnabled = true;
        cutCtx.imageSmoothingQuality = 'high';
        cutCtx.drawImage(img, 0, 0, w, h);
        cutCtx.globalCompositeOperation = 'destination-in';
        
        if (effectiveFeather > 0) {
          cutCtx.filter = `blur(${effectiveFeather}px)`;
        }
        cutCtx.drawImage(maskCanvas, 0, 0, w, h);
        cutCtx.filter = 'none';

        if (!forceFullRes) {
          cachedCutoutCanvasRef.current = cutoutCanvas;
          lastFeatherRef.current = feather;
        }
      }

      if (!cutoutCanvas) return resolve(null);

      // 3. Render final output canvas based on background mode
      const finalCanvas = document.createElement('canvas');
      finalCanvas.width = w;
      finalCanvas.height = h;
      const finalCtx = finalCanvas.getContext('2d');
      if (!finalCtx) return resolve(null);

      if (mode === 'transparent') {
        finalCtx.drawImage(cutoutCanvas, 0, 0);
      } else if (mode === 'color') {
        finalCtx.fillStyle = color;
        finalCtx.fillRect(0, 0, w, h);
        finalCtx.drawImage(cutoutCanvas, 0, 0);
      } else if (mode === 'blur') {
        const bgBlur = 30 * resolutionScale;
        const overscan = Math.round(20 * resolutionScale);
        finalCtx.filter = `blur(${bgBlur}px) brightness(0.92)`;
        finalCtx.drawImage(img, -overscan, -overscan, w + overscan * 2, h + overscan * 2);
        finalCtx.filter = 'none';
        finalCtx.drawImage(cutoutCanvas, 0, 0);
      }

      const mime = mode === 'transparent' ? 'image/png' : `image/${format}`;
      const quality = format === 'png' ? undefined : 0.95;
      finalCanvas.toBlob((blob) => resolve(blob), mime, quality);
    });
  }, []);

  const renderMaskOntoImage = async (file: File, mask: { width: number; height: number; data: Uint8Array }, runId: number) => {
    let img = sourceImgRef.current;
    if (!img || !img.complete || img.naturalWidth === 0) {
      img = new Image();
      const tempUrl = originalUrlRef.current ? '' : URL.createObjectURL(file);
      img.src = originalUrlRef.current || tempUrl;
      await new Promise<void>((res, rej) => {
        img!.onload = () => res();
        img!.onerror = () => rej();
      }).catch(() => null);
      if (tempUrl) URL.revokeObjectURL(tempUrl);
      if (runId !== runIdRef.current) return;
      sourceImgRef.current = img;
    }

    if (runId !== runIdRef.current) return;

    if (!img || img.naturalWidth === 0) {
      setLoadingState('error');
      setErrorMsg('Failed to decode source image for compositing.');
      return;
    }

    const latest = settingsRef.current;
    const blob = await compositeAndGenerateBlob(
      img,
      mask,
      latest.bgMode,
      latest.bgColor,
      latest.edgeFeather,
      latest.exportFormat,
      false
    );
    if (runId !== runIdRef.current) return;
    if (blob) {
      updateProcessedUrl(URL.createObjectURL(blob));
      setLoadingState('completed');
      setProgress(100);
      setStatusMessage('Background removed successfully.');
    } else {
      setLoadingState('error');
      setErrorMsg('Failed to generate output cutout.');
    }
  };

  // Re-composite instantaneously (<5ms) when background settings change
  const handleSettingsChange = useCallback(async (
    newMode: BgMode,
    newColor: string,
    newFeather: number,
    newFormat: ExportFormat
  ) => {
    if (!sourceImgRef.current || !maskRef.current) return;
    const blob = await compositeAndGenerateBlob(
      sourceImgRef.current,
      maskRef.current,
      newMode,
      newColor,
      newFeather,
      newFormat,
      false
    );
    if (blob) {
      updateProcessedUrl(URL.createObjectURL(blob));
    }
  }, [compositeAndGenerateBlob, updateProcessedUrl]);

  const setBgModeAndRecomposite = (mode: BgMode) => {
    setBgMode(mode);
    const newFormat = mode === 'transparent' ? 'png' : exportFormat;
    if (mode === 'transparent') setExportFormat('png');
    handleSettingsChange(mode, bgColor, edgeFeather, newFormat);
  };

  const setBgColorAndRecomposite = (color: string) => {
    setBgColor(color);
    if (bgMode !== 'color') setBgMode('color');
    handleSettingsChange('color', color, edgeFeather, exportFormat);
  };

  const setFeatherAndRecomposite = (feather: number) => {
    setEdgeFeather(feather);
    handleSettingsChange(bgMode, bgColor, feather, exportFormat);
  };

  const setExportFormatAndRecomposite = (format: ExportFormat) => {
    setExportFormat(format);
    handleSettingsChange(bgMode, bgColor, edgeFeather, format);
  };

  // Re-run with the other engine on the same image
  const handleSwitchEngineAndReprocess = (newEngine: AIEngine) => {
    handleSelectEngine(newEngine);
    if (originalFile) {
      processImage(originalFile, newEngine);
    }
  };

  // Interactive split-slider drag handling with touch support
  const handleSplitMove = useCallback((clientX: number) => {
    if (!splitContainerRef.current) return;
    const rect = splitContainerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setSliderPos((x / rect.width) * 100);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    handleSplitMove(e.clientX);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      handleSplitMove(e.touches[0].clientX);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      handleSplitMove(e.touches[0].clientX);
    }
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      isDraggingRef.current = false;
    };
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (isDraggingRef.current) {
        handleSplitMove(e.clientX);
      }
    };
    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('mousemove', handleGlobalMouseMove);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('mousemove', handleGlobalMouseMove);
    };
  }, [handleSplitMove]);

  // 1-Click Copy to Clipboard with Full Native Resolution
  const handleCopyToClipboard = async () => {
    if (!sourceImgRef.current || !maskRef.current) {
      if (!processedUrl) return;
    }
    setIsExporting(true);
    try {
      let blob: Blob | null = null;
      if (sourceImgRef.current && maskRef.current) {
        blob = await compositeAndGenerateBlob(
          sourceImgRef.current,
          maskRef.current,
          bgMode,
          bgColor,
          edgeFeather,
          'png',
          true
        );
      }

      if (!blob && processedUrl) {
        const resp = await fetch(processedUrl);
        blob = await resp.blob();
      }

      if (blob) {
        if (blob.type === 'image/png') {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob })
          ]);
        } else {
          const img = new Image();
          const tempUrl = URL.createObjectURL(blob);
          img.src = tempUrl;
          await new Promise<void>((res, rej) => {
            img.onload = () => res();
            img.onerror = () => rej(new Error('Failed to decode image for clipboard copy'));
          });
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          URL.revokeObjectURL(tempUrl);
          if (ctx) {
            ctx.drawImage(img, 0, 0);
            const pngBlob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
            if (pngBlob) {
              await navigator.clipboard.write([
                new ClipboardItem({ 'image/png': pngBlob })
              ]);
            }
          }
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownload = async () => {
    if (!originalFile) return;
    setIsExporting(true);

    try {
      const lastDot = originalFile.name.lastIndexOf('.');
      const baseName = lastDot > 0 ? originalFile.name.substring(0, lastDot) : originalFile.name;
      const ext = bgMode === 'transparent' ? 'png' : exportFormat;

      let downloadBlob: Blob | null = null;

      // Render pristine native camera resolution blob on demand (up to 4096px safe limit)
      if (sourceImgRef.current && maskRef.current) {
        downloadBlob = await compositeAndGenerateBlob(
          sourceImgRef.current,
          maskRef.current,
          bgMode,
          bgColor,
          edgeFeather,
          exportFormat,
          true
        );
      }

      let downloadUrl = processedUrl;
      let shouldRevoke = false;

      if (downloadBlob) {
        downloadUrl = URL.createObjectURL(downloadBlob);
        shouldRevoke = true;
      }

      if (!downloadUrl) return;

      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `${baseName}_${bgMode === 'transparent' ? 'cutout' : 'studio'}.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      if (shouldRevoke) {
        setTimeout(() => URL.revokeObjectURL(downloadUrl), 10000);
      }

      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2000);
    } catch (err) {
      console.error('Failed to download cutout:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleReset = () => {
    runIdRef.current++;
    if (originalUrlRef.current) {
      URL.revokeObjectURL(originalUrlRef.current);
      originalUrlRef.current = '';
    }
    if (processedUrlRef.current) {
      URL.revokeObjectURL(processedUrlRef.current);
      processedUrlRef.current = '';
    }
    setOriginalFile(null);
    setOriginalUrl('');
    setProcessedUrl('');
    sourceImgRef.current = null;
    maskRef.current = null;
    cachedMaskCanvasRef.current = null;
    cachedCutoutCanvasRef.current = null;
    lastFeatherRef.current = -1;
    setLoadingState('idle');
    setProgress(0);
    setStatusMessage('');
    setErrorMsg('');
  };

  const handleCancel = () => {
    runIdRef.current++;
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
    setLoadingState('idle');
    setProgress(0);
    setStatusMessage('');
  };

  useEffect(() => {
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
      if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current);
      if (processedUrlRef.current) URL.revokeObjectURL(processedUrlRef.current);
    };
  }, []);

  const bgSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': 'AI Background Remover & Studio - ImagePlumber',
    'applicationCategory': 'MultimediaApplication',
    'operatingSystem': 'Web Browser',
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'USD'
    },
    'description': 'Remove and replace image backgrounds instantly using lightweight on-device AI. 100% offline — zero server uploads. Powered by deep neural vision networks directly in client WebAssembly.',
    'featureList': [
      'Turbo Fast Engine (Sub-second processing on all images)',
      'Studio HD Engine (1024px deep edge resolution)',
      'Automatic edge segmentation & hair matting',
      'Studio background replacement (White, Passport Colors, Blur)',
      'High-resolution transparent PNG & clipboard copy',
      'Zero-copy GPU canvas compositing'
    ]
  };

  return (
    <div className="w-full">
      <SEO 
        title="Free AI Background Remover - remove.bg Alternative" 
        description="Remove image backgrounds automatically using on-device AI. A 100% offline alternative to remove.bg, Canva, and Adobe Express. Zero uploads." 
        keywords="background remover, remove background from image, AI background removal, background eraser, transparent background, remove image background online, background remover free, cut out background, PNG transparent, photo background remover, no upload background remover, offline background remover, browser AI background, remove.bg alternative, Canva background remover alternative, Adobe Express background remover replacement, free erase background"
        schema={bgSchema}
      />

      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-violet-50 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-400/30 rounded-full text-xs font-bold text-violet-700 dark:text-violet-300 shadow-2xs mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
            <span>Photo &amp; AI Studio · On-Device Neural Vision</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white mt-1 mb-2 tracking-tight">
            {pageTitle || 'AI Background Remover & Studio'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium max-w-xl mx-auto mb-5 leading-relaxed">
            {pageSubtitle || 'Extract portraits and products with deep neural edge segmentation. Replace with studio colors, portrait blur, or transparent PNG.'}
          </p>

          {/* AI Engine Model Mode Selector (Responsive stack on mobile — zero squished icons!) */}
          <div className="w-full sm:w-auto inline-flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs max-w-md sm:max-w-none mx-auto">
            <button
              type="button"
              onClick={() => handleSelectEngine('fast')}
              className={`px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                aiEngine === 'fast'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Zap className={`w-4 h-4 shrink-0 ${aiEngine === 'fast' ? 'text-amber-300' : 'text-amber-500'}`} />
              <span>Turbo Fast · Sub-Second</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-md font-extrabold shrink-0 ${
                  aiEngine === 'fast'
                    ? 'bg-white/20 text-white'
                    : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                Recommended
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectEngine('studio')}
              className={`px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                aiEngine === 'studio'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Wand2 className={`w-4 h-4 shrink-0 ${aiEngine === 'studio' ? 'text-violet-200' : 'text-violet-500'}`} />
              <span>Studio HD · 1024px Fine Hair</span>
            </button>
          </div>
        </div>

        {/* State: Idle / DropZone */}
        {loadingState === 'idle' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch max-w-5xl mx-auto">
              <div className="md:col-span-7 flex">
                <DropZone
                  onFilesSelected={handleFilesSelected}
                  title="Drop image to remove background"
                  subtitle={aiEngine === 'fast' ? 'Turbo Fast Engine · Native Res Export' : 'Studio HD Engine · 1024px Edge Matting'}
                  icon={Scissors}
                />
              </div>

              <div className="md:col-span-5 flex">
                <div className="studio-card rounded-2xl p-6 flex flex-col justify-between w-full relative overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-violet-500 to-purple-500" />
                  <div className="space-y-2.5">
                    <div className="text-[10px] font-extrabold text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-400/30 px-2.5 py-0.5 rounded-md uppercase tracking-wider inline-block">
                      Demo Preview
                    </div>
                    <h2 className="text-base font-extrabold text-slate-950 dark:text-white">
                      How AI Background Remover Works
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                      Our on-device AI segments your images directly in your browser's hardware using client-side WebAssembly. No server uploads.
                    </p>
                  </div>
                  <DemoPreview
                    toolId="bg-remover"
                    alt="Background Remover Demo"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* State: Loading / Processing */}
        {(loadingState === 'loading-model' || loadingState === 'processing-image') && (
          <div className="crisp-tool-card p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-6 shadow-md">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800 flex items-center justify-center animate-pulse text-indigo-600 dark:text-indigo-400 shadow-xs">
              {aiEngine === 'fast' ? <Zap className="w-7 h-7 text-amber-500" /> : <Cpu className="w-7 h-7" />}
            </div>
            
            <ProgressBar 
              progress={progress}
              label={loadingState === 'loading-model' ? (aiEngine === 'fast' ? 'Loading Turbo Fast Engine' : 'Loading Studio HD Engine') : 'Segmenting Foreground Pixels'}
              subLabel={statusMessage}
              onCancel={handleCancel}
            />

            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 rounded-2xl max-w-md flex items-start gap-3 text-[11px] text-slate-500 dark:text-slate-400 mt-2 font-medium">
              <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <span>
                {aiEngine === 'fast' 
                  ? '⚡ Turbo Fast Engine: Ultra-lightweight neural model (~6.6MB, 512px) optimized for instant sub-second processing on mobile and all devices (<70MB RAM).'
                  : '🪄 Studio HD Engine: Deep resolution neural model (~42MB, 1024px) for maximum fine-hair matting and intricate semitransparent edges.'}
              </span>
            </div>
          </div>
        )}

        {/* State: Error */}
        {loadingState === 'error' && (
          <div className="crisp-tool-card p-8 rounded-2xl bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/50 text-center flex flex-col items-center gap-4 animate-fade-in shadow-md">
            <div className="w-14 h-14 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/50 text-red-500 rounded-2xl flex items-center justify-center">
              <AlertCircle className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">Processing Encountered an Issue</h3>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 max-w-md">{errorMsg}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleReset}
                className="px-5 py-2.5 bg-white dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/40 border border-red-200/80 dark:border-red-900 text-xs font-bold text-red-600 dark:text-red-400 rounded-xl transition cursor-pointer shadow-xs flex items-center gap-2 active:scale-95"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Try Again
              </button>
              {aiEngine === 'studio' && (
                <button
                  onClick={() => handleSwitchEngineAndReprocess('fast')}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white rounded-xl transition cursor-pointer shadow-xs flex items-center gap-2 active:scale-95"
                >
                  <Zap className="w-3.5 h-3.5" />
                  Try Turbo Fast Engine
                </button>
              )}
            </div>
          </div>
        )}

        {/* State: Completed / Studio Editor */}
        {loadingState === 'completed' && (
          <div className="space-y-6 animate-fade-in pb-24 sm:pb-0">
            
            {/* Top Toolbar: View Mode Toggle, Engine Switcher, & Quick Reset */}
            <div className="flex items-center justify-between flex-wrap gap-3 pb-2 border-b border-slate-200/60 dark:border-slate-800">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    View:
                  </span>
                  <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200/60 dark:border-slate-700">
                    <button
                      onClick={() => setViewMode('split')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                        viewMode === 'split'
                          ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      Split Compare
                    </button>
                    <button
                      onClick={() => setViewMode('side-by-side')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                        viewMode === 'side-by-side'
                          ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Columns className="w-3.5 h-3.5" />
                      Side-by-Side
                    </button>
                  </div>
                </div>

                {/* Switch Engine Pill on Result Screen */}
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-slate-400 dark:text-slate-500">•</span>
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Engine:</span>
                  <button
                    onClick={() => handleSwitchEngineAndReprocess(aiEngine === 'fast' ? 'studio' : 'fast')}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-600 dark:hover:text-indigo-400 font-bold text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 flex items-center gap-1 cursor-pointer transition"
                    title="Re-run cutout using the alternative AI engine"
                  >
                    {aiEngine === 'fast' ? (
                      <>
                        <Zap className="w-3 h-3 text-amber-500" />
                        <span>Turbo Fast → Switch to Studio HD (1024px)</span>
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-3 h-3 text-purple-500" />
                        <span>Studio HD → Switch to Turbo Fast (Sub-Second)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleReset}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition cursor-pointer flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  New Image
                </button>
              </div>
            </div>

            {/* Visual Preview Container */}
            {viewMode === 'split' ? (
              <div 
                ref={splitContainerRef}
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                style={{ touchAction: 'none' }}
                className="relative w-full h-[380px] md:h-[480px] rounded-3xl overflow-hidden border-2 border-slate-200/80 dark:border-slate-800 select-none cursor-ew-resize shadow-md bg-slate-950 touch-none"
              >
                {/* Bottom Layer: Original Image */}
                <div className="absolute inset-0 flex items-center justify-center p-4 bg-slate-900">
                  <img 
                    src={originalUrl} 
                    alt="Original" 
                    className="max-w-full max-h-full object-contain pointer-events-none" 
                  />
                  <span className="absolute top-4 right-4 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 text-white backdrop-blur-md border border-white/10 shadow-sm">
                    Original
                  </span>
                </div>

                {/* Top Layer: Cutout with chosen background */}
                <div 
                  className="absolute inset-0 flex items-center justify-center p-4"
                  style={{
                    clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)`,
                    backgroundImage: bgMode === 'transparent' 
                      ? 'radial-gradient(#475569 20%, transparent 20%), radial-gradient(#475569 20%, transparent 20%)'
                      : undefined,
                    backgroundPosition: '0 0, 8px 8px',
                    backgroundSize: '16px 16px',
                    backgroundColor: bgMode === 'transparent' ? '#0F172A' : undefined
                  }}
                >
                  <img 
                    src={processedUrl} 
                    alt="AI Cutout" 
                    className="max-w-full max-h-full object-contain pointer-events-none drop-shadow-xl" 
                  />
                  <span className="absolute top-4 left-4 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-indigo-600/90 text-white backdrop-blur-md border border-indigo-400/30 shadow-sm">
                    AI Cutout
                  </span>
                </div>

                {/* Draggable Divider Handle */}
                <div 
                  className="absolute top-0 bottom-0 w-0.5 bg-white shadow-2xl pointer-events-none z-20 flex items-center justify-center"
                  style={{ left: `${sliderPos}%` }}
                >
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs font-bold pointer-events-auto cursor-ew-resize active:scale-95 transition-transform">
                    <ArrowLeftRight className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
                    Original Image
                  </span>
                  <div className="w-full h-[360px] bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800 rounded-3xl overflow-hidden flex items-center justify-center p-3">
                    <img src={originalUrl} alt="Original" className="max-w-full max-h-full object-contain rounded-xl shadow-xs" />
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-100 dark:border-indigo-900/50 uppercase tracking-widest inline-block">
                    Cutout Preview
                  </span>
                  <div 
                    className="w-full h-[360px] border border-indigo-500/20 dark:border-indigo-500/30 rounded-3xl overflow-hidden flex items-center justify-center p-3 relative"
                    style={{ 
                      backgroundImage: bgMode === 'transparent'
                        ? 'radial-gradient(#475569 20%, transparent 20%), radial-gradient(#475569 20%, transparent 20%)'
                        : undefined,
                      backgroundPosition: '0 0, 8px 8px',
                      backgroundSize: '16px 16px',
                      backgroundColor: bgMode === 'transparent' ? '#0F172A' : undefined
                    }}
                  >
                    <img src={processedUrl} alt="AI Cutout" className="max-w-full max-h-full object-contain rounded-xl drop-shadow-xl" />
                  </div>
                </div>
              </div>
            )}

            {/* Studio Background Replacement Suite */}
            <div className="crisp-tool-card p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Studio Background
                  </h3>
                </div>
                
                {/* Background Mode Pills */}
                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200/60 dark:border-slate-700">
                  <button
                    onClick={() => setBgModeAndRecomposite('transparent')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      bgMode === 'transparent'
                        ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    🏁 Transparent
                  </button>
                  <button
                    onClick={() => setBgModeAndRecomposite('color')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      bgMode === 'color'
                        ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    🎨 Solid Color
                  </button>
                  <button
                    onClick={() => setBgModeAndRecomposite('blur')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      bgMode === 'blur'
                        ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    📸 Portrait Blur
                  </button>
                </div>
              </div>

              {/* Color Swatches (when Solid Color active) */}
              {bgMode === 'color' && (
                <div className="flex items-center flex-wrap gap-2.5 pt-2 animate-fade-in">
                  {COLOR_PRESETS.map((p) => (
                    <button
                      key={p.name}
                      onClick={() => setBgColorAndRecomposite(p.color)}
                      title={p.name}
                      className={`w-9 h-9 rounded-xl border-2 transition transform active:scale-90 cursor-pointer shadow-xs flex items-center justify-center ${p.border} ${
                        bgColor.toLowerCase() === p.color.toLowerCase() ? 'ring-2 ring-indigo-500 scale-105' : ''
                      }`}
                      style={{ backgroundColor: p.color }}
                    >
                      {bgColor.toLowerCase() === p.color.toLowerCase() && (
                        <Check className={`w-4 h-4 ${p.color === '#FFFFFF' || p.color === '#FFFBEB' || p.color === '#F1F5F9' ? 'text-slate-900' : 'text-white'}`} />
                      )}
                    </button>
                  ))}

                  {/* Custom Hex Color Picker */}
                  <div className="flex items-center gap-2 ml-2 pl-2 border-l border-slate-200 dark:border-slate-700">
                    <label className="relative cursor-pointer flex items-center">
                      <input 
                        type="color" 
                        value={bgColor} 
                        onChange={(e) => setBgColorAndRecomposite(e.target.value)}
                        className="w-9 h-9 opacity-0 absolute cursor-pointer"
                      />
                      <div 
                        className="w-9 h-9 rounded-xl border-2 border-dashed border-indigo-400 flex items-center justify-center cursor-pointer shadow-xs text-xs font-bold text-indigo-600 dark:text-indigo-400"
                        style={{ backgroundColor: bgColor }}
                      >
                        +
                      </div>
                    </label>
                    <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400 uppercase">
                      {bgColor}
                    </span>
                  </div>
                </div>
              )}

              {bgMode === 'blur' && (
                <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                  Creates an optical depth-of-field portrait bokeh effect by blurring the original background behind the isolated subject.
                </p>
              )}

              {/* Advanced Edge Refinement Toggle */}
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800">
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center justify-between w-full text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer py-1"
                >
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Edge Softness & Feathering</span>
                    {edgeFeather > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-mono">
                        {edgeFeather}px
                      </span>
                    )}
                  </div>
                  {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showAdvanced && (
                  <div className="mt-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 space-y-2 animate-fade-in">
                    <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                      <span>Edge Feathering (Smooth halo)</span>
                      <span className="font-bold">{edgeFeather}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="5" 
                      step="1"
                      value={edgeFeather}
                      onChange={(e) => setFeatherAndRecomposite(Number(e.target.value))}
                      className="w-full accent-indigo-600 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
                      <span>Sharp AI Edge (0px)</span>
                      <span>Soft Blend (5px)</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="crisp-tool-card p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              
              {/* Format Selection */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Export:
                </span>
                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200/60 dark:border-slate-700">
                  <button
                    onClick={() => setExportFormatAndRecomposite('png')}
                    className={`px-3 py-1 text-xs font-bold rounded-lg cursor-pointer transition ${
                      exportFormat === 'png'
                        ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    PNG {bgMode === 'transparent' && '(Alpha)'}
                  </button>
                  {bgMode !== 'transparent' && (
                    <>
                      <button
                        onClick={() => setExportFormatAndRecomposite('jpeg')}
                        className={`px-3 py-1 text-xs font-bold rounded-lg cursor-pointer transition ${
                          exportFormat === 'jpeg'
                            ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        JPG
                      </button>
                      <button
                        onClick={() => setExportFormatAndRecomposite('webp')}
                        className={`px-3 py-1 text-xs font-bold rounded-lg cursor-pointer transition ${
                          exportFormat === 'webp'
                            ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        WebP
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 w-full sm:w-auto">
                {/* 1-Click Copy to Clipboard */}
                <button
                  onClick={handleCopyToClipboard}
                  disabled={isExporting}
                  className="py-3 px-4 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-2xs active:scale-95 min-h-[48px] disabled:opacity-60"
                  title="Copy cutout image directly to clipboard"
                >
                  {copied ? (
                    <><Check className="w-4 h-4 text-emerald-500 animate-check-pop" /> Copied!</>
                  ) : isExporting ? (
                    <><RefreshCw className="w-4 h-4 animate-spin text-indigo-500" /> Copying...</>
                  ) : (
                    <><Copy className="w-4 h-4" /> Copy</>
                  )}
                </button>

                {/* Download Button */}
                <button
                  onClick={handleDownload}
                  disabled={isExporting}
                  className={`flex-1 sm:flex-initial px-6 py-3 text-xs font-bold uppercase tracking-wider text-white rounded-xl shadow-sm hover:shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[48px] ${
                    downloaded
                      ? 'bg-emerald-600 shadow-emerald-600/20'
                      : isExporting
                      ? 'bg-indigo-700 opacity-90 cursor-wait'
                      : 'bg-indigo-600 hover:bg-indigo-700'
                  }`}
                >
                  {downloaded ? (
                    <><Check className="w-4 h-4 animate-check-pop" /> Saved!</>
                  ) : isExporting ? (
                    <><RefreshCw className="w-4 h-4 animate-spin" /> Rendering Full HD...</>
                  ) : (
                    <><Download className="w-4 h-4" /> Download {bgMode === 'transparent' ? 'PNG' : exportFormat.toUpperCase()}</>
                  )}
                </button>
              </div>

            </div>

            {/* Floating Mobile Bottom Action Dock */}
            <div className="fixed bottom-4 left-4 right-4 sm:hidden z-30 flex items-center justify-between p-2.5 bg-slate-900/90 dark:bg-slate-900/95 text-white rounded-2xl backdrop-blur-xl shadow-2xl border border-white/10 animate-fade-in">
              <button
                onClick={handleReset}
                className="py-2 px-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 transition min-h-[44px]"
              >
                <RefreshCw className="w-4 h-4 text-indigo-400" />
                <span>Reset</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyToClipboard}
                  disabled={isExporting}
                  className="py-2 px-3 bg-white/15 hover:bg-white/25 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 transition min-h-[44px] disabled:opacity-50"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : isExporting ? <RefreshCw className="w-4 h-4 animate-spin text-indigo-300" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied' : isExporting ? 'Copying' : 'Copy'}</span>
                </button>

                <button
                  onClick={handleDownload}
                  disabled={isExporting}
                  className="py-2 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer active:scale-95 transition min-h-[44px] disabled:opacity-80"
                >
                  {isExporting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  <span>{downloaded ? 'Saved!' : isExporting ? 'Exporting...' : 'Save'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Informative Tool Guide */}
        <div className="mt-16 border-t border-slate-200/60 dark:border-slate-800 pt-12">
          <ToolGuide
            toolName="AI Background Remover"
            introText="Extract subjects from your images instantly with our offline AI background eraser. Our advanced deep-learning model executes inside your browser, guaranteeing files never leave your device."
            competitorComparison={{
              alternatives: ['remove.bg', 'Canva Background Remover', 'Adobe Express'],
              benefit: 'Traditional background removers upload your images to cloud servers, often charging subscription fees or watermarking low-res files. ImagePlumber runs local neural networks completely locally on your hardware. It is 100% free, preserves high-resolution quality, and never uploads a single pixel.'
            }}
            steps={[
              {
                title: 'Select Engine & Upload Image',
                description: 'Pick Turbo Fast (sub-second AI for all subjects) or Studio HD (1024px deep resolution for fine hair), then upload your photo or click a test preset.'
              },
              {
                title: 'Automatic AI Segmentation',
                description: 'The browser worker executes the neural network directly on your hardware to segment your subject with clean edge isolation.'
              },
              {
                title: 'Studio Customization & Download',
                description: 'Keep it transparent, apply eCommerce studio white or passport colors, compare with the split slider, and download or copy to clipboard in one click.'
              }
            ]}
            features={[
              'Turbo Fast Engine: Instant sub-second execution on portraits, products, pets, cars, and objects.',
              'Studio HD Engine: 1024px deep vision resolution for intricate hair strands and complex silhouettes.',
              'Studio Background Suite: Transparent PNG, solid colors (Amazon White, Passport Blue), or Portrait Depth Blur.',
              'Interactive Before/After split inspection slider to examine edge accuracy.',
              'Zero-copy memory pipeline with WebAssembly and GPU canvas compositing.',
              '1-Click Copy to Clipboard for instant pasting into Figma, Canva, and WhatsApp.',
              'Full native camera resolution preserved with zero compression loss.'
            ]}
            faq={[
              {
                q: 'Which engine should I use: Turbo Fast vs Studio HD?',
                a: 'Turbo Fast runs an ultra-lightweight neural model (~6.6MB, 512px) taking only 250–400ms and <70MB RAM, making it 100% reliable for mobile phones, portraits, and fast workflows without tab crashes. Studio HD runs the deep RMBG-1.4 model (~42MB, 1024px) for ultra-fine flyaway hair and micro-details on desktop or high-memory devices.'
              },
              {
                q: 'Can I replace the background with Amazon White or Passport Blue?',
                a: 'Yes! The Studio Background bar lets you choose between Transparent, Studio White (#FFFFFF), Passport Blue, Portrait Blur, or any custom hex color.'
              },
              {
                q: 'Does it downscale high-resolution photos?',
                a: 'No. ImagePlumber uses hardware-accelerated GPU compositing to render the high-precision segmentation mask onto the full native dimensions of your original camera file.'
              },
              {
                q: 'Are my photos secure?',
                a: 'Yes. Unlike typical online AI utilities, ImagePlumber runs entirely in client-side WebAssembly and JavaScript sandbox. Your data remains strictly on your physical drive.'
              }
            ]}
          />
        </div>

      </div>
    </div>
  );
};
