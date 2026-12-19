import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import { SEO } from '../components/SEO';
import { GUIDES } from '../data/guides';

export const GuidesIndex: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto py-4 sm:py-6">
      <SEO
        title="Privacy-First Image & PDF Guides | ImagePlumber"
        description="Practical step-by-step guides for compressing photos to 20KB–50KB for exam forms, signing PDFs offline, stripping GPS EXIF data, and local browser AI tools."
      />

      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold uppercase tracking-widest mb-3.5">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Privacy-First Guides &amp; Playbooks</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight mb-3">
          Practical Guides for Private Image &amp; PDF Workflows
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
          Step-by-step specifications, portal photo size charts, and privacy walkthroughs for getting documents and images ready without uploading personal files to the cloud.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {GUIDES.map((guide, i) => {
          const topBar =
            i % 3 === 0
              ? 'from-sky-500 to-cyan-500'
              : i % 3 === 1
              ? 'from-emerald-500 to-teal-500'
              : 'from-violet-500 to-indigo-500';
          return (
            <article
              key={guide.slug}
              className="crisp-tool-card flex flex-col justify-between p-6 hover:border-indigo-300 dark:hover:border-indigo-500/50"
            >
              <div className={`absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r ${topBar}`} />
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-400/30">
                    {guide.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    {guide.readTime}
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-slate-950 dark:text-white leading-snug mb-2">
                  <Link
                    to={`/guides/${guide.slug}`}
                    className="hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors"
                  >
                    {guide.title}
                  </Link>
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                  {guide.metaDescription}
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  Zero Cloud Uploads
                </span>
                <Link
                  to={`/guides/${guide.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline py-1"
                >
                  Read Guide <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
