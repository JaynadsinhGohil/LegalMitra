import React from 'react';

export const DocumentInfoSection = ({ document }) => {
  const fields = [
    { label: 'File Name', value: document.title, icon: 'badge' },
    { label: 'Document Type', value: document.documentType, icon: 'gavel' },
    { label: 'Uploaded Date', value: document.uploadedAt, icon: 'calendar_today' },
    { label: 'File Size', value: document.fileSize, icon: 'hard_drive' },
    { label: 'Pages', value: document.pages, icon: 'menu_book' },
    { label: 'Language', value: document.language, icon: 'language' },
    { label: 'Processing Status', value: document.statusLabel, icon: 'verified' },
  ];

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <span className="material-symbols-outlined text-blue-600">info</span>
          Document Information
        </h2>
        <span className="text-xs bg-slate-100 text-slate-600 font-semibold px-2.5 py-1 rounded-full">
          File Metadata
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {fields.map((field) => (
          <div key={field.label} className="bg-slate-50 border border-slate-100 rounded-xl p-3.5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-base">{field.icon}</span>
            </div>
            <div className="overflow-hidden">
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{field.label}</p>
              <p className="text-sm font-bold text-slate-800 truncate">{field.value}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
