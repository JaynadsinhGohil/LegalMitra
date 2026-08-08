import React, { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export const Dashboard = () => {
  const { user, token, API_URL, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => { fetchDocuments(); }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/documents`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('Failed to load documents.');
      const data = await res.json();
      setDocuments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('Delete this document and all its data?')) return;
    setDeletingId(id);
    try {
      const res = await fetch(`${API_URL}/documents/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setDocuments((prev) => prev.filter((d) => d._id !== id));
    } catch (err) { alert('Error: ' + err.message); }
    finally { setDeletingId(null); }
  };

  const filtered = documents.filter((doc) => {
    const title = (doc.analysisResults?.title || doc.filename || '').toLowerCase();
    return title.includes(searchQuery.toLowerCase()) && (statusFilter === 'all' || doc.status === statusFilter);
  });

  const stats = {
    total: documents.length,
    completed: documents.filter((d) => d.status === 'completed').length,
    processing: documents.filter((d) => d.status === 'processing').length,
    highRisks: documents.reduce((acc, d) => acc + (d.analysisResults?.risks?.filter((r) => r.severity === 'high' || r.severity === 'Severe').length || 0), 0),
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── App Header ── */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-slate-900 font-extrabold text-lg tracking-tight hover:opacity-80 transition-opacity">
            <span className="material-symbols-outlined text-blue-600 text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>gavel</span>
            <span>LegalMitra</span>
            <span className="bg-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full">AI</span>
          </Link>
          {/* Nav Actions */}
          <div className="flex items-center gap-4">
            <Link to="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs">
                {user?.username?.charAt(0).toUpperCase() || 'U'}
              </div>
              <span className="hidden sm:block text-sm font-semibold text-slate-700">{user?.username}</span>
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">My Document Vault</h1>
            <p className="text-slate-500 text-sm mt-1">Welcome back, <span className="font-semibold text-slate-700">{user?.username}</span>. Manage and analyze your legal documents.</p>
          </div>
          <Link to="/upload" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-colors shrink-0">
            <span className="material-symbols-outlined text-base">upload_file</span>
            Upload New Document
          </Link>
        </div>

        {/* ── Stats Grid ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Documents', value: stats.total, icon: 'folder', color: 'blue' },
            { label: 'RAG Indexed', value: stats.completed, icon: 'psychology', color: 'emerald' },
            { label: 'High Risk Alerts', value: stats.highRisks, icon: 'warning', color: 'rose' },
            { label: 'Processing', value: stats.processing, icon: 'hourglass_top', color: 'amber' },
          ].map((s) => (
            <div key={s.label} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-slate-500 font-medium">{s.label}</p>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-${s.color}-50 text-${s.color}-600`}>
                  <span className="material-symbols-outlined text-base">{s.icon}</span>
                </div>
              </div>
              <p className={`text-3xl font-extrabold text-${s.color}-600`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* ── Search & Filter ── */}
        <div className="flex flex-col sm:flex-row items-center gap-3 bg-white border border-slate-100 rounded-2xl p-4 shadow-sm">
          <div className="relative flex-1 w-full">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-base">search</span>
            <input
              type="text"
              placeholder="Search by document title or filename..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            {['all', 'completed', 'processing', 'error'].map((s) => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${statusFilter === s ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* ── Documents Grid ── */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-500 text-sm">Loading your vault...</p>
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center space-y-3">
            <span className="material-symbols-outlined text-rose-500 text-4xl">error</span>
            <p className="text-rose-700 font-medium text-sm">{error}</p>
            <button onClick={fetchDocuments} className="px-4 py-2 bg-rose-600 text-white text-xs font-semibold rounded-xl hover:bg-rose-700 transition-colors">Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-14 text-center space-y-4">
            <div className="w-16 h-16 bg-blue-50 text-blue-400 rounded-full flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-3xl">description</span>
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-800">No documents found</h3>
              <p className="text-slate-400 text-sm">
                {searchQuery || statusFilter !== 'all' ? 'Try adjusting your search or filters.' : 'Upload your first legal document to get started.'}
              </p>
            </div>
            <Link to="/upload" className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-sm">
              <span className="material-symbols-outlined text-base">add</span>Upload Document
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((doc) => {
              const isCompleted = doc.status === 'completed';
              const isProcessing = doc.status === 'processing';
              const title = doc.analysisResults?.title || doc.filename || 'Legal Document';
              const excerpt = doc.analysisResults?.summary?.[0] || 'Processing document...';
              const risks = doc.analysisResults?.risks?.length || 0;
              const highRisks = doc.analysisResults?.risks?.filter((r) => r.severity === 'high' || r.severity === 'Severe').length || 0;

              return (
                <div key={doc._id} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${isCompleted ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          : isProcessing ? 'bg-amber-50 text-amber-700 border border-amber-100 animate-pulse'
                            : 'bg-rose-50 text-rose-700 border border-rose-100'
                        }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {doc.status}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(doc.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">{title}</h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">{excerpt}</p>
                    </div>
                    {isCompleted && (
                      <div className="flex items-center gap-3 text-xs border-t border-slate-100 pt-2">
                        <span className="flex items-center gap-1 text-slate-500">
                          <span className="material-symbols-outlined text-amber-500 text-sm">shield</span>{risks} Risks
                        </span>
                        {highRisks > 0 && (
                          <span className="flex items-center gap-1 bg-rose-50 text-rose-600 font-semibold px-2 py-0.5 rounded border border-rose-100">
                            <span className="material-symbols-outlined text-sm">warning</span>{highRisks} Critical
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    {isCompleted ? (
                      <div className="flex items-center gap-2 flex-1">
                        <Link to={`/document/${doc._id}/results`} className="flex-1 text-center py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1">
                          <span className="material-symbols-outlined text-sm">analytics</span>Results
                        </Link>
                        <Link to={`/document/${doc._id}/chat`} className="flex-1 text-center py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1">
                          <span className="material-symbols-outlined text-sm">forum</span>Chat
                        </Link>
                      </div>
                    ) : isProcessing ? (
                      <Link to={`/document/${doc._id}/processing`} className="flex-1 text-center py-2 px-3 bg-amber-100 text-amber-700 text-xs font-semibold rounded-lg flex items-center justify-center gap-1">
                        <span className="material-symbols-outlined text-sm animate-spin">sync</span>Processing...
                      </Link>
                    ) : (
                      <span className="text-xs text-rose-500 font-medium">Failed — retry upload</span>
                    )}
                    <button onClick={(e) => handleDelete(doc._id, e)} disabled={deletingId === doc._id}
                      className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
