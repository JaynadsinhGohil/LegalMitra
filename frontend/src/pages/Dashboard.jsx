import React, { useEffect, useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { documentService } from '../services/documentService';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { EmptyState } from '../components/common/EmptyState';

export const Dashboard = () => {
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(location.state?.message || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Deletion modal state
  const [documentToDelete, setDocumentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await documentService.getDocuments(token);
      setDocuments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Unable to load your documents.');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = (doc, e) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteError(null);
    setDocumentToDelete(doc);
  };

  const handleConfirmDelete = async () => {
    if (!documentToDelete) return;
    const targetId = documentToDelete.id || documentToDelete._id;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await documentService.deleteDocument(targetId, token);
      setDocuments((prev) => prev.filter((d) => (d.id || d._id) !== targetId));
      setNotice('Document deleted successfully.');
      setDocumentToDelete(null);
    } catch (err) {
      setDeleteError(err.message || 'Unable to delete this document. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return 'N/A';
    return bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(0)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const filtered = documents.filter((doc) => {
    const title = (doc.title || doc.originalFileName || '').toLowerCase();
    const docType = (doc.documentType || '').toLowerCase();
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = title.includes(query) || docType.includes(query);
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: documents.length,
    uploaded: documents.filter((d) => d.status === 'uploaded').length,
    processing: documents.filter((d) => d.status === 'processing').length,
    completed: documents.filter((d) => d.status === 'completed').length,
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── App Header ── */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-slate-900 font-extrabold text-lg tracking-tight hover:opacity-80 transition-opacity">
            <span className="material-symbols-outlined text-blue-600 text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>gavel</span>
            <span>LegalMitra</span>
            <span className="bg-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full">AI</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs">
                {(user?.name || user?.username || 'U').charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:block text-sm font-semibold text-slate-700">{user?.name || user?.username}</span>
            </Link>
            <button
              onClick={() => { logout(); navigate('/signin'); }}
              className="text-xs text-slate-500 hover:text-rose-600 font-medium transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">logout</span>
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ── Notice Alert Banner ── */}
        {notice && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-sm flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-emerald-600 text-base shrink-0">check_circle</span>
              <span>{notice}</span>
            </div>
            <button onClick={() => setNotice(null)} className="text-emerald-600 hover:text-emerald-800 text-xs font-bold">
              ✕
            </button>
          </div>
        )}

        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">My Document Vault</h1>
            <p className="text-slate-500 text-sm mt-1">
              Welcome back, <span className="font-semibold text-slate-700">{user?.name || user?.username}</span>. Manage and view your legal documents.
            </p>
          </div>
          <Link to="/upload" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-colors shrink-0">
            <span className="material-symbols-outlined text-base">upload_file</span>
            Upload Document
          </Link>
        </div>

        {/* ── Statistics Grid ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-slate-500 font-medium">Total Documents</p>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600">
                <span className="material-symbols-outlined text-base">folder</span>
              </div>
            </div>
            <p className="text-3xl font-extrabold text-blue-600">{stats.total}</p>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-slate-500 font-medium">Uploaded</p>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-50 text-emerald-600">
                <span className="material-symbols-outlined text-base">cloud_done</span>
              </div>
            </div>
            <p className="text-3xl font-extrabold text-emerald-600">{stats.uploaded}</p>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <p className="text-xs text-slate-500 font-medium">RAG Indexed</p>
                <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-full">Coming Soon</span>
              </div>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-amber-50 text-amber-600">
                <span className="material-symbols-outlined text-base">psychology</span>
              </div>
            </div>
            <p className="text-3xl font-extrabold text-amber-600">0</p>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <p className="text-xs text-slate-500 font-medium">Risk Alerts</p>
                <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-full">Coming Soon</span>
              </div>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-rose-50 text-rose-600">
                <span className="material-symbols-outlined text-base">warning</span>
              </div>
            </div>
            <p className="text-3xl font-extrabold text-rose-600">0</p>
          </div>
        </div>

        {/* ── Search & Filter Bar ── */}
        <div className="flex flex-col sm:flex-row items-center gap-3 bg-white border border-slate-100 rounded-2xl p-4 shadow-sm">
          <div className="relative flex-1 w-full">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-base">search</span>
            <input
              type="text"
              placeholder="Search by title, filename, or document type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>
          <div className="flex items-center gap-2">
            {['all', 'uploaded', 'processing', 'completed', 'failed'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                  statusFilter === s ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* ── Documents Grid / States ── */}
        {loading ? (
          <LoadingSpinner label="Loading your vault documents..." />
        ) : error ? (
          <ErrorMessage message="Unable to load your documents." onRetry={fetchDocuments} />
        ) : documents.length === 0 ? (
          <EmptyState
            title="No documents yet"
            description="Upload your first legal document to get started."
            actionLink="/upload"
            actionLabel="Upload Document"
          />
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-2xl p-10 text-center space-y-4 shadow-sm">
            <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-2xl">search_off</span>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">No documents match your search</h3>
              <p className="text-xs text-slate-500 mt-1">Try clearing your search query or selecting another status filter.</p>
            </div>
            <button
              onClick={() => { setSearchQuery(''); setStatusFilter('all'); }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Clear Search & Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((doc) => {
              const docId = doc.id || doc._id;
              const docTypeLabel = (doc.documentType || 'Document').replace(/_/g, ' ').toUpperCase();

              return (
                <div
                  key={docId}
                  className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                        {docTypeLabel}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize ${
                        doc.status === 'uploaded' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                        doc.status === 'completed' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                        doc.status === 'processing' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                        'bg-rose-50 text-rose-700 border-rose-100'
                      }`}>
                        {doc.status || 'Uploaded'}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-1">
                        {doc.title || doc.originalFileName}
                      </h3>
                      <p className="text-slate-400 text-xs mt-1 truncate">
                        {doc.originalFileName}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                      <div className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm text-slate-400">language</span>
                        <span>{doc.language || 'English'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-sm text-slate-400">hard_drive</span>
                        <span>{formatSize(doc.fileSize)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <span className="text-[11px] text-slate-400">
                      {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : 'Recent'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => confirmDelete(doc, e)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors rounded-lg hover:bg-rose-50 cursor-pointer"
                        title="Delete Document"
                      >
                        <span className="material-symbols-outlined text-base">delete</span>
                      </button>
                      <Link
                        to={`/documents/${docId}`}
                        className="px-3.5 py-1.5 bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <span>View</span>
                        <span className="material-symbols-outlined text-xs">arrow_forward</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* ── Delete Confirmation Modal ── */}
      {documentToDelete && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-xl">delete_forever</span>
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg">Delete Document?</h3>
                <p className="text-xs text-slate-400">This action will permanently delete the document file.</p>
              </div>
            </div>

            <p className="text-sm text-slate-600">
              Are you sure you want to permanently delete <span className="font-bold text-slate-800">{documentToDelete.title || documentToDelete.originalFileName}</span>? This action cannot be undone.
            </p>

            {deleteError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                <span className="material-symbols-outlined text-sm shrink-0">error</span>
                <span>{deleteError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDocumentToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                {isDeleting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-sm">delete</span>
                    Delete Document
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
