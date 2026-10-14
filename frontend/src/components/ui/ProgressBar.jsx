import React from 'react';

export const ProgressBar = ({
  progress = 0,
  variant = 'violet',
  showLabel = true,
  height = 'md',
  className = '',
}) => {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  const variants = {
    violet: 'bg-gradient-to-r from-blue-600 to-indigo-600',
    mint: 'bg-emerald-500',
    coral: 'bg-rose-500',
    sun: 'bg-amber-500',
    sky: 'bg-sky-500',
  };

  const heights = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-3.5',
  };

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center text-xs font-medium text-slate-600">
          <span>Processing document...</span>
          <span className="font-semibold text-slate-800">{Math.round(clampedProgress)}%</span>
        </div>
      )}
      <div className={`w-full bg-slate-100 rounded-full overflow-hidden ${heights[height] || heights.md}`}>
        <div
          className={`${heights[height] || heights.md} ${variants[variant] || variants.violet} transition-all duration-300 ease-out rounded-full`}
          style={{ width: `${clampedProgress}%` }}
          role="progressbar"
          aria-valuenow={clampedProgress}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
};
