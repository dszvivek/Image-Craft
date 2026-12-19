import React, { useState } from 'react';
import {
  Cpu,
  RotateCw,
  Wand2,
  Lock,
  PenTool,
  FileText,
  Sparkles,
  Image as ImageIcon,
  ArrowRight,
  ShieldCheck,
  Square,
} from 'lucide-react';

interface DemoPreviewProps {
  toolId?: string;
  gifSrc?: string;
  staticSrc?: string;
  alt?: string;
  className?: string;
}

export const DemoPreview: React.FC<DemoPreviewProps> = ({
  toolId = '',
  gifSrc,
  staticSrc,
  alt = 'Tool Feature Preview',
  className = '',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  const effectiveMediaSrc = isHovered && gifSrc ? gifSrc : (staticSrc || gifSrc);
  const hasExplicitMedia = !!effectiveMediaSrc && !imgError;

  const key = toolId.toLowerCase().trim();

  const renderInteractiveDemo = () => {
    switch (key) {
      // 1. Photo Redactor & Censor
      case 'redact':
      case 'redact-image':
      case 'censor':
        return (
          <div className="w-full h-full p-4 flex flex-col justify-between relative bg-slate-50 dark:bg-[#090d16]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 blur-[2px] shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="w-full h-3 bg-white dark:bg-slate-900 rounded relative overflow-hidden">
                  <div className="absolute inset-y-0 left-0 w-3/4 bg-black border border-rose-500/60 rounded shadow-[0_0_8px_rgba(244,63,94,0.3)] animate-pulse" />
                </div>
                <div className="w-2/3 h-3 bg-white dark:bg-slate-900 rounded relative overflow-hidden">
                  <div className="absolute inset-y-0 left-0 w-1/2 bg-black border border-rose-500/60 rounded shadow-[0_0_8px_rgba(244,63,94,0.3)]" />
                </div>
              </div>
            </div>
            <div className="w-full h-0.5 bg-rose-500/20 relative overflow-hidden rounded my-auto">
              <div className="absolute inset-y-0 w-1/3 bg-rose-500 shadow-[0_0_10px_#f43f5e] animate-wipe-x" />
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-2.5 text-[10px]">
              <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">Zero Pixel Recovery</span>
              <span className="font-extrabold text-rose-700 dark:text-rose-300 bg-rose-50/90 dark:bg-rose-950/90 border border-rose-500/40 px-2 py-0.5 rounded tracking-wider">
                IRREVERSIBLE
              </span>
            </div>
          </div>
        );

      // 2. Background Remover
      case 'bg-remover':
      case 'background-remover':
      case 'cutout':
        return (
          <div className="w-full h-full relative flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
            <div
              className="absolute inset-0 opacity-45"
              style={{
                backgroundImage:
                  'linear-gradient(45deg, var(--demo-checker, #1e293b) 25%, transparent 25%), linear-gradient(-45deg, var(--demo-checker, #1e293b) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, var(--demo-checker, #1e293b) 75%), linear-gradient(-45deg, transparent 75%, var(--demo-checker, #1e293b) 75%)',
                backgroundSize: '16px 16px',
                backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
              }}
            />
            <div className="absolute inset-y-0 left-0 w-1/2 bg-emerald-50/75 dark:bg-emerald-950/75 border-r border-emerald-400/30">
              <span className="text-[9px] font-black text-emerald-700 dark:text-emerald-300 uppercase tracking-widest absolute top-2.5 left-3">Original</span>
            </div>
            <span className="text-[9px] font-black text-violet-700 dark:text-violet-300 uppercase tracking-widest absolute top-2.5 right-3">Cutout</span>
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-gradient-to-b from-violet-400 to-indigo-500 flex items-center justify-center text-white shadow-xl shadow-violet-500/40 border-2 border-white/30 animate-pulse">
                <Cpu className="w-6 h-6" />
              </div>
              <div className="w-20 h-5 rounded-t-2xl bg-violet-500/40 mt-1 border-t border-violet-400/50" />
            </div>
            <div className="absolute inset-y-0 w-1 bg-gradient-to-b from-violet-400 via-white to-violet-400 shadow-[0_0_16px_#a855f7] animate-wipe-x z-20" />
          </div>
        );

      // 3. Cropper
      case 'crop':
      case 'crop-image':
      case 'resizer':
        return (
          <div className="w-full h-full relative flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
            <div className="absolute inset-0 bg-gradient-to-tr from-violet-100/70 dark:from-violet-950/70 via-slate-100 dark:via-slate-900 to-slate-200 dark:to-slate-950 opacity-70" />
            <div className="w-40 h-28 border border-slate-300 dark:border-slate-700 grid grid-cols-3 grid-rows-3 opacity-35">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="border border-slate-300 dark:border-slate-700" />
              ))}
            </div>
            <div className="absolute border-2 border-violet-400 bg-violet-500/15 shadow-[0_0_20px_rgba(139,92,246,0.45)] animate-crop-box flex items-center justify-center">
              <div className="w-full h-full grid grid-cols-3 grid-rows-3 opacity-50">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="border border-violet-300/40" />
                ))}
              </div>
              <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border border-violet-600 rounded-xs" />
              <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border border-violet-600 rounded-xs" />
              <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border border-violet-600 rounded-xs" />
              <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border border-violet-600 rounded-xs" />
            </div>
            <div className="absolute bottom-2.5 right-3 bg-white/95 dark:bg-slate-900/95 border border-violet-400/40 px-2.5 py-1 rounded-md text-[9px] font-black text-violet-800 dark:text-violet-200 uppercase tracking-widest z-20">
              1:1 • 4:5 • 16:9 • 2×2
            </div>
          </div>
        );

      // 4. Rotator
      case 'rotate':
      case 'rotate-image':
        return (
          <div className="w-full h-full relative flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
            <div className="w-28 h-28 rounded-full border-2 border-dashed border-violet-400/35 flex items-center justify-center relative">
              <span className="absolute -top-3 text-[9px] font-bold text-violet-700 dark:text-violet-300">0°</span>
              <span className="absolute -right-4 text-[9px] font-bold text-violet-700 dark:text-violet-300">90°</span>
              <span className="absolute -bottom-3 text-[9px] font-bold text-violet-700 dark:text-violet-300">180°</span>
              <span className="absolute -left-5 text-[9px] font-bold text-violet-700 dark:text-violet-300">270°</span>
              <div className="w-16 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 border border-white/40 shadow-xl shadow-violet-500/30 flex items-center justify-center text-white animate-rotate-dial">
                <RotateCw className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="absolute bottom-2.5 left-3 bg-white/95 dark:bg-slate-900/95 border border-slate-300 dark:border-slate-700 px-2.5 py-1 rounded-md text-[9px] font-bold text-violet-700 dark:text-violet-300">
              Horizon Level: 0.0°
            </div>
          </div>
        );

      // 5. Photo Filters
      case 'filters':
      case 'photo-filters':
      case 'editor':
        return (
          <div className="w-full h-full relative flex flex-col justify-center bg-slate-50 dark:bg-[#090d16]">
            <div className="w-full h-full grid grid-cols-3">
              <div className="bg-gradient-to-b from-amber-700/80 to-amber-950 border-r border-slate-800 flex flex-col items-center justify-center">
                <span className="text-[9px] font-black text-amber-200 uppercase tracking-wider">Sepia</span>
              </div>
              <div className="bg-gradient-to-b from-fuchsia-600/85 to-cyan-700 border-r border-slate-800 flex flex-col items-center justify-center">
                <span className="text-[9px] font-black text-white uppercase tracking-wider">Duotone</span>
              </div>
              <div className="bg-gradient-to-b from-slate-700 to-slate-950 flex flex-col items-center justify-center">
                <span className="text-[9px] font-black text-slate-200 uppercase tracking-wider">Noir B&W</span>
              </div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-10 h-10 rounded-full bg-violet-600 border-2 border-white/50 flex items-center justify-center text-white shadow-2xl shadow-violet-500/50 animate-pulse">
                <Wand2 className="w-5 h-5" />
              </div>
            </div>
          </div>
        );

      // 6. Color Inverter
      case 'invert':
      case 'invert-colors':
        return (
          <div className="w-full h-full relative flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
            <div className="w-full h-full flex">
              <div className="w-1/2 bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white text-[10px] font-black">
                RGB Color
              </div>
              <div className="w-1/2 bg-slate-950 flex items-center justify-center text-slate-100 text-[10px] font-mono font-black border-l-2 border-white/60">
                Film Negative
              </div>
            </div>
            <div className="absolute inset-y-0 w-1 bg-white shadow-[0_0_14px_white] animate-wipe-x" />
          </div>
        );

      // 7. Image Adjuster
      case 'adjust':
      case 'adjust-image':
        return (
          <div className="w-full h-full relative flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
            <div className="w-full h-full flex">
              <div className="w-1/2 bg-slate-300 dark:bg-slate-900 flex flex-col items-center justify-center">
                <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">Dim Raw</span>
              </div>
              <div className="w-1/2 bg-gradient-to-tr from-violet-600 via-indigo-500 to-sky-400 flex flex-col items-center justify-center">
                <span className="text-[10px] font-black text-white">HDR Enhance</span>
              </div>
            </div>
            <div className="absolute inset-y-0 w-1 bg-sky-300 shadow-[0_0_14px_#38bdf8] animate-wipe-x z-10" />
            <div className="absolute bottom-2.5 right-3 bg-white/95 dark:bg-slate-900/95 border border-slate-300 dark:border-slate-700 px-2 py-0.5 rounded text-[9px] font-black text-sky-700 dark:text-sky-300 uppercase tracking-wider z-20">
              Auto Color Grading
            </div>
          </div>
        );

      // 8. Aspect Resizer & Border Expander
      case 'aspect':
      case 'aspect-resizer':
      case 'border':
      case 'add-border-to-image':
        return (
          <div className="w-full h-full relative flex items-center justify-center gap-3 p-4 bg-slate-50 dark:bg-[#090d16]">
            <div className="w-24 h-24 rounded-2xl bg-sky-500/15 border-2 border-sky-400/50 p-2 flex flex-col items-center justify-center relative shadow-lg">
              <Square className="w-5 h-5 text-sky-700 dark:text-sky-300 z-10 mb-1" />
              <span className="text-[9px] font-black text-sky-800 dark:text-sky-200 z-10">1:1 Square</span>
              <span className="text-[8px] font-mono text-slate-700 dark:text-slate-300 z-10">Blur Pad</span>
            </div>
            <div className="w-28 h-20 rounded-xl bg-violet-500/15 border border-violet-400/40 flex flex-col items-center justify-center shadow-md">
              <span className="text-[9px] font-black text-violet-800 dark:text-violet-200">16:9 Feed</span>
              <span className="text-[8px] text-slate-700 dark:text-slate-300">Zero Distortion</span>
            </div>
          </div>
        );

      // 9. Steganography
      case 'stego':
      case 'stego-decode':
      case 'image-steganography':
        return (
          <div className="w-full h-full p-4 flex flex-col justify-between relative bg-emerald-50 dark:bg-[#071112]">
            <div className="font-mono text-[9px] text-emerald-400/75 leading-tight tracking-wider truncate">
              01010011 01000101 01000011 01010010 01000101 01010100
            </div>
            <div className="flex items-center justify-center gap-3 my-auto">
              <div className="w-10 h-10 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/90 border border-emerald-400/50 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shadow-lg shadow-emerald-500/20 animate-pulse">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-300">Secret Embedded</div>
                <div className="text-[9px] font-mono text-slate-600 dark:text-slate-400">Invisible LSB Stream</div>
              </div>
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-2">
              <span>LSB Encoding</span>
              <span className="text-emerald-700 dark:text-emerald-300 font-bold">AES-256 GCM</span>
            </div>
          </div>
        );

      // 10. EXIF Metadata Stripper
      case 'metadata':
      case 'metadata-stripper':
      case 'stripper':
        return (
          <div className="w-full h-full p-4 flex flex-col justify-between relative bg-slate-50 dark:bg-[#090d16]">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[9px] font-mono text-slate-700 dark:text-slate-300">
                <span>GPS: 37.7749° N, 122.41° W</span>
                <span className="text-rose-700 dark:text-rose-300 font-black bg-rose-50/80 dark:bg-rose-950/80 border border-rose-500/50 px-1.5 py-0.5 rounded">PURGED</span>
              </div>
              <div className="text-[9px] font-mono text-slate-600 dark:text-slate-400">Sony A7R IV • 85mm f/1.4 GM</div>
            </div>
            <div className="w-full h-1 bg-rose-500/20 relative overflow-hidden rounded my-auto">
              <div className="absolute inset-y-0 w-1/3 bg-rose-500 animate-wipe-x" />
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-2">
              <span className="text-[9px] font-bold text-slate-600 dark:text-slate-400">EXIF Sanitization</span>
              <span className="text-[9px] font-black text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> 100% CLEAN
              </span>
            </div>
          </div>
        );

      // 11. Watermark Overlay
      case 'watermark':
      case 'watermark-overlay':
        return (
          <div className="w-full h-full relative flex items-center justify-center bg-slate-50 dark:bg-[#090d16] overflow-hidden">
            <div className="absolute inset-0 flex flex-col justify-center gap-3 -rotate-12 scale-110 opacity-25">
              <div className="text-[9px] text-slate-900 dark:text-white font-bold tracking-widest whitespace-nowrap">COPYRIGHT © CONFIDENTIAL • PROTECTED</div>
              <div className="text-[9px] text-slate-900 dark:text-white font-bold tracking-widest whitespace-nowrap translate-x-4">COPYRIGHT © CONFIDENTIAL • PROTECTED</div>
            </div>
            <div className="px-3.5 py-1.5 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/90 border border-emerald-400/50 text-[10px] font-black text-emerald-800 dark:text-emerald-200 uppercase tracking-widest z-10 shadow-lg">
              Batch Copyright Stamp
            </div>
          </div>
        );

      // 12. Electronic PDF Signer (Improved high-contrast document lines)
      case 'sign':
      case 'sign-pdf':
      case 'pdf-sign':
        return (
          <div className="w-full h-full p-4 flex flex-col justify-between relative bg-slate-50 dark:bg-[#090d16]">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200">contract_agreement.pdf</span>
              </div>
              <span className="text-[9px] font-mono text-emerald-700 dark:text-emerald-300 font-bold">Page 1/1</span>
            </div>
            <div className="my-auto space-y-2 py-2">
              <div className="h-1.5 w-5/6 bg-slate-300/80 dark:bg-slate-700/80 rounded" />
              <div className="h-1.5 w-2/3 bg-slate-300/60 dark:bg-slate-700/60 rounded" />
              <div className="flex items-end justify-end pt-2 pr-2 relative">
                <div className="flex flex-col items-center">
                  <span className="font-serif italic text-emerald-700 dark:text-emerald-300 text-base tracking-wide">Verified Signature</span>
                  <div className="w-32 h-0.5 bg-emerald-400/70 mt-0.5" />
                </div>
                <PenTool className="w-4 h-4 text-emerald-600 dark:text-emerald-400 ml-1.5 -rotate-12 animate-pulse" />
              </div>
            </div>
            <div className="flex items-center justify-between text-[9px] text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-2">
              <span>Vector PDF Stamp</span>
              <span className="text-emerald-700 dark:text-emerald-300 font-bold">100% Offline</span>
            </div>
          </div>
        );

      // 13. Bank Statement Analyzer (Clean compact table spacing, no header collision)
      case 'statement':
      case 'bank-statement':
      case 'bank-statement-analyzer':
        return (
          <div className="w-full h-full p-4 flex flex-col justify-between relative bg-slate-50 dark:bg-[#090d16]">
            <div className="space-y-2">
              <div className="grid grid-cols-12 gap-1 text-[9px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                <span className="col-span-2">Date</span>
                <span className="col-span-5">Merchant</span>
                <span className="col-span-3 text-right">Credit</span>
                <span className="col-span-2 text-right">Debit</span>
              </div>
              <div className="space-y-2 pt-0.5">
                <div className="grid grid-cols-12 gap-1 text-[10px] font-semibold text-slate-800 dark:text-slate-200 items-center">
                  <span className="col-span-2 text-slate-600 dark:text-slate-400 font-mono">24 Jun</span>
                  <span className="col-span-5 truncate">Stripe Payout</span>
                  <span className="col-span-3 text-right font-mono text-emerald-700 dark:text-emerald-300">+$2,450</span>
                  <span className="col-span-2 text-right text-slate-500">—</span>
                </div>
                <div className="grid grid-cols-12 gap-1 text-[10px] font-semibold text-slate-800 dark:text-slate-200 items-center">
                  <span className="col-span-2 text-slate-600 dark:text-slate-400 font-mono">25 Jun</span>
                  <span className="col-span-5 truncate">Cloud Hosting</span>
                  <span className="col-span-3 text-right text-slate-500">—</span>
                  <span className="col-span-2 text-right font-mono text-rose-700 dark:text-rose-300">-$85</span>
                </div>
                <div className="grid grid-cols-12 gap-1 text-[10px] font-semibold text-slate-800 dark:text-slate-200 items-center">
                  <span className="col-span-2 text-slate-600 dark:text-slate-400 font-mono">26 Jun</span>
                  <span className="col-span-5 truncate">Client Retainer</span>
                  <span className="col-span-3 text-right font-mono text-emerald-700 dark:text-emerald-300">+$1,200</span>
                  <span className="col-span-2 text-right text-slate-500">—</span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-2 text-[9px]">
              <span className="text-slate-600 dark:text-slate-400 font-medium">Instant Excel &amp; CSV Export</span>
              <span className="text-emerald-700 dark:text-emerald-300 font-bold font-mono">Local Ledger Parser</span>
            </div>
          </div>
        );

      // 14. OCR Text Extractor
      case 'ocr':
      case 'ocr-text-extractor':
        return (
          <div className="w-full h-full p-4 flex flex-col gap-2.5 justify-center relative bg-slate-50 dark:bg-[#090d16]">
            <div className="w-full h-2.5 bg-emerald-500/25 rounded" />
            <div className="w-3/4 h-2.5 bg-emerald-500/35 rounded relative overflow-hidden">
              <div className="absolute inset-y-0 left-0 w-1/3 bg-emerald-400 animate-wipe-x shadow-[0_0_10px_#10b981]" />
            </div>
            <div className="w-5/6 h-2.5 bg-slate-300/80 dark:bg-slate-700/80 rounded" />
            <div className="w-1/2 h-2.5 bg-slate-300/80 dark:bg-slate-700/80 rounded" />
            <div className="absolute bottom-2.5 right-3 bg-emerald-50/95 dark:bg-emerald-950/95 border border-emerald-400/50 px-2.5 py-0.5 rounded text-[9px] font-black text-emerald-700 dark:text-emerald-300 uppercase tracking-wider">
              Tesseract WASM OCR
            </div>
          </div>
        );

      // 15. Pixel Art Generator
      case 'pixelart':
      case 'pixel-art-generator':
        return (
          <div className="w-full h-full relative flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
            <div className="w-36 h-24 bg-[#8bac0f] border-2 border-[#0f380f] rounded-xl grid grid-cols-8 grid-rows-6 gap-0.5 p-1.5 shadow-xl shadow-fuchsia-500/15">
              {Array.from({ length: 48 }).map((_, i) => {
                const dither =
                  i % 2 === 0 && i % 7 < 3
                    ? 'bg-[#0f380f]'
                    : i % 3 === 0
                    ? 'bg-[#306230]'
                    : 'bg-[#9bbc0f]';
                return <div key={i} className={`rounded-none ${dither}`} />;
              })}
            </div>
            <div className="absolute bottom-2.5 right-3 bg-white/95 dark:bg-slate-950/95 border border-fuchsia-400/50 px-2.5 py-1 rounded-md text-[9px] font-black text-fuchsia-700 dark:text-fuchsia-300 uppercase tracking-widest font-mono">
              8-BIT DITHERING
            </div>
          </div>
        );

      // 16. ASCII Art Generator
      case 'ascii':
      case 'ascii-art-generator':
        return (
          <div className="w-full h-full p-3.5 flex flex-col justify-center relative bg-black font-mono overflow-hidden">
            <div className="text-[8px] text-emerald-400 leading-[10px] tracking-tight opacity-90 select-none">
              @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@<br />
              @@@@@@@@@@%##**+======+*#%@@@@@@@@@@@@<br />
              @@@@@@@#*+=--:..........:-=+*#@@@@@@@@<br />
              @@@@@#+=:..  ImagePlumber  ..:-=+%@@@@<br />
              @@@@*=:..    ASCII Studio    ..:=*@@@@<br />
              @@@@@#+=:..   Matrix Green   ..:-=+%@@<br />
              @@@@@@@#*+=--:..........:-=+*#@@@@@@@@<br />
              @@@@@@@@@@%##**+======+*#%@@@@@@@@@@@@
            </div>
            <div className="absolute bottom-2 right-3 bg-emerald-950/95 border border-emerald-400/50 px-2 py-0.5 rounded text-[8px] font-black text-emerald-300 uppercase tracking-wider">
              ANSI MATRIX GREEN
            </div>
          </div>
        );

      // 17. Glitch Art Studio
      case 'glitch':
      case 'glitch-image-generator':
        return (
          <div className="w-full h-full relative flex items-center justify-center bg-slate-50 dark:bg-[#090d16] overflow-hidden">
            <div
              className="absolute inset-0 z-20 pointer-events-none opacity-40"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.45) 0px, rgba(0, 0, 0, 0.45) 1px, transparent 1px, transparent 2px)',
              }}
            />
            <div className="relative font-black text-3xl tracking-widest animate-glitch-fx z-10 select-none text-white">
              <span className="text-cyan-600 dark:text-cyan-400">GL</span>
              <span className="text-fuchsia-600 dark:text-fuchsia-400">IT</span>
              <span className="text-amber-700 dark:text-amber-300">CH</span>
            </div>
            <div className="absolute bottom-2.5 left-3 bg-fuchsia-50/90 dark:bg-fuchsia-950/90 border border-fuchsia-400/50 px-2.5 py-1 rounded-md text-[9px] font-black text-fuchsia-800 dark:text-fuchsia-200 uppercase tracking-widest z-30">
              CRT Scanlines &amp; RGB Split
            </div>
          </div>
        );

      // 18. SVG Vectorizer
      case 'vectorizer':
      case 'svg-vectorizer':
        return (
          <div className="w-full h-full relative flex items-center justify-center bg-slate-50 dark:bg-[#070b14] p-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 grid grid-cols-4 grid-rows-4 p-1">
                {Array.from({ length: 16 }).map((_, i) => (
                  <div key={i} className={`rounded-none ${i % 3 === 0 ? 'bg-slate-500' : 'bg-transparent'}`} />
                ))}
              </div>
              <ArrowRight className="w-5 h-5 text-fuchsia-600 dark:text-fuchsia-400" />
              <div className="w-14 h-14 rounded-xl bg-fuchsia-50/60 dark:bg-fuchsia-950/60 border border-fuchsia-400/50 flex items-center justify-center text-cyan-700 dark:text-cyan-300">
                <svg className="w-8 h-8 stroke-cyan-600 dark:stroke-cyan-300 fill-cyan-400/20" viewBox="0 0 24 24" strokeWidth="2">
                  <path d="M12 2L2 19h20L12 2z" />
                  <circle cx="12" cy="2" r="1.5" fill="white" stroke="#0891b2" strokeWidth="1" />
                  <circle cx="2" cy="19" r="1.5" fill="white" stroke="#0891b2" strokeWidth="1" />
                  <circle cx="22" cy="19" r="1.5" fill="white" stroke="#0891b2" strokeWidth="1" />
                </svg>
              </div>
            </div>
            <div className="absolute bottom-2.5 right-3 bg-white/95 dark:bg-slate-900/95 border border-fuchsia-400/40 px-2.5 py-0.5 rounded text-[9px] font-black text-fuchsia-800 dark:text-fuchsia-200 uppercase tracking-wider">
              Raster → Smooth SVG
            </div>
          </div>
        );

      // 19. Meme Generator
      case 'meme':
      case 'meme-generator':
        return (
          <div className="w-full h-full p-2.5 relative flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
            <div className="w-full h-full rounded-xl overflow-hidden relative bg-gradient-to-tr from-fuchsia-100/70 dark:from-fuchsia-950/70 to-slate-100 dark:to-slate-900 border border-slate-300 dark:border-slate-700 flex flex-col justify-between p-3 text-center">
              <span className="text-[11px] font-black text-white uppercase tracking-wider drop-shadow-[0_2px_4px_black]">TOP CAPTION</span>
              <div className="w-10 h-10 rounded-full bg-fuchsia-500/25 border border-fuchsia-400/50 flex items-center justify-center mx-auto text-lg">
                😂
              </div>
              <span className="text-[11px] font-black text-white uppercase tracking-wider drop-shadow-[0_2px_4px_black]">BOTTOM TEXT</span>
            </div>
          </div>
        );

      // 20. Shape Art Generator
      case 'shape':
      case 'shape-art-generator':
        return (
          <div className="w-full h-full relative flex items-center justify-center bg-slate-50 dark:bg-[#090d16] gap-2">
            <div className="flex -space-x-2 relative">
              <div className="w-12 h-12 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/50 flex items-center justify-center text-base -rotate-12 shadow-lg">✨</div>
              <div className="w-12 h-12 rounded-full bg-violet-500/25 border border-violet-400/50 flex items-center justify-center text-base z-10 shadow-lg animate-pulse">🌸</div>
              <div className="w-12 h-12 rounded-full bg-sky-500/20 border border-sky-400/50 flex items-center justify-center text-base rotate-12 z-20 shadow-lg">☁️</div>
            </div>
            <div className="absolute bottom-2.5 right-3 bg-white/95 dark:bg-slate-900/95 border border-fuchsia-400/40 px-2.5 py-0.5 rounded text-[9px] font-black text-fuchsia-700 dark:text-fuchsia-300 uppercase tracking-wider">
              Particle Constellation
            </div>
          </div>
        );

      // 21. Instagram Panorama Splitter
      case 'panorama':
      case 'instagram-panorama-splitter':
        return (
          <div className="w-full h-full p-3 relative flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
            <div className="flex gap-2.5 items-center">
              <div className="w-20 h-28 rounded-xl bg-white dark:bg-slate-900 border border-sky-400/50 p-1.5 flex flex-col justify-between relative overflow-hidden shadow-lg">
                <div className="text-[8px] font-bold text-sky-700 dark:text-sky-300">Slide 1 (4:5)</div>
                <div className="w-full h-14 bg-gradient-to-r from-sky-500/35 to-indigo-500/35 rounded" />
                <div className="text-[8px] text-slate-600 dark:text-slate-400">1 of 2</div>
              </div>
              <div className="text-sky-600 dark:text-sky-400 font-black text-sm">→</div>
              <div className="w-20 h-28 rounded-xl bg-white dark:bg-slate-900 border border-sky-400/50 p-1.5 flex flex-col justify-between relative overflow-hidden shadow-lg">
                <div className="text-[8px] font-bold text-sky-700 dark:text-sky-300">Slide 2 (4:5)</div>
                <div className="w-full h-14 bg-gradient-to-r from-indigo-500/35 to-cyan-500/35 rounded" />
                <div className="text-[8px] text-slate-600 dark:text-slate-400">2 of 2</div>
              </div>
            </div>
            <div className="absolute bottom-2 right-3 bg-sky-50/95 dark:bg-sky-950/95 border border-sky-400/50 px-2 py-0.5 rounded text-[9px] font-black text-sky-800 dark:text-sky-200 uppercase tracking-wider">
              Seamless 4:5 Swipe
            </div>
          </div>
        );

      // 22. Side-by-Side Combiner
      case 'compare':
      case 'side-by-side-image':
        return (
          <div className="w-full h-full p-3 relative flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
            <div className="w-full h-full rounded-xl overflow-hidden flex border border-slate-300 dark:border-slate-700 shadow-lg">
              <div className="w-1/2 bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-800 dark:to-slate-900 relative flex items-center justify-center">
                <span className="text-[9px] font-black text-white bg-black/75 px-2 py-0.5 rounded absolute top-2.5 left-2.5">BEFORE</span>
                <ImageIcon className="w-8 h-8 text-slate-500 dark:text-slate-400" />
              </div>
              <div className="w-1 bg-sky-400 shadow-[0_0_12px_#38bdf8] z-10" />
              <div className="w-1/2 bg-gradient-to-br from-sky-600 to-indigo-600 relative flex items-center justify-center">
                <span className="text-[9px] font-black text-white bg-sky-950/85 px-2 py-0.5 rounded absolute top-2.5 right-2.5">AFTER</span>
                <Sparkles className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
        );

      // 23. Collage Maker
      case 'collage':
      case 'collage-maker':
        return (
          <div className="w-full h-full p-3 grid grid-cols-3 gap-1.5 bg-slate-50 dark:bg-[#090d16]">
            <div className="bg-sky-500/20 border border-sky-400/40 rounded-xl flex items-center justify-center text-xs text-sky-700 dark:text-sky-300 font-bold">1</div>
            <div className="col-span-2 grid grid-rows-2 gap-1.5">
              <div className="bg-violet-500/20 border border-violet-400/40 rounded-xl flex items-center justify-center text-xs text-violet-700 dark:text-violet-300 font-bold">2</div>
              <div className="bg-emerald-500/20 border border-emerald-400/40 rounded-xl flex items-center justify-center text-xs text-emerald-700 dark:text-emerald-300 font-bold">3</div>
            </div>
          </div>
        );

      // 24. Grid Splitter
      case 'grid':
      case 'splitter':
      case 'instagram-grid-splitter':
        return (
          <div className="w-full h-full p-3 flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
            <div className="w-28 h-28 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 grid grid-cols-3 grid-rows-3 gap-1 p-1 shadow-md rounded-xl">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="bg-sky-500/20 border border-sky-400/35 rounded-sm flex items-center justify-center text-[9px] text-sky-700 dark:text-sky-300 font-black">
                  {i + 1}
                </div>
              ))}
            </div>
          </div>
        );

      // 25. Compressor
      case 'compressor':
      case 'image-compressor':
        return (
          <div className="w-full h-full flex items-center justify-center gap-3.5 bg-slate-50 dark:bg-[#090d16] px-4">
            <div className="px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-center flex flex-col">
              <span className="text-[9px] text-slate-600 dark:text-slate-400 font-bold uppercase">Original</span>
              <span className="text-sm text-slate-900 dark:text-slate-100 font-extrabold font-mono tabular-nums">4.8 MB</span>
            </div>
            <ArrowRight className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
            <div className="px-3.5 py-2.5 bg-sky-50/80 dark:bg-sky-950/80 border border-sky-400/50 rounded-xl text-center flex flex-col shadow-lg shadow-sky-500/20">
              <span className="text-[9px] text-emerald-700 dark:text-emerald-300 font-bold uppercase">-91% Saved</span>
              <span className="text-sm text-sky-800 dark:text-sky-200 font-extrabold font-mono tabular-nums">420 KB</span>
            </div>
          </div>
        );

      // 26. Batch Converter
      case 'converter':
      case 'batch-converter':
        return (
          <div className="w-full h-full relative flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
            <div className="flex -space-x-3 relative">
              <div className="w-12 h-16 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 shadow-md flex items-center justify-center text-[9px] font-bold text-rose-700 dark:text-rose-300 -rotate-6">PNG</div>
              <div className="w-12 h-16 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 shadow-lg flex items-center justify-center text-[9px] font-bold text-sky-700 dark:text-sky-300 rotate-3 z-10">WEBP</div>
              <div className="w-12 h-16 rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-xl flex flex-col items-center justify-center text-xs font-black rotate-12 z-20">
                <span>PDF</span>
              </div>
            </div>
          </div>
        );

      // 27. Photo Mosaic
      case 'mosaic':
      case 'photo-mosaic-generator':
        return (
          <div className="w-full h-full p-3 flex items-center justify-center bg-slate-50 dark:bg-[#090d16]">
            <div className="w-32 h-24 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 grid grid-cols-6 grid-rows-4 gap-0.5 p-1 rounded-xl shadow-lg">
              {Array.from({ length: 24 }).map((_, i) => (
                <div key={i} className={`rounded-none opacity-85 ${i % 2 === 0 ? 'bg-fuchsia-500/45' : 'bg-violet-500/45'}`} />
              ))}
            </div>
          </div>
        );

      // 28. Palette Extractor
      case 'palette':
      case 'color-palette-extractor':
        return (
          <div className="w-full h-full p-4 flex flex-col justify-center gap-2.5 bg-slate-50 dark:bg-[#090d16]">
            <div className="flex h-12 rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 shadow-md">
              <div className="flex-1 bg-[var(--demo-checker, #1e293b)]" />
              <div className="flex-1 bg-[#7c3aed]" />
              <div className="flex-1 bg-[#0ea5e9]" />
              <div className="flex-1 bg-[#10b981]" />
              <div className="flex-1 bg-[#ec4899]" />
            </div>
            <div className="flex justify-between font-mono text-[8.5px] text-slate-700 dark:text-slate-300 px-0.5">
              <span>#1E293B</span>
              <span>#7C3AED</span>
              <span>#0EA5E9</span>
              <span>#10B981</span>
              <span>#EC4899</span>
            </div>
          </div>
        );

      default:
        return (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 dark:bg-[#090d16] text-indigo-600 dark:text-indigo-400 p-4">
            <ImageIcon className="w-10 h-10 mb-2 opacity-65" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Interactive Preview</span>
          </div>
        );
    }
  };

  return (
    <div
      className={`mt-4 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-700/80 shadow-md select-none bg-slate-50 dark:bg-[#090d16] transition-all duration-300 group hover:shadow-xl ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Dedicated Top Monitor Chrome Bar — eliminates overlapping badges on canvas */}
      <div className="px-3 py-2 bg-white dark:bg-[#0e1526] border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 text-[10px] font-mono">
        <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
          <span className="w-2 h-2 rounded-full bg-rose-500/80" />
          <span className="w-2 h-2 rounded-full bg-amber-400/80" />
          <span className="w-2 h-2 rounded-full bg-emerald-400/80" />
        </div>
        <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300 tracking-wide whitespace-nowrap shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live Preview
        </span>
      </div>

      {/* Preview Stage */}
      <div className="aspect-[16/10] w-full relative overflow-hidden">
        {hasExplicitMedia ? (
          <img
            src={effectiveMediaSrc}
            alt={alt}
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover transition-all duration-500 ${isHovered ? 'scale-105 brightness-105' : ''}`}
            loading="lazy"
          />
        ) : (
          renderInteractiveDemo()
        )}
      </div>
    </div>
  );
};
