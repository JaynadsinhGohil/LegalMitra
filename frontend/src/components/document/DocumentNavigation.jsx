import React from 'react';

export const DocumentNavigation = ({ activeSection, setActiveSection }) => {
  const navItems = [
    { id: 'overview', label: '1. Overview', icon: 'grid_view' },
    { id: 'summary', label: '2. Summary', icon: 'subject' },
    { id: 'key-clauses', label: '3. Key Clauses', icon: 'gavel' },
    { id: 'risk-analysis', label: '4. Risk Analysis', icon: 'warning_amber' },
    { id: 'ai-chat', label: '5. AI Chat', icon: 'forum' },
  ];

  const handleNavClick = (id) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside className="w-full lg:w-64 bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs space-y-4 shrink-0 lg:self-start lg:sticky lg:top-36">
      <div>
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-2">
          Document Navigation
        </h2>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-base">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
                {item.id === 'ai-chat' && (
                  <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-full">
                    Future
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-3 border-t border-slate-100">
        <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3 text-xs text-blue-900 space-y-1">
          <div className="flex items-center gap-1.5 text-blue-700 font-bold text-[11px]">
            <span className="material-symbols-outlined text-sm">info</span>
            AI Status Notice
          </div>
          <p className="text-[11px] text-blue-800/80 leading-relaxed">
            AI Chat will be available after document processing.
          </p>
        </div>
      </div>
    </aside>
  );
};
