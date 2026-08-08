import React, { useEffect, useState, useContext } from 'react';
import { useNavigate, useSearchParams, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export const Processing = () => {
  const { token, API_URL } = useContext(AuthContext);
  const routeParams = useParams();
  const [searchParams] = useSearchParams();
  const docId = routeParams.id || searchParams.get('id');
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1 to 4 steps
  const [timeLeft, setTimeLeft] = useState(10); // 10 seconds total

  useEffect(() => {
    if (!docId) {
      navigate('/upload');
      return;
    }

    // Interval to count down time and update step visual
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Update step numbers sequentially
    const stepTimer = setInterval(() => {
      setStep((prev) => {
        if (prev >= 4) {
          clearInterval(stepTimer);
          return 4;
        }
        return prev + 1;
      });
    }, 2500);

    // Poll the backend to check status
    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch(`${API_URL}/documents/${docId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (res.ok) {
          const data = await res.json();
          if (data.status === 'completed') {
            clearInterval(pollInterval);
            clearInterval(timer);
            clearInterval(stepTimer);
            navigate(`/document/${docId}/results`);
          } else if (data.status === 'error') {
            clearInterval(pollInterval);
            clearInterval(timer);
            clearInterval(stepTimer);
            alert("Analysis failed. Please try again.");
            navigate('/upload');
          }
        }
      } catch (err) {
        console.error('Error polling document status:', err);
      }
    }, 2000);


    return () => {
      clearInterval(timer);
      clearInterval(stepTimer);
      clearInterval(pollInterval);
    };
  }, [docId, token, API_URL, navigate]);

  return (
    <main className="flex-grow flex items-center justify-center p-6 min-h-screen bg-slate-50">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-sm border border-slate-100 p-8 md:p-12 flex flex-col items-center space-y-8">

        {/* ── Animated Loader ── */}
        <div className="relative w-28 h-28 flex items-center justify-center">
          <svg className="w-full h-full text-blue-100" fill="none" stroke="currentColor" strokeWidth="4" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" />
          </svg>
          <svg className="w-full h-full text-blue-600 absolute top-0 left-0 animate-spin" fill="none" stroke="currentColor" strokeDasharray="283" strokeDashoffset="70" strokeWidth="4" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" strokeLinecap="round" />
          </svg>
          <span className="material-symbols-outlined text-blue-600 absolute text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>document_scanner</span>
        </div>

        {/* ── Title ── */}
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-extrabold text-slate-900">Analyzing Your Document</h1>
          <p className="text-slate-400 text-sm">Please wait while our RAG pipeline processes your file. Estimated time: ~{timeLeft}s</p>
        </div>

        {/* ── Progress Steps ── */}
        <div className="w-full space-y-0">
          {[
            { num: 1, label: 'OCR Text Extraction', sub: 'Reading all text from your document' },
            { num: 2, label: 'Chunking & Embedding', sub: 'Breaking document into semantic pieces' },
            { num: 3, label: 'Vector Store Indexing', sub: 'Storing chunks in RAG knowledge base' },
            { num: 4, label: 'Risk Analysis & Summary', sub: 'Generating plain-language report' },
          ].map((s, idx) => {
            const isCompleted = step > s.num;
            const isActive = step === s.num;
            const isPending = step < s.num;
            return (
              <div key={s.num} className="flex items-start gap-4">
                {/* Connector */}
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs transition-all ${isCompleted ? 'bg-blue-600 text-white' :
                      isActive ? 'bg-blue-50 border-2 border-blue-500 text-blue-600 pulse-icon' :
                        'bg-slate-100 text-slate-400 border-2 border-slate-200'
                    }`}>
                    {isCompleted ? (
                      <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                    ) : s.num}
                  </div>
                  {idx < 3 && <div className="w-px flex-1 bg-slate-200 my-1" style={{ minHeight: '24px' }} />}
                </div>

                <div className={`pb-6 pt-1 transition-opacity ${isPending ? 'opacity-40' : 'opacity-100'}`}>
                  <p className={`text-sm font-semibold ${isCompleted ? 'text-blue-600' : isActive ? 'text-slate-900' : 'text-slate-400'}`}>{s.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{isCompleted ? '✓ Done' : isActive ? 'In Progress...' : s.sub}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Footer Note ── */}
        <p className="text-[11px] text-slate-400 text-center max-w-xs leading-relaxed">
          Do not close this tab. You'll be automatically redirected to the results once analysis is complete.
        </p>
      </div>
    </main>
  );
};
