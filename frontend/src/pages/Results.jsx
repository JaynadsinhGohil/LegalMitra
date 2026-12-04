import React, { useEffect, useState, useContext } from 'react';
import { useNavigate, useSearchParams, useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  FileText, 
  ArrowLeft, 
  Volume2, 
  VolumeX, 
  MessageSquare, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Calendar, 
  ListChecks, 
  Sparkles,
  Info,
  Users,
  CheckCircle2,
  Clock,
  Quote,
  FileDown,
  Download
} from 'lucide-react';
import { Skeleton } from '../components/ui/Skeleton';
import { LegalDisclaimer } from '../components/common/LegalDisclaimer';
import { fetchWithAuth } from '../services/api';

export const Results = () => {
  const { token } = useContext(AuthContext);
  const routeParams = useParams();
  const [searchParams] = useSearchParams();
  const docId = routeParams.id || searchParams.get('id');
  const navigate = useNavigate();

  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [downloadingFormat, setDownloadingFormat] = useState(null);

  useEffect(() => {
    if (!docId) { navigate('/upload'); return; }
    (async () => {
      try {
        const res = await fetchWithAuth(`/documents/${docId}`, {}, token);
        if (!res.ok) throw new Error('Failed to retrieve document analysis report.');
        const result = await res.json();
        const doc = result.data?.document || result;
        if (doc && doc.status && doc.status !== 'completed') {
          navigate(`/document/${docId}/processing`, { replace: true });
          return;
        }
        setDocument(doc);
      } catch (err) { setError(err.message); }
      finally { setLoading(false); }
    })();
  }, [docId, token, navigate]);

  const analysis = document?.analysis || document?.analysisResults || {};

  const handleDownload = async (format) => {
    setDownloadingFormat(format);
    try {
      const res = await fetchWithAuth(`/documents/${docId}/export?format=${format}`, {}, token);
      if (!res.ok) throw new Error('Failed to download document report.');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = window.document.createElement('a');
      a.href = url;
      const safeName = (document?.title || document?.originalFileName || 'Report')
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .substring(0, 40);
      a.download = `${safeName}_Analysis.${format === 'md' ? 'md' : 'pdf'}`;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || 'Error exporting document report');
    } finally {
      setDownloadingFormat(null);
    }
  };

  const handleListen = () => {
    if (!analysis.plainSummary) return;
    if ('speechSynthesis' in window) {
      if (isPlaying) { window.speechSynthesis.cancel(); setIsPlaying(false); return; }
      setIsPlaying(true);
      const textToSpeak = `${analysis.documentType || 'Document'} summary: ${analysis.plainSummary}`;
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }, []);

  if (loading) return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      <header className="bg-white/85 backdrop-blur-md border-b border-slate-200/70 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Skeleton className="h-5 w-32" />
          <div className="flex items-center gap-3">
            <Skeleton className="h-9 w-24 rounded-xl" />
            <Skeleton className="h-9 w-28 rounded-xl" />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-8 w-72" />
            </div>
            <Skeleton className="h-10 w-36 rounded-xl" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-xs">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/6" />
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-xs">
              <Skeleton className="h-6 w-52" />
              <Skeleton className="h-20 w-full rounded-xl" />
              <Skeleton className="h-20 w-full rounded-xl" />
            </div>
          </div>
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-xs">
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (error || !document) return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-8 text-center space-y-4 max-w-sm w-full">
        <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6 stroke-[2]" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">Analysis Not Found</h2>
          <p className="text-xs text-slate-500 mt-1">{error || 'This document has not been analyzed yet.'}</p>
        </div>
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-2xs">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    </div>
  );

  const {
    documentType = document.documentType || 'Legal Document',
    plainSummary = 'Document processed.',
    parties = [],
    keyDates = [],
    keyTakeaways = [],
    risks = [],
    actionItems = []
  } = analysis;

  const isSimulated = Boolean(
    document?.isSimulated ||
    analysis?._meta?.isSimulated
  );

  const highRisks = risks.filter((r) => r.severity === 'high');
  const mediumRisks = risks.filter((r) => r.severity === 'medium');
  const riskScore = highRisks.length > 0 ? 'High' : (mediumRisks.length > 0 ? 'Moderate' : 'Low');

  // Split multi-paragraph summary into readable blocks
  const summaryParagraphs = typeof plainSummary === 'string'
    ? plainSummary.split(/\n\s*\n/).filter((p) => p.trim().length > 0)
    : [String(plainSummary)];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">

      {/* ── App Top Header ── */}
      <header className="bg-white/85 backdrop-blur-md border-b border-slate-200/70 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Document Vault</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link 
              to={`/document/${docId}/chat`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-all active:scale-95"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Ask AI Questions</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">


        {/* ── Title Banner & Actions ── */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-2">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/60 text-indigo-700 text-xs font-semibold">
              <Sparkles className="w-3 h-3" />
              <span>{documentType}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {document.title || document.originalFileName || 'Legal Document Analysis'}
            </h1>
            <p className="text-slate-400 text-xs">
              Analyzed on {new Date(document.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => handleDownload('pdf')}
              disabled={downloadingFormat === 'pdf'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 text-slate-700 hover:text-indigo-700 text-xs font-semibold rounded-xl transition-all shadow-2xs cursor-pointer disabled:opacity-50"
              title="Download professional PDF report"
            >
              <FileDown className="w-4 h-4 text-indigo-600" />
              <span>{downloadingFormat === 'pdf' ? 'Generating PDF...' : 'Download PDF'}</span>
            </button>

            <button
              onClick={() => handleDownload('md')}
              disabled={downloadingFormat === 'md'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-all shadow-2xs cursor-pointer disabled:opacity-50"
              title="Download Markdown summary"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span>{downloadingFormat === 'md' ? 'Exporting...' : 'Download Markdown'}</span>
            </button>

            <button
              onClick={handleListen}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 border text-xs font-semibold rounded-xl transition-all shadow-2xs cursor-pointer ${
                isPlaying 
                  ? 'bg-amber-50 text-amber-800 border-amber-300' 
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {isPlaying ? <VolumeX className="w-4 h-4 text-amber-600" /> : <Volume2 className="w-4 h-4 text-indigo-600" />}
              <span>{isPlaying ? 'Stop Audio' : 'Listen Summary'}</span>
            </button>
            <Link
              to={`/document/${docId}/chat`}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-all active:scale-95"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Chat with Document</span>
            </Link>
          </div>
        </div>

        {/* ── Offline / Simulated Mode Banner ── */}
        {isSimulated && (
          <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900 shadow-2xs">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-bold text-amber-950">Offline Heuristic Mode Active</p>
              <p className="leading-relaxed">
                This report was generated using local text extraction heuristics because no live <code className="px-1 py-0.5 bg-amber-100 rounded">GEMINI_API_KEY</code> or <code className="px-1 py-0.5 bg-amber-100 rounded">OPENAI_API_KEY</code> is configured in <code className="px-1 py-0.5 bg-amber-100 rounded">backend/.env</code>. Add an API key and re-run analysis for full LLM intelligence.
              </p>
            </div>
          </div>
        )}

        {/* ── Risk Score Highlight Card ── */}
        <div className={`rounded-2xl p-5 border flex items-center justify-between ${
          riskScore === 'High' 
            ? 'bg-rose-50/70 border-rose-200 text-rose-900' 
            : riskScore === 'Moderate' 
            ? 'bg-amber-50/70 border-amber-200 text-amber-900' 
            : 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
        }`}>
          <div className="flex items-center gap-3.5">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
              riskScore === 'High' ? 'bg-rose-100 text-rose-600' : riskScore === 'Moderate' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
            }`}>
              {riskScore === 'High' ? <ShieldAlert className="w-6 h-6" /> : riskScore === 'Moderate' ? <AlertTriangle className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider opacity-80">Risk Assessment</p>
              <h3 className="text-xl font-bold tracking-tight">{riskScore} Legal Risk</h3>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black">{risks.length}</p>
            <p className="text-[11px] font-medium opacity-80">verified risk clauses</p>
          </div>
        </div>

        {/* ── Main Two-Column Analysis Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left Column: Summary, Key Takeaways, Risks, Action Steps */}
          <div className="lg:col-span-2 space-y-6">

            {/* Plain Language Summary */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6 space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-bold text-slate-900">Plain Language Summary</h2>
              </div>
              <div className="space-y-3">
                {summaryParagraphs.map((para, i) => (
                  <p key={i} className="text-slate-600 text-xs sm:text-sm leading-relaxed bg-slate-50/70 rounded-xl p-4 border border-slate-100">
                    {para}
                  </p>
                ))}
              </div>
            </div>

            {/* Key Takeaways */}
            {keyTakeaways.length > 0 && (
              <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6 space-y-4">
                <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                  <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <h2 className="text-sm font-bold text-slate-900">Key Takeaways & Core Terms</h2>
                </div>
                <ul className="space-y-2.5">
                  {keyTakeaways.map((takeaway, i) => (
                    <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 bg-emerald-50/30 border border-emerald-100/60 rounded-xl p-3.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                      <span className="leading-relaxed">{takeaway}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Risk Warnings with Severity Badges and Verbatim Source Quotes */}
            {risks.length > 0 && (
              <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6 space-y-4">
                <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                  <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <h2 className="text-sm font-bold text-slate-900">Identified Legal Risks & Penalty Clauses</h2>
                </div>
                <div className="space-y-4">
                  {risks.map((risk, i) => {
                    const isHigh = risk.severity === 'high';
                    const isMed = risk.severity === 'medium';
                    const badgeStyles = isHigh
                      ? 'bg-rose-100 text-rose-700 border-rose-200'
                      : isMed
                      ? 'bg-amber-100 text-amber-700 border-amber-200'
                      : 'bg-blue-50 text-blue-700 border-blue-200';

                    return (
                      <div key={i} className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4.5 space-y-3">
                        <div className="flex items-start justify-between gap-2.5">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                            {risk.title}
                          </h3>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border shrink-0 ${badgeStyles}`}>
                            {risk.severity} Risk
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed">
                          {risk.explanation}
                        </p>

                        {/* Verbatim Source Quote Callout */}
                        {risk.sourceQuote && (
                          <div className="bg-white border border-slate-200 rounded-lg p-3 flex items-start gap-2.5 text-[11px] text-slate-600 italic">
                            <Quote className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <div className="space-y-0.5">
                              <span className="not-italic text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                                Verbatim clause quote{risk.page ? ` (Page ${risk.page})` : ''}:
                              </span>
                              <span>"{risk.sourceQuote}"</span>
                            </div>
                          </div>
                        )}

                        {/* High Severity Lawyer Callout */}
                        {isHigh && (
                          <div className="bg-rose-50/80 border border-rose-200 rounded-xl p-3 flex items-start gap-2.5 text-[11px] text-rose-900">
                            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                            <div className="space-y-0.5">
                              <span className="font-bold text-rose-950 block">Consider consulting a lawyer:</span>
                              <span>This clause poses elevated legal or financial risk. We strongly recommend having an attorney review this section before proceeding.</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Action Items */}
            {actionItems.length > 0 && (
              <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6 space-y-4">
                <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <ListChecks className="w-4 h-4" />
                  </div>
                  <h2 className="text-sm font-bold text-slate-900">Recommended Action Items</h2>
                </div>
                <div className="space-y-3">
                  {actionItems.map((item, i) => (
                    <div key={i} className="flex items-start gap-3.5 bg-slate-50/60 border border-slate-100 rounded-xl p-4">
                      <div className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                        {i + 1}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs sm:text-sm font-bold text-slate-900">{item.task}</p>
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            item.priority === 'high' ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {item.priority} priority
                          </span>
                        </div>
                        {item.dueDate && (
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>Due: {item.dueDate}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Right Rail: Parties, Key Dates, Chat CTA, File Metadata */}
          <div className="space-y-5">

            {/* Chat Assistant CTA */}
            <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-6 text-center space-y-3.5 shadow-xs relative overflow-hidden">
              <div className="w-11 h-11 bg-white/10 rounded-xl flex items-center justify-center mx-auto text-indigo-300">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-white">Ask Legal Questions</h3>
              <p className="text-slate-300 text-xs leading-relaxed">
                Chat with this document. Ask questions in plain English or your preferred regional language.
              </p>
              <Link 
                to={`/document/${docId}/chat`} 
                className="block w-full py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-900 font-semibold text-xs rounded-xl shadow-xs transition-colors"
              >
                Launch Document Chat →
              </Link>
            </div>

            {/* Named Parties */}
            {parties.length > 0 && (
              <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 pb-2 border-b border-slate-100">
                  <Users className="w-4 h-4 text-indigo-600" />
                  <span>Named Parties</span>
                </div>
                <div className="space-y-2">
                  {parties.map((party, i) => (
                    <div key={i} className="text-xs bg-slate-50 rounded-lg p-2.5 text-slate-800 font-medium border border-slate-100">
                      {party}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key Dates & Deadlines */}
            {keyDates.length > 0 && (
              <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 pb-2 border-b border-slate-100">
                  <Calendar className="w-4 h-4 text-indigo-600" />
                  <span>Key Dates & Deadlines</span>
                </div>
                <div className="space-y-2.5">
                  {keyDates.map((item, i) => (
                    <div key={i} className="text-xs bg-slate-50 rounded-lg p-3 border border-slate-100 space-y-1">
                      <div className="flex items-center justify-between font-semibold text-slate-900">
                        <span>{item.label}</span>
                        {item.date && (
                          <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                            {item.date}
                          </span>
                        )}
                      </div>
                      {item.note && (
                        <p className="text-[11px] text-slate-500 leading-tight">{item.note}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* File Metadata */}
            <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-5 space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">File Metadata</h3>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">File Name</span>
                  <span className="font-semibold text-slate-800 truncate max-w-[150px]">{document.originalFileName || document.filename}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Document Type</span>
                  <span className="font-semibold text-slate-800">{documentType}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Extraction Method</span>
                  <span className="font-semibold text-slate-800">{document.extractionMethod || 'pdf-parse'}</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Pages</span>
                  <span className="font-semibold text-slate-800">{document.pageCount || 1}</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-500">Analysis Engine</span>
                  <span className={`font-semibold ${isSimulated ? 'text-amber-600' : 'text-indigo-600'}`}>
                    {document.aiProvider || analysis?._meta?.provider || 'LegalMitra LLM Pipeline'}
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* ── Consistent Legal Advice Disclaimer ── */}
        <LegalDisclaimer className="mt-6" />

      </main>

    </div>
  );
};
