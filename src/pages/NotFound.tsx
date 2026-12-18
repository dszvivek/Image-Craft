import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowRight, Search } from 'lucide-react';

const POPULAR_TOOLS = [
  { name: 'Image Compressor', path: '/image-compressor' },
  { name: 'AI Background Remover', path: '/background-remover' },
  { name: 'Batch Image & PDF Converter', path: '/batch-converter' },
  { name: 'OCR Text Extractor', path: '/ocr-text-extractor' },
  { name: 'Electronic PDF Signer', path: '/sign-pdf' },
  { name: 'Interactive Image Cropper', path: '/crop-image' },
];

export const NotFound: React.FC = () => {
  useEffect(() => {
    document.title = 'Page Not Found (404) | ImagePlumber';
    let robots = document.querySelector('meta[name="robots"]');
    const prevContent = robots?.getAttribute('content') || null;
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex, follow');

    return () => {
      if (robots && prevContent) {
        robots.setAttribute('content', prevContent);
      }
    };
  }, []);

  return (
    <div className="max-w-3xl mx-auto py-16 px-4 text-center">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-widest mb-4">
        <Search className="w-3.5 h-3.5" />
        <span>404 — Not Found</span>
      </div>
      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight mb-3">
        This page could not be found
      </h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto mb-8 leading-relaxed">
        The tool or URL you requested does not exist or has moved. Choose one of our free, 100% private browser tools below or return to the homepage.
      </p>

      <div className="mb-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-md shadow-indigo-600/20 transition-all"
        >
          <Home className="w-4 h-4" />
          <span>Back to ImagePlumber Home</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-left">
        {POPULAR_TOOLS.map((tool) => (
          <Link
            key={tool.path}
            to={tool.path}
            className="flex items-center justify-between p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all group"
          >
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
              {tool.name}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  );
};
