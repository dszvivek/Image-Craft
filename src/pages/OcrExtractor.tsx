import React, { useState, useEffect, useRef } from 'react';
import Tesseract from 'tesseract.js';
import { FileText, Copy, Download, RefreshCw, Check, Globe, ShieldAlert } from 'lucide-react';
import { DropZone } from '../components/DropZone';
import { ProgressBar } from '../components/ProgressBar';
import { SEO } from '../components/SEO';
import { ToolGuide } from '../components/ToolGuide';
import { DemoPreview } from '../components/DemoPreview';
import { stripFileExtension, triggerBlobDownload } from '../utils/canvasExport';

interface LangOption {
  code: string;
  name: string;
}

const mapScriptToLanguage = (script: string): { code: string; name: string } => {
  switch (script) {
    case 'Devanagari':
      return { code: 'hin+eng', name: 'Hindi + English' };
    case 'Latin':
      return { code: 'eng', name: 'English' };
    case 'Han':
      return { code: 'chi_sim+eng', name: 'Chinese + English' };
    case 'Japanese':
      return { code: 'jpn+eng', name: 'Japanese + English' };
    case 'Korean':
      return { code: 'kor+eng', name: 'Korean + English' };
    case 'Cyrillic':
      return { code: 'rus+eng', name: 'Russian + English' };
    case 'Arabic':
      return { code: 'ara+eng', name: 'Arabic + English' };
    case 'Kannada':
      return { code: 'kan+eng', name: 'Kannada + English' };
    case 'Tamil':
      return { code: 'tam+eng', name: 'Tamil + English' };
    case 'Telugu':
      return { code: 'tel+eng', name: 'Telugu + English' };
    case 'Bengali':
      return { code: 'ben+eng', name: 'Bengali + English' };
    case 'Gujarati':
      return { code: 'guj+eng', name: 'Gujarati + English' };
    case 'Malayalam':
      return { code: 'mal+eng', name: 'Malayalam + English' };
    case 'Gurmukhi':
      return { code: 'pan+eng', name: 'Punjabi + English' };
    case 'Thai':
      return { code: 'tha+eng', name: 'Thai + English' };
    case 'Hebrew':
      return { code: 'heb+eng', name: 'Hebrew + English' };
    case 'Greek':
      return { code: 'ell+eng', name: 'Greek + English' };
    default:
      return { code: 'eng', name: 'English' };
  }
};

const mapScriptToLanguageSingle = (script: string): { code: string; name: string } | null => {
  switch (script) {
    case 'Devanagari':
      return { code: 'hin', name: 'Hindi' };
    case 'Latin':
      return { code: 'eng', name: 'English' };
    case 'Han':
      return { code: 'chi_sim', name: 'Chinese Simplified' };
    case 'Japanese':
      return { code: 'jpn', name: 'Japanese' };
    case 'Korean':
      return { code: 'kor', name: 'Korean' };
    case 'Cyrillic':
      return { code: 'rus', name: 'Russian' };
    case 'Arabic':
      return { code: 'ara', name: 'Arabic' };
    case 'Kannada':
      return { code: 'kan', name: 'Kannada' };
    case 'Tamil':
      return { code: 'tam', name: 'Tamil' };
    case 'Telugu':
      return { code: 'tel', name: 'Telugu' };
    case 'Bengali':
      return { code: 'ben', name: 'Bengali' };
    case 'Gujarati':
      return { code: 'guj', name: 'Gujarati' };
    case 'Malayalam':
      return { code: 'mal', name: 'Malayalam' };
    case 'Gurmukhi':
      return { code: 'pan', name: 'Punjabi' };
    case 'Thai':
      return { code: 'tha', name: 'Thai' };
    case 'Hebrew':
      return { code: 'heb', name: 'Hebrew' };
    case 'Greek':
      return { code: 'ell', name: 'Greek' };
    default:
      return null;
  }
};

