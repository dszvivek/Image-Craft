import React from 'react';

export const PageLoader: React.FC = () => (
  <div className="w-full min-h-[75dvh] animate-pulse py-6" aria-busy="true" aria-label="Loading tool">
    <div className="text-center mb-8 space-y-3">
      <div className="h-6 w-36 bg-slate-200/80 dark:bg-slate-800 rounded-full mx-auto" />
      <div className="h-10 w-72 max-w-[85%] bg-slate-200/80 dark:bg-slate-800 rounded-xl mx-auto" />
      <div className="h-4 w-80 max-w-[90%] bg-slate-200/70 dark:bg-slate-800/80 rounded-lg mx-auto" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 max-w-5xl mx-auto">
      <div className="md:col-span-7">
        <div className="h-72 bg-white/80 dark:bg-slate-900/70 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800" />
      </div>
      <div className="md:col-span-5">
        <div className="h-72 bg-white/80 dark:bg-slate-900/70 rounded-2xl border border-slate-200/70 dark:border-slate-800" />
      </div>
    </div>
  </div>
);
