import React from 'react';

export const PageLoader: React.FC = () => (
  <div className="w-full min-h-[82vh] animate-pulse" aria-busy="true" aria-label="Loading tool">
    {/* Header skeleton */}
    <div className="text-center mb-8 space-y-3">
      <div className="h-5 w-24 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto" />
      <div className="h-10 w-72 bg-slate-200 dark:bg-slate-800 rounded-xl mx-auto" />
      <div className="h-4 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg mx-auto" />
    </div>
    {/* Content skeleton matching full workspace height to prevent footer CLS */}
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 max-w-5xl mx-auto">
      <div className="md:col-span-7 space-y-3">
        <div className="h-64 bg-slate-100 dark:bg-slate-900 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800" />
      </div>
      <div className="md:col-span-5 space-y-3">
        <div className="h-64 bg-slate-100 dark:bg-slate-900 rounded-2xl" />
      </div>
    </div>
  </div>
);
