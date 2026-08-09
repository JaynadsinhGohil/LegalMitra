import React from 'react';

export const KeyClausesPlaceholder = () => {
  const exampleClauses = [
    { title: 'Payment Terms', icon: 'payments', desc: 'Schedule and acceptable payment methods (Placeholder structure)' },
    { title: 'Interest Rate', icon: 'percent', desc: 'Applicable fixed or variable interest rates (Placeholder structure)' },
    { title: 'Repayment Period', icon: 'schedule', desc: 'Tenure, installment dates, and tenure flexibility (Placeholder structure)' },
    { title: 'Penalty Conditions', icon: 'warning', desc: 'Default penalties and delayed payment charges (Placeholder structure)' },
    { title: 'Termination Conditions', icon: 'cancel', desc: 'Notice period and breach termination criteria (Placeholder structure)' },
  ];

  return (
    <section id="key-clauses" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-base">gavel</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Key Clauses</h2>
            <p className="text-xs text-slate-400">Important contractual clauses and terms</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200 self-start sm:self-auto">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          Example / Placeholder UI (Not AI-Generated)
        </span>
      </div>

      <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-xs text-slate-600 flex items-center gap-2">
        <span className="material-symbols-outlined text-amber-600 text-base shrink-0">info</span>
        <span>
          <strong>Notice:</strong> The clause cards below represent the visual structure for future AI extraction. Real clause values will be populated when the AI pipeline is connected.
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {exampleClauses.map((clause) => (
          <div
            key={clause.title}
            className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-4 space-y-2 hover:border-slate-300 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-600 text-sm">{clause.icon}</span>
                {clause.title}
              </span>
              <span className="text-[10px] bg-slate-200 text-slate-600 font-medium px-1.5 py-0.5 rounded">
                Placeholder Card
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">{clause.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
