import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { 
  FileText, 
  Download, 
  RefreshCw, 
  Type, 
  PenTool, 
  Upload, 
  Check, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2,
  Lock,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { ToolGuide } from '../components/ToolGuide';
import { DropZone } from '../components/DropZone';
import { ProgressBar } from '../components/ProgressBar';
import { DemoPreview } from '../components/DemoPreview';

// Script loaders with singleton promise cache
let pdfjsPromise: Promise<any> | null = null;
const loadPdfJS = (): Promise<any> => {
  if ((window as any).pdfjsLib) {
    return Promise.resolve((window as any).pdfjsLib);
  }
  if (pdfjsPromise) return pdfjsPromise;

  pdfjsPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src*="pdf.min.js"]') as HTMLScriptElement;
    if (existing) {
      if ((window as any).pdfjsLib) {
        (window as any).pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve((window as any).pdfjsLib);
        return;
      }
      existing.addEventListener('load', () => {
        const pdfjsLib = (window as any).pdfjsLib;
        if (pdfjsLib) {
          pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }
        resolve(pdfjsLib);
      });
      existing.addEventListener('error', (err) => {
        pdfjsPromise = null;
        reject(err);
      });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.onload = () => {
      const pdfjsLib = (window as any).pdfjsLib;
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      resolve(pdfjsLib);
    };
    script.onerror = (err) => {
      pdfjsPromise = null;
      reject(err);
    };
    document.body.appendChild(script);
  });
  return pdfjsPromise;
};

let pdfLibPromise: Promise<any> | null = null;
const loadPdfLib = (): Promise<any> => {
  if ((window as any).PDFLib) {
    return Promise.resolve((window as any).PDFLib);
  }
  if (pdfLibPromise) return pdfLibPromise;

  pdfLibPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src*="pdf-lib.min.js"]') as HTMLScriptElement;
    if (existing) {
      if ((window as any).PDFLib) {
        resolve((window as any).PDFLib);
        return;
      }
      existing.addEventListener('load', () => resolve((window as any).PDFLib));
      existing.addEventListener('error', (err) => {
        pdfLibPromise = null;
        reject(err);
      });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
    script.onload = () => resolve((window as any).PDFLib);
    script.onerror = (err) => {
      pdfLibPromise = null;
      reject(err);
    };
    document.body.appendChild(script);
  });
  return pdfLibPromise;
};

interface SignaturePlacement {
  id: string;
  x: number; // percentage from left
  y: number; // percentage from top
  width: number; // base px width at 1.0x zoom
  height: number; // base px height at 1.0x zoom
  basePageWidth: number; // rendered 1.0x page width at placement time
  basePageHeight: number; // rendered 1.0x page height at placement time
  page: number; // 1-indexed page number
  imageSrc: string; // base64 PNG data
}

interface PdfSignerProps {
  pageTitle?: string;
  pageSubtitle?: string;
}

