import React from 'react';

export const Skeleton = ({
  className = '',
  variant = 'rectangular',
  width,
  height,
}) => {
  const variants = {
    circular: 'rounded-full',
    rectangular: 'rounded-xl',
    text: 'rounded-md h-4',
  };

  return (
    <div
      className={`animate-pulse bg-slate-200/70 ${variants[variant] || variants.rectangular} ${className}`}
      style={{
        width: width || undefined,
        height: height || undefined,
      }}
    />
  );
};
