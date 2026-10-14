import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

export const DocumentHeader = ({ document }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
      {/* Top Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            Back to My Vault
          </Link>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <Link
            to="/"
            className="hidden sm:flex items-center gap-1.5 text-slate-900 font-extrabold text-base tracking-tight hover:opacity-80 transition-opacity"
          >
            <span className="material-symbols-outlined text-blue-600 text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>gavel</span>
            <span>LegalMitra</span>
            <span className="bg-blue-100 text-blue-700 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full">AI</span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span className="hidden sm:block text-xs font-semibold text-slate-700">{user?.username}</span>
          </Link>
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="text-xs text-slate-500 hover:text-rose-600 font-medium transition-colors flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-sm">logout</span>
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Quick Metadata Sub-Header */}
      <div className="bg-slate-50 border-t border-slate-100 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">description</span>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base font-bold text-slate-900 leading-tight">{document.title}</h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="material-symbols-outlined text-sm">check_circle</span>
                  Ready
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Document Details & Analysis Dashboard</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:items-center gap-3 sm:gap-4 text-xs text-slate-600 bg-white p-3 rounded-xl border border-slate-200/70 shadow-2xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Document Type</span>
              <span className="font-bold text-slate-800">{document.type || document.documentType || 'Document'}</span>
            </div>
            <div className="hidden sm:block w-px h-6 bg-slate-200" />
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Language</span>
              <span className="font-bold text-slate-800">{document.language || 'English'}</span>
            </div>
            <div className="hidden sm:block w-px h-6 bg-slate-200" />
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Pages</span>
              <span className="font-bold text-slate-800">{document.pageCount || document.pages || 'N/A'}</span>
            </div>
            <div className="hidden sm:block w-px h-6 bg-slate-200" />
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">File Size</span>
              <span className="font-bold text-slate-800">{document.fileSize || 'N/A'}</span>
            </div>
            <div className="hidden sm:block w-px h-6 bg-slate-200" />
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Uploaded</span>
              <span className="font-bold text-slate-800">{document.uploadedAt || 'Recent'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
