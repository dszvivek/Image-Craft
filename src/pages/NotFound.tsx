import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowRight, Search } from 'lucide-react';
import { CATEGORY_THEMES } from '../data/toolsCatalog';

const POPULAR_TOOLS = [
  { name: 'Image Compressor', path: '/image-compressor', cat: 'layout-formats' as const },
  { name: 'AI Background Remover', path: '/background-remover', cat: 'photo-editing' as const },
  { name: 'Batch Image & PDF Converter', path: '/batch-converter', cat: 'layout-formats' as const },
  { name: 'OCR Text Extractor', path: '/ocr-text-extractor', cat: 'privacy-security' as const },
  { name: 'Electronic PDF Signer', path: '/sign-pdf', cat: 'privacy-security' as const },
  { name: 'Interactive Image Cropper', path: '/crop-image', cat: 'photo-editing' as const },
];

export const NotFound: React.FC = () => {
  useEffect(() => {
    document.title = 'Page Not Found (404) | ImagePlumber';
    let robots = document.querySelector('meta[name="robots"]');
    const createdTag = !robots;
    const prevContent = robots?.getAttribute('content') || null;
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex, follow');

    return () => {
      if (robots) {
        if (createdTag) {
          robots.remove();
        } else if (prevContent) {
          robots.setAttribute('content', prevContent);
        }
      }
    };
  }, []);

  return (
    <div className="max-w-3xl mx-auto py-14 px-4 text-center">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-400/30 text-rose-700 dark:text-rose-300 text-xs font-bold uppercase tracking-widest mb-4">
        <Search className="w-3.5 h-3.5" />
        <span>404 — Not Found</span>
      </div>
      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight mb-3">
        This page could not be found
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto mb-8 leading-relaxed font-medium">
        The tool or URL you requested does not exist or has moved. Choose one of our 30 free, 100% private browser tools below or return to the homepage.
      </p>

      <div className="mb-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-600 hover:from-violet-500 hover:to-sky-500 text-white text-sm font-bold shadow-md shadow-indigo-600/25 transition-all"
        >
          <Home className="w-4 h-4" />
          <span>Back to ImagePlumber Home</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 text-left">
        {POPULAR_TOOLS.map((tool) => {
          const cat = CATEGORY_THEMES[tool.cat];
          return (
            <Link
              key={tool.path}
              to={tool.path}
              className={`crisp-tool-card flex items-center justify-between p-4 pl-4.5 min-h-[54px] group ${cat.cardHoverBorder}`}
            >
              <div className={`absolute left-0 inset-y-0 w-1 bg-gradient-to-b ${cat.topBar}`} />
              <span className="text-xs font-extrabold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 pr-2">
                {tool.name}
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 shrink-0" />
            </Link>
          );
        })}
      </div>
    </div>
  );
};
