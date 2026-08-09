import React from 'react';

export const RiskAnalysisPlaceholder = () => {
  const riskLevels = [
    { label: 'Low Risk', color: 'emerald', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', icon: 'shield' },
    { label: 'Medium Risk', color: 'amber', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', icon: 'warning' },
    { label: 'High Risk', color: 'rose', bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', icon: 'dangerous' },
  ];

  return (
    <section id="risk-analysis" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
            <span className="material-symbols-outlined text-base">warning_amber</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Risk Analysis</h2>
            <p className="text-xs text-slate-400">Legal risk score breakdown and risk level categorization structure</p>
          </div>
        </div>
        <span className="text-xs bg-slate-100 text-slate-600 font-semibold px-2.5 py-1 rounded-full">
          Pipeline Offline
        </span>
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
        <p className="text-xs font-semibold text-slate-600">
          "Risk analysis will be available after the AI processing pipeline is implemented."
        </p>

        {/* Visual Structure UI showing Low, Medium, High Risk Categories without calculating scores */}
        <div className="pt-2">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Risk Classification Levels (Visual UI Structure):
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {riskLevels.map((risk) => (
              <div
                key={risk.label}
                className={`${risk.bg} ${risk.border} border rounded-xl p-3.5 flex items-center gap-3 opacity-80`}
              >
                <div className={`w-8 h-8 rounded-lg ${risk.bg} flex items-center justify-center ${risk.text}`}>
                  <span className="material-symbols-outlined text-base">{risk.icon}</span>
                </div>
                <div>
                  <p className={`text-xs font-extrabold ${risk.text}`}>{risk.label}</p>
                  <p className="text-[10px] text-slate-500">Unevaluated (Pending Pipeline)</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
