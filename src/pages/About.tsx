import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, ShieldCheck, Zap, Lock, Info, Terminal, ArrowRight, BookOpen } from 'lucide-react';
import { SEO } from '../components/SEO';
import { CATEGORY_THEMES } from '../data/toolsCatalog';

const QUICK_LINKS = [
  { label: 'Image Compressor', path: '/image-compressor', desc: 'JPEG, PNG & WebP with quality slider', cat: 'layout-formats' as const },
  { label: 'Compress to 20KB', path: '/compress-image-to-20kb', desc: 'Exact binary-search limit for signatures', cat: 'layout-formats' as const },
  { label: 'Compress to 50KB', path: '/compress-image-to-50kb', desc: 'Exact limit for passport & exam photos', cat: 'layout-formats' as const },
  { label: 'AI Background Remover', path: '/background-remover', desc: 'Local MODNet & RMBG-1.4 PNG cutout', cat: 'photo-editing' as const },
  { label: 'Electronic PDF Signer', path: '/sign-pdf', desc: 'Sign contracts offline without uploads', cat: 'privacy-security' as const },
  { label: 'Bank Statement Analyzer', path: '/bank-statement-analyzer', desc: 'Parse PDF ledgers to CSV/Excel locally', cat: 'privacy-security' as const },
  { label: 'EXIF Metadata Stripper', path: '/metadata-stripper', desc: 'Inspect & wipe GPS and camera metadata', cat: 'privacy-security' as const },
  { label: 'Image Redactor', path: '/redact-image', desc: 'Blur or black out faces and IDs permanently', cat: 'privacy-security' as const },
  { label: 'OCR Text Extractor', path: '/ocr-text-extractor', desc: 'Local Tesseract.js multi-language scan', cat: 'privacy-security' as const },
];

export const About: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <SEO
        title="About ImagePlumber — Open-Source Privacy Tools"
        description="Learn how ImagePlumber processes images and PDFs locally in your browser with WebAssembly, ONNX Runtime, and zero cloud uploads. Open-source under MIT License."
      />

      <div className="text-center mb-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-400/30 rounded-full text-xs font-bold text-indigo-700 dark:text-indigo-300 mb-3.5 tracking-wide">
          <Info className="w-3.5 h-3.5" />
          <span>Our Mission</span>
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white mb-3 tracking-tight">
          About ImagePlumber
        </h1>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed font-medium">
          30 free, open-source (MIT License) image and PDF utilities that run entirely inside your browser memory with zero file uploads.
        </p>
      </div>

      <div className="space-y-8">
        {/* Core Philosophy */}
        <section className="studio-card p-6 sm:p-8 rounded-2xl space-y-4 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-violet-500 via-emerald-500 to-sky-500" />
          <h2 className="text-xl font-extrabold text-slate-950 dark:text-white flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <span>Why Client-Side Only?</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            Most free online image and PDF utilities upload your files to remote servers. That exposes passport photos, handwritten signatures, NDAs, and bank statements to unnecessary server storage, logging, and third-party processing.
          </p>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            ImagePlumber moves 100% of compression, AI background removal, OCR text extraction, PDF signing, and statement parsing directly into your browser runtime.{' '}
            <span className="text-indigo-700 dark:text-indigo-300 font-bold">Your files never leave your device.</span>
          </p>
        </section>

        {/* Tech Stack */}
        <section className="space-y-5">
          <h2 className="text-xl font-extrabold text-slate-950 dark:text-white text-center">Under the Hood</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="studio-card p-6 rounded-2xl space-y-3 relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-violet-500 to-purple-500" />
              <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-400/30 flex items-center justify-center text-violet-700 dark:text-violet-300">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">Transformers.js &amp; ONNX</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                Runs quantized neural models (MODNet &amp; RMBG-1.4) inside browser Web Workers for crisp background cutouts with zero cloud calls.
              </p>
            </div>

            <div className="studio-card p-6 rounded-2xl space-y-3 relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-emerald-500 to-teal-500" />
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 flex items-center justify-center text-emerald-700 dark:text-emerald-300">
                <Terminal className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">WebAssembly (WASM)</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                Executes high-speed multi-language OCR (via Tesseract.js) and native browser codecs locally without server queues.
              </p>
            </div>

            <div className="studio-card p-6 rounded-2xl space-y-3 relative overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-sky-500 to-cyan-500" />
              <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/30 flex items-center justify-center text-sky-700 dark:text-sky-300">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">HTML5 Canvas</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                Powers binary-search 20KB/50KB/100KB compression, EXIF metadata stripping, cropping, redaction, and vector/art generators in RAM.
              </p>
            </div>
          </div>
        </section>

        {/* Verifiable Privacy */}
        <section className="studio-card p-6 sm:p-8 rounded-2xl">
          <h2 className="text-xl font-extrabold text-slate-950 dark:text-white mb-5 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>Verifiable Privacy &amp; Open Source</span>
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
            <li className="flex items-start gap-2.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
              <span><strong className="text-slate-900 dark:text-white">Zero file uploads:</strong> Open DevTools (F12) → Network to verify zero image/PDF bytes leave your device.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
              <span><strong className="text-slate-900 dark:text-white">Offline capable:</strong> Tools continue working offline after assets cache in your browser.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
              <span><strong className="text-slate-900 dark:text-white">No account walls:</strong> Zero registrations, zero watermarks, and zero per-file quotas.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
              <span>
                <strong className="text-slate-900 dark:text-white">MIT Licensed:</strong> Inspect or fork the source code on{' '}
                <a
                  href="https://github.com/dszvivek/Image-Craft"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-700 dark:text-indigo-300 underline font-bold"
                >
                  GitHub
                </a>
                .
              </span>
            </li>
          </ul>
        </section>

        {/* Quick Links */}
        <section className="space-y-4 pt-6 border-t border-slate-200/80 dark:border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-slate-950 dark:text-white">Quick Links to Core Tools</h2>
            <Link
              to="/guides"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <BookOpen className="w-3.5 h-3.5" /> Read Privacy &amp; Exam Guides
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {QUICK_LINKS.map((item) => {
              const cat = CATEGORY_THEMES[item.cat];
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`crisp-tool-card flex items-center justify-between p-4 pl-4.5 group ${cat.cardHoverBorder}`}
                >
                  <div className={`absolute left-0 inset-y-0 w-1 bg-gradient-to-b ${cat.topBar}`} />
                  <div className="min-w-0 pr-2">
                    <div className="text-xs font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 truncate">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 shrink-0" />
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
