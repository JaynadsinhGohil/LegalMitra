import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  isLoading = false,
  isDisabled = false,
  iconLeft: IconLeft = null,
  iconRight: IconRight = null,
  className = '',
  type = 'button',
  onClick,
  ariaLabel,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none select-none rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 active:scale-[0.98]';

  const variants = {
    primary: 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-sm hover:shadow font-semibold',
    secondary: 'bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200/90 shadow-2xs font-semibold',
    ghost: 'bg-transparent hover:bg-slate-100/80 text-slate-600 hover:text-slate-900 font-medium',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm font-semibold',
    outline: 'bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold shadow-2xs',
    mint: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm font-semibold',
    sky: 'bg-sky-500 hover:bg-sky-600 text-white shadow-sm font-semibold',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 min-h-[36px] gap-1.5',
    md: 'text-sm px-4 py-2.5 min-h-[42px] gap-2',
    lg: 'text-base px-5 py-3 min-h-[48px] gap-2.5',
  };

  const widthStyle = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      disabled={isDisabled || isLoading}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${widthStyle} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
      ) : IconLeft ? (
        <IconLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
      ) : null}
      
      <span>{children}</span>

      {!isLoading && IconRight && (
        <IconRight className="w-4 h-4 shrink-0" aria-hidden="true" />
      )}
    </button>
  );
};
