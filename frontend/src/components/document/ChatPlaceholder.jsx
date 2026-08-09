import React from 'react';

export const ChatPlaceholder = () => {
  return (
    <section id="ai-chat" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
            <span className="material-symbols-outlined text-base">forum</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">AI Legal Copilot</h2>
            <p className="text-xs text-slate-400">Ask questions about this document.</p>
          </div>
        </div>
        <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
          RAG Chat Interface
        </span>
      </div>

      {/* Simulated Chat Interface */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50">
        <div className="p-4 space-y-3 bg-white border-b border-slate-100 min-h-[120px] flex flex-col justify-center items-center text-center">
          <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-1">
            <span className="material-symbols-outlined text-xl">smart_toy</span>
          </div>
          <p className="text-xs font-bold text-slate-700">Interactive Legal Q&A Preview</p>
          <p className="text-xs text-slate-400 max-w-sm">
            You will be able to query specific clauses, obligations, and legal definitions in natural language.
          </p>
        </div>

        {/* Input area */}
        <div className="p-3 bg-slate-100 border-t border-slate-200 flex flex-col sm:flex-row items-center gap-2">
          <input
            type="text"
            disabled
            placeholder="Ask a question about your document..."
            className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-400 placeholder-slate-400 cursor-not-allowed focus:outline-none"
          />
          <button
            disabled
            className="w-full sm:w-auto px-5 py-2.5 bg-slate-300 text-slate-500 font-bold text-xs rounded-xl cursor-not-allowed shrink-0 flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">send</span>
            Send
          </button>
        </div>

        <div className="bg-amber-50 px-4 py-2 text-[11px] text-amber-800 border-t border-amber-100 font-semibold text-center">
          "AI Chat will be available after RAG integration."
        </div>
      </div>
    </section>
  );
};
