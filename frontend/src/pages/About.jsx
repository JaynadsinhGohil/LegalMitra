import React from 'react';
import { Link } from 'react-router-dom';

export const About = () => {
  const teamMembers = [
    { name: 'Member 1', role: 'Frontend & UI Design', icon: 'palette', desc: 'React.js, Tailwind CSS, UI/UX Design, User Experience', color: 'blue' },
    { name: 'Member 2', role: 'AI/ML & RAG Pipeline', icon: 'psychology', desc: 'Python, LangChain, ChromaDB, Prompt Engineering, LLM APIs', color: 'violet' },
    { name: 'Member 3', role: 'Backend & Database', icon: 'storage', desc: 'FastAPI, MongoDB, Authentication, System Integration', color: 'emerald' },
  ];

  const techStack = [
    { name: 'React.js', cat: 'Frontend', color: 'blue' },
    { name: 'Tailwind CSS', cat: 'Frontend', color: 'sky' },
    { name: 'FastAPI', cat: 'Backend', color: 'emerald' },
    { name: 'MongoDB', cat: 'Database', color: 'green' },
    { name: 'LangChain', cat: 'AI Framework', color: 'violet' },
    { name: 'ChromaDB', cat: 'Vector Store', color: 'purple' },
    { name: 'Google Gemini', cat: 'LLM API', color: 'indigo' },
    { name: 'Python 3.11', cat: 'AI/ML Engine', color: 'amber' },
  ];

  return (
    <div className="min-h-screen bg-white pt-16">

      {/* ── Hero ── */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-50 border-b border-slate-100 py-16">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold px-4 py-1.5 rounded-full">
            <span className="material-symbols-outlined text-sm" style={{fontVariationSettings:"'FILL' 1"}}>school</span>
            5th Semester B.Tech CSE · AI/ML + Full Stack Project
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900">About LegalMitra</h1>
          <p className="text-slate-500 max-w-2xl mx-auto leading-relaxed">
            LegalMitra is a student-built RAG-powered legal AI assistant designed to make complex legal documents accessible to every Indian citizen — especially in rural areas where legal literacy is low.
          </p>
        </div>
      </section>

      {/* ── Problem & Solution ── */}
      <section className="max-w-5xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-rose-50 border border-rose-100 rounded-2xl p-7 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
            <span className="material-symbols-outlined" style={{fontVariationSettings:"'FILL' 1"}}>problem</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">The Problem</h2>
          <p className="text-slate-500 text-sm leading-relaxed">
            Legal documents are written in complex "legalese" that ordinary citizens cannot understand. Existing tools are expensive and designed for lawyers — leaving millions of rural and semi-urban citizens vulnerable to legal risks hidden in property notices, rental agreements, and court summons.
          </p>
        </div>
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-7 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <span className="material-symbols-outlined" style={{fontVariationSettings:"'FILL' 1"}}>lightbulb</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">Our Solution</h2>
          <p className="text-slate-500 text-sm leading-relaxed">
            LegalMitra uses state-of-the-art RAG (Retrieval-Augmented Generation) to extract, chunk, and index legal documents. Users can upload any PDF and get a plain-language summary, risk alerts, and an interactive AI chat powered by their own document.
          </p>
        </div>
      </section>

      {/* ── Team ── */}
      <section className="bg-slate-50 border-y border-slate-100 py-16">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-10 space-y-2">
            <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">Our Team</p>
            <h2 className="text-3xl font-extrabold text-slate-900">Built by a 3-Member CSE Team</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {teamMembers.map((m) => (
              <div key={m.role} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm text-center space-y-3">
                <div className={`w-14 h-14 rounded-2xl bg-${m.color}-50 text-${m.color}-600 flex items-center justify-center mx-auto`}>
                  <span className="material-symbols-outlined text-2xl" style={{fontVariationSettings:"'FILL' 1"}}>{m.icon}</span>
                </div>
                <div>
                  <p className="text-base font-bold text-slate-900">{m.name}</p>
                  <p className={`text-sm font-semibold text-${m.color}-600 mt-0.5`}>{m.role}</p>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tech Stack ── */}
      <section className="max-w-5xl mx-auto px-6 py-16 space-y-8">
        <div className="text-center space-y-2">
          <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">Technology</p>
          <h2 className="text-3xl font-extrabold text-slate-900">Our Tech Stack</h2>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {techStack.map((t) => (
            <div key={t.name} className={`bg-${t.color}-50 border border-${t.color}-100 px-4 py-2.5 rounded-xl space-y-0.5`}>
              <p className={`text-sm font-bold text-${t.color}-800`}>{t.name}</p>
              <p className="text-xs text-slate-400">{t.cat}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="bg-blue-600 text-white text-center py-12">
        <div className="max-w-xl mx-auto px-6 space-y-4">
          <h2 className="text-2xl font-extrabold">Try LegalMitra for Free</h2>
          <p className="text-blue-100 text-sm">Upload any legal document and get an instant AI-powered analysis.</p>
          <Link to="/signup" className="inline-block px-6 py-3 bg-white text-blue-600 font-bold rounded-xl hover:bg-blue-50 transition-colors shadow-md">Get Started Free</Link>
        </div>
      </section>
    </div>
  );
};
