import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import { SEO } from '../components/SEO';
import { GUIDES } from '../data/guides';

export const GuidesIndex: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto py-4 sm:py-6">
      <SEO
        title="Privacy-First Image & PDF Guides | ImagePlumber"
        description="Practical step-by-step guides for compressing photos to 20KB–50KB for exam forms, signing PDFs offline, stripping GPS EXIF data, and local browser AI tools."
      />

      <div className="max-w-2xl mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-[#161513] dark:text-[#f3f1ec] tracking-tight mb-3">
          Practical guides for private image &amp; PDF workflows
        </h1>
        <p className="text-sm text-[#47443d] dark:text-[#b7b3a8] leading-relaxed">
          Portal photo size charts, offline PDF signing walkthroughs, and EXIF scrubbing instructions for working without cloud uploads.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {GUIDES.map((guide) => {
          return (
            <article
              key={guide.slug}
              className="crisp-tool-card flex flex-col justify-between p-6 hover:border-[#b83b14]/45 dark:hover:border-[#e05a2b]/50"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-md bg-[#f6f4ef] dark:bg-[#232320] text-[#47443d] dark:text-[#c4c0b6] border border-[#161513]/10 dark:border-[#f3f1ec]/10">
                    {guide.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[#635f56] dark:text-[#969288]">
                    <Clock className="w-3.5 h-3.5" />
                    {guide.readTime}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-[#161513] dark:text-[#f3f1ec] leading-snug mb-2">
                  <Link
                    to={`/guides/${guide.slug}`}
                    className="hover:text-[#b83b14] dark:hover:text-[#f59471] transition-colors"
                  >
                    {guide.title}
                  </Link>
                </h2>
                <p className="text-xs sm:text-sm text-[#47443d] dark:text-[#b7b3a8] leading-relaxed mb-5">
                  {guide.metaDescription}
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-[#161513]/8 dark:border-[#f3f1ec]/8">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0f5e4b] dark:text-[#63c7ad]">
                  <ShieldCheck className="w-4 h-4" />
                  Zero cloud uploads
                </span>
                <Link
                  to={`/guides/${guide.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#b83b14] dark:text-[#f59471] hover:underline py-1"
                >
                  Read guide <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
