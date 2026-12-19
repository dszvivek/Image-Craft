import React from 'react';
import { Lock, ShieldCheck, CheckCircle } from 'lucide-react';
import { SEO } from '../components/SEO';

export const Privacy: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <SEO
        title="Privacy Policy - Zero File Uploads"
        description="Read ImagePlumber's privacy policy. Your images and PDFs are processed strictly in your browser RAM and never uploaded to any server."
        keywords="privacy policy, zero uploads, GDPR compliant, CCPA compliant, private image editor, image privacy"
      />

      <div className="text-center mb-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 rounded-full text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-3.5 tracking-wide">
          <Lock className="w-3.5 h-3.5" />
          <span>GDPR &amp; CCPA Friendly · Zero File Uploads</span>
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white mb-3 tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed font-medium">
          How we enforce privacy at the browser architecture level — your files never leave your device memory.
        </p>
      </div>

      <div className="studio-card p-6 sm:p-8 rounded-2xl space-y-8 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500" />

        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>1. Core Local-Only File Policy</span>
          </h2>
          <p className="font-medium">
            Our core architectural promise is simple:{' '}
            <strong className="text-slate-900 dark:text-white font-bold">"Your files never leave your device."</strong>
          </p>
          <p className="font-medium">
            Whenever you drop or select an image, PDF, or bank statement in any ImagePlumber tool, the file is read directly into your browser's local sandboxed memory (RAM). Processing runs locally inside Web Workers, HTML5 Canvas, and WebAssembly on your device CPU/GPU.
          </p>
          <p className="font-medium">
            We operate zero file-upload servers, zero cloud storage buckets, and zero server-side processing queues for your media or documents.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0" />
            <span>2. Local AI Models &amp; Cache</span>
          </h2>
          <p className="font-medium">
            Machine learning weights used for local AI Background Removal (MODNet / RMBG-1.4) and local OCR (Tesseract.js) are fetched directly to your browser and cached in your browser's local storage. Inference runs inside your device's ONNX / WebAssembly runtime — zero image pixels are ever transmitted externally.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
            <span>3. Site Analytics &amp; Advertising Disclosure</span>
          </h2>
          <p className="font-medium">
            To keep all 30 tools 100% free without subscriptions, ImagePlumber loads standard aggregated page-view analytics (Google Analytics) and optional non-intrusive ad scripts (Google AdSense) on web pages.
          </p>
          <p className="font-medium">
            No uploaded images, PDF contents, extracted text, EXIF metadata, or processed outputs are ever accessible to or shared with analytics or advertising scripts.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>4. Verify It Yourself in DevTools</span>
          </h2>
          <p className="font-medium">You can verify zero file transmission in 10 seconds:</p>
          <ol className="list-decimal pl-5 space-y-2 text-slate-700 dark:text-slate-300 font-mono text-xs bg-slate-50 dark:bg-slate-900/80 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <li>
              Press <strong className="text-slate-950 dark:text-white">F12</strong> or right-click →{' '}
              <strong className="text-slate-950 dark:text-white">Inspect</strong> to open Browser DevTools.
            </li>
            <li>
              Open the <strong className="text-slate-950 dark:text-white">Network</strong> tab and clear logs.
            </li>
            <li>Drop any sensitive image or PDF into a tool and run the conversion.</li>
            <li>Observe that zero bytes of your file are transmitted over the network.</li>
          </ol>
        </section>

        <div className="p-4 sm:p-5 bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/90 dark:border-emerald-400/25 rounded-2xl flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">Open-Source Auditability</p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-medium">
              Inspect our complete client-side pipeline anytime on our{' '}
              <a
                href="https://github.com/dszvivek/Image-Craft"
                target="_blank"
                rel="noreferrer"
                className="text-indigo-700 dark:text-indigo-300 hover:underline font-bold"
              >
                GitHub repository
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
