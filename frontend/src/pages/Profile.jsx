import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { documentService } from '../services/documentService';
import { 
  Calendar, 
  FolderOpen, 
  UploadCloud, 
  LogOut, 
  ShieldCheck, 
  ArrowLeft 
} from 'lucide-react';

export const Profile = () => {
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [vaultStats, setVaultStats] = useState({ count: 0, totalBytes: 0, loaded: false });

  useEffect(() => {
    if (!token) return;
    documentService.getDocuments(token)
      .then((docs) => {
        const list = Array.isArray(docs) ? docs : [];
        const totalBytes = list.reduce((sum, d) => sum + (Number(d.fileSize) || 0), 0);
        setVaultStats({ count: list.length, totalBytes, loaded: true });
      })
      .catch(() => setVaultStats((prev) => ({ ...prev, loaded: true })));
  }, [token]);

  const formatBytes = (bytes) => {
    if (!bytes) return '0 KB';
    return bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-slate-500 font-medium text-xs">Loading profile...</p>
        </div>
      </div>
    );
  }

  const initials = user.username
    ? user.username.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : (user.name?.[0] || 'U');

  const joinDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : 'Active member';

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">

      {/* ── Header ── */}
      <header className="bg-white/85 backdrop-blur-md border-b border-slate-200/70 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Vault</span>
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-7">

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">User Account & Vault</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5">Manage your credentials, secure access, and preferences.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Profile Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-7 shadow-xs text-center space-y-4 flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-2xl shadow-xs">
              {initials}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">{user.username || user.name}</h2>
              <p className="text-slate-400 text-xs mt-0.5">{user.email}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200/60">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Account
            </span>
            <div className="pt-2 text-[11px] text-slate-400 border-t border-slate-100 w-full flex items-center justify-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Joined {joinDate}</span>
            </div>
          </div>

          {/* Account Details & Quick Links */}
          <div className="md:col-span-2 space-y-5">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">Personal Information</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="text-slate-400 font-medium">Username</span>
                  <p className="font-semibold text-slate-800">{user.username || user.name || '—'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-400 font-medium">Email Address</span>
                  <p className="font-semibold text-slate-800">{user.email || '—'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-400 font-medium">Documents in Vault</span>
                  <p className="font-semibold text-slate-800">{vaultStats.loaded ? `${vaultStats.count} document(s)` : 'Loading...'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-slate-400 font-medium">Storage Used</span>
                  <p className="font-semibold text-slate-800">{vaultStats.loaded ? formatBytes(vaultStats.totalBytes) : 'Calculating...'}</p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <Link 
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-indigo-600 text-white font-semibold text-xs rounded-xl transition-colors shadow-2xs"
              >
                <FolderOpen className="w-4 h-4" />
                <span>Open Document Vault</span>
              </Link>
              <Link 
                to="/upload"
                className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs rounded-xl transition-colors"
              >
                <UploadCloud className="w-4 h-4 text-indigo-600" />
                <span>Upload New File</span>
              </Link>
            </div>
          </div>

        </div>

      </main>

    </div>
  );
};
