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
    <div className={`w-full max-w-md mx-auto ${className}`}>
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-semibold text-[#161513] dark:text-[#f3f1ec]">
          {label || 'Processing...'}
        </span>
        <span className="text-sm font-semibold font-mono tabular-nums text-[#b83b14] dark:text-[#f59471]">
          {clampedProgress}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={clampedProgress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Processing progress'}
        className="w-full bg-[#ece8df] dark:bg-[#232320] border border-[#161513]/10 dark:border-[#f3f1ec]/10 rounded-full h-2.5 overflow-hidden"
      >
        <div
          className="bg-[#b83b14] dark:bg-[#e05a2b] h-full w-full rounded-full origin-left"
          style={{
            transform: `scaleX(${clampedProgress / 100})`,
            transition: 'transform 220ms var(--ease-out)',
          }}
        />
      </div>

      {subLabel && (
        <p className="text-xs text-[#635f56] dark:text-[#969288] mt-2 text-center">
          {subLabel}
        </p>
      )}

      {onCancel && (
        <div className="flex justify-center mt-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 min-h-[40px] bg-white dark:bg-[#1c1c1a] hover:bg-[#fdf2ee] dark:hover:bg-[#2b1b15] border border-[#161513]/14 dark:border-[#f3f1ec]/14 hover:border-[#f0cec2] dark:hover:border-[#593527] text-[#47443d] dark:text-[#c4c0b6] hover:text-[#a83512] dark:hover:text-[#f59471] text-xs font-semibold rounded-lg active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};
