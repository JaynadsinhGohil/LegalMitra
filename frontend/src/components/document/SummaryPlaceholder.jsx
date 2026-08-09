import React from 'react';

export const SummaryPlaceholder = () => {
  return (
    <section id="summary" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-base">subject</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Document Summary</h2>
            <p className="text-xs text-slate-400">Executive executive summary of key terms and clauses</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
          <span className="material-symbols-outlined text-xs">pending</span>
          Placeholder Section
        </span>
      </div>

      <div className="bg-gradient-to-br from-slate-50 to-blue-50/30 border border-dashed border-slate-300 rounded-xl p-8 text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-2xl">auto_awesome</span>
        </div>
        <div className="max-w-md mx-auto space-y-1">
          <h3 className="text-sm font-bold text-slate-800">RAG Summary Pipeline Pending</h3>
          <p className="text-sm font-medium text-slate-600">
            "AI Summary will appear here after document processing is implemented."
          </p>
          <p className="text-xs text-slate-400 pt-2">
            Once connected, our legal AI model will extract key commitments, timelines, financial obligations, and plain-language summaries into this panel.
          </p>
        </div>
      </div>
    </section>
  );
};