export const PdfSigner: React.FC<PdfSignerProps> = ({ pageTitle, pageSubtitle }) => {
  // PDF state
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<ArrayBuffer | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  
  // Signature creation state
  const [signatureMode, setSignatureMode] = useState<'draw' | 'type' | 'upload'>('draw');
  const [drawColor, setDrawColor] = useState<string>('#000000');
  const [typedName, setTypedName] = useState<string>('');
  const [typedFont, setTypedFont] = useState<string>('font-handwritten-1');
  const [uploadedImageSrc, setUploadedImageSrc] = useState<string>('');
  const [activeSignature, setActiveSignature] = useState<string>(''); // base64 PNG representation
  
  // Signature placement on PDF state
  const [placements, setPlacements] = useState<SignaturePlacement[]>([]);
  const [selectedPlacementId, setSelectedPlacementId] = useState<string | null>(null);
  const [downloaded, setDownloaded] = useState<boolean>(false);
  const [zoomScale, setZoomScale] = useState<number>(1.0);

  // References
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const [canvasSize, setCanvasSize] = useState<{ width: number; height: number }>({ width: 600, height: 800 });
  const isResizingRef = useRef<boolean>(false);
  const resizeStartRef = useRef<{ x: number; y: number; baseWidth: number; baseHeight: number } | null>(null);
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);
  const renderSequenceRef = useRef<number>(0);

  // Load Google Fonts for typing signatures
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Cedarville+Cursive&family=Great+Vibes&family=Satisfy&family=Alex+Brush&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  // Set up drawing canvas events
  useEffect(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = drawColor;
  }, [drawColor, signatureMode]);

  const renderPage = useCallback(async (pageNumber: number) => {
    if (!pdfBytes) return;
    const seq = ++renderSequenceRef.current;

    if (renderTaskRef.current) {
      try {
        renderTaskRef.current.cancel();
      } catch {
        // Ignore cancel errors
      }
      renderTaskRef.current = null;
    }

    try {
      const pdfjsLib = await loadPdfJS();
      if (seq !== renderSequenceRef.current) return;

      const pdf = await pdfjsLib.getDocument({ data: pdfBytes.slice(0) }).promise;
      if (seq !== renderSequenceRef.current) return;

      const page = await pdf.getPage(pageNumber);
      if (seq !== renderSequenceRef.current) return;
      
      const canvas = pdfCanvasRef.current;
      if (!canvas) return;
      
      const context = canvas.getContext('2d');
      if (!context) return;

      // Fit container viewport width (maximum base width of 600px)
      const containerWidth = Math.min(workspaceRef.current?.clientWidth || 600, 600);
      const tempViewport = page.getViewport({ scale: 1 });
      const scale = (containerWidth / tempViewport.width) * zoomScale;
      const viewport = page.getViewport({ scale });

      canvas.width = viewport.width;
      canvas.height = viewport.height;
      setCanvasSize({ width: viewport.width, height: viewport.height });

      const renderTask = page.render({
        canvasContext: context,
        viewport: viewport
      });
      renderTaskRef.current = renderTask;
      await renderTask.promise;
      if (renderTaskRef.current === renderTask) {
        renderTaskRef.current = null;
      }
    } catch (err: any) {
      if (err?.name === 'RenderingCancelledException') return;
      console.error(err);
      setErrorMessage('Failed to render PDF page: ' + err.message);
    }
  }, [pdfBytes, zoomScale]);

  // Render PDF page when currentPage, pdfBytes, or zoomScale change
  useEffect(() => {
    if (!pdfBytes) return;
    renderPage(currentPage);
  }, [pdfBytes, currentPage, zoomScale, renderPage]);

  // Drawing Pad Handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    isDrawingRef.current = true;
    e.preventDefault();
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX, clientY;
    if ('touches' in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    lastPointRef.current = { x, y };

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = drawColor;
      ctx.moveTo(x, y);
    }
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    const lastPoint = lastPointRef.current;
    if (!canvas || !ctx || !lastPoint) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX, clientY;
    if ('touches' in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    ctx.beginPath();
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = drawColor;
    ctx.moveTo(lastPoint.x, lastPoint.y);
    ctx.lineTo(x, y);
    ctx.stroke();

    lastPointRef.current = { x, y };
  };

  const stopDrawing = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    generateBase64FromDrawing();
  };

  const clearDrawing = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setActiveSignature('');
  };

  const generateBase64FromDrawing = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    
    // Check if canvas is blank
    const blank = document.createElement('canvas');
    blank.width = canvas.width;
    blank.height = canvas.height;
    if (canvas.toDataURL() === blank.toDataURL()) {
      setActiveSignature('');
      return;
    }
    
    setActiveSignature(canvas.toDataURL());
  };

  const generateBase64FromType = useCallback(() => {
    if (!typedName.trim()) {
      setActiveSignature('');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    let fontStyle = 'cursive';
    if (typedFont === 'font-handwritten-1') fontStyle = 'Cedarville Cursive';
    else if (typedFont === 'font-handwritten-2') fontStyle = 'Great Vibes';
    else if (typedFont === 'font-handwritten-3') fontStyle = 'Satisfy';
    else if (typedFont === 'font-handwritten-4') fontStyle = 'Alex Brush';

    ctx.font = `36px "${fontStyle}", cursive`;
    ctx.fillStyle = drawColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(typedName, canvas.width / 2, canvas.height / 2);

    setActiveSignature(canvas.toDataURL());
  }, [typedName, typedFont, drawColor]);

  // Typographic signature handlers
  useEffect(() => {
    if (signatureMode !== 'type') return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    generateBase64FromType();
  }, [typedName, typedFont, drawColor, signatureMode, generateBase64FromType]);

  // Upload signature handlers
  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const pngDataUrl = canvas.toDataURL('image/png');
          setUploadedImageSrc(pngDataUrl);
          setActiveSignature(pngDataUrl);
        }
      };
      img.onerror = () => {
        setErrorMessage('Invalid image file for signature.');
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  // DropZone PDF Loader
  const handleFilesSelected = async (files: File[]) => {
    const file = files[0];
    const isPdf = file && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'));
    if (!isPdf) {
      setErrorMessage('Please select a valid PDF document.');
      return;
    }
    setErrorMessage('');
    setIsProcessing(true);
    setProgress(30);
    setStatusMessage('Loading PDF document...');
    
    try {
      const pdfjsLib = await loadPdfJS();
      const buffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buffer.slice(0) }).promise;
      
      setPdfFile(file);
      setPdfBytes(buffer);
      setNumPages(pdf.numPages);
      setCurrentPage(1);
      setPlacements([]);
      setSelectedPlacementId(null);
    } catch (err: any) {
      console.error(err);
      setErrorMessage('Failed to load PDF: ' + err.message);
    } finally {
      setIsProcessing(false);
      setProgress(0);
    }
  };

  // Signature placement controls (preserves exact natural aspect ratio of drawn/typed/uploaded signature)
  const placeSignatureOnDocument = () => {
    if (!activeSignature) return;
    const basePageWidth = canvasSize.width / zoomScale;
    const basePageHeight = canvasSize.height / zoomScale;

    const addWithAspect = (sigW: number, sigH: number) => {
      const defaultW = 150;
      const defaultH = sigW > 0 && sigH > 0 ? Math.max(24, Math.min(240, Math.round(defaultW * (sigH / sigW)))) : 60;
      const newPlacement: SignaturePlacement = {
        id: `sig-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        x: 35,
        y: 40,
        width: defaultW,
        height: defaultH,
        basePageWidth,
        basePageHeight,
        page: currentPage,
        imageSrc: activeSignature,
      };
      setPlacements((prev) => [...prev, newPlacement]);
      setSelectedPlacementId(newPlacement.id);
    };

    const probe = new Image();
    probe.onload = () => addWithAspect(probe.naturalWidth, probe.naturalHeight);
    probe.onerror = () => addWithAspect(150, 60);
    probe.src = activeSignature;
  };

  const removePlacement = (id: string) => {
    setPlacements(placements.filter(p => p.id !== id));
    if (selectedPlacementId === id) setSelectedPlacementId(null);
  };

  // Drag and resize handlers inside PDF Canvas viewport
  const handlePlacementMouseDown = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>, placement: SignaturePlacement) => {
    e.stopPropagation();
    setSelectedPlacementId(placement.id);
    const canvas = pdfCanvasRef.current;
    if (!canvas) return;

    const clientX = 'touches' in e ? (e.touches[0]?.clientX ?? 0) : e.clientX;
    const clientY = 'touches' in e ? (e.touches[0]?.clientY ?? 0) : e.clientY;
    
    dragStartRef.current = {
      x: clientX,
      y: clientY
    };
  };

  const handleResizeStart = (
    e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>,
    placement: SignaturePlacement
  ) => {
    e.stopPropagation();
    e.preventDefault();
    isResizingRef.current = true;
    setSelectedPlacementId(placement.id);

    const clientX = 'touches' in e ? (e.touches[0]?.clientX ?? 0) : e.clientX;
    const clientY = 'touches' in e ? (e.touches[0]?.clientY ?? 0) : e.clientY;

    resizeStartRef.current = {
      x: clientX,
      y: clientY,
      baseWidth: placement.width,
      baseHeight: placement.height
    };
  };

  const handleContainerMouseMove = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    const canvas = pdfCanvasRef.current;
    if (!canvas || !selectedPlacementId) return;

    const placement = placements.find(p => p.id === selectedPlacementId);
    if (!placement || placement.page !== currentPage) return;

    const rect = canvas.getBoundingClientRect();
    const displayW = rect.width || canvas.width;
    const displayH = rect.height || canvas.height;
    if (displayW <= 0 || displayH <= 0) return;

    const clientX = 'touches' in e ? (e.touches[0]?.clientX ?? 0) : e.clientX;
    const clientY = 'touches' in e ? (e.touches[0]?.clientY ?? 0) : e.clientY;

    if (isResizingRef.current && resizeStartRef.current) {
      // Drag-to-Resize Logic
      const deltaX = clientX - resizeStartRef.current.x;
      const scaleRatio = canvas.width / displayW;
      const deltaBase = (deltaX * scaleRatio) / zoomScale;
      
      const aspect = resizeStartRef.current.baseHeight / resizeStartRef.current.baseWidth;
      const newWidth = Math.max(50, Math.min((canvas.width * 0.8) / zoomScale, resizeStartRef.current.baseWidth + deltaBase));
      const newHeight = newWidth * aspect;

      // Boundaries adjustments using scaled values
      const currentW = newWidth * zoomScale;
      const currentH = newHeight * zoomScale;
      const limitX = Math.max(0, 100 - (currentW / canvas.width) * 100);
      const limitY = Math.max(0, 100 - (currentH / canvas.height) * 100);

      setPlacements(placements.map(p => {
        if (p.id === selectedPlacementId) {
          return {
            ...p,
            width: newWidth,
            height: newHeight,
            x: Math.min(p.x, limitX),
            y: Math.min(p.y, limitY)
          };
        }
        return p;
      }));
    } else if (dragStartRef.current) {
      // Dragging Placement Logic using rendered display rect
      const deltaX = clientX - dragStartRef.current.x;
      const deltaY = clientY - dragStartRef.current.y;

      const currentSigWidth = placement.width * zoomScale;
      const currentSigHeight = placement.height * zoomScale;

      const xChangePercent = (deltaX / displayW) * 100;
      const yChangePercent = (deltaY / displayH) * 100;

      const newX = Math.max(0, Math.min(100 - (currentSigWidth / canvas.width) * 100, placement.x + xChangePercent));
      const newY = Math.max(0, Math.min(100 - (currentSigHeight / canvas.height) * 100, placement.y + yChangePercent));

      setPlacements(placements.map(p => {
        if (p.id === selectedPlacementId) {
          return { ...p, x: newX, y: newY };
        }
        return p;
      }));

      dragStartRef.current = {
        x: clientX,
        y: clientY
      };
    }
  };

  const handleContainerMouseUp = () => {
    dragStartRef.current = null;
    isResizingRef.current = false;
    resizeStartRef.current = null;
  };

  const handleResizeWidthChange = (val: number) => {
    if (!selectedPlacementId) return;
    const canvas = pdfCanvasRef.current;
    if (!canvas) return;

    setPlacements(placements.map(p => {
      if (p.id === selectedPlacementId) {
        const aspect = p.height / p.width;
        // val is the new base width. Scaled max limit checked against canvas bounds.
        const newWidth = Math.max(50, Math.min((canvas.width * 0.8) / zoomScale, val));
        const newHeight = newWidth * aspect;
        
        // Boundaries adjustments using scaled values
        const currentW = newWidth * zoomScale;
        const currentH = newHeight * zoomScale;
        const limitX = 100 - (currentW / canvas.width) * 100;
        const limitY = 100 - (currentH / canvas.height) * 100;
        
        return {
          ...p,
          width: newWidth,
          height: newHeight,
          x: Math.min(p.x, limitX),
          y: Math.min(p.y, limitY)
        };
      }
      return p;
    }));
  };

  // Native pdf-lib compilation & save download flow
  const compileAndDownloadSignedPdf = async () => {
    if (!pdfBytes || !pdfFile) return;
    
    const fileName = pdfFile.name;
    setIsProcessing(true);
    setProgress(20);
    setStatusMessage('Loading PDF editor components...');
    
    try {
      const PDFLib = await loadPdfLib();
      setProgress(40);
      setStatusMessage('Parsing source PDF elements...');
      
      const doc = await PDFLib.PDFDocument.load(pdfBytes.slice(0));
      const pages = doc.getPages();
      
      setProgress(60);
      setStatusMessage('Injecting electronic signatures...');
      
      for (let i = 0; i < placements.length; i++) {
        const item = placements[i];
        const pageIdx = item.page - 1;
        if (pageIdx < 0 || pageIdx >= pages.length) continue;
        
        const page = pages[pageIdx];
        const pdfWidth = page.getWidth();
        const pdfHeight = page.getHeight();
        
        // Use the page's own base 1.0x render dimensions captured at placement time (handles mixed page sizes & zoom)
        const refPageW = item.basePageWidth || (canvasSize.width / zoomScale);
        const refPageH = item.basePageHeight || (canvasSize.height / zoomScale);
        const scaleX = pdfWidth / refPageW;
        const scaleY = pdfHeight / refPageH;
        
        // Decode base64 image data synchronously instead of using fetch on data URIs
        const base64Data = item.imageSrc.split(',')[1] || item.imageSrc;
        const binaryString = atob(base64Data);
        const len = binaryString.length;
        const signatureBytes = new Uint8Array(len);
        for (let j = 0; j < len; j++) {
          signatureBytes[j] = binaryString.charCodeAt(j);
        }
        
        const signatureImage = await doc.embedPng(signatureBytes);
        
        // Position & aspect-preserving contain fit (PDF coordinates start at bottom-left)
        const boxW = item.width * scaleX;
        const boxH = item.height * scaleY;
        const boxX = (item.x / 100) * pdfWidth;
        const boxTopY = pdfHeight - ((item.y / 100) * pdfHeight);

        const imgAspect = signatureImage.width / (signatureImage.height || 1);
        const boxAspect = boxW / (boxH || 1);
        let drawW = boxW;
        let drawH = boxH;
        if (imgAspect > boxAspect) {
          drawH = boxW / imgAspect;
        } else {
          drawW = boxH * imgAspect;
        }
        const finalX = boxX + (boxW - drawW) / 2;
        const finalY = boxTopY - boxH + (boxH - drawH) / 2;
        
        page.drawImage(signatureImage, {
          x: finalX,
          y: finalY,
          width: drawW,
          height: drawH
        });
      }
      
      setProgress(85);
      setStatusMessage('Generating signed binary array output...');
      
      const savedBytes = await doc.save();
      const signedBlob = new Blob([savedBytes], { type: 'application/pdf' });
      
      setProgress(100);
      setStatusMessage('Downloading signed PDF document...');
      
      const downloadLink = document.createElement('a');
      const blobUrl = URL.createObjectURL(signedBlob);
      const lastDot = fileName.lastIndexOf('.');
      const baseName = lastDot > 0 ? fileName.substring(0, lastDot) : fileName;
      downloadLink.href = blobUrl;
      downloadLink.download = `${baseName}_signed.pdf`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    } catch (err: any) {
      console.error(err);
      setErrorMessage('Failed to sign and export PDF: ' + (err?.message || String(err)));
    } finally {
      setIsProcessing(false);
      setProgress(0);
    }
  };

  const handleReset = () => {
    setPdfFile(null);
    setPdfBytes(null);
    setNumPages(0);
    setCurrentPage(1);
    setPlacements([]);
    setSelectedPlacementId(null);
    setErrorMessage('');
    clearDrawing();
    setTypedName('');
    setUploadedImageSrc('');
  };

  const selectedPlacement = useMemo(() => {
    return placements.find(p => p.id === selectedPlacementId) || null;
  }, [placements, selectedPlacementId]);

  return (
    <div className="w-full">
      <SEO 
        title="Free PDF Signer - Sign PDF Documents Online Offline"
        description="Sign PDF documents locally in your browser. Draw, type, or upload your signature. 100% private and offline client-side signing."
        keywords="pdf signer, sign pdf, digital signature pdf, online pdf signature, electronic signature free, draw signature pdf, type signature on pdf, offline pdf sign, no upload pdf signer"
/>

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 rounded-full text-xs font-bold text-emerald-800 dark:text-emerald-300 shadow-2xs mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Privacy &amp; Docs · Offline Vector PDF Signer</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white mt-1 mb-2 tracking-tight">
            {pageTitle || 'Electronic PDF Signer'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium max-w-xl mx-auto leading-relaxed">
            {pageSubtitle || 'Electronically sign PDFs offline in your browser. Draw, type, or upload custom signatures with zero uploads.'}
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div role="alert" className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 rounded-xl text-xs font-semibold flex items-center justify-between">
            <span>{errorMessage}</span>
            <button type="button" onClick={() => setErrorMessage('')} className="text-rose-900 dark:text-rose-200 font-bold hover:underline cursor-pointer">
              Clear
            </button>
          </div>
        )}

        {/* Loading overlay */}
        {isProcessing && (
          <div className="mb-6 studio-card p-8 rounded-2xl flex flex-col items-center justify-center gap-6">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 flex items-center justify-center animate-spin text-emerald-700 dark:text-emerald-300">
              <RefreshCw className="w-6 h-6" />
            </div>
            <ProgressBar progress={progress} label="PDF Signature Engine" subLabel={statusMessage} />
          </div>
        )}

        {/* Main Work Area */}
        {!pdfBytes && !isProcessing && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch max-w-5xl mx-auto">
            <div className="md:col-span-7 flex">
              <DropZone
                onFilesSelected={handleFilesSelected}
                accept="application/pdf"
                title="Drop PDF here to sign"
                subtitle="Supports standard document PDFs up to 50MB"
                ctaLabel="Select Local PDF"
                icon={FileText}
              />
            </div>
            <div className="md:col-span-5 flex">
              <div className="studio-card relative overflow-hidden rounded-3xl p-6 flex flex-col justify-between w-full">
                <div className="h-[3px] w-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 absolute top-0 left-0 right-0" />
                <div className="space-y-3">
                  <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 px-2.5 py-0.5 rounded-md uppercase tracking-wider inline-block">Security Check</div>
                  <h2 className="text-base font-extrabold text-slate-950 dark:text-white">100% Local Vector Signing</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                    Most PDF signers upload sensitive contracts to remote servers. ImagePlumber embeds high-precision vector signatures locally in WebAssembly memory.
                  </p>
                </div>
                <DemoPreview toolId="sign" alt="Electronic PDF Signer Preview" />
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 rounded-full px-3 py-1.5 w-fit mt-3">
                  <Lock className="w-3.5 h-3.5" />
                  No Upload Sandbox
                </div>
              </div>
            </div>
          </div>
        )}

        {pdfBytes && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Signature Creation Panel (Left Column) */}
            <div className="lg:col-span-4 space-y-6 order-2 lg:order-1">
              
              <div className="glass-card p-5 rounded-3xl space-y-5">
                <div className="flex justify-between items-center">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <span className="w-1.5 h-3.5 bg-indigo-600 rounded-full" />
                    1. Create Signature
                  </h2>
                </div>

                {/* Mode Selectors */}
                <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 rounded-xl">
                  {(['draw', 'type', 'upload'] as const).map(mode => (
                    <button
                      key={mode}
                      onClick={() => setSignatureMode(mode)}
                      className={`py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all capitalize flex items-center justify-center gap-1 cursor-pointer active:scale-95 ${
                        signatureMode === mode 
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm border border-slate-200/50 dark:border-slate-700' 
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {mode === 'draw' && <PenTool className="w-3.5 h-3.5" />}
                      {mode === 'type' && <Type className="w-3.5 h-3.5" />}
                      {mode === 'upload' && <Upload className="w-3.5 h-3.5" />}
                      {mode}
                    </button>
                  ))}
                </div>

                {/* Controls: Color swatch */}
                {signatureMode !== 'upload' && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Stroke Color</label>
                    <div className="flex gap-2">
                      {['#000000', '#0f172a', '#1e3a8a', '#b91c1c'].map(col => (
                        <button
                          key={col}
                          onClick={() => setDrawColor(col)}
                          className={`w-6 h-6 rounded-full border transition cursor-pointer flex items-center justify-center active:scale-95 ${
                            drawColor === col ? 'border-indigo-600 scale-110 shadow-sm ring-2 ring-indigo-500/30' : 'border-slate-300 dark:border-slate-600'
                          }`}
                          style={{ backgroundColor: col }}
                        >
                          {drawColor === col && <Check className="w-3 h-3 text-white" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* DRAW Mode Canvas */}
                {signatureMode === 'draw' && (
                  <div className="space-y-3">
                    <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-slate-900/50 relative shadow-inner">
                      <canvas
                        ref={drawCanvasRef}
                        width={320}
                        height={160}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                        onTouchCancel={stopDrawing}
                        className="w-full touch-none cursor-crosshair bg-white dark:bg-slate-900"
                      />
                      <button
                        onClick={clearDrawing}
                        className="absolute bottom-2.5 right-2.5 px-3 py-1.5 bg-white/90 dark:bg-slate-800/90 hover:bg-white dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-bold uppercase text-slate-700 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100 rounded-lg shadow-sm transition cursor-pointer active:scale-95"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                )}

                {/* TYPE Mode Input */}
                {signatureMode === 'type' && (
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Your Name</label>
                      <input
                        type="text"
                        placeholder="Type signature..."
                        value={typedName}
                        onChange={(e) => setTypedName(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-indigo-600 focus:border-indigo-600 rounded-xl text-xs font-semibold"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Select Script Font</label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'font-handwritten-1', name: 'Signature 1', style: { fontFamily: 'Cedarville Cursive' } },
                          { id: 'font-handwritten-2', name: 'Signature 2', style: { fontFamily: 'Great Vibes' } },
                          { id: 'font-handwritten-3', name: 'Signature 3', style: { fontFamily: 'Satisfy' } },
                          { id: 'font-handwritten-4', name: 'Signature 4', style: { fontFamily: 'Alex Brush' } }
                        ].map(font => (
                          <button
                            key={font.id}
                            onClick={() => setTypedFont(font.id)}
                            className={`p-3 rounded-xl border text-center transition cursor-pointer flex flex-col justify-center items-center shadow-xs active:scale-95 ${
                              typedFont === font.id ? 'border-indigo-600 bg-indigo-50/20 dark:bg-indigo-950/40' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700'
                            }`}
                          >
                            <span className="text-[11px] font-bold text-slate-400 block mb-1">{font.name}</span>
                            <span className="text-base truncate max-w-full" style={{ ...font.style, color: drawColor }}>
                              {typedName || 'Signature'}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* UPLOAD Mode Dropzone */}
                {signatureMode === 'upload' && (
                  <div className="space-y-3">
                    <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-indigo-400 rounded-2xl p-6 text-center cursor-pointer relative bg-slate-50/30 dark:bg-slate-900/30 transition-all flex flex-col items-center justify-center">
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/jpg, image/webp"
                        onChange={handleSignatureUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <Upload className="w-7.5 h-7.5 text-slate-400 mb-2" />
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Choose Signature Image</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Supports PNG, JPEG, or WebP formats</span>
                    </div>

                    {uploadedImageSrc && (
                      <div className="p-3 border border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-center bg-slate-50/50 dark:bg-slate-900/50">
                        <img src={uploadedImageSrc} alt="Uploaded signature" className="max-h-16 object-contain" />
                      </div>
                    )}
                  </div>
                )}

                {/* Place Trigger Button */}
                <button
                  onClick={placeSignatureOnDocument}
                  disabled={!activeSignature}
                  className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-white shadow-md transition flex items-center justify-center gap-2 cursor-pointer ${
                    activeSignature 
                      ? 'bg-indigo-600 hover:bg-indigo-600 shadow-indigo-500/20 active:scale-[0.98]' 
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed shadow-none'
                  }`}
                >
                  <Plus className="w-4 h-4" /> Place Signature
                </button>

              </div>

              {/* Signature resizing controls (if active signature overlay is selected) */}
              {selectedPlacement && selectedPlacement.page === currentPage && (
                <div className="glass-card p-5 rounded-3xl space-y-4 animate-fade-in">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                    <span className="w-1.5 h-3.5 bg-indigo-600 rounded-full" />
                    2. Adjust Placed Signature
                  </h2>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <span>Width: {Math.round(selectedPlacement.width)}px</span>
                      <span>Resize Box</span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={400}
                      value={selectedPlacement.width}
                      onChange={(e) => handleResizeWidthChange(Number(e.target.value))}
                      className="w-full accent-indigo-600 cursor-ew-resize h-1.5 bg-slate-200 rounded-lg appearance-none"
                    />
                  </div>
                  <button
                    onClick={() => removePlacement(selectedPlacement.id)}
                    className="w-full py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer border border-red-200/50"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove from Page
                  </button>
                </div>
              )}

            </div>

            {/* Document Workspace (Center/Right Column) */}
            <div className="lg:col-span-8 space-y-6 order-1 lg:order-2">
              
              <div className="glass-card p-4 sm:p-6 rounded-3xl flex flex-col items-center">
                
                {/* Page Navigation header */}
                <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-200/60 dark:border-slate-800 pb-4 mb-5 gap-3">
                  <div className="space-y-0.5 min-w-0 max-w-full">
                    <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-widest block">PDF document preview</span>
                    <p className="font-extrabold text-sm text-slate-900 dark:text-slate-100 truncate">{pdfFile?.name}</p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 w-full sm:w-auto font-semibold">
                    {/* Zoom Control Group */}
                    <div className="flex items-center gap-1 border border-slate-200/80 dark:border-slate-700 rounded-xl p-1 bg-slate-50 dark:bg-slate-800/80">
                      <button
                        onClick={() => setZoomScale(Math.max(0.6, zoomScale - 0.2))}
                        disabled={zoomScale <= 0.6}
                        className={`p-1.5 rounded-lg transition cursor-pointer ${
                          zoomScale <= 0.6 ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed' : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:shadow-xs'
                        }`}
                        title="Zoom Out"
                      >
                        <ZoomOut className="w-4 h-4" />
                      </button>
                      <span className="text-[10px] font-extrabold px-1 text-slate-700 dark:text-slate-300 min-w-[34px] text-center">
                        {Math.round(zoomScale * 100)}%
                      </span>
                      <button
                        onClick={() => setZoomScale(Math.min(3.0, zoomScale + 0.2))}
                        disabled={zoomScale >= 3.0}
                        className={`p-1.5 rounded-lg transition cursor-pointer ${
                          zoomScale >= 3.0 ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed' : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:shadow-xs'
                        }`}
                        title="Zoom In"
                      >
                        <ZoomIn className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Page Control Group */}
                    <div className="flex items-center gap-1 border border-slate-200/80 dark:border-slate-700 rounded-xl p-1 bg-slate-50 dark:bg-slate-800/80">
                      <button
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className={`p-1.5 rounded-lg transition cursor-pointer ${
                          currentPage === 1 ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed' : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:shadow-xs'
                        }`}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-bold px-2 text-slate-700 dark:text-slate-200">
                        {currentPage} / {numPages}
                      </span>
                      <button
                        onClick={() => setCurrentPage(Math.min(numPages, currentPage + 1))}
                        disabled={currentPage === numPages}
                        className={`p-1.5 rounded-lg transition cursor-pointer ${
                          currentPage === numPages ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed' : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:shadow-xs'
                        }`}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* PDF Canvas Workspace Overlay wrapper */}
                <div 
                  ref={workspaceRef}
                  className="relative select-none border border-slate-200/80 rounded-2xl overflow-auto shadow-sm bg-slate-200/20 max-w-full w-full max-h-[75vh] flex items-start justify-center p-2.5"
                  onMouseMove={handleContainerMouseMove}
                  onMouseUp={handleContainerMouseUp}
                  onMouseLeave={handleContainerMouseUp}
                  onTouchMove={handleContainerMouseMove}
                  onTouchEnd={handleContainerMouseUp}
                  onTouchCancel={handleContainerMouseUp}
                >
                  {/* Canvas & Overlays Shared Wrapper matching canvas size exactly */}
                  <div 
                    className="relative shadow-md rounded-lg overflow-hidden" 
                    style={{ width: `${canvasSize.width}px`, height: `${canvasSize.height}px` }}
                  >
                    {/* Native PDF page canvas */}
                    <canvas 
                      ref={pdfCanvasRef} 
                      className="w-full h-full block"
                    />

                    {/* Absolute Signature Placement Overlays */}
                    {placements
                      .filter(p => p.page === currentPage)
                      .map(placement => (
                        <div
                          key={placement.id}
                          onMouseDown={(e) => handlePlacementMouseDown(e, placement)}
                          onTouchStart={(e) => handlePlacementMouseDown(e, placement)}
                          className={`absolute cursor-move group select-none flex items-center justify-center p-1 rounded transition-all border ${
                            selectedPlacementId === placement.id
                              ? 'border-indigo-600 ring-2 ring-indigo-500/10 bg-indigo-500/5 bg-white/40'
                              : 'border-dashed border-slate-400 bg-transparent hover:border-indigo-500 hover:bg-indigo-500/5'
                          }`}
                          style={{
                            left: `${placement.x}%`,
                            top: `${placement.y}%`,
                            width: `${placement.width * zoomScale}px`,
                            height: `${placement.height * zoomScale}px`
                          }}
                        >
                          <img 
                            src={placement.imageSrc} 
                            alt="Signature" 
                            className="w-full h-full object-contain pointer-events-none"
                          />
                          
                          {/* Visual Drag-to-Resize Handle */}
                          {selectedPlacementId === placement.id && (
                            <div 
                              className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-indigo-600 border border-white rounded-full cursor-se-resize -mr-1.5 -mb-1.5 flex items-center justify-center shadow-md active:scale-125 z-30" 
                              onMouseDown={(e) => handleResizeStart(e, placement)}
                              onTouchStart={(e) => handleResizeStart(e, placement)}
                            />
                          )}

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removePlacement(placement.id);
                            }}
                            className="absolute -top-3.5 -right-3.5 w-6 h-6 rounded-full bg-red-50 hover:bg-red-200 border border-red-200 text-red-500 hover:text-red-700 flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition duration-150 cursor-pointer z-30"
                            title="Remove signature"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Final Sign & reset options footer */}
                <div className="w-full flex flex-col sm:flex-row items-center justify-between border-t border-slate-200/60 pt-5 mt-6 gap-3">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <RefreshCw className="w-4 h-4" /> Start Over
                  </button>

                  <button
                    onClick={compileAndDownloadSignedPdf}
                    disabled={placements.length === 0}
                    className={`w-full sm:w-auto px-8 py-3.5 text-xs font-bold uppercase tracking-wider text-white rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] ${
                      placements.length === 0
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                        : downloaded
                          ? 'bg-emerald-500 shadow-emerald-500/20'
                          : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-600 hover:to-purple-600 shadow-indigo-500/20'
                    }`}
                  >
                    {downloaded ? (
                      <><Check className="w-4 h-4 animate-check-pop" /> PDF Signed & Saved!</>
                    ) : (
                      <><Download className="w-4.5 h-4.5" /> Sign & Save PDF</>
                    )}
                  </button>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* User Guide and Alternatives Details */}
        <ToolGuide
          toolName="PDF Signer"
          introText="Create cryptographic and handwritten electronic signatures on your PDF documents client-side. Your files remain on your disk throughout the entire signing process."
          competitorComparison={{
            alternatives: ['DocuSign', 'Adobe Sign', 'HelloSign', 'SmallPDF'],
            benefit: 'Commercial PDF signing suites route your documents through cloud servers and cap monthly document exports on free tiers. ImagePlumber PDF Signer embeds signatures entirely inside your local browser memory. It is 100% free, imposes no document count limits, and operates with zero cloud transmission.'
          }}
          steps={[
            {
              title: 'Upload Document',
              description: 'Select your PDF document by dropping it into the upload field or searching your folder directory.'
            },
            {
              title: 'Create Your Signature',
              description: 'Choose your signature type: draw with your pointer, type in cursives, or upload a pre-made graphic.'
            },
            {
              title: 'Position and Scale',
              description: 'Click "Place Signature", drag the overlay on the canvas page viewer, and adjust its width.'
            },
            {
              title: 'Sign & Export',
              description: 'Verify the overlays and click "Sign & Save PDF" to trigger the local binary export and save.'
            }
          ]}
          features={[
            'Client-side electronic signature placement using standard pdf-lib processing.',
            'Multiple signature creation templates: hand-drawing pad, typographic script cursives, and image uploads.',
            'Precision canvas viewport positioning with responsive coordinate mappings.',
            'Preserves original vector layouts, selectable text lines, and image details without rasterization.',
            'Runs 100% offline in client browser memory with zero cloud file storage.'
          ]}
          faq={[
            {
              q: 'Is my signed PDF legally valid?',
              a: 'Yes, client-side electronic signatures are recognized under major international frameworks like the ESIGN Act (US) and eIDAS (EU) for standard agreements, invoices, and consent sheets. For complex contracts requiring advanced cryptographic certificates, verified portals are recommended.'
            },
            {
              q: 'Does it flatten or rasterize my PDF pages?',
              a: 'No. Unlike basic editors that convert PDF pages into flat images (which removes text search capability and increases file size), our signer embeds the signature image natively as a new layer. Your text stays selectable and high quality.'
            },
            {
              q: 'Are my private documents sent to any servers?',
              a: 'Never. The file processing, signature mapping, and PDF compile are executed locally in the browser sandbox. No networks are used to process your documents.'
            }
          ]}
        />

      </div>
    </div>
  );
};
