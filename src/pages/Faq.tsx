import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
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
        <div className="mb-10 max-w-2xl space-y-2.5">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#161513] dark:text-[#f3f1ec]">
            Frequently Asked Questions
          </h1>
          <p className="text-sm md:text-base text-[#47443d] dark:text-[#b7b3a8] leading-relaxed">
            Answers about on-device processing, privacy, offline use, and file limits.
          </p>
        </div>

        {/* Accessible Accordion List */}
        <div className="studio-card rounded-xl p-5 sm:p-6 mb-8">
          <div className="divide-y divide-[#161513]/10 dark:divide-[#f3f1ec]/10">
            {faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={index} className="py-2 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="w-full min-h-[52px] py-2.5 flex items-center justify-between text-left text-sm sm:text-base font-semibold text-[#161513] dark:text-[#f3f1ec] hover:text-[#b83b14] dark:hover:text-[#f59471] cursor-pointer transition-colors"
                  >
                    <span className="pr-4">{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#b83b14] dark:text-[#f59471]' : 'text-[#787369]'
                      }`}
                    />
                  </button>

                  <div className="accordion-panel" data-open={isOpen}>
                    <div className="accordion-inner">
                      <div className="pt-1 pb-3.5">
                        <p className="text-xs sm:text-sm text-[#47443d] dark:text-[#b7b3a8] leading-relaxed max-w-[70ch]">
                          {faq.a}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Privacy Promise CTA Card */}
        <div className="studio-card rounded-xl p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center gap-5 justify-between text-left">
          <div className="space-y-1.5">
            <h2 className="font-semibold text-lg text-[#161513] dark:text-[#f3f1ec]">
              Have a privacy question not listed here?
            </h2>
            <p className="text-xs sm:text-sm text-[#47443d] dark:text-[#b7b3a8] max-w-lg leading-relaxed">
              Read the full Privacy Policy or send us a message directly.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0 w-full md:w-auto">
            <Link
              to="/privacy"
              className="px-5 py-2.5 min-h-[44px] inline-flex items-center justify-center bg-[#f6f4ef] dark:bg-[#232320] border border-[#161513]/14 dark:border-[#f3f1ec]/15 text-[#161513] dark:text-[#f3f1ec] hover:border-[#161513]/30 rounded-lg text-xs font-semibold transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              to="/contact"
              className="px-5 py-2.5 min-h-[44px] inline-flex items-center justify-center bg-[#b83b14] hover:bg-[#9e310f] dark:bg-[#d94f22] dark:hover:bg-[#e05a2b] text-white rounded-lg text-xs font-semibold transition-colors"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
