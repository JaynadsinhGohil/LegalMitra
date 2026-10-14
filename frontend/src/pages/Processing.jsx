import React, { useEffect, useState, useContext, useRef } from 'react';
import { useNavigate, useSearchParams, useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { fetchWithAuth } from '../services/api';
import { 
  FileSearch, 
  BrainCircuit, 
  CheckCircle2, 
  ShieldCheck, 
  AlertCircle, 
  RotateCw, 
  ArrowLeft,
  Sparkles
} from 'lucide-react';

export const Processing = () => {
  const { token } = useContext(AuthContext);
  const routeParams = useParams();
  const [searchParams] = useSearchParams();
  const docId = routeParams.id || searchParams.get('id');
  const navigate = useNavigate();

  const [documentStatus, setDocumentStatus] = useState('extracting');
  const [failureReason, setFailureReason] = useState(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const pollIntervalRef = useRef(null);

  const stopPolling = () => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  };

  const pollStatus = async () => {
    try {
      const res = await fetchWithAuth(`/documents/${docId}/status`, {}, token);
      if (res && res.ok) {
        const result = await res.json();
        const currentStatus = result.status || result.data?.status;
        const currentFailureReason = result.failureReason || result.data?.failureReason || result.data?.errorMessage;

        setDocumentStatus(currentStatus || 'extracting');

        if (currentStatus === 'completed') {
          stopPolling();
          // Navigate smoothly to results
          setTimeout(() => {
            navigate(`/document/${docId}/results`);
          }, 800);
        } else if (currentStatus === 'failed' || currentStatus === 'error') {
          stopPolling();
          setFailureReason(currentFailureReason || 'Unable to extract text from this document.');
        }
      }
    } catch (err) {
      console.error('Error polling document status:', err);
    }
  };

  useEffect(() => {
    if (!docId) {
      navigate('/upload');
      return;
    }

    // Initial check
    pollStatus();

    // Start polling every 1500ms
    pollIntervalRef.current = setInterval(pollStatus, 1500);

    return () => {
      stopPolling();
    };
  }, [docId, token, navigate]);

  const handleRetry = async () => {
    setIsRetrying(true);
    setFailureReason(null);
    setDocumentStatus('extracting');

    try {
      const res = await fetchWithAuth(`/documents/${docId}/process`, {
        method: 'POST'
      }, token);

      if (res && res.ok) {
        // Restart polling
        stopPolling();
        pollIntervalRef.current = setInterval(pollStatus, 1500);
      } else {
        const errData = await res.json().catch(() => ({}));
        setDocumentStatus('failed');
        setFailureReason(errData.message || 'Retry request failed. Please try again.');
      }
    } catch (err) {
      setDocumentStatus('failed');
      setFailureReason('Connection error while attempting to retry.');
    } finally {
      setIsRetrying(false);
    }
  };

  // Determine active step index: 1: Extracting text, 2: Analyzing, 3: Done
  const getStageIndex = () => {
    if (documentStatus === 'completed') return 3;
    if (documentStatus === 'analyzing' || documentStatus === 'processing') return 2;
    return 1; // 'uploaded', 'extracting'
  };

  const activeIndex = getStageIndex();

  const stages = [
    {
      num: 1,
      label: 'Extracting text',
      sub: 'Scanning PDF text layer, DOCX content, or OCR image fallback',
      icon: FileSearch
    },
    {
      num: 2,
      label: 'Analyzing',
      sub: 'Evaluating key clauses, liabilities, and legal obligations',
      icon: BrainCircuit
    },
    {
      num: 3,
      label: 'Done',
      sub: 'Plain-language summary and risk report ready',
      icon: CheckCircle2
    }
  ];

  return (
    <main className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-xs border border-slate-200/80 p-8 sm:p-10 flex flex-col items-center space-y-7">

        {/* ── Failed Error State ── */}
        {documentStatus === 'failed' || documentStatus === 'error' ? (
          <div className="w-full flex flex-col items-center text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-xs">
              <AlertCircle className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                Document Processing Failed
              </h1>
              <p className="text-slate-600 text-xs sm:text-sm max-w-sm">
                {failureReason || 'An error occurred during text extraction or clause parsing.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full pt-2">
              <button
                onClick={handleRetry}
                disabled={isRetrying}
                className="w-full sm:flex-1 h-11 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs tracking-wide flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-60 cursor-pointer"
              >
                <RotateCw className={`w-4 h-4 ${isRetrying ? 'animate-spin' : ''}`} />
                {isRetrying ? 'Retrying...' : 'Retry Processing'}
              </button>

              <Link
                to="/upload"
                className="w-full sm:w-auto h-11 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs tracking-wide flex items-center justify-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Upload New Document
              </Link>
            </div>
          </div>
        ) : (
          /* ── In-Progress / Done Stages ── */
          <>
            {/* ── Animated Center Pulse ── */}
            <div className="relative w-24 h-24 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-indigo-50 animate-ping opacity-60" />
              <div className="relative w-20 h-20 rounded-full bg-gradient-to-tr from-blue-50 to-indigo-100 border border-indigo-200 flex items-center justify-center text-indigo-600 shadow-xs">
                {documentStatus === 'completed' ? (
                  <CheckCircle2 className="w-9 h-9 text-emerald-600" />
                ) : (
                  <Sparkles className="w-9 h-9 animate-pulse" />
                )}
              </div>
            </div>

            {/* ── Heading ── */}
            <div className="text-center space-y-1.5">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                {documentStatus === 'completed' ? 'Processing Complete!' : 'Processing Legal Document'}
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm">
                {documentStatus === 'completed' 
                  ? 'Redirecting to your analysis report...' 
                  : 'AI pipeline is extracting clauses and analyzing terms.'}
              </p>
            </div>

            {/* ── Visual Vertical Stepper ── */}
            <div className="w-full space-y-3 pt-2">
              {stages.map((s) => {
                const isCompleted = activeIndex > s.num || (s.num === 3 && documentStatus === 'completed');
                const isActive = activeIndex === s.num && documentStatus !== 'completed';

                return (
                  <div 
                    key={s.num} 
                    className={`flex items-start gap-3.5 p-3.5 rounded-2xl transition-all border ${
                      isActive 
                        ? 'bg-indigo-50/50 border-indigo-200/80 shadow-2xs' 
                        : isCompleted 
                        ? 'bg-white border-slate-100' 
                        : 'bg-slate-50/40 border-transparent opacity-40'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 transition-all ${
                      isCompleted 
                        ? 'bg-emerald-500 text-white shadow-2xs' 
                        : isActive 
                        ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-2xs' 
                        : 'bg-slate-200 text-slate-400'
                    }`}>
                      {isCompleted ? <CheckCircle2 className="w-4 h-4 stroke-[2.5]" /> : <s.icon className="w-4 h-4" />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className={`text-xs font-bold ${isActive ? 'text-indigo-950' : isCompleted ? 'text-slate-800' : 'text-slate-400'}`}>
                          {s.label}
                        </p>
                        {isActive && (
                          <span className="text-[10px] font-semibold text-indigo-600 animate-pulse">In Progress...</span>
                        )}
                        {isCompleted && (
                          <span className="text-[10px] font-semibold text-emerald-600">Done</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{s.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── Security Trust Note ── */}
            <div className="pt-2 flex items-center gap-1.5 text-[11px] text-slate-400 text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>You will be automatically redirected to your report</span>
            </div>
          </>
        )}

      </div>
    </main>
  );
};
