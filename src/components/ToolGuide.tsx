import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { HelpCircle, ChevronDown, CheckCircle } from 'lucide-react';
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
    <section className="mt-14 sm:mt-16 border-t border-[#161513]/10 dark:border-[#f3f1ec]/10 pt-10 sm:pt-12 max-w-5xl mx-auto space-y-8 text-left">
      {/* Intro Header (no decorative eyebrow pill) */}
      <div className="max-w-2xl space-y-2.5">
        <h2 className="text-2xl md:text-[1.75rem] font-bold tracking-tight text-[#161513] dark:text-[#f3f1ec]">
          {ui.howToTitlePrefix} {resolvedToolName}
        </h2>
        <p className="text-sm text-[#47443d] dark:text-[#b7b3a8] leading-relaxed">
          {resolvedIntro}
        </p>
      </div>

      {/* Private Alternative Note */}
      {!isLocalized && competitorComparison && (
        <div className={`studio-card p-5 sm:p-6 rounded-xl ${catTheme.headerTint} flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between`}>
          <div className="space-y-1.5 min-w-0 max-w-2xl">
            <h3 className="font-semibold text-sm sm:text-base text-[#161513] dark:text-[#f3f1ec]">
              Private alternative to {competitorComparison.alternatives.join(', ')}
            </h3>
            <p className="text-xs sm:text-sm text-[#47443d] dark:text-[#b7b3a8] leading-relaxed">
              {competitorComparison.benefit}
            </p>
          </div>
          <div className="text-xs font-medium text-[#0f5e4b] bg-[#eef7f4] dark:text-[#63c7ad] dark:bg-[#142621] border border-[#bdded4] dark:border-[#264d43] rounded-lg px-3 py-1.5 shrink-0 self-start sm:self-auto">
            {ui.privacyPill}
          </div>
        </div>
      )}

      {/* Steps & Capabilities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="studio-card p-5 sm:p-6 rounded-xl space-y-4">
          <h3 className="text-sm font-semibold text-[#161513] dark:text-[#f3f1ec] flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${catTheme.dot}`} />
            {ui.instructionsHeading}
          </h3>
          <div className="space-y-4">
            {resolvedSteps.map((step, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <span className={`flex items-center justify-center w-6 h-6 shrink-0 border rounded-full text-xs font-semibold font-mono tabular-nums mt-0.5 ${catTheme.badge}`}>
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-semibold text-[#161513] dark:text-[#f3f1ec] leading-snug">{step.title}</h4>
                  <p className="text-xs sm:text-sm text-[#47443d] dark:text-[#b7b3a8] leading-relaxed mt-0.5">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="studio-card p-5 sm:p-6 rounded-xl space-y-4">
          <h3 className="text-sm font-semibold text-[#161513] dark:text-[#f3f1ec] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#0f766e] dark:bg-[#49b399]" />
            {ui.featuresHeading}
          </h3>
          <ul className="space-y-3">
            {resolvedFeatures.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#0f5e4b] dark:text-[#63c7ad]" />
                <span className="text-xs sm:text-sm text-[#47443d] dark:text-[#c4c0b6] leading-relaxed">
                  {feature}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Accordion FAQs */}
      {resolvedFaqs.length > 0 && (
        <div className="studio-card p-5 sm:p-6 rounded-xl space-y-3">
          <h3 className="text-sm font-semibold text-[#161513] dark:text-[#f3f1ec] flex items-center gap-2 mb-1">
            <HelpCircle className={`w-4 h-4 ${catTheme.accentText}`} />
            {ui.faqHeading}
          </h3>
          <div className="divide-y divide-[#161513]/10 dark:divide-[#f3f1ec]/10">
            {resolvedFaqs.map((item, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={index} className="py-1.5 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="w-full min-h-[44px] flex items-center justify-between text-left text-sm font-semibold text-[#161513] dark:text-[#f3f1ec] hover:text-[#b83b14] dark:hover:text-[#f59471] cursor-pointer transition-colors duration-150 py-2"
                  >
                    <span className="pr-4">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#b83b14] dark:text-[#f59471]' : 'text-[#787369]'
                      }`}
                    />
                  </button>
                  <div className="accordion-panel" data-open={isOpen}>
                    <div className="accordion-inner">
                      <div className="pb-3 pt-1">
                        <p className="text-xs sm:text-sm text-[#47443d] dark:text-[#b7b3a8] leading-relaxed max-w-[70ch]">
                          {item.a}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
