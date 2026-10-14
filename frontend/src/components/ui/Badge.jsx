import React from 'react';

export const Badge = ({
  children,
  variant = 'default',
  size = 'md',
  icon: Icon = null,
  className = '',
  ...props
}) => {
  const variants = {
    high: 'bg-rose-50 text-rose-700 border-rose-200/80',
    coral: 'bg-rose-50 text-rose-700 border-rose-200/80',
    medium: 'bg-amber-50 text-amber-700 border-amber-200/80',
    sun: 'bg-amber-50 text-amber-700 border-amber-200/80',
    low: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    mint: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    info: 'bg-blue-50 text-blue-700 border-blue-200/80',
    sky: 'bg-sky-50 text-sky-700 border-sky-200/80',
    violet: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    default: 'bg-slate-100 text-slate-700 border-slate-200/80',
    ink: 'bg-slate-900 text-white border-transparent',
  };

  const sizes = {
    sm: 'text-[11px] font-semibold px-2 py-0.5 gap-1',
    md: 'text-xs font-medium px-2.5 py-1 gap-1.5',
    lg: 'text-sm font-semibold px-3 py-1.5 gap-2',
  };

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border tracking-normal select-none ${variants[variant] || variants.default} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {Icon && <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
};
