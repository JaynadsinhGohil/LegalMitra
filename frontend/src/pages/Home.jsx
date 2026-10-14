import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Sparkles, 
  UploadCloud, 
  ShieldCheck, 
  MessageSquare, 
  Languages, 
  ArrowRight, 
  CheckCircle2, 
  Lock,
  Layers,
  Search
} from 'lucide-react';

export const Home = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <div className="bg-[#F8FAFC] text-slate-800 min-h-screen">

      {/* ─── HERO SECTION ─── */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
        {/* Ambient background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.15),rgba(255,255,255,0))] pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-7">
          
          <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-200/60 text-indigo-700 text-xs font-semibold px-4 py-1.5 rounded-full shadow-2xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Legal Document Intelligence · Free for Citizens & SMBs</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 leading-[1.1] tracking-tight">
            Understand Any Legal Document <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700">
              in Seconds, Not Hours
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed font-normal">
            LegalMitra translates complex legal language into plain, actionable explanations. Upload contracts, rental agreements, or property notices to instantly identify risks, deadlines, and chat with your document in your native language.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => navigate(user ? '/upload' : '/signup')}
              className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-sm rounded-xl shadow-xs hover:shadow transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>{user ? 'Upload Document Now' : 'Start Analyzing Free'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {user && (
              <Link 
                to="/dashboard" 
                className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm rounded-xl border border-slate-200/90 shadow-2xs transition-all flex items-center justify-center gap-2"
              >
                <span>Go to Document Vault</span>
              </Link>
            )}
          </div>

          {/* Trust points */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 font-medium">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>No Legal Background Required</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-indigo-500" />
              <span>Private & 256-Bit Encrypted</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Languages className="w-4 h-4 text-blue-500" />
              <span>Hindi, Gujarati & Marathi Support</span>
            </div>
          </div>

        </div>
      </section>

      {/* ─── PROCESS / HOW IT WORKS ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center mb-12 space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Step-by-Step Clarity</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">How LegalMitra Works</h2>
          <p className="text-slate-500 text-sm max-w-lg mx-auto">From upload to complete legal clarity in four automated steps.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: UploadCloud, num: '01', title: 'Upload Document', desc: 'Drag & drop any contract, lease, or tax notice in PDF, JPG, or PNG.', color: 'blue' },
            { icon: Search, num: '02', title: 'Automated Extraction', desc: 'Our AI scans all paragraphs, sections, and fine print, including scans.', color: 'indigo' },
            { icon: Layers, num: '03', title: 'Risk & Clause Analysis', desc: 'Hidden penalty clauses, payment dates, and traps are flagged clearly.', color: 'violet' },
            { icon: MessageSquare, num: '04', title: 'Plain-English Q&A', desc: 'Ask specific questions and get citations straight from the document.', color: 'emerald' },
          ].map((s) => (
            <div key={s.num} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs hover:shadow-md hover:border-slate-300 transition-all space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-2xs">
                  <s.icon className="w-5 h-5 stroke-[1.8]" />
                </div>
                <span className="text-xs font-mono font-bold text-slate-300">{s.num}</span>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base mb-1">{s.title}</h3>
                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── VALUE HIGHLIGHTS ─── */}
      <section className="bg-white border-y border-slate-200/70 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Core Capabilities</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Designed for Peace of Mind</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-2xl p-7 shadow-2xs hover:shadow-sm transition-all space-y-3">
              <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Severity-Coded Risk Alerts</h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Never miss an early termination penalty, automatic price escalation, or liability waiver. Clauses are categorized into High, Medium, and Low risk.
              </p>
            </div>

            <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-2xl p-7 shadow-2xs hover:shadow-sm transition-all space-y-3">
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Interactive Document Chat</h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Chat naturally with your legal papers. Ask "What is the penalty for late rent?" or "When is the tax appeal deadline?" and receive exact clause citations.
              </p>
            </div>

            <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-2xl p-7 shadow-2xs hover:shadow-sm transition-all space-y-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Languages className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Multilingual Accessibility</h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                English legal contracts can be explained in Hindi, Gujarati, or Marathi. Ensuring every citizen understands their legal commitments.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── BOTTOM CTA ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 rounded-3xl p-8 sm:p-12 text-center text-white space-y-5 shadow-sm relative overflow-hidden">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
            Stop Signing Documents You Don't Understand
          </h2>
          <p className="text-blue-100 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
            Protect yourself from hidden fees, unfair liabilities, and missed deadlines. Free to get started.
          </p>
          <div className="pt-2">
            <button
              onClick={() => navigate(user ? '/upload' : '/signup')}
              className="px-8 py-3.5 bg-white text-indigo-700 font-bold text-xs sm:text-sm rounded-xl hover:bg-blue-50 transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              {user ? 'Upload Document Now' : 'Create Free Account in Seconds'}
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};
