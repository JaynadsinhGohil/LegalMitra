import React, { useState, useContext, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { documentService } from '../services/documentService';

export const Upload = () => {
  const { token, logout } = useContext(AuthContext);
  const [file, setFile] = useState(null);
  const [documentType, setDocumentType] = useState('rental_agreement');
  const [language, setLanguage] = useState('English');
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) validateAndSetFile(e.dataTransfer.files[0]);
  };

  const validateAndSetFile = (f) => {
    setError(null);
    const validMimes = ['application/pdf', 'image/jpeg', 'image/png', 'image/pjpeg'];
    const validExts = ['.pdf', '.jpg', '.jpeg', '.png'];
    const ext = f.name.substring(f.name.lastIndexOf('.')).toLowerCase();

    if (!validExts.includes(ext) || (f.type && !validMimes.includes(f.type))) {
      setError('Unsupported file type. Only PDF, JPG, JPEG, and PNG files are allowed.');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError('File size must not exceed 10 MB.');
      return;
    }
    setFile(f);
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentType', documentType);
    formData.append('language', language);

    try {
      const doc = await documentService.uploadDocument(formData, token);
      navigate(`/documents/${doc.id}`, { state: { message: 'Document uploaded successfully.' } });
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
      setLoading(false);
    }
  };

  const formatSize = (bytes) => (bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`);

  const docTypeOptions = [
    { value: 'rental_agreement', label: 'Rental / Lease Agreement', icon: 'home', color: 'blue' },
    { value: 'loan_agreement', label: 'Loan / Mortgage Deed', icon: 'account_balance', color: 'violet' },
    { value: 'employment_contract', label: 'Employment Agreement', icon: 'description', color: 'emerald' },
    { value: 'insurance_policy', label: 'Insurance Policy', icon: 'verified_user', color: 'indigo' },
    { value: 'government_notice', label: 'Government / Court Notice', icon: 'gavel', color: 'rose' },
    { value: 'land_agreement', label: 'Land / Property Deed', icon: 'domain', color: 'amber' },
    { value: 'gst_notice', label: 'GST / Tax Notice', icon: 'receipt_long', color: 'cyan' },
    { value: 'other', label: 'Other Legal Document', icon: 'folder', color: 'slate' },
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
              onClick={() => { logout(); navigate('/signin'); }}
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
            Secure Document Storage
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900">Upload Your Legal Document</h1>
          <p className="text-slate-500 text-sm max-w-lg mx-auto leading-relaxed">
            Upload your PDF, JPG, or PNG document. Your document will be safely stored in your private vault.
          </p>
        </div>

        {/* ── Error Banner ── */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-sm flex items-center gap-3" role="alert">
            <span className="material-symbols-outlined text-rose-500 shrink-0">error</span>
            <span>{error}</span>
          </div>
        )}

        {/* ── Upload Card ── */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 space-y-5">
          {/* Dropzone */}
          <div
            onDragEnter={handleDrag} onDragOver={handleDrag} onDragLeave={handleDrag} onDrop={handleDrop}
            onClick={file ? undefined : () => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
              dragActive ? 'border-blue-400 bg-blue-50' : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              onChange={(e) => e.target.files?.[0] && validateAndSetFile(e.target.files[0])}
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png"
            />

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
                  <p className="text-slate-400 text-sm mt-1">{file.type || 'Document'} · {formatSize(file.size)}</p>
                </div>
                <button onClick={() => setFile(null)} className="text-sm text-rose-500 hover:text-rose-700 font-medium transition-colors cursor-pointer">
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
                  <p className="text-slate-400 text-xs mt-1">PDF, JPG, JPEG, or PNG · Maximum 10 MB</p>
                </div>
              </div>
            )}
          </div>

          {/* Form Options */}
          <div className="space-y-4 border-t border-slate-100 pt-5">
            {/* Document Type Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide">Document Type</label>
              <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              >
                {docTypeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Document Language */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide">Document Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              >
                <option value="English">🇬🇧 English</option>
                <option value="Hindi">🇮🇳 Hindi (हिंदी)</option>
                <option value="Gujarati">🇮🇳 Gujarati (ગુજરાતી)</option>
                <option value="Marathi">🇮🇳 Marathi (मराठी)</option>
              </select>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleUpload}
              disabled={!file || loading}
              className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                !file || loading
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-100'
              }`}
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Uploading document...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-lg">cloud_upload</span>
                  Upload Document
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
