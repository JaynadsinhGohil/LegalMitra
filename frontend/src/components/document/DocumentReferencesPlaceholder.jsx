import React from 'react';

export const DocumentReferencesPlaceholder = () => {
  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-base">find_in_page</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Document References</h2>
            <p className="text-xs text-slate-400">Future RAG chunk & source page citation mapping area</p>
          </div>
        </div>
        <span className="text-xs bg-slate-100 text-slate-600 font-semibold px-2.5 py-1 rounded-full">
          Citations Container
        </span>
      </div>

      <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-5 space-y-4">
        {/* Placeholder notice */}
        <p className="text-xs font-semibold text-slate-600">
          "Document references will appear after RAG processing."
        </p>

        {/* Structure layout for future Page Number, Clause Number, Relevant Text */}
        <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
          <div className="bg-slate-100/70 px-4 py-2 text-[11px] font-bold text-slate-500 flex justify-between border-b border-slate-200">
            <span>Expected RAG Citation Fields:</span>
            <span>Schema Ready</span>
          </div>
          <div className="p-3 text-xs space-y-2 text-slate-500">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <span className="font-semibold text-slate-700">Page Number:</span>
              <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px]">Page # (Pending)</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <span className="font-semibold text-slate-700">Clause Number:</span>
              <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px]">Clause # (Pending)</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-slate-700">Relevant Text:</span>
              <p className="text-[11px] text-slate-400 italic bg-slate-50 p-2 rounded border border-slate-100">
                Extracted verbatim source text snippet will appear here...
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
