import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, ShieldCheck } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
          
          {/* Brand & Purpose */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-bold text-slate-900 text-base">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-2xs">
                <Scale className="w-4 h-4" />
              </div>
              <span>LegalMitra</span>
              <span className="text-[10px] bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold px-1.5 py-0.2 rounded">
                AI
              </span>
            </div>
            <p className="text-slate-500 text-xs leading-relaxed max-w-xs font-normal">
              Empowering citizens and small businesses with automated legal clause extraction, plain-language summaries, and RAG document intelligence.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Product</p>
            <div className="space-y-2">
              {[
                { to: '/', label: 'Home' },
                { to: '/upload', label: 'Upload Document' },
                { to: '/dashboard', label: 'Document Vault' },
                { to: '/privacy', label: 'Privacy Policy' },
                { to: '/terms', label: 'Terms of Service' },
                { to: '/about', label: 'About Platform' },
                { to: '/contact', label: 'Support & FAQ' },
              ].map((l) => (
                <Link key={l.to} to={l.to} className="block text-slate-600 hover:text-indigo-600 text-xs font-medium transition-colors">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Legal Notice */}
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Legal Notice</p>
            <p className="text-[11px] text-slate-500 leading-relaxed font-normal">
              LegalMitra AI provides general comprehension and risk detection for legal documents. It does not constitute formal legal counsel. For court proceedings or serious disputes, consult a licensed attorney.
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-semibold pt-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Private & 256-bit Document Storage</span>
            </div>
          </div>

        </div>

        <div className="border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© 2026 LegalMitra AI. Built for citizens across India.</p>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="hover:text-slate-700 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-slate-700 transition-colors">Terms of Service</Link>
            <Link to="/about" className="hover:text-slate-700 transition-colors">About</Link>
            <Link to="/contact" className="hover:text-slate-700 transition-colors">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
