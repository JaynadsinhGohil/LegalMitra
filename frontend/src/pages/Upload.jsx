import React, { useState, useContext, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { documentService } from '../services/documentService';
import { 
  UploadCloud, 
  ArrowLeft, 
  X, 
  AlertCircle,
  FileCheck,
  ChevronDown,
  Lock
} from 'lucide-react';

export const Upload = () => {
  const { token } = useContext(AuthContext);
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
    const validMimes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png',
      'image/pjpeg'
    ];
    const validExts = ['.pdf', '.docx', '.jpg', '.jpeg', '.png'];
    const ext = f.name.substring(f.name.lastIndexOf('.')).toLowerCase();

    if (!validExts.includes(ext) || (f.type && !validMimes.includes(f.type))) {
      setError('Unsupported file format. Please upload a PDF, DOCX, JPG, or PNG document.');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError('File size exceeds the 10 MB limit.');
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
      const targetId = doc?.id || doc?.documentId || doc?._id;
      navigate(`/document/${targetId}/processing`, { state: { message: 'Document uploaded and processing queued.' } });
    } catch (err) {
      setError(err.message || 'Upload failed. Please check your network and try again.');
      setLoading(false);
    }
  };

  const formatSize = (bytes) => (bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`);

  const docTypeOptions = [
    { value: 'rental_agreement', label: 'Rental / Lease Agreement' },
    { value: 'loan_agreement', label: 'Loan / Mortgage Deed' },
    { value: 'employment_contract', label: 'Employment Agreement' },
    { value: 'insurance_policy', label: 'Insurance Policy Document' },
    { value: 'property_tax_notice', label: 'Property Tax Notice' },
    { value: 'government_notice', label: 'Government Notice' },
    { value: 'court_notice', label: 'Court Notice' },
    { value: 'land_agreement', label: 'Land / Property Deed' },
    { value: 'gst_notice', label: 'GST / Tax Notice' },
    { value: 'business_contract', label: 'Business / Commercial Contract' },
    { value: 'other', label: 'Other Legal Contract' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-16">

      {/* ── App Navigation Header ── */}
      <header className="bg-white/85 backdrop-blur-md border-b border-slate-200/70 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Document Vault</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-medium text-slate-500">Secure Vault Session</span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 pt-10 space-y-6">

        {/* ── Page Title ── */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100/80 text-indigo-700 text-xs font-semibold">
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Document Intake</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Upload Legal Document
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm max-w-md mx-auto leading-relaxed">
            Upload your contract or notice. Our AI will extract key terms, identify clauses, and simplify legal risks.
          </p>
        </div>

        {/* ── Error Banner ── */}
        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-200/80 rounded-xl text-rose-700 text-xs flex items-center gap-2.5 shadow-2xs">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* ── Main Upload Card ── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6 sm:p-8 space-y-6">

          {/* Interactive Dropzone */}
          <div
            role="button"
            tabIndex={file ? -1 : 0}
            aria-label="Upload document file. Press Enter or Space to choose a file"
            onKeyDown={(e) => {
              if (!file && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragEnter={handleDrag} 
            onDragOver={handleDrag} 
            onDragLeave={handleDrag} 
            onDrop={handleDrop}
            onClick={file ? undefined : () => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center cursor-pointer transition-all duration-150 focus-visible:ring-4 focus-visible:ring-indigo-500/20 focus-visible:outline-none ${
              dragActive 
                ? 'border-indigo-500 bg-indigo-50/50 scale-[0.99]' 
                : file 
                ? 'border-emerald-300 bg-emerald-50/20' 
                : 'border-slate-200 hover:border-indigo-400 hover:bg-slate-50/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              onChange={(e) => e.target.files?.[0] && validateAndSetFile(e.target.files[0])}
              className="hidden"
              accept=".pdf,.docx,.jpg,.jpeg,.png"
            />

            {file ? (
              <div className="space-y-3" onClick={(e) => e.stopPropagation()}>
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mx-auto shadow-2xs">
                  <FileCheck className="w-6 h-6 stroke-[2]" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm truncate max-w-sm mx-auto">
                    {file.name}
                  </h4>
                  <p className="text-slate-400 text-xs mt-0.5 font-medium">
                    {file.type || 'Document'} · {formatSize(file.size)}
                  </p>
                </div>
                <button 
                  onClick={() => setFile(null)} 
                  className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-semibold transition-colors cursor-pointer pt-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Choose a different file</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto transition-transform ${dragActive ? 'bg-indigo-100 text-indigo-600 scale-110' : 'bg-slate-100 text-slate-500'}`}>
                  <UploadCloud className="w-6 h-6 stroke-[1.8]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    {dragActive ? 'Drop your file now' : <>Click to browse or drag & drop</>}
                  </p>
                  <p className="text-slate-400 text-xs mt-1">
                    Supports PDF, DOCX, JPG, JPEG, or PNG (up to 10 MB)
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Form Options */}
          <div className="space-y-4 pt-2">
            
            {/* Document Classification */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Document Classification
              </label>
              <div className="relative">
                <select
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 pr-10 text-xs sm:text-sm text-slate-900 bg-white border border-slate-200/90 rounded-xl shadow-2xs appearance-none focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 cursor-pointer transition-all"
                >
                  {docTypeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Language Preference */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Preferred Explanation Language
              </label>
              <div className="relative">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 pr-10 text-xs sm:text-sm text-slate-900 bg-white border border-slate-200/90 rounded-xl shadow-2xs appearance-none focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 cursor-pointer transition-all"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi (हिंदी)</option>
                  <option value="Gujarati">Gujarati (ગુજરાતી)</option>
                  <option value="Marathi">Marathi (मराठी)</option>
                </select>
                <ChevronDown className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                onClick={handleUpload}
                disabled={!file || loading}
                className={`w-full py-3 px-4 rounded-xl font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  !file || loading
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xs hover:shadow active:scale-[0.99]'
                }`}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Uploading and verifying document...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-4 h-4" />
                    <span>Upload & Start Analysis</span>
                  </>
                )}
              </button>
            </div>

          </div>

          {/* Privacy & Security Trust Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-slate-400 text-[11px]">
            <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>End-to-end encrypted · Private and confidential document processing</span>
          </div>

        </div>

      </main>

    </div>
  );
};
