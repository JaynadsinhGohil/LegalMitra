import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export const Home = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <div className="bg-white text-slate-800 pt-16 min-h-screen">

      {/* ─── HERO ─── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-50 border-b border-slate-100">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/binding-dark.png')] opacity-[0.03]" />
        <div className="relative max-w-6xl mx-auto px-6 py-20 md:py-28 text-center space-y-7">
          <div className="inline-flex items-center gap-2 bg-blue-100 border border-blue-200 text-blue-700 text-xs font-semibold px-4 py-1.5 rounded-full">
            <span className="material-symbols-outlined text-sm" style={{fontVariationSettings:"'FILL' 1"}}>auto_awesome</span>
            RAG-Powered Legal Intelligence · Free for Citizens
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 leading-tight tracking-tight">
            Understand Any Legal<br />
            <span className="text-blue-600">Notice in Seconds</span>
          </h1>
          <p className="max-w-2xl mx-auto text-slate-500 text-lg leading-relaxed">
            LegalMitra uses advanced AI to translate complex legal language into plain, simple words. Upload your contract, lease, or property notice — get an instant summary, risk alerts, and a personal AI that answers your questions directly from the document.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={() => navigate(user ? '/upload' : '/signup')}
              className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all text-base flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined">upload_file</span>
              {user ? 'Upload a Document' : 'Get Started Free'}
            </button>
            {user && (
              <Link to="/dashboard" className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold rounded-xl transition-all text-base flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-blue-600">grid_view</span>
                My Document Vault
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="max-w-6xl mx-auto px-6 py-16 md:py-20">
        <div className="text-center mb-12 space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Simple 4-Step Process</p>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">How LegalMitra Works</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: 'upload_file', num: '1', title: 'Upload Your Document', desc: 'Drag and drop your PDF contract, notice, or rental agreement.', color: 'blue' },
            { icon: 'text_fields', num: '2', title: 'OCR & Text Extraction', desc: 'Our AI reads and extracts all text including from scanned documents.', color: 'indigo' },
            { icon: 'database', num: '3', title: 'RAG Vector Indexing', desc: 'Document is chunked and stored in a vector database for instant retrieval.', color: 'violet' },
            { icon: 'forum', num: '4', title: 'Summary + AI Chat', desc: 'Get plain-language risks, summaries, and chat with your document.', color: 'emerald' },
          ].map((s) => (
            <div key={s.num} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow space-y-4 relative overflow-hidden">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center bg-${s.color}-50 text-${s.color}-600`}>
                <span className="material-symbols-outlined text-xl">{s.icon}</span>
              </div>
              <div className="absolute top-4 right-5 text-5xl font-black text-slate-50">{s.num}</div>
              <div>
                <h3 className="font-bold text-slate-900 text-base mb-1">{s.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section className="bg-slate-50 border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-16 md:py-20">
          <div className="text-center mb-12 space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">Key Features</p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900">Built for Every Citizen</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: 'shield', color: 'rose', title: 'Risk Detection', desc: 'Hidden penalty clauses, eviction rules, and financial risks are flagged clearly in red with plain descriptions.' },
              { icon: 'forum', color: 'blue', title: 'Chat with Document', desc: 'Ask questions in plain language like "What if I pay late?" and get answers cited directly from your contract.' },
              { icon: 'translate', color: 'emerald', title: 'Multilingual Support', desc: 'Receive summaries in Hindi, Gujarati, or Marathi — making legal clarity accessible to every rural citizen.' },
            ].map((f) => (
              <div key={f.title} className="bg-white border border-slate-100 rounded-2xl p-7 shadow-sm space-y-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-${f.color}-50 text-${f.color}-600`}>
                  <span className="material-symbols-outlined text-2xl" style={{fontVariationSettings:"'FILL' 1"}}>{f.icon}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIAL STRIP ─── */}
      <section className="max-w-4xl mx-auto px-6 py-14 text-center space-y-4">
        <p className="text-2xl font-bold text-slate-900">"Finally, I understood what my landlord made me sign."</p>
        <p className="text-slate-400 text-sm">— Raju Bhai, Farmer, Surat, Gujarat · Property Tax Notice</p>
      </section>

      {/* ─── CTA FOOTER STRIP ─── */}
      <section className="bg-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-6 py-12 text-center space-y-5">
          <h2 className="text-2xl md:text-3xl font-extrabold">Ready to Understand Your Legal Documents?</h2>
          <p className="text-blue-100 text-sm">Free. No legal knowledge required. Upload in seconds.</p>
          <button
            onClick={() => navigate(user ? '/upload' : '/signup')}
            className="px-8 py-3 bg-white text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-colors shadow-md"
          >
            {user ? 'Upload Document Now' : 'Create Free Account'}
          </button>
        </div>
      </section>

    </div>
  );
};
