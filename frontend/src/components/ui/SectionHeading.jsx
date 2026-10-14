import React from 'react';

export const SectionHeading = ({
  title,
  subtitle,
  badge,
  action,
  align = 'left',
  className = '',
}) => {
  const alignment = align === 'center' ? 'text-center items-center' : 'text-left items-start';

  return (
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-3 border-b border-slate-100 ${className}`}>
      <div className={`flex flex-col ${alignment} space-y-1`}>
        {badge && (
          <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 w-fit mb-1">
            {badge}
          </span>
        )}
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-slate-500 max-w-2xl font-normal leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      {action && (
        <div className="shrink-0">
          {action}
        </div>
      )}
    </div>
  );
};
