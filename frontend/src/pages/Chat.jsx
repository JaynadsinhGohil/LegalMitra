import React, { useContext, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams, useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Bot, 
  Send, 
  ArrowLeft, 
  FileText, 
  Sparkles, 
  PanelLeftClose, 
  PanelLeft, 
  Quote,
  RotateCw,
  X,
  BookOpen
} from 'lucide-react';
import { fetchWithAuth } from '../services/api';
import { LegalDisclaimer } from '../components/common/LegalDisclaimer';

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
  const [sidebarOpen, setSidebarOpen] = useState(() => typeof window !== 'undefined' ? window.innerWidth >= 768 : true);
  const [activeCitation, setActiveCitation] = useState(null);
  const [lastFailedMessage, setLastFailedMessage] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!docId) { navigate('/upload'); return; }
    const fetchDetails = async () => {
      try {
        const [docRes, msgRes] = await Promise.all([
          fetchWithAuth(`/documents/${docId}`, {}, token),
          fetchWithAuth(`/chat/history/${docId}`, {}, token),
        ]);
        if (docRes && docRes.ok) {
          const docData = await docRes.json();
          setDocumentInfo(docData.data?.document || docData);
        }
        if (msgRes && msgRes.ok) {
          const history = await msgRes.json();
          setMessages(Array.isArray(history) ? history : []);
        }
      } catch (err) { console.error('Failed to load chat history:', err); }
    };
    fetchDetails();
  }, [docId, token, navigate]);

  useEffect(() => { 
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); 
  }, [messages, isTyping]);

  // Generate 3-4 dynamic suggested questions tailored to document type
  const getDynamicQuickPrompts = () => {
    const rawType = (
      documentInfo?.analysis?.documentType ||
      documentInfo?.analysisResults?.documentType ||
      documentInfo?.documentType ||
      documentInfo?.title ||
      ''
    ).toLowerCase();

    if (rawType.includes('lease') || rawType.includes('rent')) {
      return [
        'What is the penalty for breaking this lease early?',
        'When is rent due and what is the late fee policy?',
        'Who is responsible for repair costs and maintenance?',
        'Can the landlord enter the property without advance notice?'
      ];
    }
    if (rawType.includes('nda') || rawType.includes('disclosure') || rawType.includes('confidential')) {
      return [
        'How long do the confidentiality obligations remain in effect?',
        'What remedies or injunctions are available if a breach occurs?',
        'Is reverse-engineering or disclosure to contractors permitted?',
        'Are trade secrets protected indefinitely?'
      ];
    }
    if (rawType.includes('tax') || rawType.includes('assessment') || rawType.includes('property')) {
      return [
        'What is the total amount due and the final payment deadline?',
        'What is the penalty or interest rate if payment is missed?',
        'How long do I have to file an appeal or dispute the valuation?',
        'Can a tax lien or foreclosure action be initiated against the property?'
      ];
    }
    return [
      'What are the main legal risks and obligations in this document?',
      'What are my key rights and liabilities as a party?',
      'What strict deadlines or dates must I follow?',
      'Summarize this document in simple, plain English.'
    ];
  };

  const quickPrompts = getDynamicQuickPrompts();

  const sendMessage = async (textToUse) => {
    const msgText = (textToUse || inputText).trim();
    if (!msgText || isTyping) return;

    setInputText('');
    setLastFailedMessage(null);

    const userMsgId = Date.now().toString();
    const assistantMsgId = (Date.now() + 1).toString();

    const userMsg = { _id: userMsgId, role: 'user', content: msgText, timestamp: new Date() };
    const assistantPlaceholder = {
      _id: assistantMsgId,
      role: 'assistant',
      content: '',
      citations: [],
      timestamp: new Date(),
      isStreaming: true
    };

    setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
    setIsTyping(true);

    try {
      const response = await fetch(`${API_URL}/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ documentId: docId, message: msgText })
      });

      if (!response.ok) {
        throw new Error('Chat service encountered an error.');
      }

      const contentType = response.headers?.get?.('content-type') || '';
      if (contentType.includes('application/json')) {
        const jsonData = await response.json();
        const replyText = jsonData.reply || jsonData.message || jsonData.aiMsg?.content || '';
        const citations = jsonData.citations || jsonData.aiMsg?.citations || [];
        setMessages((prev) =>
          prev.map((m) =>
            m._id === assistantMsgId
              ? { ...m, content: replyText, citations, isStreaming: false }
              : m
          )
        );
        return;
      }

      if (!response.body) {
        throw new Error('Streaming response body unavailable.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const evt of events) {
          const trimmed = evt.trim();
          if (!trimmed.startsWith('data:')) continue;

          const dataStr = trimmed.replace(/^data:\s*/, '').trim();
          if (dataStr === '[DONE]') break;

          try {
            const parsed = JSON.parse(dataStr);
            if (parsed.type === 'delta' && parsed.delta) {
              setMessages((prev) =>
                prev.map((m) =>
                  m._id === assistantMsgId ? { ...m, content: m.content + parsed.delta } : m
                )
              );
            } else if (parsed.type === 'citations' && Array.isArray(parsed.citations)) {
              setMessages((prev) =>
                prev.map((m) =>
                  m._id === assistantMsgId ? { ...m, citations: parsed.citations } : m
                )
              );
            } else if (parsed.type === 'done') {
              setMessages((prev) =>
                prev.map((m) =>
                  m._id === assistantMsgId 
                    ? { ...m, isStreaming: false, citations: parsed.citations || m.citations } 
                    : m
                )
              );
            }
          } catch (parseErr) {
            // Partial JSON fragment, ignore
          }
        }
      }

      // Finalize streaming flag
      setMessages((prev) =>
        prev.map((m) =>
          m._id === assistantMsgId ? { ...m, isStreaming: false } : m
        )
      );

    } catch (err) {
      console.error('Chat stream error:', err);
      setLastFailedMessage(msgText);
      setMessages((prev) =>
        prev.map((m) =>
          m._id === assistantMsgId
            ? {
                ...m,
                isStreaming: false,
                isError: true,
                content: 'Sorry, I encountered an issue retrieving clauses from the document. Please click Retry below.'
              }
            : m
        )
      );
    } finally {
      setIsTyping(false);
    }
  };

  const handleRetryLast = () => {
    if (lastFailedMessage) {
      // Remove failed error assistant message
      setMessages((prev) => prev.slice(0, -2));
      sendMessage(lastFailedMessage);
    }
  };

  return (
    <div className="h-dvh max-h-dvh bg-[#F8FAFC] flex flex-col overflow-hidden">

      {/* ── Chat Top Header ── */}
      <header className="bg-white border-b border-slate-200/80 px-4 h-16 flex items-center justify-between shrink-0 z-30">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
          >
            {sidebarOpen ? <PanelLeftClose className="w-5 h-5" /> : <PanelLeft className="w-5 h-5" />}
          </button>
          
          <div className="w-px h-5 bg-slate-200" />
          
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-2xs">
              <Bot className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-slate-900 truncate max-w-[140px] xs:max-w-xs sm:max-w-md">
                {documentInfo?.title || documentInfo?.originalFileName || 'Legal Document Assistant'}
              </h2>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Grounded RAG Vector Search Active</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link 
            to={`/document/${docId}/results`} 
            className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Analysis Report</span>
          </Link>
          <Link 
            to="/dashboard" 
            className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Vault</span>
          </Link>
        </div>
      </header>

      {/* ── Main Chat Area ── */}
      <div className="flex flex-1 overflow-hidden relative">

        {/* ── Sidebar ── */}
        {sidebarOpen && (
          <>
            <div 
              className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-30 md:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="fixed inset-y-16 left-0 z-40 w-72 bg-white border-r border-slate-200/80 flex flex-col shrink-0 overflow-y-auto md:static md:inset-auto md:z-auto md:w-72 lg:w-80 shadow-lg md:shadow-none animate-in slide-in-from-left duration-200">
              <div className="p-4 space-y-5">

                {/* Document Overview Card */}
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Indexed File</p>
                  <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-3 space-y-1">
                    <p className="text-xs font-bold text-slate-800 line-clamp-2">
                      {documentInfo?.title || documentInfo?.originalFileName || 'Legal Document'}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {documentInfo?.analysis?.documentType || documentInfo?.documentType || 'Legal Document'}
                    </p>
                  </div>
                </div>

                {/* Dynamic Suggested Questions */}
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Suggested Questions</p>
                  <div className="space-y-1.5">
                    {quickPrompts.map((prompt) => (
                      <button 
                        key={prompt} 
                        onClick={() => sendMessage(prompt)}
                        className="w-full text-left text-xs text-slate-600 bg-white border border-slate-200/80 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 p-2.5 rounded-xl transition-all shadow-2xs leading-relaxed cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Legal Advice Disclaimer */}
                <LegalDisclaimer variant="banner" className="text-[11px] p-3" />

              </div>
            </aside>
          </>
        )}

        {/* ── Chat Messages & Input ── */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#F8FAFC]">

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4 max-w-4xl mx-auto w-full">

            {/* Top Informational Banner */}
            <div className="bg-blue-50/70 border border-blue-200/70 rounded-xl p-3 flex items-center justify-between text-xs text-blue-900">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                <span>Grounded Retrieval: Answers cite exact chunk sources and page numbers.</span>
              </div>
            </div>
            
            {messages.length === 0 && !isTyping && (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-16">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-50 to-indigo-50 border border-blue-100 text-indigo-600 flex items-center justify-center shadow-xs">
                  <Sparkles className="w-7 h-7" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <h3 className="text-base font-bold text-slate-900">Ask Anything About This Document</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    AI vector search has indexed your document. Ask about rights, penalties, obligations, or deadlines.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 max-w-md pt-2">
                  {quickPrompts.slice(0, 3).map((p) => (
                    <button 
                      key={p} 
                      onClick={() => sendMessage(p)}
                      className="text-xs bg-white text-indigo-700 border border-indigo-200/70 hover:bg-indigo-50 px-3 py-1.5 rounded-full transition-colors shadow-2xs font-medium cursor-pointer"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const hasCitations = Array.isArray(msg.citations) && msg.citations.length > 0;

              return (
                <div 
                  key={msg._id} 
                  className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''} animate-in fade-in duration-150`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 shadow-2xs ${
                    isUser 
                      ? 'bg-slate-900 text-white' 
                      : 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white'
                  }`}>
                    {isUser ? (user?.username?.[0] || 'U').toUpperCase() : <Bot className="w-4 h-4" />}
                  </div>

                  <div className={`max-w-[85%] sm:max-w-[75%] space-y-2`}>
                    <div className={`px-4 py-3 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-2xs ${
                      isUser
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-xs'
                        : msg.isError
                        ? 'bg-rose-50 border border-rose-200 text-rose-900 rounded-tl-xs'
                        : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs'
                    }`}>
                      {msg.content || (msg.isStreaming ? (
                        <span className="flex items-center gap-1.5 text-slate-400 italic">
                          <span>Reading document clauses...</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                        </span>
                      ) : '')}

                      {msg.isError && (
                        <div className="pt-2">
                          <button
                            onClick={handleRetryLast}
                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-600 text-white rounded-lg text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                            <span>Retry Question</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Citation Chips */}
                    {hasCitations && !msg.isStreaming && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">Sources:</span>
                        {msg.citations.map((c, idx) => (
                          <button
                            key={idx}
                            onClick={() => setActiveCitation(c)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200/80 px-2.5 py-0.5 rounded-full transition-colors cursor-pointer shadow-2xs"
                            title="Click to view verbatim source passage"
                          >
                            <BookOpen className="w-3 h-3 text-indigo-500" />
                            <span>Page {c.page || 1} Passage</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-2xs">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white border border-slate-200/80 px-4 py-3 rounded-2xl rounded-tl-xs flex items-center gap-1.5 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* ── Chat Input Bar ── */}
          <div className="border-t border-slate-200/80 bg-white px-4 py-3 shrink-0">
            <div className="max-w-4xl mx-auto space-y-1.5">
              <div className="flex items-end gap-2 bg-slate-50 border border-slate-200/90 rounded-2xl p-2 focus-within:bg-white focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all shadow-2xs">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => { 
                    if (e.key === 'Enter' && !e.shiftKey) { 
                      e.preventDefault(); 
                      sendMessage(); 
                    } 
                  }}
                  placeholder="Ask a question about this document... (Press Enter to send)"
                  rows={1}
                  className="flex-1 resize-none bg-transparent text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none px-2 py-1 leading-relaxed max-h-32"
                />
                <button 
                  onClick={() => sendMessage()} 
                  disabled={!inputText.trim() || isTyping}
                  className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition-all shrink-0 active:scale-95 shadow-xs cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              <LegalDisclaimer variant="compact" className="pt-1" />
            </div>
          </div>

        </div>

      </div>

      {/* ── Citation Inspection Modal ── */}
      {activeCitation && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-sm text-slate-900">
                  Document Source Passage (Page {activeCitation.page || 1})
                </h3>
              </div>
              <button 
                onClick={() => setActiveCitation(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-4 text-xs sm:text-sm text-slate-700 leading-relaxed font-mono">
              <Quote className="w-4 h-4 text-indigo-400 mb-1" />
              "{activeCitation.quote}"
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
              <span>Verified verbatim chunk citation</span>
              <button
                onClick={() => setActiveCitation(null)}
                className="px-4 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
