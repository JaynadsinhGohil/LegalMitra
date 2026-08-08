import React, { useContext, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams, useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export const Chat = () => {
  const { token, API_URL, user } = useContext(AuthContext);
  const routeParams = useParams();
  const [searchParams] = useSearchParams();
  const docId = routeParams.id || searchParams.get('id');
  const navigate = useNavigate();

  const [documentInfo, setDocumentInfo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef(null);

  const quickPrompts = [
    'What are the main risks in this document?',
    'What are my key rights and obligations?',
    'What is the payment or penalty clause?',
    'Summarize this document in simple language.',
    'What deadlines should I be aware of?',
  ];

  useEffect(() => {
    if (!docId) { navigate('/upload'); return; }
    const fetchDetails = async () => {
      try {
        const [docRes, msgRes] = await Promise.all([
          fetch(`${API_URL}/documents/${docId}`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_URL}/chat/history/${docId}`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        if (docRes.ok) setDocumentInfo(await docRes.json());
        if (msgRes.ok) setMessages(await msgRes.json());
      } catch (err) { console.error(err); }
    };
    fetchDetails();
  }, [docId, token, API_URL, navigate]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async (text) => {
    const msgText = (text || inputText).trim();
    if (!msgText || isTyping) return;
    setInputText('');
    const userMsg = { role: 'user', content: msgText, _id: Date.now() };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);
    try {
      const res = await fetch(`${API_URL}/chat/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ documentId: docId, message: msgText }),
      });
      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [...prev, { role: 'assistant', content: data.reply || data.message, _id: Date.now() + 1 }]);
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', _id: Date.now() + 1 }]);
      }
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Connection error. Please check your network.', _id: Date.now() + 1 }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="h-screen bg-white flex flex-col pt-16">
      {/* ── Top Bar ── */}
      <div className="bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors">
            <span className="material-symbols-outlined text-base">{sidebarOpen ? 'sidebar' : 'menu'}</span>
          </button>
          <div className="w-px h-5 bg-slate-200" />
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-blue-100 flex items-center justify-center">
              <span className="material-symbols-outlined text-blue-600 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
            </div>
            <span className="text-sm font-semibold text-slate-800 truncate max-w-xs">
              {documentInfo?.analysisResults?.title || documentInfo?.filename || 'Legal Document Chat'}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-bold px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />RAG Active
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link to={`/document/${docId}/results`} className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-600 font-medium transition-colors px-3 py-1.5 rounded-lg hover:bg-blue-50">
            <span className="material-symbols-outlined text-sm">analytics</span>View Results
          </Link>
          <Link to="/dashboard" className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-medium transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-100">
            <span className="material-symbols-outlined text-sm">arrow_back</span>Vault
          </Link>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Sidebar ── */}
        {sidebarOpen && (
          <div className="w-64 lg:w-72 border-r border-slate-200 bg-slate-50 flex flex-col shrink-0 overflow-y-auto">
            <div className="p-4 space-y-4">
              {/* Document Info */}
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Document</p>
                <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-800 line-clamp-2">{documentInfo?.analysisResults?.title || documentInfo?.filename || '—'}</p>
                  <p className="text-[10px] text-slate-400 font-mono">{documentInfo?.filename || ''}</p>
                </div>
              </div>

              {/* Quick Prompts */}
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Quick Questions</p>
                <div className="space-y-1.5">
                  {quickPrompts.map((prompt) => (
                    <button key={prompt} onClick={() => sendMessage(prompt)}
                      className="w-full text-left text-xs text-slate-600 bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 px-3 py-2.5 rounded-xl transition-all leading-relaxed">
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Disclaimer */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[10px] text-amber-700 leading-relaxed">
                <span className="font-semibold">Disclaimer:</span> AI answers are for guidance only. Not legal advice. Consult a lawyer for serious matters.
              </div>
            </div>
          </div>
        )}

        {/* ── Main Chat Area ── */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-6 space-y-4">
            {messages.length === 0 && !isTyping && (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-12">
                <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center">
                  <span className="material-symbols-outlined text-blue-500 text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-800">Ask Me Anything About This Document</h3>
                  <p className="text-sm text-slate-400 max-w-xs">The AI has indexed your document. Ask about clauses, risks, deadlines, or your rights.</p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 max-w-md">
                  {quickPrompts.slice(0, 3).map((p) => (
                    <button key={p} onClick={() => sendMessage(p)}
                      className="text-xs bg-blue-50 text-blue-700 border border-blue-100 hover:bg-blue-100 px-3 py-1.5 rounded-full transition-colors">
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div key={msg._id} className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                  {msg.role === 'user'
                    ? (user?.username?.[0] || 'U').toUpperCase()
                    : <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>}
                </div>
                {/* Bubble */}
                <div className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-sm'
                    : 'bg-slate-100 text-slate-800 rounded-tl-sm border border-slate-200'
                  }`}>
                  {msg.content}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                  <span className="material-symbols-outlined text-slate-600 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                </div>
                <div className="bg-slate-100 border border-slate-200 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
                  {[0, 1, 2].map((i) => <span key={i} className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* ── Input Bar ── */}
          <div className="border-t border-slate-200 bg-white px-4 py-3">
            <div className="flex items-end gap-3 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Ask about your document... (Enter to send, Shift+Enter for new line)"
                rows={1}
                className="flex-1 resize-none bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none leading-relaxed"
                style={{ maxHeight: '120px' }}
              />
              <button onClick={() => sendMessage()} disabled={!inputText.trim() || isTyping}
                className="w-9 h-9 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition-colors shrink-0">
                <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
              </button>
            </div>
            <p className="text-[10px] text-slate-400 text-center mt-2">LegalMitra AI may make mistakes. This is not legal advice.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
