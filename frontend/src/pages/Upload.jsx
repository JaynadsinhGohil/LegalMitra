import React, { useState, useContext, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export const Upload = () => {
  const { token, API_URL, logout } = useContext(AuthContext);
  const [file, setFile] = useState(null);
  const [language, setLanguage] = useState('en');
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleDrag = (e) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  };

  const handleDrop = (e) => {
    e.preventDefault(); e.stopPropagation(); setDragActive(false);
    if (e.dataTransfer.files?.[0]) validateAndSetFile(e.dataTransfer.files[0]);
  };

  const validateAndSetFile = (f) => {
    setError(null);
    const valid = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!valid.includes(f.type)) { setError('Invalid file type. Please upload a PDF, JPG, or PNG.'); return; }
    if (f.size > 20 * 1024 * 1024) { setError('File is too large. Maximum allowed size is 20MB.'); return; }
    setFile(f);
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true); setError(null);
    const formData = new FormData();
    formData.append('document', file);
    formData.append('language', language);
    try {
      const res = await fetch(`${API_URL}/documents/upload`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Upload failed.');
      navigate(`/document/${data.documentId}/processing`);
    } catch (err) {
      setError(err.message || 'An error occurred during upload.');
      setLoading(false);
    }
  };

  const formatSize = (bytes) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

  const docTypes = [
    { icon: 'receipt_long', label: 'Property Tax Notice', color: 'amber' },
    { icon: 'home', label: 'Rental / Lease Agreement', color: 'blue' },
    { icon: 'gavel', label: 'Court Notice / Summons', color: 'rose' },
    { icon: 'business', label: 'Business Contract', color: 'indigo' },
    { icon: 'description', label: 'Employment Agreement', color: 'emerald' },
    { icon: 'account_balance', label: 'Loan / Mortgage Deed', color: 'violet' },
  ];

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
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              <span className="hidden sm:inline">My Vault</span>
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
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* ── Header ── */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold px-4 py-1.5 rounded-full">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>cloud_upload</span>
            Secure Upload · RAG Processing
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">Upload Your Legal Document</h1>
          <p className="text-slate-500 text-sm max-w-lg mx-auto leading-relaxed">
            Upload any legal notice, contract, or agreement. Our AI will summarize it, detect risks, and index it for interactive Q&A.
          </p>
        </div>

        {/* ── Supported Doc Types ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {docTypes.map((t) => (
            <div key={t.label} className="bg-white border border-slate-100 rounded-xl p-3 flex items-center gap-2.5 shadow-sm">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center bg-${t.color}-50 text-${t.color}-600 shrink-0`}>
                <span className="material-symbols-outlined text-sm">{t.icon}</span>
              </div>
              <span className="text-xs text-slate-600 font-medium leading-tight">{t.label}</span>
            </div>
          ))}
        </div>

        {/* ── Error ── */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-sm flex items-center gap-3">
            <span className="material-symbols-outlined text-rose-500 shrink-0">error</span>
            {error}
          </div>
        )}

        {/* ── Upload Zone ── */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 space-y-5">
          <div
            onDragEnter={handleDrag} onDragOver={handleDrag} onDragLeave={handleDrag} onDrop={handleDrop}
            onClick={file ? undefined : () => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${dragActive ? 'border-blue-400 bg-blue-50' : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'
              }`}
          >
            <input ref={fileInputRef} type="file" onChange={(e) => e.target.files?.[0] && validateAndSetFile(e.target.files[0])}
              className="hidden" accept=".pdf,.jpg,.jpeg,.png" />

            {file ? (
              <div className="space-y-4" onClick={(e) => e.stopPropagation()}>
                <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
                  <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>task</span>
                </div>
                <div>
                  <p className="text-base font-bold text-slate-900 flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-blue-500 text-lg">description</span>
                    {file.name}
                  </p>
                  <p className="text-slate-400 text-sm mt-1">{formatSize(file.size)}</p>
                </div>
                <button onClick={() => setFile(null)} className="text-sm text-rose-500 hover:text-rose-700 font-medium transition-colors">
                  ✕ Remove & Choose Different File
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto transition-colors ${dragActive ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                  <span className="material-symbols-outlined text-3xl">upload_file</span>
                </div>
                <div>
                  <p className="text-base font-semibold text-slate-700">
                    {dragActive ? 'Drop your file here' : <><span className="text-blue-600 underline cursor-pointer">Click to browse</span> or drag & drop</>}
                  </p>
                  <p className="text-slate-400 text-xs mt-1">PDF, JPG, or PNG · Maximum 20MB</p>
                </div>
              </div>
            )}
          </div>

          {/* Language & Submit */}
          <div className="space-y-4 border-t border-slate-100 pt-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide">Output Language for Plain-Language Summary</label>
              <select value={language} onChange={(e) => setLanguage(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all">
                <option value="en">🇬🇧 English (Default)</option>
                <option value="hi">🇮🇳 Hindi (हिंदी)</option>
                <option value="gu">🇮🇳 Gujarati (ગુજરાતી)</option>
                <option value="mr">🇮🇳 Marathi (मराठी)</option>
              </select>
            </div>

            <button onClick={handleAnalyze} disabled={!file || loading}
              className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${!file || loading
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-100'
                }`}>
              {loading ? (
                <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />Uploading & Starting AI Analysis...</>
              ) : (
                <><span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>Start AI Analysis</>
              )}
            </button>
          </div>
        </div>

        {/* ── How It Works Mini ── */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
          <p className="text-xs font-bold text-blue-700 uppercase tracking-wide mb-3">What Happens After Upload</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center text-xs text-slate-600">
            {['OCR Text Extraction', 'AI Chunking', 'Vector Indexing', 'Risk Analysis'].map((s, i) => (
              <div key={s} className="flex flex-col items-center gap-1.5">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">{i + 1}</span>
                <span className="font-medium">{s}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
