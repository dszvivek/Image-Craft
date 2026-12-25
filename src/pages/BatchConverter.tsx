import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Download, RefreshCw, Files, FileText, CheckCircle, Trash2, ShieldCheck, AlertTriangle } from 'lucide-react';
import { DropZone } from '../components/DropZone';
import { SEO } from '../components/SEO';
import { ToolGuide } from '../components/ToolGuide';
import { ProgressBar } from '../components/ProgressBar';
import { DemoPreview } from '../components/DemoPreview';
import JSZip from 'jszip';
import { jsPDF } from 'jspdf';
import { makeUniqueFilename, stripFileExtension } from '../utils/canvasExport';

interface BatchFile {
  id: string;
  file: File;
  status: 'pending' | 'processing' | 'completed' | 'error';
  originalSize: number;
  convertedSize: number | null;
  convertedUrl: string | null;
  convertedName: string | null;
}

export interface BatchConverterProps {
  defaultFormat?: string;
  pageTitle?: string;
  pageSubtitle?: string;
}

export const BatchConverter: React.FC<BatchConverterProps> = ({
  defaultFormat = 'image/webp',
  pageTitle,
  pageSubtitle,
}) => {
  const location = useLocation();
  const [files, setFiles] = useState<BatchFile[]>([]);
  const [format, setFormat] = useState<string>(defaultFormat);

  useEffect(() => {
    if (defaultFormat) {
      setFormat(defaultFormat);
    }
  }, [defaultFormat]);
  const [quality, setQuality] = useState<number>(80);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [isPackaging, setIsPackaging] = useState<boolean>(false);
  const [packageType, setPackageType] = useState<'zip' | 'pdf' | null>(null);
  const [pdfMergeMode, setPdfMergeMode] = useState<boolean>(true);
  const [mergedPdfUrl, setMergedPdfUrl] = useState<string | null>(null);

  const formatLabels: Record<string, string> = {
    'image/jpeg': 'JPEG',
    'image/png': 'PNG',
    'image/webp': 'WebP',
    'application/pdf': 'PDF',
  };

  const handleFilesSelected = (selectedFiles: File[]) => {
    const newFiles = selectedFiles.map((f) => ({
      id: Math.random().toString(36).substring(7),
      file: f,
      status: 'pending' as const,
      originalSize: f.size,
      convertedSize: null,
      convertedUrl: null,
      convertedName: null,
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target && target.convertedUrl) {
        URL.revokeObjectURL(target.convertedUrl);
      }
      return prev.filter((f) => f.id !== id);
    });
  };

  const renderImageToWhiteJpegDataUrl = (img: HTMLImageElement, q = 0.92): string => {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    return canvas.toDataURL('image/jpeg', q);
  };

  const resetConversionStatuses = () => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.convertedUrl) URL.revokeObjectURL(f.convertedUrl);
        return {
          ...f,
          status: 'pending',
          convertedSize: null,
          convertedUrl: null,
          convertedName: null,
        };
      })
    );
    if (mergedPdfUrl) {
      URL.revokeObjectURL(mergedPdfUrl);
      setMergedPdfUrl(null);
    }
  };

  const handleFormatChange = (nextFormat: string) => {
    if (nextFormat === format) return;
    setFormat(nextFormat);
    resetConversionStatuses();
  };

  const handlePdfMergeModeChange = (nextMerge: boolean) => {
    if (nextMerge === pdfMergeMode) return;
    setPdfMergeMode(nextMerge);
    resetConversionStatuses();
  };

  const convertSingleFile = (batchFile: BatchFile): Promise<BatchFile> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const origName = stripFileExtension(batchFile.file.name);
          if (format === 'application/pdf') {
            try {
              const w = img.naturalWidth;
              const h = img.naturalHeight;
              const orientation = w > h ? 'l' : 'p';
              const jpegDataUrl = renderImageToWhiteJpegDataUrl(img, 0.92);
              const pdf = new jsPDF({
                orientation,
                unit: 'px',
                format: [w, h]
              });
              pdf.addImage(jpegDataUrl, 'JPEG', 0, 0, w, h);
              const blob = pdf.output('blob');
              const url = URL.createObjectURL(blob);
              resolve({
                ...batchFile,
                status: 'completed',
                convertedSize: blob.size,
                convertedUrl: url,
                convertedName: `${origName}.pdf`,
              });
            } catch (_err) {
              resolve({ ...batchFile, status: 'error' });
            }
            return;
          }

          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          
          if (!ctx) {
            resolve({ ...batchFile, status: 'error' });
            return;
          }

          if (format === 'image/jpeg') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0);

          const ext = format === 'image/jpeg' ? 'jpg' : format.split('/')[1];
          const newName = `${origName}.${ext}`;

          canvas.toBlob(
            (blob) => {
              if (blob) {
                const url = URL.createObjectURL(blob);
                resolve({
                  ...batchFile,
                  status: 'completed',
                  convertedSize: blob.size,
                  convertedUrl: url,
                  convertedName: newName,
                });
              } else {
                resolve({ ...batchFile, status: 'error' });
              }
            },
            format,
            format === 'image/png' ? undefined : quality / 100
          );
        };
        img.onerror = () => resolve({ ...batchFile, status: 'error' });
        img.src = e.target?.result as string;
      };
      reader.onerror = () => resolve({ ...batchFile, status: 'error' });
      reader.readAsDataURL(batchFile.file);
    });
  };

  const handleConvertAll = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    setProgress(5);
    setStatusMessage('Starting conversion pipeline...');

    // Clear old converted urls
    files.forEach((f) => {
      if (f.convertedUrl) URL.revokeObjectURL(f.convertedUrl);
    });
    if (mergedPdfUrl) {
      URL.revokeObjectURL(mergedPdfUrl);
      setMergedPdfUrl(null);
    }

    const updatedFiles = [...files];
    const total = files.length;

    if (format === 'application/pdf' && pdfMergeMode) {
      // Merge into a single PDF
      setStatusMessage('Loading images for PDF...');
      const loadImg = (file: File): Promise<HTMLImageElement> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = e.target?.result as string;
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      };

      try {
        let pdf: jsPDF | null = null;
        for (let i = 0; i < total; i++) {
          const batchFile = updatedFiles[i];
          updatedFiles[i] = { ...batchFile, status: 'processing' };
          setFiles([...updatedFiles]);
          setStatusMessage(`Adding page ${i + 1} of ${total}: ${batchFile.file.name}`);

          const img = await loadImg(batchFile.file);
          const w = img.naturalWidth;
          const h = img.naturalHeight;
          const orientation = w > h ? 'l' : 'p';

          if (i === 0) {
            pdf = new jsPDF({
              orientation,
              unit: 'px',
              format: [w, h]
            });
          } else if (pdf) {
            pdf.addPage([w, h], orientation);
          }

          if (pdf) {
            const jpegDataUrl = renderImageToWhiteJpegDataUrl(img, 0.92);
            pdf.addImage(jpegDataUrl, 'JPEG', 0, 0, w, h);
          }

          updatedFiles[i] = {
            ...batchFile,
            status: 'completed',
            convertedSize: batchFile.file.size,
            convertedUrl: null,
            convertedName: null,
          };
          setFiles([...updatedFiles]);
          setProgress(Math.round(5 + ((i + 1) / total) * 80));
        }

        if (pdf) {
          setStatusMessage('Generating combined PDF document...');
          setProgress(90);
          const pdfBlob = pdf.output('blob');
          const pdfUrl = URL.createObjectURL(pdfBlob);

          setMergedPdfUrl(pdfUrl);

          // Download immediately
          const link = document.createElement('a');
          link.href = pdfUrl;
          link.download = `combined_document_${Date.now()}.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          setStatusMessage('Combined PDF generated and downloaded successfully.');
          setProgress(100);
        }
      } catch (e) {
        console.error(e);
        setStatusMessage('Error compiling combined PDF.');
        updatedFiles.forEach(f => {
          if (f.status === 'processing') f.status = 'error';
        });
        setFiles([...updatedFiles]);
      }
      setIsProcessing(false);
      return;
    }

    for (let i = 0; i < total; i++) {
      const batchFile = updatedFiles[i];
      updatedFiles[i] = { ...batchFile, status: 'processing' };
      setFiles([...updatedFiles]);
      setStatusMessage(`Converting image ${i + 1} of ${total}: ${batchFile.file.name}`);

      const result = await convertSingleFile(batchFile);
      updatedFiles[i] = result;
      setFiles([...updatedFiles]);
      setProgress(Math.round(5 + ((i + 1) / total) * 95));
    }

    setIsProcessing(false);
    setProgress(100);
    setStatusMessage('Conversion completed successfully.');
  };

  const handleDownloadZip = async () => {
    const completedFiles = files.filter((f) => f.status === 'completed' && f.convertedUrl && f.convertedName);
    if (completedFiles.length === 0) return;

    setIsPackaging(true);
    setPackageType('zip');
    setProgress(10);
    setStatusMessage('Bundling files into ZIP archive...');

    const zip = new JSZip();
    const usedNames = new Set<string>();
    const fetchPromises = completedFiles.map(async (f, idx) => {
      const res = await fetch(f.convertedUrl!);
      const blob = await res.blob();
      const rawName = f.convertedName!;
      const lastDot = rawName.lastIndexOf('.');
      const base = lastDot > 0 ? rawName.slice(0, lastDot) : rawName;
      const ext = lastDot > 0 ? rawName.slice(lastDot) : '';
      const uniqueName = makeUniqueFilename(base, ext, usedNames);
      zip.file(uniqueName, blob);
      setProgress(Math.round(10 + ((idx + 1) / completedFiles.length) * 60));
    });

    await Promise.all(fetchPromises);

    setStatusMessage('Generating ZIP package...');
    setProgress(80);
    const content = await zip.generateAsync({ type: 'blob' });
    
    setProgress(95);
    const url = URL.createObjectURL(content);
    const link = document.createElement('a');
    link.href = url;
    link.download = `converted_images_${Date.now()}.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    setIsPackaging(false);
    setPackageType(null);
    setProgress(100);
    setStatusMessage('ZIP downloaded successfully.');
  };

  const handleDownloadPDF = async () => {
    const completedFiles = files.filter((f) => f.status === 'completed');
    if (completedFiles.length === 0) return;

    setIsPackaging(true);
    setPackageType('pdf');
    setProgress(10);
    setStatusMessage('Packaging images into PDF page list...');

    // Load images (if already converted to PDF individually, read from source image file)
    const loadImgFromUrl = (url: string): Promise<HTMLImageElement> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Image load failed'));
        img.src = url;
      });
    };

    try {
      let pdf: jsPDF | null = null;

      for (let i = 0; i < completedFiles.length; i++) {
        const f = completedFiles[i];
        setStatusMessage(`Adding page ${i + 1} of ${completedFiles.length}...`);
        let tempUrl: string | null = null;
        let imgSrc = f.convertedUrl;
        if (format === 'application/pdf' || !imgSrc) {
          tempUrl = URL.createObjectURL(f.file);
          imgSrc = tempUrl;
        }
        let img: HTMLImageElement;
        try {
          img = await loadImgFromUrl(imgSrc);
        } finally {
          if (tempUrl) URL.revokeObjectURL(tempUrl);
        }
        
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const orientation = w > h ? 'l' : 'p';

        if (i === 0) {
          // Initialize PDF with first page dimensions to avoid empty pages
          pdf = new jsPDF({
            orientation,
            unit: 'px',
            format: [w, h]
          });
        } else if (pdf) {
          pdf.addPage([w, h], orientation);
        }

        if (pdf) {
          const jpegDataUrl = renderImageToWhiteJpegDataUrl(img, 0.92);
          pdf.addImage(jpegDataUrl, 'JPEG', 0, 0, w, h);
        }
        
        setProgress(Math.round(10 + ((i + 1) / completedFiles.length) * 80));
      }

      if (pdf) {
        setStatusMessage('Compressing and exporting PDF document...');
        setProgress(95);
        pdf.save(`image_package_${Date.now()}.pdf`);
      }
      setStatusMessage('PDF package downloaded successfully.');
    } catch (e) {
      console.error(e);
      setStatusMessage('Error compiling PDF file.');
    }

    setIsPackaging(false);
    setPackageType(null);
    setProgress(100);
  };

  const handleReset = () => {
    files.forEach((f) => {
      if (f.convertedUrl) URL.revokeObjectURL(f.convertedUrl);
    });
    if (mergedPdfUrl) {
      URL.revokeObjectURL(mergedPdfUrl);
      setMergedPdfUrl(null);
    }
    setFiles([]);
    setProgress(0);
    setIsProcessing(false);
    setIsPackaging(false);
    setPackageType(null);
  };

  const moveFile = (index: number, direction: 1 | -1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= files.length) return;

    setFiles((prev) => {
      const list = [...prev];
      const temp = list[index];
      list[index] = list[targetIndex];
      list[targetIndex] = temp;
      return list;
    });
  };

  const filesRef = useRef<BatchFile[]>(files);
  const mergedPdfUrlRef = useRef<string | null>(mergedPdfUrl);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    mergedPdfUrlRef.current = mergedPdfUrl;
  }, [mergedPdfUrl]);

  useEffect(() => {
    return () => {
      filesRef.current.forEach((f: BatchFile) => {
        if (f.convertedUrl) URL.revokeObjectURL(f.convertedUrl);
      });
      if (mergedPdfUrlRef.current) {
        URL.revokeObjectURL(mergedPdfUrlRef.current);
      }
    };
  }, []);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const hasCompleted = files.some((f) => f.status === 'completed');

  const batchSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': 'Batch Image Converter - ImagePlumber',
    'applicationCategory': 'MultimediaApplication',
    'operatingSystem': 'Web Browser',
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'USD'
    },
    'description': 'Convert multiple images to WebP, PNG, JPEG, or PDF format in bulk. Compile multiple photos into a single PDF document. All processing happens locally in your browser.',
    'featureList': [
      'Bulk conversion of multiple files',
      'Export formatted files as single ZIP package',
      'Compile multiple photos into a single PDF document with page reordering',
      'Support JPEG, PNG, WebP, and PDF formats'
    ]
  };

  return (
    <div className="w-full">
      <SEO 
        title="Free Batch Image to PDF & Format Converter | ImagePlumber" 
        description="Convert JPG, PNG, and WebP images to PDF or other formats in bulk locally. Merge multiple images into a single PDF document with page reordering, completely offline." 
        keywords="batch image converter, images to pdf, convert jpg to pdf, convert png to pdf, merge images to pdf, combine photos to pdf, bulk image to pdf, free offline image to pdf converter, multiple images to one pdf, webp to pdf, convert images in bulk, batch photo converter, reorder pdf pages, image format converter, CloudConvert alternative, EZGIF alternative"
schema={batchSchema}
      />

      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 text-sky-800 dark:text-sky-300 text-xs font-bold tracking-wide mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
            <span>Layout &amp; Formats · Batch Converter &amp; PDF Compiler</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white mt-1 mb-2 tracking-tight">
            {pageTitle || 'Batch Image Converter'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-5 max-w-xl mx-auto font-medium leading-relaxed">
            {pageSubtitle || 'Convert image directories in bulk or package photos into multi-page PDFs locally in RAM.'}
          </p>

          {/* Quick Format Presets Bar */}
          <div className="flex flex-wrap items-center justify-center gap-2 max-w-3xl mx-auto">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mr-1">
              Quick Presets:
            </span>
            {[
              { label: 'PNG to JPG', path: '/png-to-jpg', fmt: 'image/jpeg' },
              { label: 'JPG to PNG', path: '/jpg-to-png', fmt: 'image/png' },
              { label: 'WebP to JPG', path: '/webp-to-jpg', fmt: 'image/jpeg' },
              { label: 'WebP to PNG', path: '/webp-to-png', fmt: 'image/png' },
              { label: 'Batch & PDF', path: '/batch-converter', fmt: 'image/webp' },
              { label: 'PNG to SVG', path: '/svg-vectorizer', fmt: 'image/svg+xml' },
            ].map((p) => {
              const isActive = location.pathname.endsWith(p.path);
              return (
                <Link
                  key={p.path}
                  to={p.path}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[36px] inline-flex items-center text-xs font-bold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-sky-700 text-white border-sky-700 shadow-sm shadow-sky-700/25'
                      : 'bg-white dark:bg-[#0e1526] hover:bg-sky-50 dark:hover:bg-sky-500/15 text-slate-700 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-300 border-slate-200 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-400/40'
                  }`}
                >
                  {p.label}
                </Link>
              );
            })}
          </div>
        </div>

        {files.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch max-w-5xl mx-auto">
            <div className="md:col-span-7 flex flex-col justify-center">
              <DropZone
                onFilesSelected={handleFilesSelected}
                multiple={true}
                title="Select or drop images to convert"
                subtitle="Upload files in bulk. JPEG, PNG, WebP supported."
                ctaLabel="Select Local Images"
              />
            </div>
            <div className="md:col-span-5 flex">
              <div className="studio-card relative overflow-hidden rounded-3xl p-6 flex flex-col justify-between w-full">
                <div className="h-[3px] w-full bg-gradient-to-r from-sky-500 via-cyan-400 to-blue-500 absolute top-0 left-0 right-0" />
                <div className="space-y-3">
                  <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 px-2.5 py-0.5 rounded-md uppercase tracking-wider inline-block">
                    Demo Preview
                  </div>
                  <h2 className="text-base font-extrabold text-slate-950 dark:text-white">How Batch Converter Works</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                    Drop multiple images, choose output format and quality, then package everything into a ZIP archive or multi-page PDF — all processed locally in your browser.
                  </p>
                </div>
                <DemoPreview
                  toolId="converter"
                  alt="Batch Converter Demo"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Left Controls column */}
            <div className="lg:col-span-4 flex flex-col gap-6 order-2 lg:order-1">
              <div className="studio-card p-6 rounded-3xl space-y-6">
                <h2 className="font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-3 flex items-center gap-2 text-sm">
                  <Files className="w-4.5 h-4.5 text-sky-600 dark:text-sky-400" />
                  Conversion Preset
                </h2>

                {/* Target Format */}
                <div className="space-y-2.5">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
                    Output Format
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['image/webp', 'image/jpeg', 'image/png', 'application/pdf'].map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => handleFormatChange(f)}
                        disabled={isProcessing || isPackaging}
                        className={`min-h-[40px] py-2 px-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer disabled:opacity-50 text-center ${
                          format === f
                            ? 'bg-sky-700 border-sky-600 text-white shadow-md shadow-sky-700/20'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:border-sky-300 dark:hover:border-sky-500/40'
                        }`}
                      >
                        {formatLabels[f]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quality Slider (JPEG/WebP only) */}
                {format !== 'image/png' && format !== 'application/pdf' && (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label htmlFor="batch-quality-slider" className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                        Compression Quality
                      </label>
                      <span className="text-xs font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 px-2 py-0.5 rounded">
                        {quality}%
                      </span>
                    </div>
                    <input
                      id="batch-quality-slider"
                      type="range"
                      min="10"
                      max="100"
                      value={quality}
                      disabled={isProcessing || isPackaging}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="range-styled w-full"
                    />
                  </div>
                )}

                {/* PDF Export Options */}
                {format === 'application/pdf' && (
                  <div className="space-y-3">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
                      PDF Export Option
                    </span>
                    <div className="flex flex-col gap-2">
                      <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200 font-semibold cursor-pointer">
                        <input
                          type="radio"
                          name="pdfMergeMode"
                          checked={pdfMergeMode}
                          onChange={() => handlePdfMergeModeChange(true)}
                          disabled={isProcessing || isPackaging}
                          className="w-4 h-4 text-sky-600 border-slate-300 dark:border-slate-700 focus:ring-sky-500"
                        />
                        <span>Merge into single PDF ({files.length} {files.length === 1 ? 'page' : 'pages'})</span>
                      </label>
                      <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200 font-semibold cursor-pointer">
                        <input
                          type="radio"
                          name="pdfMergeMode"
                          checked={!pdfMergeMode}
                          onChange={() => handlePdfMergeModeChange(false)}
                          disabled={isProcessing || isPackaging}
                          className="w-4 h-4 text-sky-600 border-slate-300 dark:border-slate-700 focus:ring-sky-500"
                        />
                        <span>Separate PDF for each image</span>
                      </label>
                    </div>
                    {pdfMergeMode && files.length > 1 && (
                      <p className="text-[11px] text-sky-700 dark:text-sky-300 font-medium italic">
                        Tip: You can reorder pages by clicking the arrow buttons next to the images in the queue.
                      </p>
                    )}
                  </div>
                )}

                {/* Info Card */}
                <div className="bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-slate-500 dark:text-slate-400">Total Images:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{files.length} Files</span>
                  </div>
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-slate-500 dark:text-slate-400">Batch Action:</span>
                    <span className="text-sky-700 dark:text-sky-300 font-bold">
                      {format === 'application/pdf'
                        ? pdfMergeMode
                          ? 'Combine to Single PDF'
                          : 'Convert to separate PDFs'
                        : `Convert to ${formatLabels[format]}`}
                    </span>
                  </div>
                </div>

                {/* CTA Action list */}
                <div className="flex flex-col gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleConvertAll}
                    disabled={isProcessing || isPackaging || files.length === 0}
                    className="w-full min-h-[44px] py-3 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 disabled:opacity-50 text-xs font-bold uppercase tracking-wider text-white rounded-xl shadow-md shadow-sky-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                    {format === 'application/pdf'
                      ? pdfMergeMode
                        ? 'Compile Combined PDF'
                        : 'Convert Batch to PDFs'
                      : 'Convert Batch'}
                  </button>

                  {hasCompleted && (
                    <div className="border-t border-slate-200 dark:border-slate-800 my-2 pt-3">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block mb-2 text-center">
                        Batch Downloads
                      </span>
                      {format === 'application/pdf' && pdfMergeMode ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (mergedPdfUrl) {
                              const link = document.createElement('a');
                              link.href = mergedPdfUrl;
                              link.download = `combined_document_${Date.now()}.pdf`;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                            }
                          }}
                          className="w-full min-h-[42px] py-2.5 px-3 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-xs font-bold uppercase tracking-wider text-white rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download Combined PDF
                        </button>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={handleDownloadZip}
                            disabled={isProcessing || isPackaging}
                            className="min-h-[42px] py-2.5 px-2 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-[11px] font-bold uppercase tracking-wider text-white rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5" />
                            ZIP Package
                          </button>

                          <button
                            type="button"
                            onClick={handleDownloadPDF}
                            disabled={isProcessing || isPackaging}
                            className="min-h-[42px] py-2.5 px-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <FileText className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                            PDF Document
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={isProcessing || isPackaging}
                    className="w-full min-h-[44px] py-3 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    Clear All
                  </button>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/70 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  Your photos convert 100% locally in browser.
                </div>
              </div>
            </div>

            {/* Right List Column */}
            <div className="lg:col-span-8 space-y-4 w-full order-1 lg:order-2">
              {/* Progress Panel */}
              {(isProcessing || isPackaging) && (
                <div className="studio-card p-5 rounded-3xl">
                  <ProgressBar
                    progress={progress}
                    label={isProcessing ? 'Converting Images...' : `Compiling ${packageType?.toUpperCase()} package...`}
                    subLabel={statusMessage}
                  />
                </div>
              )}

              {/* Title bar */}
              <div className="flex justify-between items-center studio-card rounded-2xl px-4 py-3">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Batch Images Queue ({files.length})
                </span>
                <label className="text-xs text-sky-700 dark:text-sky-300 hover:underline font-bold flex items-center gap-1 cursor-pointer">
                  <span>+ Add More Images</span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    multiple
                    disabled={isProcessing || isPackaging}
                    onChange={(e) => {
                      if (e.target.files) handleFilesSelected(Array.from(e.target.files));
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>

              {/* File List cards */}
              <div className="flex flex-col gap-3 max-h-[500px] overflow-y-auto pr-1">
                {files.map((f, index) => (
                  <div
                    key={f.id}
                    className="studio-card p-3.5 rounded-2xl flex items-center justify-between gap-4 transition-all"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-center shrink-0 text-slate-500 dark:text-slate-400">
                        <Files className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[180px] md:max-w-[280px]" title={f.file.name}>
                          {f.file.name}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                          <span>Original: {formatSize(f.originalSize)}</span>
                          {f.convertedSize && (
                            <>
                              <span className="text-slate-300 dark:text-slate-600">•</span>
                              <span className="text-sky-700 dark:text-sky-300 font-bold">Converted: {formatSize(f.convertedSize)}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {/* Reordering Buttons */}
                      {!isProcessing && !isPackaging && files.length > 1 && (
                        <div className="flex items-center gap-0.5 shrink-0 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5">
                          <button
                            type="button"
                            onClick={() => moveFile(index, -1)}
                            disabled={index === 0}
                            aria-label="Move page up"
                            className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer transition-colors"
                            title="Move Page Up"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={() => moveFile(index, 1)}
                            disabled={index === files.length - 1}
                            aria-label="Move page down"
                            className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer transition-colors"
                            title="Move Page Down"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                            </svg>
                          </button>
                        </div>
                      )}

                      {f.status === 'pending' && (
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded">
                          Pending
                        </span>
                      )}
                      {f.status === 'processing' && (
                        <span className="text-[11px] font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 animate-pulse px-2 py-0.5 rounded">
                          Processing...
                        </span>
                      )}
                      {f.status === 'completed' && (
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 px-2 py-0.5 rounded flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Finished
                          </span>
                          {f.convertedUrl && (
                            <a
                              href={f.convertedUrl}
                              download={f.convertedName!}
                              aria-label={`Download ${f.convertedName}`}
                              className="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-500/20 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 transition-colors"
                              title="Download single file"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      )}
                      {f.status === 'error' && (
                        <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/30 px-2 py-0.5 rounded flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> Error
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => removeFile(f.id)}
                        disabled={isProcessing || isPackaging}
                        aria-label={`Remove ${f.file.name}`}
                        className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-500/15 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer disabled:opacity-50"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}
        <ToolGuide
          toolName="Batch Image to PDF & Format Converter"
          introText="Convert multiple images to PDF, WebP, PNG, or JPEG formats in bulk. Drag-and-drop your files and compile them into a single, beautifully ordered PDF booklet or convert each into individual PDFs entirely offline."
          competitorComparison={{
            alternatives: ['CloudConvert', 'Zamzar', 'ILovePDF', 'Adobe JPG to PDF Converter'],
            benefit: 'Unlike traditional online PDF compilers and converters that upload your private photos to external servers, ImagePlumber executes all conversions directly inside your browser memory. This guarantees 100% data privacy, zero file size limits, and instant local compilation.'
          }}
          steps={[
            {
              title: 'Upload Your Images',
              description: 'Select or drop single or multiple files (JPG, PNG, WebP) to load them into the secure local batch list.'
            },
            {
              title: 'Choose PDF or Format Options',
              description: 'Select PDF, WebP, JPEG, or PNG. For PDF exports, choose between merging all images into a single combined document or converting each file into a separate PDF.'
            },
            {
              title: 'Reorder Pages & Process',
              description: 'If compiling a single PDF, use the Up/Down arrow buttons next to the images in the queue to arrange your page order. Click "Compile Combined PDF" to download it immediately.'
            }
          ]}
          features={[
            'Generate a single combined PDF from multiple photos with custom page order control.',
            'Convert images in bulk to individual PDFs or popular web image formats (WebP, PNG, JPEG).',
            'Full support for mixed-format source lists (convert JPEGs and PNGs in the same batch).',
            'Reorder images in the processing queue to establish the perfect sequence of PDF pages.',
            'Superfast client-side compilation leveraging high-performance browser rendering APIs.'
          ]}
          faq={[
            {
              q: 'How does merging multiple images into a single PDF work?',
              a: 'When you select PDF as the output format and check "Merge into single PDF", the tool reads the dimensions of each image and creates a custom-fit multi-page PDF document. You can adjust the order of pages using the sorting buttons in the queue before compiling.'
            },
            {
              q: 'Is there a limit on how many images I can convert to PDF at once?',
              a: 'There is no preset software limitation on the file count or size. The compiler operates entirely in your system RAM, meaning you can process as many images as your computer’s browser can handle.'
            },
            {
              q: 'Are my images secure when converting to PDF?',
              a: 'Yes, absolutely. ImagePlumber compiles and converts all files locally using JavaScript (jsPDF and HTML5 Canvas). No files are uploaded, stored, or processed on any backend server, keeping your private documents completely secure.'
            }
          ]}
        />

      </div>
    </div>
  );
};
