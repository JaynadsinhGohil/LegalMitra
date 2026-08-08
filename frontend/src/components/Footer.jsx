import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-100 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-extrabold text-slate-900 text-lg">
              <span className="material-symbols-outlined text-blue-600" style={{fontVariationSettings:"'FILL' 1"}}>gavel</span>
              LegalMitra <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-1.5 py-0.5 rounded-full align-middle ml-1">AI</span>
            </div>
            <p className="text-slate-500 text-xs leading-relaxed max-w-xs">
              Making legal documents accessible to every Indian citizen with AI-powered summaries, risk detection, and RAG-based Q&A.
            </p>
          </div>
          {/* Links */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Product</p>
            <div className="space-y-2">
              {[{to: '/', label: 'Home'}, {to: '/upload', label: 'Upload Document'}, {to: '/dashboard', label: 'Document Vault'}, {to: '/about', label: 'About'}].map((l) => (
                <Link key={l.to} to={l.to} className="block text-slate-500 hover:text-blue-600 text-sm transition-colors">{l.label}</Link>
              ))}
            </div>
          </div>
          {/* Disclaimer */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Legal</p>
            <p className="text-xs text-slate-400 leading-relaxed">
              LegalMitra is an AI research tool and does not provide legal advice. Always consult a qualified lawyer for legal matters. Built for educational use by B.Tech CSE 5th Semester students.
            </p>
          </div>
        </div>
        <div className="border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-400">© 2025 LegalMitra AI. Built with React, FastAPI, LangChain & ChromaDB.</p>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
