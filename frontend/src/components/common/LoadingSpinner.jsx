import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ label = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 space-y-4 font-body">
      <div className="w-12 h-12 rounded-2xl bg-sun border-2 border-ink shadow-hard flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-ink animate-spin" />
      </div>
      <p className="text-ink font-bold text-sm bg-white border-2 border-ink px-4 py-1.5 rounded-full shadow-hard-sm">
        {label}
      </p>
    </div>
  );
};
