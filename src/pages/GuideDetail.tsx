import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle, Clock, ShieldCheck, ChevronDown, ChevronUp, Sparkles, Home, ChevronRight } from 'lucide-react';
import { SEO } from '../components/SEO';
import { GUIDES, GUIDES_BY_SLUG } from '../data/guides';
import { NotFound } from './NotFound';

interface GuideDetailProps {
  slug: string;
}

export const GuideDetail: React.FC<GuideDetailProps> = ({ slug }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const guide = GUIDES_BY_SLUG[slug];

  if (!guide) {
    return <NotFound />;
  }

  const relatedGuides = GUIDES.filter((g) => g.slug !== guide.slug).slice(0, 3);

  const articleSchema = {
    '@type': 'TechArticle',
    headline: guide.title,
    description: guide.metaDescription,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    author: { '@id': 'https://imageplumber.com/#organization' },
    publisher: { '@id': 'https://imageplumber.com/#organization' },
    mainEntityOfPage: `https://imageplumber.com/guides/${guide.slug}`,
    image: 'https://imageplumber.com/og-image.png',
  };

  return (
    <article className="max-w-4xl mx-auto px-4 py-8 sm:py-10 text-left">
      <SEO
        title={guide.metaTitle}
        description={guide.metaDescription}
        canonicalUrl={`https://imageplumber.com/guides/${guide.slug}`}
        schema={articleSchema}
        faqs={guide.faqs}
      />

      {/* Breadcrumb Back Link (Consistent with Studio Breadcrumb) */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-6 pb-3 border-b border-slate-200/70 dark:border-slate-800/80">
        <Link to="/" className="inline-flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600" />
        <Link to="/guides" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Guides</Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600" />
        <span className="text-slate-900 dark:text-white font-bold truncate">{guide.category}</span>
      </nav>

      {/* Header */}
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-2.5 mb-3">
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-[#ece8df] dark:bg-[#232320] text-[#47443d] dark:text-[#c4c0b6] border border-[#161513]/10 dark:border-[#f3f1ec]/10">
            {guide.category}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-[#635f56] dark:text-[#969288]">
            <Clock className="w-3.5 h-3.5" /> {guide.readTime}
          </span>
          <span className="text-xs text-[#635f56] dark:text-[#969288]">Updated {guide.dateModified}</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-bold text-[#161513] dark:text-[#f3f1ec] tracking-tight leading-tight mb-4">
          {guide.title}
        </h1>

        {/* Direct-Answer GEO Lead (full hairline border, no side-tab stripe) */}
        <div className="p-4 sm:p-5 rounded-xl bg-[#fdf2ee]/70 dark:bg-[#2b1b15]/60 border border-[#f0cec2] dark:border-[#593527] text-sm text-[#161513] dark:text-[#f3f1ec] leading-relaxed mb-5">
          <strong className="font-semibold text-[#a83512] dark:text-[#f59471]">Quick Answer: </strong>
          {guide.directAnswer}
        </div>

        <p className="text-sm sm:text-base text-[#47443d] dark:text-[#b7b3a8] leading-relaxed">
          {guide.intro}
        </p>
      </header>

      {/* Primary Tool Launch Cards */}
      <section aria-label="Recommended Tools" className="mb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {guide.primaryCtas.map((cta) => (
            <Link
              key={cta.path}
              to={cta.path}
              className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-200/80 dark:border-indigo-900/60 hover:border-indigo-500 shadow-xs hover:shadow-md transition-all group"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-sm font-extrabold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span className="truncate">{cta.label}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{cta.description}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-indigo-500 shrink-0" />
            </Link>
          ))}
        </div>
      </section>

      {/* Comparison / Specification Table */}
      <section className="mb-10">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-50 mb-3">
          {guide.table.caption}
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800">
                {guide.table.headers.map((h) => (
                  <th key={h} className="px-4 py-3 font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {guide.table.rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-4 py-3 ${cIdx === 0 ? 'font-bold text-slate-900 dark:text-slate-100' : 'text-slate-600 dark:text-slate-300'}`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Step-by-Step Instructions */}
      <section className="mb-10">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-50 mb-4">
          Step-by-Step Walkthrough
        </h2>
        <ol className="space-y-4">
          {guide.steps.map((step, idx) => (
            <li
              key={idx}
              className="flex items-start gap-4 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800"
            >
              <span className="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Best Practices / Pro Tips */}
      <section className="mb-10 p-5 sm:p-6 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-slate-50 flex items-center gap-2 mb-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          Privacy &amp; Quality Best Practices
        </h2>
        <ul className="space-y-2.5">
          {guide.proTips.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQs */}
      <section className="mb-12">
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-50 mb-4">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 px-5">
          {guide.faqs.map((item, idx) => (
            <div key={idx} className="py-4">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                aria-expanded={openFaq === idx}
                className="w-full flex items-center justify-between text-left text-sm font-bold text-slate-900 dark:text-slate-100 cursor-pointer"
              >
                <span className="pr-4">{item.q}</span>
                {openFaq === idx ? (
                  <ChevronUp className="w-4 h-4 text-indigo-600 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>
              {openFaq === idx && (
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Related Guides */}
      <footer className="border-t border-slate-200 dark:border-slate-800 pt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">More Privacy Guides</h2>
          <Link to="/guides" className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" /> All Guides
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {relatedGuides.map((rg) => (
            <Link
              key={rg.slug}
              to={`/guides/${rg.slug}`}
              className="p-4 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
                {rg.category}
              </div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-snug">
                {rg.title}
              </div>
            </Link>
          ))}
        </div>
      </footer>
    </article>
  );
};
