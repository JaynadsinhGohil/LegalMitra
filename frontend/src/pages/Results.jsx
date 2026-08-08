import React, { useEffect, useState, useContext } from 'react';
import { useNavigate, useSearchParams, useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export const Results = () => {
  const { token, API_URL, logout } = useContext(AuthContext);
  const routeParams = useParams();
  const [searchParams] = useSearchParams();
  const docId = routeParams.id || searchParams.get('id');
  const navigate = useNavigate();

  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!docId) { navigate('/upload'); return; }
    (async () => {
      try {
        const res = await fetch(`${API_URL}/documents/${docId}`, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) throw new Error('Failed to retrieve document analysis.');
        setDocument(await res.json());
      } catch (err) { setError(err.message); }
      finally { setLoading(false); }
    })();
  }, [docId, token, API_URL, navigate]);

  const handleListen = () => {
    if (!document?.analysisResults) return;
    if ('speechSynthesis' in window) {
      if (isPlaying) { window.speechSynthesis.cancel(); setIsPlaying(false); return; }
      setIsPlaying(true);
      const utterance = new SpeechSynthesisUtterance(
        `${document.analysisResults.title}. Summary: ${document.analysisResults.summary?.join(' ')}`
      );
      utterance.onend = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }, []);

  if (loading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-500 text-sm">Loading your analysis report...</p>
      </div>
    </div>
  );

  if (error || !document) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="bg-white border border-rose-100 rounded-2xl shadow-sm p-10 text-center space-y-4 max-w-sm">
        <span className="material-symbols-outlined text-4xl text-rose-500">error</span>
        <h2 className="text-lg font-bold text-slate-900">Could Not Load Results</h2>
        <p className="text-sm text-slate-500">{error || 'Document not found.'}</p>
        <Link to="/dashboard" className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors">
          <span className="material-symbols-outlined text-base">arrow_back</span>Back to Vault
        </Link>
      </div>
    </div>
  );

  const { title, summary, risks, actionSteps } = document.analysisResults || {};
  const highRisks = risks?.filter((r) => r.severity === 'high' || r.severity === 'Severe') || [];
  const riskScore = highRisks.length === 0 ? 'Low' : highRisks.length <= 2 ? 'Moderate' : 'High';
  const riskColor = riskScore === 'High' ? 'rose' : riskScore === 'Moderate' ? 'amber' : 'emerald';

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
            <Link to={`/document/${docId}/chat`} className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors">
              <span className="material-symbols-outlined text-sm">forum</span>Chat with AI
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

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ── Header ── */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-blue-600 font-semibold uppercase tracking-wider">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
              AI Analysis Report · RAG Indexed
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 leading-tight">{title || 'Legal Document Analysis'}</h1>
            <p className="text-slate-400 text-xs">
              Processed on {new Date(document.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button onClick={handleListen}
              className={`flex items-center gap-2 px-4 py-2 border text-sm font-semibold rounded-xl transition-all ${isPlaying ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>
              <span className="material-symbols-outlined text-base text-blue-500">{isPlaying ? 'stop' : 'volume_up'}</span>
              {isPlaying ? 'Stop' : 'Listen (TTS)'}
            </button>
            <Link to={`/document/${docId}/chat`}
              className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-sm transition-colors">
              <span className="material-symbols-outlined text-base">forum</span>Chat with AI
            </Link>
          </div>
        </div>

        {/* ── Risk Score Banner ── */}
        <div className={`bg-${riskColor}-50 border border-${riskColor}-200 rounded-2xl p-5 flex items-center justify-between`}>
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl bg-${riskColor}-100 flex items-center justify-center`}>
              <span className={`material-symbols-outlined text-${riskColor}-600 text-2xl`} style={{ fontVariationSettings: "'FILL' 1" }}>
                {riskScore === 'Low' ? 'verified' : riskScore === 'Moderate' ? 'warning' : 'dangerous'}
              </span>
            </div>
            <div>
              <p className={`text-xs font-bold text-${riskColor}-700 uppercase tracking-wide`}>Overall Risk Level</p>
              <p className={`text-2xl font-extrabold text-${riskColor}-800 mt-0.5`}>{riskScore} Risk</p>
            </div>
          </div>
          <div className="text-right">
            <p className={`text-3xl font-black text-${riskColor}-600`}>{risks?.length || 0}</p>
            <p className={`text-xs text-${riskColor}-600 font-medium`}>clauses flagged</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ── Left: Summary & Action Steps ── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Summary */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-7 space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>article</span>
                </div>
                <h2 className="text-base font-bold text-slate-900">Plain Language Summary</h2>
              </div>
              <div className="space-y-3">
                {summary?.map((para, i) => (
                  <p key={i} className="text-slate-600 text-sm leading-relaxed bg-slate-50 rounded-xl px-4 py-3">{para}</p>
                ))}
              </div>
            </div>

            {/* Risks */}
            {risks?.length > 0 && (
              <div className="bg-white border border-rose-100 rounded-2xl shadow-sm p-7 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                    <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900">Risks & Important Deadlines</h2>
                </div>
                <div className="space-y-3">
                  {risks.map((risk, i) => (
                    <div key={i} className="bg-rose-50 border border-rose-100 rounded-xl p-4 space-y-1.5">
                      {risk.dueDate && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full">
                          <span className="material-symbols-outlined text-sm">calendar_today</span>Due: {risk.dueDate}
                        </span>
                      )}
                      <p className="text-sm text-slate-700 leading-relaxed">{risk.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Steps */}
            {actionSteps?.length > 0 && (
              <div className="bg-white border border-blue-100 rounded-2xl shadow-sm p-7 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>checklist</span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900">What You Should Do Next</h2>
                </div>
                <div className="space-y-3">
                  {actionSteps.map((step, i) => (
                    <div key={i} className="flex items-start gap-4 bg-slate-50 rounded-xl p-4">
                      <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{step.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Right: Quick Panel ── */}
          <div className="space-y-5">
            {/* Start Chat CTA */}
            <div className="bg-blue-600 rounded-2xl p-6 text-white text-center space-y-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mx-auto">
                <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>forum</span>
              </div>
              <h3 className="font-bold text-base">Chat with This Document</h3>
              <p className="text-blue-100 text-xs leading-relaxed">Ask any question in plain language. The AI will answer based on your document's content.</p>
              <Link to={`/document/${docId}/chat`} className="block bg-white text-blue-600 font-bold py-2.5 rounded-xl text-sm hover:bg-blue-50 transition-colors">
                Launch RAG Chat →
              </Link>
            </div>

            {/* Metadata */}
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-5 space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Document Details</h3>
              <div className="space-y-2.5 text-xs">
                {[
                  { icon: 'description', label: 'File', value: document.filename },
                  { icon: 'translate', label: 'Language', value: document.language?.toUpperCase() || 'EN' },
                  { icon: 'storage', label: 'Index Status', value: 'RAG Vector Active' },
                  { icon: 'person', label: 'Analyzed for', value: document.userId?.username || 'You' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-slate-400 text-base">{item.icon}</span>
                    <span className="text-slate-400">{item.label}:</span>
                    <span className="text-slate-700 font-medium truncate">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Disclaimer */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-800 leading-relaxed">
              <span className="font-bold">⚠ Disclaimer:</span> This analysis is for general guidance only and does not constitute legal advice. Please consult a qualified lawyer for serious legal decisions.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
