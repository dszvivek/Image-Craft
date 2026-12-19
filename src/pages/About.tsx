import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, ShieldCheck, Zap, Lock, Info, Terminal, ArrowRight, BookOpen } from 'lucide-react';
import { SEO } from '../components/SEO';

const QUICK_LINKS = [
  { label: 'Image Compressor', path: '/image-compressor', desc: 'JPEG, PNG & WebP with quality slider' },
  { label: 'Compress to 20KB', path: '/compress-image-to-20kb', desc: 'Exact binary-search limit for signatures' },
  { label: 'Compress to 50KB', path: '/compress-image-to-50kb', desc: 'Exact limit for passport & exam photos' },
  { label: 'AI Background Remover', path: '/background-remover', desc: 'Local MODNet & RMBG-1.4 PNG cutout' },
  { label: 'Electronic PDF Signer', path: '/sign-pdf', desc: 'Sign contracts offline without uploads' },
  { label: 'Bank Statement Analyzer', path: '/bank-statement-analyzer', desc: 'Parse PDF ledgers to CSV/Excel locally' },
  { label: 'EXIF Metadata Stripper', path: '/metadata-stripper', desc: 'Inspect & wipe GPS and camera metadata' },
  { label: 'Image Redactor', path: '/redact-image', desc: 'Blur or black out faces and IDs permanently' },
  { label: 'OCR Text Extractor', path: '/ocr-text-extractor', desc: 'Local Tesseract.js multi-language scan' },
];

export const About: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <SEO
        title="About ImagePlumber — Open-Source Privacy Tools"
        description="Learn how ImagePlumber processes images and PDFs locally in your browser with WebAssembly, ONNX Runtime, and zero cloud uploads. Open-source under MIT License."
      />

      <div className="text-center mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/30 rounded-full text-xs font-semibold text-indigo-650 dark:text-indigo-400 mb-4 tracking-wide shadow-sm">
          <Info className="w-4 h-4 text-indigo-550" />
          Our Mission
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 dark:text-slate-50 mb-4">About ImagePlumber</h1>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
          30 free, open-source (MIT License) image and PDF utilities that run entirely inside your browser memory with zero file uploads.
        </p>
      </div>

      <div className="space-y-12">
        {/* Core Philosophy */}
        <section className="premium-bento p-8 rounded-3xl bg-white dark:bg-slate-900/50 space-y-4 shadow-xs border border-transparent dark:border-slate-800">
          <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
            <Lock className="w-5.5 h-5.5 text-indigo-500" />
            Why Client-Side Only?
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
            Most free online image and PDF utilities upload your files to remote servers. That exposes passport photos, handwritten signatures, NDAs, and bank statements to unnecessary server storage, logging, and third-party processing.
          </p>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
            ImagePlumber moves 100% of compression, AI background removal, OCR text extraction, PDF signing, and statement parsing directly into your browser runtime. <span className="text-indigo-600 dark:text-indigo-400 font-bold">Your files never leave your device.</span>
          </p>
        </section>

        {/* Tech Stack */}
        <section className="space-y-6">
          <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 text-center">Under the Hood</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="premium-bento p-6 rounded-3xl bg-white dark:bg-slate-900/50 border border-transparent dark:border-slate-800 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shadow-xs">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-805 dark:text-slate-200 text-sm">Transformers.js &amp; ONNX</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Runs quantized neural models (MODNet &amp; RMBG-1.4) inside browser Web Workers for crisp background cutouts with zero cloud calls.
              </p>
            </div>

            <div className="premium-bento p-6 rounded-3xl bg-white dark:bg-slate-900/50 border border-transparent dark:border-slate-800 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-xs">
                <Terminal className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-805 dark:text-slate-200 text-sm">WebAssembly (WASM)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Executes high-speed multi-language OCR (via Tesseract.js) and native browser codecs locally without server queues.
              </p>
            </div>

            <div className="premium-bento p-6 rounded-3xl bg-white dark:bg-slate-900/50 border border-transparent dark:border-slate-800 space-y-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-xs">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-805 dark:text-slate-200 text-sm">HTML5 Canvas</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Powers binary-search 20KB/50KB/100KB compression, EXIF metadata stripping, cropping, redaction, and vector/art generators in RAM.
              </p>
            </div>
          </div>
        </section>

        {/* Verifiable Privacy & Open-Source Transparency */}
        <section className="premium-bento p-8 rounded-3xl bg-white dark:bg-slate-900/50 border border-transparent dark:border-slate-800 shadow-xs">
          <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 mb-5 flex items-center gap-2">
            <ShieldCheck className="w-5.5 h-5.5 text-emerald-600" />
            Verifiable Privacy &amp; Open Source
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs md:text-sm text-slate-600 dark:text-slate-400 font-medium">
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
              <span><strong>Zero file uploads:</strong> Open DevTools (F12) → Network to verify zero image/PDF bytes leave your device.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
              <span><strong>Offline capable:</strong> Tools continue working offline after assets cache in your browser.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
              <span><strong>No account walls:</strong> Zero registrations, zero watermarks, and zero per-file quotas.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
              <span>
                <strong>MIT Licensed:</strong> Inspect or fork the source code on{' '}
                <a
                  href="https://github.com/dszvivek/Image-Craft"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 dark:text-indigo-400 underline font-semibold"
                >
                  GitHub
                </a>.
              </span>
            </li>
          </ul>
        </section>

        {/* Quick Links to Popular Tools & Guides */}
        <section className="space-y-5 pt-6 border-t border-slate-200/60 dark:border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-xl font-black text-slate-900 dark:text-slate-100">Quick Links to Core Tools</h2>
            <Link
              to="/guides"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <BookOpen className="w-3.5 h-3.5" /> Read Privacy &amp; Exam Guides
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {QUICK_LINKS.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all group"
              >
                <div className="min-w-0 pr-2">
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {item.desc}
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
