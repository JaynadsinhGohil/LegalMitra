import React from 'react';
import { ShieldAlert, Info } from 'lucide-react';

/**
 * Consistent legal advice disclaimer component used across Results, Chat, and Export surfaces.
 * 
 * Props:
 * - variant: 'banner' (default, detailed card) | 'compact' (inline footer or sidebar note)
 * - className: optional additional CSS classes
 */
export const LegalDisclaimer = ({ variant = 'banner', className = '' }) => {
  if (variant === 'compact') {
    return (
      <div className={`flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-medium ${className}`}>
        <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span>
          LegalMitra is an AI assistant for educational comprehension only and does not provide legal advice. Consult a licensed attorney for legal counsel.
        </span>
      </div>
    );
  }

  return (
    <div
      role="note"
      aria-label="Legal Disclaimer"
      className={`bg-slate-50/90 border border-slate-200/80 rounded-2xl p-4 sm:p-5 text-slate-600 text-xs shadow-2xs ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/60 flex items-center justify-center shrink-0 mt-0.5">
          <ShieldAlert className="w-4 h-4" />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
              Legal Disclaimer & Notice
            </h4>
            <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-200/60 text-slate-700">
              Informational Only
            </span>
          </div>
          <p className="text-slate-600 leading-relaxed text-[11px] sm:text-xs">
            LegalMitra is an automated artificial intelligence tool designed strictly for document comprehension and educational review. 
            It is <strong>not a law firm</strong>, does not provide legal advice or legal representation, and does not create an attorney-client relationship. 
            Document interpretations and legal requirements vary by state and jurisdiction. For high-liability disputes, contracts, or statutory deadlines, 
            always consult a licensed attorney.
          </p>
        </div>
      </div>
    </div>
  );
};
