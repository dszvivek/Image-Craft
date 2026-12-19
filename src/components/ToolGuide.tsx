import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { HelpCircle, ChevronDown, ChevronUp, CheckCircle, BookOpen, Shuffle } from 'lucide-react';
import { GUIDE_UI_COPY, getLocalizedToolFaqs, useLocalizedRouteMeta } from '../utils/localeLoader';
import { getCategoryThemeForPathname } from '../data/toolsCatalog';
import { getLocalizedToolPath } from '../utils/i18n';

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
  const location = useLocation();
  const { locale, meta } = useLocalizedRouteMeta();
  const ui = GUIDE_UI_COPY[locale] || GUIDE_UI_COPY.en;
  const catTheme = getCategoryThemeForPathname(location.pathname, (p) => getLocalizedToolPath(p, locale));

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
    <section className="mt-12 sm:mt-16 border-t border-slate-200/80 dark:border-slate-800/90 pt-10 sm:pt-12 max-w-5xl mx-auto space-y-8 text-left">
      {/* Intro Header */}
      <div className="text-center space-y-3 px-2">
        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold uppercase tracking-widest ${catTheme.badge}`}>
          <BookOpen className="w-3.5 h-3.5" />
          <span>{ui.badge}</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {ui.howToTitlePrefix} {resolvedToolName}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed font-medium">
          {resolvedIntro}
        </p>
      </div>

      {/* Alternative Competitor Banner */}
      {!isLocalized && competitorComparison && (
        <div className={`studio-card p-5 sm:p-6 rounded-2xl bg-gradient-to-r ${catTheme.headerTint} flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between`}>
          <div className="space-y-1.5 min-w-0">
            <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${catTheme.badge}`}>
              <Shuffle className="w-3 h-3" /> Private Alternative
            </span>
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
              Looking for a private alternative to {competitorComparison.alternatives.join(', ')}?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              {competitorComparison.benefit}
            </p>
          </div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-500/15 dark:border-emerald-400/30 border border-emerald-200 rounded-full px-3 py-1.5 shrink-0 self-start sm:self-auto">
            {ui.privacyPill}
          </div>
        </div>
      )}

      {/* Steps & Features Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Step-by-Step */}
        <div className="studio-card p-5 sm:p-6 rounded-2xl space-y-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${catTheme.dot}`} />
            {ui.instructionsHeading}
          </h3>
          <div className="space-y-4">
            {resolvedSteps.map((step, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <span className={`flex items-center justify-center w-6 h-6 shrink-0 border rounded-full text-[11px] font-bold font-mono tabular-nums mt-0.5 ${catTheme.badge}`}>
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">{step.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium mt-0.5">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Core Capabilities */}
        <div className="studio-card p-5 sm:p-6 rounded-2xl space-y-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            {ui.featuresHeading}
          </h3>
          <ul className="space-y-3">
            {resolvedFeatures.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                  {feature}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Accordion FAQs */}
      {resolvedFaqs.length > 0 && (
        <div className="studio-card p-5 sm:p-6 rounded-2xl space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-1">
            <HelpCircle className={`w-4 h-4 ${catTheme.accentText}`} />
            {ui.faqHeading}
          </h3>
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
            {resolvedFaqs.map((item, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={index} className="py-1.5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="w-full min-h-[44px] flex items-center justify-between text-left text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-300 cursor-pointer transition-colors duration-150 py-2"
                  >
                    <span className="pr-4">{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="pb-3 pt-1 animate-fade-in">
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                        {item.a}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
