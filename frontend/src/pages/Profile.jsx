import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export const Profile = () => {
  const { user, token, API_URL, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-slate-500 text-sm">Loading profile...</p>
        </div>
      </div>
    );
  }

  const initials = user.username
    ? user.username.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const joinDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : 'Unknown';

  return (
    <div className="min-h-screen bg-slate-50 pb-20">

      {/* ── App Header ── */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-slate-900 font-extrabold text-lg tracking-tight hover:opacity-80 transition-opacity">
            <span className="material-symbols-outlined text-blue-600 text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>gavel</span>
            <span>LegalMitra</span>
            <span className="bg-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full">AI</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="text-xs text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1 transition-colors">
              <span className="material-symbols-outlined text-sm">folder_open</span>
              <span className="hidden sm:inline">My Vault</span>
            </Link>
            <Link to="/upload" className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors">
              <span className="material-symbols-outlined text-sm">upload_file</span>Upload
            </Link>
            <button
              onClick={handleLogout}
              className="text-xs text-slate-500 hover:text-rose-600 font-medium transition-colors flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">logout</span>
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ── Page Header ── */}
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>
          <p className="text-slate-500 text-sm mt-1">Manage your account details and preferences.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ── Left: Avatar Card ── */}
          <div className="lg:col-span-1 space-y-5">
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-8 flex flex-col items-center text-center space-y-4">
              {/* Avatar */}
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-extrabold text-3xl shadow-lg">
                {initials}
              </div>
              <div>
                <p className="text-xl font-extrabold text-slate-900">{user.username}</p>
                <p className="text-slate-400 text-sm">{user.email}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-semibold px-3 py-1 rounded-full">
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                Active Account
              </span>
              <p className="text-xs text-slate-400">Member since {joinDate}</p>
            </div>

            {/* Quick Actions */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 space-y-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Quick Actions</p>
              <Link to="/upload" className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-sm font-medium transition-colors">
                <span className="material-symbols-outlined text-blue-600 text-base">upload_file</span>
                Upload New Document
              </Link>
              <Link to="/dashboard" className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors">
                <span className="material-symbols-outlined text-slate-500 text-base">grid_view</span>
                Document Vault
              </Link>
              <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-rose-50 text-slate-700 hover:text-rose-600 text-sm font-medium transition-colors w-full text-left">
                <span className="material-symbols-outlined text-rose-500 text-base">logout</span>
                Sign Out
              </button>
            </div>
          </div>

          {/* ── Right: Details + Settings ── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Account Information */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-7 space-y-5">
              <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-4">Account Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Username</label>
                  <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50">
                    <span className="material-symbols-outlined text-slate-400 text-base">person</span>
                    <span className="text-sm text-slate-700 font-medium">{user.username}</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Email Address</label>
                  <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50">
                    <span className="material-symbols-outlined text-slate-400 text-base">mail</span>
                    <span className="text-sm text-slate-700 font-medium">{user.email}</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Account ID</label>
                  <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50">
                    <span className="material-symbols-outlined text-slate-400 text-base">fingerprint</span>
                    <span className="text-xs text-slate-500 font-mono">{user._id || user.id || 'N/A'}</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Member Since</label>
                  <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50">
                    <span className="material-symbols-outlined text-slate-400 text-base">calendar_today</span>
                    <span className="text-sm text-slate-700 font-medium">{joinDate}</span>
                  </div>
                </div>
              </div>
              <button className="mt-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm flex items-center gap-2">
                <span className="material-symbols-outlined text-base">edit</span>
                Edit Profile (Coming Soon)
              </button>
            </div>

            {/* Privacy & Security */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-7 space-y-4">
              <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-4">Privacy & Security</h2>
              <div className="space-y-3">
                {[
                  { icon: 'lock', title: 'Change Password', desc: 'Update your account password for security.' },
                  { icon: 'notifications', title: 'Email Notifications', desc: 'Manage how we send you document alerts.' },
                  { icon: 'security', title: 'Two-Factor Authentication', desc: 'Add an extra layer of security to your account.' },
                ].map((item) => (
                  <div key={item.title} className="flex items-center justify-between p-4 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-base">{item.icon}</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{item.title}</p>
                        <p className="text-xs text-slate-400">{item.desc}</p>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-slate-300">chevron_right</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Disclaimer */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-start gap-3">
              <span className="material-symbols-outlined text-amber-500 text-xl shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>info</span>
              <div>
                <p className="text-sm font-semibold text-amber-800">Legal Disclaimer</p>
                <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                  LegalMitra AI provides document summaries and risk highlights for general guidance only. This is not legal advice and does not replace consultation with a qualified lawyer.
                </p>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-white border border-rose-100 rounded-2xl shadow-sm p-7 space-y-4">
              <h2 className="text-base font-bold text-rose-600">Danger Zone</h2>
              {!showDeleteConfirm ? (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-5 py-2.5 border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-semibold rounded-xl transition-colors flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-base">delete_forever</span>
                  Delete My Account
                </button>
              ) : (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 space-y-3">
                  <p className="text-sm font-semibold text-rose-800">Are you sure? This will permanently delete all your documents and data.</p>
                  <div className="flex gap-3">
                    <button onClick={() => alert('Account deletion — contact support.')} className="px-4 py-2 bg-rose-600 text-white text-xs font-bold rounded-lg hover:bg-rose-700 transition-colors">Yes, Delete Everything</button>
                    <button onClick={() => setShowDeleteConfirm(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg hover:bg-slate-50 transition-colors">Cancel</button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
