import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import { SEO } from '../components/SEO';
import { GUIDES } from '../data/guides';

export const GuidesIndex: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
      <SEO
        title="Privacy-First Image & PDF Guides | ImagePlumber"
        description="Practical step-by-step guides for compressing photos to 20KB–50KB for exam forms, signing PDFs offline, stripping GPS EXIF data, and local browser AI tools."
      />

      <div className="text-center max-w-2xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-widest mb-4">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Privacy-First Guides &amp; Playbooks</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight mb-3">
          Practical Guides for Private Browser Image &amp; PDF Workflows
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Step-by-step specifications, portal photo size charts, and privacy walkthroughs for getting documents and images ready without uploading personal files to the cloud.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {GUIDES.map((guide) => (
          <article
            key={guide.slug}
            className="flex flex-col justify-between p-6 rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 shadow-xs hover:shadow-md transition-all"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900">
                  {guide.category}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                  <Clock className="w-3 h-3" />
                  {guide.readTime}
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-slate-50 leading-snug mb-2">
                <Link
                  to={`/guides/${guide.slug}`}
                  className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  {guide.title}
                </Link>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-5">
                {guide.metaDescription}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                Zero Cloud Uploads
              </span>
              <Link
                to={`/guides/${guide.slug}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Read Guide <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
