import React, { useEffect, useState, useContext, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { documentService } from '../services/documentService';
import { reminderService } from '../services/reminderService';
import { Skeleton } from '../components/ui/Skeleton';
import { Modal } from '../components/ui/Modal';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { EmptyState } from '../components/common/EmptyState';
import { StatusBadge } from '../components/common/StatusBadge';
import { 
  Folder, 
  UploadCloud, 
  FileText, 
  Search, 
  Trash2, 
  ArrowRight, 
  ShieldCheck, 
  HardDrive, 
  Globe, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  X,
  FileCheck2,
  Calendar,
  User
} from 'lucide-react';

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

  // Reminders state
  const [reminders, setReminders] = useState([]);
  const [loadingReminders, setLoadingReminders] = useState(true);
  const [dismissingId, setDismissingId] = useState(null);

  // Deletion modal state
  const [documentToDelete, setDocumentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const fetchDocuments = useCallback(async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoading(true);
      setError(null);
      const data = await documentService.getDocuments(token);
      setDocuments(Array.isArray(data) ? data : []);
    } catch (err) {
      if (!silent) setError(err.message || 'Unable to load your documents.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [token]);

  const fetchReminders = useCallback(async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoadingReminders(true);
      const data = await reminderService.getReminders(token);
      setReminders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load reminders:', err);
    } finally {
      if (!silent) setLoadingReminders(false);
    }
  }, [token]);

  useEffect(() => {
    fetchDocuments();
    fetchReminders();
  }, [fetchDocuments, fetchReminders]);

  // Real-time polling: fast (2s) while any document is processing, background (30s) otherwise, plus on tab focus
  const hasActiveProcessing = documents.some((d) =>
    ['uploaded', 'extracting', 'analyzing', 'processing'].includes(d.status)
  );

  useEffect(() => {
    if (!token) return;
    const intervalMs = hasActiveProcessing ? 2000 : 30000;
    const timer = setInterval(() => {
      fetchDocuments({ silent: true });
      fetchReminders({ silent: true });
    }, intervalMs);

    const handleFocus = () => {
      fetchDocuments({ silent: true });
      fetchReminders({ silent: true });
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', handleFocus);
    };
  }, [token, hasActiveProcessing, fetchDocuments, fetchReminders]);

  const handleDismissReminder = async (id, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      setDismissingId(id);
      await reminderService.dismissReminder(id, token);
      setReminders((prev) => prev.filter((r) => (r._id || r.id) !== id));
      setNotice('Deadline reminder dismissed.');
    } catch (err) {
      console.error('Failed to dismiss reminder:', err);
    } finally {
      setDismissingId(null);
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
      setReminders((prev) => prev.filter((r) => {
        const remDocId = r.documentId?._id || r.documentId?.id || r.documentId;
        return remDocId !== targetId;
      }));
      setNotice('Document successfully removed from your vault.');
      setDocumentToDelete(null);
    } catch (err) {
      setDeleteError(err.message || 'Unable to delete this document. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const getDueBadge = (dateString) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateString);
    target.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 0) {
      return { label: 'Overdue', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200' };
    }
    if (diffDays === 0) {
      return { label: 'Due Today', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200' };
    }
    if (diffDays === 1) {
      return { label: 'Due Tomorrow', badgeClass: 'bg-orange-50 text-orange-700 border-orange-200' };
    }
    if (diffDays <= 7) {
      return { label: `In ${diffDays} days`, badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
    }
    return { label: `In ${diffDays} days`, badgeClass: 'bg-slate-50 text-slate-700 border-slate-200' };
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
    if (!matchesSearch) return false;
    if (statusFilter === 'all') return true;
    if (statusFilter === 'high-risk') return doc.hasHighRisk || (doc.highRiskCount > 0);
    if (statusFilter === 'processing') {
      return ['uploaded', 'extracting', 'analyzing', 'processing'].includes(doc.status);
    }
    return doc.status === statusFilter;
  });

  const stats = {
    total: documents.length,
    uploaded: documents.filter((d) => d.status === 'uploaded').length,
    processing: documents.filter((d) => ['uploaded', 'extracting', 'analyzing', 'processing'].includes(d.status)).length,
    completed: documents.filter((d) => d.status === 'completed').length,
    highRisk: documents.filter((d) => d.hasHighRisk || (d.highRiskCount > 0)).length,
  };

  const displayName = user?.name || user?.username || 'User';

  return (
    <div className="min-h-screen bg-[#F8FAFC]">

      {/* ── App Header ── */}
      <header className="bg-white/85 backdrop-blur-md border-b border-slate-200/70 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Folder className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base tracking-tight text-slate-900">LegalMitra</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/50">VAULT</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link to="/upload" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-all active:scale-95">
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Upload File</span>
            </Link>
            <Link to="/profile" className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-600 hover:text-indigo-600 font-medium rounded-lg hover:bg-slate-100 transition-colors">
              <User className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Profile</span>
            </Link>
            <div className="h-4 w-px bg-slate-200 mx-0.5" />
            <button
              onClick={() => { logout(); navigate('/signin'); }}
              className="text-xs text-slate-500 hover:text-rose-600 font-medium transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">

        {/* ── Notice Alert Banner ── */}
        {notice && (
          <div className="p-3.5 bg-emerald-50/80 border border-emerald-200 text-emerald-800 rounded-xl text-xs sm:text-sm flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-medium">{notice}</span>
            </div>
            <button onClick={() => setNotice(null)} className="text-emerald-600 hover:text-emerald-800 p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── Hero Welcome & Upload CTA ── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
          <div className="space-y-1.5 z-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-white text-[11px] font-medium backdrop-blur-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Bank-grade 256-bit Document Storage</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Welcome back, {displayName}
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm max-w-xl font-normal leading-relaxed">
              Upload contracts, notices, and legal agreements to extract risks, key dates, and ask questions in plain language.
            </p>
          </div>

          <div className="shrink-0 z-10">
            <Link 
              to="/upload" 
              className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white hover:bg-slate-50 text-slate-900 font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition-all active:scale-95"
            >
              <UploadCloud className="w-4 h-4 text-indigo-600" />
              Upload Legal Document
            </Link>
          </div>

          <div className="absolute right-0 top-0 bottom-0 w-96 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* ── Statistics Grid ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">Total Documents</span>
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-slate-900">{stats.total}</p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">Analyzed & Ready</span>
              <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <FileCheck2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-emerald-600">{stats.completed}</p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">High-Risk Documents</span>
              <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-rose-600">{stats.highRisk}</p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">Processing Queue</span>
              <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-bold text-amber-600">{stats.processing}</p>
          </div>
        </div>

        {/* ── Upcoming Deadlines & Key Dates Widget ── */}
        <section className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <span>Upcoming Deadlines & Key Dates</span>
                  {reminders.length > 0 && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                      {reminders.length} Active
                    </span>
                  )}
                </h2>
                <p className="text-xs text-slate-400 font-normal">
                  Automated critical milestones extracted from your analyzed documents
                </p>
              </div>
            </div>
          </div>

          {loadingReminders ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
                  <Skeleton width="60%" height="16px" />
                  <Skeleton width="80%" height="12px" />
                </div>
              ))}
            </div>
          ) : reminders.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center space-y-1">
              <p className="text-xs font-medium text-slate-600">No pending deadlines</p>
              <p className="text-[11px] text-slate-400">
                When contracts with expiration dates, notice periods, or renewal dates are analyzed, they will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {reminders.map((reminder) => {
                const reminderId = reminder._id || reminder.id;
                const dueInfo = getDueBadge(reminder.date);
                const docTitle = reminder.document?.title || reminder.documentId?.title || reminder.documentId?.originalFileName || 'View Document';
                const docId = reminder.document?.id || reminder.documentId?._id || reminder.documentId?.id || reminder.documentId;

                return (
                  <div
                    key={reminderId}
                    className="p-3.5 rounded-xl border border-slate-200/80 bg-white hover:border-indigo-200 hover:shadow-2xs transition-all flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${dueInfo.badgeClass}`}>
                          {dueInfo.label}
                        </span>
                        <button
                          onClick={(e) => handleDismissReminder(reminderId, e)}
                          disabled={dismissingId === reminderId}
                          title="Dismiss this reminder"
                          className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transition-colors cursor-pointer text-xs disabled:opacity-50"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h4 className="font-semibold text-slate-900 text-xs sm:text-sm line-clamp-1">
                        {reminder.label}
                      </h4>

                      {reminder.note && (
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                          {reminder.note}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                      <span className="text-slate-400 font-medium">
                        {new Date(reminder.date).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      {docId && (
                        <Link
                          to={`/document/${docId}/results`}
                          className="text-indigo-600 hover:text-indigo-800 font-semibold truncate max-w-[130px] flex items-center gap-1 hover:underline"
                          title={docTitle}
                        >
                          <span className="truncate">{docTitle}</span>
                          <ArrowRight className="w-3 h-3 shrink-0" />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ── Search & Filter Controls ── */}
        <div className="flex flex-col sm:flex-row items-center gap-3 bg-white border border-slate-200/80 rounded-2xl p-3 shadow-xs">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search documents by title or type..."
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 bg-slate-50 border border-slate-200/80 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            {['all', 'uploaded', 'processing', 'completed', 'high-risk'].map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all cursor-pointer shrink-0 ${
                  statusFilter === tab
                    ? 'bg-slate-900 text-white shadow-2xs font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab === 'high-risk' ? 'High Risk' : tab}
              </button>
            ))}
          </div>
        </div>

        {/* ── Documents Content ── */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-4 shadow-xs">
                <div className="flex justify-between items-center">
                  <Skeleton width="90px" height="20px" />
                  <Skeleton width="60px" height="20px" />
                </div>
                <div className="space-y-2">
                  <Skeleton width="85%" height="20px" />
                  <Skeleton width="55%" height="14px" />
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <Skeleton width="60px" height="14px" />
                  <div className="flex gap-2">
                    <Skeleton width="24px" height="24px" />
                    <Skeleton width="50px" height="26px" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorMessage message={error} onRetry={fetchDocuments} />
        ) : documents.length === 0 ? (
          <EmptyState
            title="No documents yet"
            description="Upload your first rental agreement, property tax notice, or employment contract to analyze risks."
            actionLink="/upload"
            actionLabel="Upload Legal Document"
          />
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center space-y-3 max-w-md mx-auto shadow-xs">
            <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">No matching documents</h3>
              <p className="text-slate-500 text-xs mt-0.5">Try searching for a different keyword or resetting your filter.</p>
            </div>
            <button
              onClick={() => { setSearchQuery(''); setStatusFilter('all'); }}
              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filtered.map((doc) => {
              const docId = doc.id || doc._id;
              const docTypeLabel = (doc.documentType || 'Legal Document').replace(/_/g, ' ');

              return (
                <div
                  key={docId}
                  className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 truncate max-w-[150px]">
                          {docTypeLabel}
                        </span>
                        {(doc.hasHighRisk || doc.highRiskCount > 0) && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200/80">
                            <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" />
                            <span>{doc.highRiskCount ? `${doc.highRiskCount} High Risk` : 'High Risk'}</span>
                          </span>
                        )}
                      </div>
                      <StatusBadge status={doc.status} />
                    </div>

                    <Link
                      to={doc.status === 'completed' ? `/document/${docId}/results` : `/document/${docId}/processing`}
                      className="block group-hover:text-indigo-600 transition-colors"
                    >
                      <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-1">
                        {doc.title || doc.originalFileName}
                      </h3>
                      <p className="text-slate-400 text-xs mt-1 truncate">
                        {doc.originalFileName}
                      </p>
                    </Link>

                    <div className="flex items-center gap-4 text-xs text-slate-500 pt-1 border-t border-slate-100">
                      <div className="flex items-center gap-1">
                        <Globe className="w-3.5 h-3.5 text-slate-400" />
                        <span>{doc.language || 'English'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <HardDrive className="w-3.5 h-3.5 text-slate-400" />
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
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors rounded-lg cursor-pointer"
                        title="Delete Document"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <Link
                        to={doc.status === 'completed' ? `/document/${docId}/results` : `/document/${docId}/processing`}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 shadow-2xs"
                      >
                        <span>View</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* ── Delete Confirmation Modal ── */}
      {/* ── Accessible Delete Confirmation Modal ── */}
      <Modal
        isOpen={!!documentToDelete}
        onClose={() => setDocumentToDelete(null)}
        title="Delete Legal Document?"
        footer={
          <>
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
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              {isDeleting ? 'Deleting...' : 'Delete Document'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 stroke-[2]" />
            </div>
            <div>
              <p className="text-xs text-slate-500">This will permanently delete the file and analysis.</p>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Are you sure you want to permanently delete <span className="font-semibold text-slate-900">"{documentToDelete?.title || documentToDelete?.originalFileName}"</span>? This action cannot be undone.
          </p>

          {deleteError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{deleteError}</span>
            </div>
          )}
        </div>
      </Modal>

    </div>
  );
};
