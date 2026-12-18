import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, CheckCircle, BookOpen, Shuffle } from 'lucide-react';
import { GUIDE_UI_COPY, getLocalizedToolFaqs, useLocalizedRouteMeta } from '../utils/localeLoader';

export interface GuideStepItem {
  title: string;
  description: string;
}

export interface GuideFaqItem {
  q: string;
  a: string;
}

interface ToolGuideProps {
  toolName: string;
  introText: string;
  steps: GuideStepItem[];
  features: string[];
  faq: GuideFaqItem[];
  competitorComparison: {
    alternatives: string[];
    benefit: string;
  };
}

export const ToolGuide: React.FC<ToolGuideProps> = ({
  toolName,
  introText,
  steps,
  features,
  faq,
  competitorComparison,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const { locale, meta } = useLocalizedRouteMeta();
  const ui = GUIDE_UI_COPY[locale] || GUIDE_UI_COPY.en;

  // Maintain 100% prerendered-HTML <-> hydrated-React language parity on localized routes
  const isLocalized = locale !== 'en' && !!meta;
  const resolvedToolName = isLocalized && meta?.title
    ? meta.title.replace(/\s*[|—-]\s*ImagePlumber\s*$/i, '').trim()
    : toolName;
  const resolvedIntro = isLocalized && meta?.description ? meta.description : introText;
  const resolvedSteps: GuideStepItem[] =
    isLocalized && Array.isArray(meta?.howTo) && meta.howTo.length > 0
      ? meta.howTo.map((s) => ({ title: s.name, description: s.text }))
      : steps;
  const resolvedFeatures: string[] =
    isLocalized && Array.isArray(meta?.features) && meta.features.length > 0
      ? meta.features
      : features;
  const resolvedFaqs: GuideFaqItem[] =
    isLocalized
      ? getLocalizedToolFaqs(locale, resolvedToolName)
      : faq;

  return (
    <div className="mt-12 sm:mt-16 border-t border-slate-200/60 dark:border-slate-800 pt-8 sm:pt-12 max-w-4xl mx-auto space-y-8 sm:space-y-12 text-left">
      {/* Intro Header */}
      <div className="text-center space-y-3 px-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100/80 dark:border-indigo-900/30 rounded-full text-[10px] font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-widest">
          <BookOpen className="w-3.5 h-3.5" />
          <span>{ui.badge}</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100">
          {ui.howToTitlePrefix} {resolvedToolName}
        </h2>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium">
          {resolvedIntro}
        </p>
      </div>

      {/* Alternative Competitor Banner (English pages where copy is authored natively) */}
      {!isLocalized && competitorComparison && (
        <div className="premium-bento p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-indigo-50/30 to-purple-50/30 dark:from-indigo-950/20 dark:to-purple-950/20 border border-indigo-100/50 dark:border-indigo-900/30 flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center justify-between">
          <div className="space-y-1 min-w-0">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-purple-650 bg-purple-50 dark:text-purple-400 dark:bg-purple-950/30 dark:border-purple-900/30 px-2 py-0.5 rounded border border-purple-100">
              <Shuffle className="w-3 h-3" /> Alternatives Comparison
            </span>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
              Looking for a private alternative to {competitorComparison.alternatives.join(', ')}?
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              {competitorComparison.benefit}
            </p>
          </div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/30 dark:border-emerald-900/30 border border-emerald-100 rounded-full px-2.5 py-1 shrink-0 self-start sm:self-auto">
            {ui.privacyPill}
          </div>
        </div>
      )}

      {/* Steps & Features Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {/* Step-by-Step */}
        <div className="glass-card p-4 sm:p-6 rounded-2xl space-y-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <span className="w-1.5 h-3.5 bg-indigo-600 rounded-full" />
            {ui.instructionsHeading}
          </h3>
          <div className="space-y-3.5">
            {resolvedSteps.map((step, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <span className="flex items-center justify-center w-6 h-6 shrink-0 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900/60 text-indigo-600 dark:text-indigo-400 rounded-full text-[10px] font-bold font-mono mt-0.5">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold text-slate-850 dark:text-slate-200 leading-snug">{step.title}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium mt-0.5">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Core Capabilities */}
        <div className="glass-card p-4 sm:p-6 rounded-2xl space-y-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <span className="w-1.5 h-3.5 bg-indigo-600 rounded-full" />
            {ui.featuresHeading}
          </h3>
          <ul className="space-y-3">
            {resolvedFeatures.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-500" />
                <span className="text-[11px] md:text-xs font-medium text-slate-650 dark:text-slate-300 leading-relaxed">
                  {feature}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Accordion FAQs */}
      {resolvedFaqs.length > 0 && (
        <div className="glass-card p-4 sm:p-6 rounded-2xl space-y-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2 mb-2">
            <HelpCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            {ui.faqHeading}
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {resolvedFaqs.map((item, index) => (
              <div key={index} className="py-3.5 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                  aria-expanded={openFaqIndex === index}
                  className="w-full flex items-center justify-between text-left text-xs font-bold text-slate-750 dark:text-slate-200 hover:text-indigo-655 dark:hover:text-indigo-400 cursor-pointer transition-colors duration-150 py-1"
                >
                  <span className="pr-4">{item.q}</span>
                  {openFaqIndex === index ? (
                    <ChevronUp className="w-4 h-4 text-indigo-650 dark:text-indigo-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                  )}
                </button>
                <div
                  className={`transition-all duration-200 ease-in-out overflow-hidden ${
                    openFaqIndex === index ? 'max-h-96 opacity-100 pt-2 pb-1' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                    {item.a}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
