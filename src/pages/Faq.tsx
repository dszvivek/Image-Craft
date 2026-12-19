import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, HelpCircle, Lock } from 'lucide-react';
import { SEO } from '../components/SEO';

interface FAQItem {
  q: string;
  a: string;
}

export const Faq: React.FC = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const faqs: FAQItem[] = [
    {
      q: 'How does client-side local processing work?',
      a: 'Modern browsers execute complex graphics and machine learning tasks directly via Web Workers, HTML5 Canvas, and WebAssembly. Once the page loads, every tool runs on your physical CPU or GPU, completely bypassing cloud upload servers.',
    },
    {
      q: 'Are my private files saved or monitored?',
      a: 'Never. ImagePlumber has zero file databases or upload servers. All compression, AI cutouts, PDF signing, redaction, and OCR text extraction execute strictly inside your local browser RAM.',
    },
    {
      q: 'Why does AI background removal require an initial model download?',
      a: 'The AI Background Remover runs quantized neural models (MODNet / RMBG-1.4) directly in your browser. The first time you run it, the model weights are fetched from Hugging Face CDN and cached locally in browser storage so subsequent runs work instantaneously and offline.',
    },
    {
      q: 'Is ImagePlumber truly 100% free?',
      a: 'Yes, completely free with zero sign-up walls, zero watermarks, zero daily quotas, and open-source MIT transparency.',
    },
    {
      q: 'Which browsers are supported?',
      a: 'All modern browsers including Google Chrome, Safari, Firefox, Microsoft Edge, Arc, and Brave across Desktop, iPad, and Mobile phones.',
    },
    {
      q: 'Does it work offline?',
      a: 'Yes! Once a tool loads in your browser session, its scripts are cached locally so you can disconnect your internet and keep compressing, cropping, redacting, or signing documents offline.',
    },
  ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };

  return (
    <div className="w-full py-6">
      <SEO
        title="Frequently Asked Questions"
        description="Find answers about ImagePlumber's browser-based image processing, file privacy, offline capabilities, browser support, and local machine learning models."
        keywords="ImagePlumber FAQ, image tool questions, how does browser image processing work, offline image tools, browser privacy questions"
        schema={faqSchema}
      />

      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-violet-50 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-400/30 rounded-full text-xs font-bold text-violet-700 dark:text-violet-300 uppercase tracking-widest">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Support &amp; Documentation</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            Frequently Asked Questions
          </h1>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed font-medium">
            Everything you need to know about our privacy-first local WebAssembly studio.
          </p>
        </div>

        {/* Accessible Accordion List */}
        <div className="studio-card rounded-2xl p-5 sm:p-7 mb-8 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-violet-500 via-indigo-500 to-sky-500" />
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
            {faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={index} className="py-2 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="w-full min-h-[52px] py-2.5 flex items-center justify-between text-left text-sm sm:text-base font-extrabold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition-colors"
                  >
                    <span className="pr-4">{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="pt-1 pb-3.5 animate-fade-in">
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                        {faq.a}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Privacy Promise CTA Card */}
        <div className="studio-card rounded-2xl p-6 sm:p-7 bg-gradient-to-r from-emerald-50/70 via-white to-indigo-50/70 dark:from-emerald-950/30 dark:via-[#0e1526] dark:to-indigo-950/30 flex flex-col md:flex-row items-start md:items-center gap-5 justify-between text-left">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2.5 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-400/30">
              <Lock className="w-3 h-3" /> Security Guarantee
            </div>
            <h2 className="font-extrabold text-lg text-slate-950 dark:text-white">
              Have a privacy question not listed here?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-lg leading-relaxed font-medium">
              Review our full Privacy Policy or reach out to our team directly.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0 w-full md:w-auto">
            <Link
              to="/privacy"
              className="px-5 py-2.5 min-h-[44px] inline-flex items-center justify-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-indigo-400 rounded-xl text-xs font-bold transition-all"
            >
              Privacy Policy
            </Link>
            <Link
              to="/contact"
              className="px-5 py-2.5 min-h-[44px] inline-flex items-center justify-center bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
