import React from 'react';

export const OverviewSection = ({ document }) => {
  const cards = [
    { label: 'Document Type', value: document.documentType, icon: 'description', color: 'blue' },
    { label: 'Pages', value: document.pages, icon: 'auto_stories', color: 'indigo' },
    { label: 'Language', value: document.language, icon: 'translate', color: 'emerald' },
    { label: 'Status', value: document.statusLabel, icon: 'check_circle', color: 'teal' },
  ];

  return (
    <section id="overview" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="material-symbols-outlined text-blue-600">grid_view</span>
          Document Overview
        </h2>
        <span className="text-xs text-slate-400 font-medium">Quick Summary Snapshot</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-4 space-y-2 hover:border-slate-300 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{card.label}</span>
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <span className="material-symbols-outlined text-base">{card.icon}</span>
              </div>
            </div>
            <p className="text-lg font-extrabold text-slate-900">{card.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
