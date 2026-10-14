import React from 'react';
import { Link } from 'react-router-dom';
import { 
  BrainCircuit, 
  Database, 
  Code2, 
  ArrowRight,
  GraduationCap,
  Lightbulb,
  AlertTriangle
} from 'lucide-react';

export const About = () => {
  const teamMembers = [
    { name: 'Jaynadsinh Gohil', role: 'Frontend & UI/UX Design', icon: Code2, desc: 'React 19, Tailwind CSS v4, Accessibility, and Responsive Interfaces' },
    { name: 'AI & Data Engineering', role: 'RAG Pipeline & Embeddings', icon: BrainCircuit, desc: 'LangChain, Vector Stores, Document Chunking & LLM Inference' },
    { name: 'Backend & Infrastructure', role: 'API & Secure Vault Storage', icon: Database, desc: 'Express v5, MongoDB, User Data Isolation, and File Pipeline' },
  ];

  const techStack = [
    { name: 'React 19', cat: 'Frontend Framework' },
    { name: 'Tailwind CSS v4', cat: 'Utility Styling' },
    { name: 'Node.js & Express', cat: 'Backend API' },
    { name: 'MongoDB & Mongoose', cat: 'Document Vault DB' },
    { name: 'RAG Architecture', cat: 'Semantic Retrieval' },
    { name: 'Lucide React', cat: 'Modern Iconography' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">

      {/* ── Hero ── */}
      <section className="relative overflow-hidden py-14 sm:py-20 border-b border-slate-200/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 border border-indigo-200/60 text-xs font-semibold px-4 py-1.5 rounded-full shadow-2xs">
            <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
            <span>5th Semester B.Tech CSE Project · AI/ML Full Stack</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
            About LegalMitra
          </h1>
          <p className="text-slate-600 text-xs sm:text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            LegalMitra is an intelligent legal tech platform built to translate complex legal documents into plain, understandable language for everyday citizens, renters, and small business owners.
          </p>
        </div>
      </section>

      {/* ── Problem & Solution ── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-rose-200/80 rounded-2xl p-6 sm:p-7 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 stroke-[2]" />
          </div>
          <h2 className="text-base font-bold text-slate-900">The Problem</h2>
          <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
            Legal notices, tenancy contracts, and deeds are filled with dense "legalese" that the majority of citizens cannot decipher. Retainer fees for lawyers remain prohibitive for everyday issues, leaving vulnerable people exposed to hidden penalties and harsh liabilities.
          </p>
        </div>

        <div className="bg-white border border-emerald-200/80 rounded-2xl p-6 sm:p-7 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Lightbulb className="w-5 h-5 stroke-[2]" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Our Solution</h2>
          <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
            LegalMitra leverages Retrieval-Augmented Generation (RAG) and intelligent clause extraction to provide plain-language summaries, automatic risk classification, and interactive document question-answering in seconds.
          </p>
        </div>
      </section>

      {/* ── Team ── */}
      <section className="bg-white border-y border-slate-200/70 py-14 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-2">
            <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Engineering</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">The Team Behind the Project</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {teamMembers.map((m) => (
              <div key={m.role} className="bg-[#F8FAFC] border border-slate-200/80 rounded-2xl p-6 shadow-2xs text-center space-y-3.5">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-2xs">
                  <m.icon className="w-6 h-6 stroke-[1.8]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{m.name}</h3>
                  <p className="text-xs font-semibold text-indigo-600 mt-0.5">{m.role}</p>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed font-normal">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tech Stack ── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="text-center space-y-2">
          <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Technologies</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Architecture & Tools</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 max-w-3xl mx-auto">
          {techStack.map((t) => (
            <div key={t.name} className="bg-white border border-slate-200/80 p-4 rounded-xl shadow-2xs space-y-1 text-center">
              <p className="text-xs font-bold text-slate-900">{t.name}</p>
              <p className="text-[11px] text-slate-400 font-medium">{t.cat}</p>
            </div>
          ))}
        </div>
        <div className="text-center pt-4">
          <Link 
            to="/upload" 
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition-all active:scale-95"
          >
            <span>Try LegalMitra Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

    </div>
  );
};