const sliceImage = (file: File, numSlices: number = 3): Promise<Blob[]> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (img.height < numSlices * 20 || img.width < 20) {
        URL.revokeObjectURL(img.src);
        resolve([]);
        return;
      }

      const slices: Blob[] = [];
      const sliceHeight = Math.floor(img.height / numSlices);
      let completed = 0;

      for (let i = 0; i < numSlices; i++) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          completed++;
          if (completed === numSlices) {
            URL.revokeObjectURL(img.src);
            resolve(slices.filter(Boolean));
          }
          continue;
        }

        canvas.width = img.width;
        canvas.height = sliceHeight;

        // Fill white backdrop before drawing so dark text on transparent PNGs isn't black-on-black in JPEG
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.drawImage(
          img,
          0, i * sliceHeight, img.width, sliceHeight, // src coordinates
          0, 0, img.width, sliceHeight // dest coordinates
        );
        
        canvas.toBlob((blob) => {
          if (blob) {
            slices[i] = blob;
          }
          completed++;
          if (completed === numSlices) {
            URL.revokeObjectURL(img.src);
            resolve(slices.filter(Boolean));
          }
        }, 'image/jpeg', 0.95);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(img.src);
      resolve([]);
    };
    img.src = URL.createObjectURL(file);
  });
};

interface OcrExtractorProps {
  pageTitle?: string;
  pageSubtitle?: string;
}

