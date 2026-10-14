import React from 'react';

export const Card = ({
  children,
  color = 'white',
  hoverEffect = false,
  shadow = 'sm',
  padding = 'md',
  className = '',
  ...props
}) => {
  const colorMap = {
    white: 'bg-white border-slate-200/80 text-slate-900',
    cream: 'bg-slate-50/80 border-slate-200/80 text-slate-900',
    'cream-dark': 'bg-slate-100/70 border-slate-200 text-slate-900',
    violet: 'bg-indigo-50/60 border-indigo-100 text-slate-900',
    coral: 'bg-rose-50/60 border-rose-100 text-slate-900',
    sun: 'bg-amber-50/60 border-amber-100 text-slate-900',
    mint: 'bg-emerald-50/60 border-emerald-100 text-slate-900',
    sky: 'bg-sky-50/60 border-sky-100 text-slate-900',
    ink: 'bg-slate-900 border-slate-800 text-white',
  };

  const shadowMap = {
    none: '',
    xs: 'shadow-2xs',
    sm: 'shadow-xs',
    hard: 'shadow-sm',
    'hard-sm': 'shadow-2xs',
    'hard-lg': 'shadow-md',
    md: 'shadow-sm',
    lg: 'shadow-md',
  };

  const paddingMap = {
    none: 'p-0',
    sm: 'p-3.5 sm:p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8',
  };

  const liftClass = hoverEffect ? 'hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300 transition-all duration-200' : 'transition-all duration-150';

  return (
    <div
      className={`border rounded-2xl ${colorMap[color] || colorMap.white} ${shadowMap[shadow] || 'shadow-xs'} ${paddingMap[padding]} ${liftClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
