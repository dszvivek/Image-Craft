import React from 'react';

interface ProgressBarProps {
  progress: number; // 0 to 100
  label?: string;
  subLabel?: string;
  onCancel?: () => void;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  label,
  subLabel,
  onCancel,
  className = '',
}) => {
  const clampedProgress = Math.min(100, Math.max(0, Math.round(progress)));

  return (
    <div className={`w-full max-w-md mx-auto ${className} animate-fade-in`}>
      <div className="flex justify-between items-center mb-2.5">
        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {label || 'Processing...'}
        </span>
        <span className="text-sm font-extrabold font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
          {clampedProgress}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={clampedProgress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Processing progress'}
        className="w-full bg-slate-200/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-full h-3.5 overflow-hidden p-0.5"
      >
        <div
          className="bg-gradient-to-r from-violet-600 via-indigo-500 to-cyan-500 h-full rounded-full transition-all duration-300 ease-out shadow-xs"
          style={{ width: `${clampedProgress}%` }}
        />
      </div>

      {subLabel && (
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 text-center font-medium">
          {subLabel}
        </p>
      )}

      {onCancel && (
        <div className="flex justify-center mt-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 min-h-[40px] bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 border border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-800 text-slate-700 dark:text-slate-200 hover:text-rose-600 dark:hover:text-rose-400 text-xs font-bold rounded-full transition-all shadow-xs cursor-pointer"
          >
            Cancel Process
          </button>
        </div>
      )}
    </div>
  );
};