export const OcrExtractor: React.FC<OcrExtractorProps> = ({
  pageTitle,
  pageSubtitle
}) => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string>('');
  const [ocrText, setOcrText] = useState<string>('');
  const [language, setLanguage] = useState<string>('auto');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [detectedLangInfo, setDetectedLangInfo] = useState<{ script: string; confidence: number; langName: string } | null>(null);

  const languages: LangOption[] = [
    { code: 'auto', name: 'Auto-Detect Language' },
    { code: 'eng', name: 'English' },
    { code: 'hin', name: 'Hindi (हिन्दी)' },
    { code: 'eng+hin', name: 'English + Hindi (Mixed)' },
    { code: 'kan', name: 'Kannada (ಕನ್ನಡ)' },
    { code: 'tam', name: 'Tamil (தமிழ்)' },
    { code: 'tel', name: 'Telugu (తెలుగు)' },
    { code: 'ben', name: 'Bengali (বাংলা)' },
    { code: 'guj', name: 'Gujarati (ગુજરાતી)' },
    { code: 'mal', name: 'Malayalam (മലയാളം)' },
    { code: 'pan', name: 'Punjabi (ਪੰਜਾਬੀ)' },
    { code: 'spa', name: 'Spanish (Español)' },
    { code: 'fra', name: 'French (Français)' },
    { code: 'deu', name: 'German (Deutsch)' },
    { code: 'chi_sim', name: 'Chinese Simplified (简体中文)' },
    { code: 'chi_tra', name: 'Chinese Traditional (繁體中文)' },
    { code: 'jpn', name: 'Japanese (日本語)' },
    { code: 'kor', name: 'Korean (한국어)' },
    { code: 'rus', name: 'Russian (Русский)' },
    { code: 'ara', name: 'Arabic (العربية)' },
    { code: 'heb', name: 'Hebrew (עברית)' },
    { code: 'ell', name: 'Greek (Ελληνικά)' },
    { code: 'tha', name: 'Thai (ไทย)' },
  ];

  const ocrRunIdRef = useRef<number>(0);

  const handleFilesSelected = (files: File[]) => {
    if (files.length > 0) {
      if (originalUrl) URL.revokeObjectURL(originalUrl);
      const file = files[0];
      setOriginalFile(file);
      setOriginalUrl(URL.createObjectURL(file));
      performOcr(file, language);
    }
  };

  const performOcr = (file: File, langCode: string) => {
    const runId = ++ocrRunIdRef.current;
    setIsProcessing(true);
    setProgress(0);
    setDetectedLangInfo(null);

    if (langCode === 'auto') {
      setStatusMessage('Analyzing document script (Auto-Detect)...');
      
      sliceImage(file, 3)
        .then(async (slices) => {
          if (runId !== ocrRunIdRef.current) return;
          // Perform detection on full image + slices
          const detectionPromises = [
            Tesseract.detect(file).catch(() => null),
            ...slices.map(slice => Tesseract.detect(slice).catch(() => null))
          ];
          
          const results = await Promise.all(detectionPromises);
          if (runId !== ocrRunIdRef.current) return;
          const scriptMap: { [scriptName: string]: number } = {};
          
          results.forEach((res) => {
            if (res && res.data) {
              const script = res.data.script;
              const confidence = res.data.script_confidence || 0;
              if (script) {
                scriptMap[script] = Math.max(scriptMap[script] || 0, confidence);
              }
            }
          });
          
          // Filter to keep scripts that are either the highest confidence or have confidence >= 4
          const scripts = Object.entries(scriptMap)
            .filter(([_, conf]) => {
              const isHighest = Object.values(scriptMap).every(v => conf >= v);
              return isHighest || conf >= 4;
            })
            .sort((a, b) => b[1] - a[1]);
            
          if (scripts.length === 0) {
            setStatusMessage('No scripts detected. Running OCR in English...');
            runTesseractRecognize(file, 'eng', runId);
            return;
          }
          
          const detectedScripts: string[] = [];
          const langCodes: string[] = [];
          const displayNames: string[] = [];
          
          scripts.forEach(([scriptName, confidence]) => {
            const mapped = mapScriptToLanguageSingle(scriptName);
            if (mapped && !langCodes.includes(mapped.code)) {
              detectedScripts.push(`${scriptName} (${Math.round(confidence)}%)`);
              langCodes.push(mapped.code);
              displayNames.push(mapped.name);
            }
          });
          
          // Always support English fallback/alphanumerics in mixed mode
          if (!langCodes.includes('eng')) {
            langCodes.push('eng');
            displayNames.push('English');
          }
          
          const combinedCode = langCodes.join('+');
          const combinedName = displayNames.join(' + ');
          
          setDetectedLangInfo({
            script: detectedScripts.join(', '),
            confidence: Math.round(scripts[0][1]),
            langName: combinedName
          });
          
          setStatusMessage(`Detected scripts: ${detectedScripts.join(', ')}. Starting ${combinedName} OCR...`);
          runTesseractRecognize(file, combinedCode, runId);
        })
        .catch((err) => {
          if (runId !== ocrRunIdRef.current) return;
          console.error('Slicing or parallel detection failed, fallback to full image:', err);
          Tesseract.detect(file)
            .then((result: Tesseract.DetectResult) => {
              if (runId !== ocrRunIdRef.current) return;
              const script = result.data.script || 'Latin';
              const confidence = result.data.script_confidence || 0;
              const mapped = mapScriptToLanguage(script);
              
              setDetectedLangInfo({
                script,
                confidence: Math.round(confidence),
                langName: mapped.name
              });
              
              setStatusMessage(`Detected ${script} script. Starting ${mapped.name} OCR...`);
              runTesseractRecognize(file, mapped.code, runId);
            })
            .catch((innerErr: unknown) => {
              if (runId !== ocrRunIdRef.current) return;
              console.error(innerErr);
              setStatusMessage('Auto-detect failed. Falling back to English...');
              runTesseractRecognize(file, 'eng', runId);
            });
        });
    } else {
      runTesseractRecognize(file, langCode, runId);
    }
  };

  const runTesseractRecognize = (file: File, langCode: string, runId: number) => {
    Tesseract.recognize(
      file,
      langCode,
      {
        logger: (m) => {
          if (runId !== ocrRunIdRef.current) return;
          if (m.status === 'recognizing text') {
            const percent = Math.round(m.progress * 100);
            setProgress(percent);
            setStatusMessage(`Extracting words: ${percent}%`);
          } else {
            const cleanedStatus = m.status.replace(/_/g, ' ');
            setStatusMessage(`${cleanedStatus.charAt(0).toUpperCase() + cleanedStatus.slice(1)}...`);
            setProgress(Math.round(m.progress * 50));
          }
        },
      }
    )
      .then(({ data: { text } }) => {
        if (runId !== ocrRunIdRef.current) return;
        setOcrText(text || 'No text could be extracted from this image.');
        setIsProcessing(false);
        setProgress(100);
      })
      .catch((err) => {
        if (runId !== ocrRunIdRef.current) return;
        console.error(err);
        setOcrText('Error running OCR engine. Please verify the image formatting.');
        setIsProcessing(false);
      });
  };

  const handleLangChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    if (originalFile) {
      performOcr(originalFile, newLang);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ocrText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable or denied
    }
  };

  const handleDownloadText = () => {
    if (!ocrText || !originalFile) return;
    const blob = new Blob([ocrText], { type: 'text/plain;charset=utf-8' });
    triggerBlobDownload(blob, `${stripFileExtension(originalFile.name)}_extracted.txt`);
  };

  const handleReset = () => {
    ocrRunIdRef.current++;
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    setOriginalFile(null);
    setOriginalUrl('');
    setOcrText('');
    setProgress(0);
    setIsProcessing(false);
  };

  const originalUrlRef = useRef<string>(originalUrl);

  useEffect(() => {
    originalUrlRef.current = originalUrl;
  }, [originalUrl]);

  useEffect(() => {
    return () => {
      ocrRunIdRef.current++;
      if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current);
    };
  }, []);

  const ocrSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': 'OCR Text Extractor - ImagePlumber',
    'applicationCategory': 'MultimediaApplication',
    'operatingSystem': 'Web Browser',
    'offers': {
      '@type': 'Offer',
      'price': '0',
      'priceCurrency': 'USD'
    },
    'description': 'Extract text from images, screenshots, PDFs, and documents directly in your browser. Free OCR tool supporting English, Spanish, French, German, Chinese, Hindi, Arabic, and 50+ languages.',
    'featureList': [
      'Multi-language optical character recognition',
      'Local OCR engine running via Tesseract.js',
      'One-click text copy to clipboard',
      'On-device image-to-text conversion'
    ]
  };

  return (
    <div className="w-full">
      <SEO 
        title={pageTitle || "Free OCR Text Extractor - Online OCR Alternative | ImagePlumber"} 
        description={pageSubtitle || "Extract text from images, screenshots, and scanned documents locally in your browser. A private alternative to OnlineOCR, Adobe Acrobat, and cloud text scanners."} 
        keywords="OCR, image to text, extract text from image, scan text, optical character recognition, text extractor, screenshot to text, photo to text, document scanner, free OCR tool, online OCR, multi-language OCR, Tesseract OCR, offline OCR, browser OCR, PDF text extractor, OnlineOCR alternative, FreeOCR alternative, Adobe Acrobat OCR alternative, scan text offline"
        schema={ocrSchema}
      />

      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8 px-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 rounded-full text-xs font-bold text-emerald-800 dark:text-emerald-300 shadow-2xs mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Privacy &amp; Docs · Local Tesseract OCR</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white mt-1 mb-2 tracking-tight">
            {pageTitle || 'OCR Text Extractor'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium max-w-2xl mx-auto leading-relaxed">
            {pageSubtitle || 'Perform optical character recognition directly inside your browser cache. Secure & offline.'}
          </p>
        </div>

        {/* Setup configuration language selector (Full Dark Mode + Accessible Label) */}
        <div className="studio-card p-4 sm:p-5 rounded-2xl mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 rounded-xl text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <label
                htmlFor="ocr-language-select"
                className="text-[11px] text-emerald-700 dark:text-emerald-300 font-extrabold uppercase tracking-wider block"
              >
                Recognition Language
              </label>
              <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-bold">
                Select the script matching your image
              </p>
            </div>
          </div>
          <select
            id="ocr-language-select"
            name="ocr-language"
            value={language}
            onChange={handleLangChange}
            className="w-full sm:w-64 min-h-[44px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-base sm:text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all cursor-pointer shadow-2xs"
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                {l.name}
              </option>
            ))}
          </select>
        </div>

        {!originalFile && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch max-w-5xl mx-auto">
            <div className="md:col-span-7 flex">
              <DropZone
                onFilesSelected={handleFilesSelected}
                title="Drop image containing text"
                subtitle="Supports screenshots, scans, JPEG, PNG, WebP"
                ctaLabel="Select Image to Scan"
              />
            </div>
            <div className="md:col-span-5 flex">
              <div className="studio-card rounded-2xl p-6 flex flex-col justify-between w-full relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-emerald-500 to-teal-500" />
                <div className="space-y-2.5">
                  <div className="text-[10px] font-extrabold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 px-2.5 py-0.5 rounded-md uppercase tracking-wider inline-block">
                    Demo Preview
                  </div>
                  <h2 className="text-base font-extrabold text-slate-950 dark:text-white">How OCR Text Extractor Works</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                    Run high-accuracy optical character recognition locally. Extract multi-language text from receipts, books, and screenshots without cloud uploads.
                  </p>
                </div>
                <DemoPreview toolId="ocr" alt="OCR Extractor Demo" />
              </div>
            </div>
          </div>
        )}

        {isProcessing && (
          <div className="studio-card p-8 sm:p-10 rounded-2xl flex flex-col items-center justify-center gap-6">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 flex items-center justify-center animate-pulse text-emerald-700 dark:text-emerald-300">
              <FileText className="w-7 h-7" />
            </div>

            <ProgressBar
              progress={progress}
              label="OCR Engine Processing"
              subLabel={statusMessage}
            />

            <div className="p-3.5 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 font-medium">
              <ShieldAlert className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Initial run caches language weights (1–5MB) locally. Subsequent scans extract text instantaneously and offline.
              </span>
            </div>
          </div>
        )}

        {!isProcessing && originalFile && ocrText && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Scanned Image Preview */}
            <div className="lg:col-span-5 space-y-3 order-2 lg:order-1">
              <span className="text-[11px] font-extrabold text-slate-600 dark:text-slate-400 uppercase tracking-widest block">
                Source Document
              </span>
              <div className="w-full h-[360px] bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex items-center justify-center p-2">
                <img src={originalUrl} alt="Source document" className="max-w-full max-h-full object-contain rounded-lg shadow-sm" />
              </div>
            </div>

            {/* Extracted Text Result */}
            <div className="lg:col-span-7 space-y-3 order-1 lg:order-2">
              <span className="text-[11px] font-extrabold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-400/30 uppercase tracking-widest inline-block">
                Extracted Text Output
              </span>

              {detectedLangInfo && (
                <div className="bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-200 rounded-xl flex flex-wrap items-center justify-between gap-2 font-semibold">
                  <span>
                    Detected Script: <strong className="font-extrabold">{detectedLangInfo.script}</strong> ({detectedLangInfo.langName})
                  </span>
                  <span className="text-[11px] font-mono tabular-nums">
                    Confidence: {detectedLangInfo.confidence}%
                  </span>
                </div>
              )}

              <div className="studio-card rounded-2xl overflow-hidden flex flex-col h-[360px]">
                {/* Result Control Bar */}
                <div className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex flex-wrap justify-between items-center gap-2">
                  <label htmlFor="ocr-output-textarea" className="text-[11px] text-slate-600 dark:text-slate-300 font-extrabold uppercase tracking-wider">
                    Editable Output
                  </label>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="px-3 py-2 min-h-[38px] bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadText}
                      className="px-3 py-2 min-h-[38px] bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download TXT
                    </button>
                  </div>
                </div>

                {/* Text Area */}
                <textarea
                  id="ocr-output-textarea"
                  name="ocr-output"
                  value={ocrText}
                  onChange={(e) => setOcrText(e.target.value)}
                  className="flex-1 w-full bg-white dark:bg-[#0b1120] p-4 sm:p-5 text-base sm:text-sm font-mono text-slate-900 dark:text-slate-100 border-none outline-none focus:ring-0 resize-none overflow-y-auto"
                />
              </div>

              {/* Reset Control */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleReset}
                  className="py-2.5 px-5 min-h-[44px] bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100 rounded-xl transition flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Scan Another Image
                </button>
              </div>
            </div>
          </div>
        )}

        <ToolGuide
          toolName="OCR Text Extractor"
          introText="Convert printed or handwritten image documents into editable text using client-side Optical Character Recognition. All scanning performs securely in your browser cache."
          competitorComparison={{
            alternatives: ['OnlineOCR', 'FreeOCR', 'Adobe Acrobat OCR'],
            benefit: 'Standard online OCR services upload your sensitive scanned documents, receipts, or personal screenshots directly to cloud databases. ImagePlumber utilizes Tesseract.js client-side scripts. Everything executes on your CPU locally, meaning your data never leaves your computer.'
          }}
          steps={[
            {
              title: 'Select Language',
              description: 'Choose your document language. Our scanner supports over 50 languages including English, Spanish, French, German, Chinese, and Hindi.'
            },
            {
              title: 'Upload Image',
              description: 'Select or drag and drop a screenshot, photo, or scanned document (PNG, JPEG, WebP).'
            },
            {
              title: 'Copy & Save',
              description: 'Monitor the local OCR process. Once finished, inspect the extracted text, modify it on canvas, and click copy to clipboard.'
            }
          ]}
          features={[
            'Optical Character Recognition powered by client-side Tesseract.js WebAssembly.',
            'Broad script support: reads Latin, Arabic, Devanagari, Cyrillic, and Asian fonts.',
            'Automatic text boundary highlights and progress feedback indicator.',
            'Instantly copy extracted text or export as a clean plain text file (.txt).',
            'Fully private execution ensures business files remain entirely confidential.'
          ]}
          faq={[
            {
              q: 'Can it read handwriting?',
              a: 'Accuracy varies for handwriting. It works exceptionally well on printed documents, high-contrast screenshots, and digitized book pages.'
            },
            {
              q: 'Why does OCR processing take some time?',
              a: 'The OCR scripts run local neural network layers to analyze character matrices. Speed depends on image complexity and your computer’s CPU processing speed.'
            },
            {
              q: 'Are scanned documents uploaded to the cloud?',
              a: 'No. The image file is processed via canvas pixel parsing in your browser memory. We have no servers to receive, inspect, or log your documents.'
            }
          ]}
        />

      </div>
    </div>
  );
};
