import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { documentService } from '../services/documentService';
import { Skeleton } from '../components/ui/Skeleton';
import { Modal } from '../components/ui/Modal';
import { DocumentHeader } from '../components/document/DocumentHeader';
import { DocumentNavigation } from '../components/document/DocumentNavigation';
import { OverviewSection } from '../components/document/OverviewSection';
import { DocumentInfoSection } from '../components/document/DocumentInfoSection';
import { SummaryPlaceholder } from '../components/document/SummaryPlaceholder';
import { KeyClausesPlaceholder } from '../components/document/KeyClausesPlaceholder';
import { RiskAnalysisPlaceholder } from '../components/document/RiskAnalysisPlaceholder';
import { ChatPlaceholder } from '../components/document/ChatPlaceholder';
import { DocumentReferencesPlaceholder } from '../components/document/DocumentReferencesPlaceholder';

export const DocumentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);
  
  const [docData, setDocData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState('overview');

  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [processMessage, setProcessMessage] = useState(null);

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const fetchDocumentDetails = useCallback(async () => {
    if (!id || !token) return;
    try {
      setLoading(true);
      setError(null);
      const data = await documentService.getDocumentById(id, token);
      if (data) {
        setDocData({
          id: data.id || data._id || id,
          title: data.title || data.originalFileName || 'Legal Document',
          filename: data.originalFileName || 'document.pdf',
          type: (data.documentType || 'Document').replace(/_/g, ' ').toUpperCase(),
          rawDocumentType: data.documentType || 'other',
          status: data.status || 'uploaded',
          language: data.language || 'English',
          fileSize: data.fileSize
            ? (data.fileSize < 1024 * 1024 ? `${(data.fileSize / 1024).toFixed(0)} KB` : `${(data.fileSize / (1024 * 1024)).toFixed(2)} MB`)
            : 'N/A',
          uploadedAt: data.createdAt
            ? new Date(data.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
            : 'Recent',
          updatedAt: data.updatedAt
            ? new Date(data.updatedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
            : null,
          pageCount: data.pageCount !== null && data.pageCount !== undefined ? `${data.pageCount} pages` : 'Not available yet',
          processingStartedAt: data.processingStartedAt || null
        });
      }
    } catch (err) {
      setError(err.message || 'Unable to load this document.');
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    fetchDocumentDetails();
  }, [fetchDocumentDetails]);

  const handleStartProcess = async () => {
    if (!id || !token) return;
    setIsProcessing(true);
    setProcessMessage(null);
    try {
      const updatedDoc = await documentService.processDocument(id, token);
      setDocData((prev) => ({
        ...prev,
        status: updatedDoc.status || 'processing',
        processingStartedAt: updatedDoc.processingStartedAt
      }));
      setProcessMessage('Document processing started.');
    } catch (err) {
      alert(err.message || 'Unable to start processing.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await documentService.deleteDocument(id, token);
      navigate('/dashboard', { state: { message: 'Document deleted successfully.' } });
    } catch (err) {
      setDeleteError(err.message || 'Unable to delete this document. Please try again.');
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 pb-16">
        <div className="bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-5">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-6 w-60" />
              <div className="flex gap-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-9 w-24 rounded-xl" />
              <Skeleton className="h-9 w-24 rounded-xl" />
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <Skeleton className="h-12 w-full rounded-2xl" />
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="w-full lg:w-64 space-y-3">
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
            <div className="flex-1 space-y-6">
              <Skeleton className="h-44 w-full rounded-2xl" />
              <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !docData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-2xl">description</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">Document Not Found</h2>
          <p className="text-sm text-slate-500">{error || 'The document you are looking for does not exist or you do not have permission to view it.'}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-colors cursor-pointer"
          >
            Back to Vault
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Top Header Navigation and Metadata Strip */}
      <DocumentHeader document={docData} />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
        
        {/* Notice Message */}
        {processMessage && (
          <div className="p-3 bg-blue-50 border border-blue-200 text-blue-800 text-xs rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-blue-600 text-base shrink-0">info</span>
              <span>{processMessage}</span>
            </div>
            <button onClick={() => setProcessMessage(null)} className="text-blue-600 font-bold text-xs">✕</button>
          </div>
        )}

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">arrow_back</span>
              Back to Vault
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Process Action Button */}
            {docData.status === 'uploaded' && (
              <button
                onClick={handleStartProcess}
                disabled={isProcessing}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                {isProcessing ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-base">play_arrow</span>
                    Start Processing
                  </>
                )}
              </button>
            )}

            {docData.status === 'processing' && (
              <button
                disabled
                className="px-4 py-2 bg-amber-50 text-amber-700 border border-amber-200 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-not-allowed"
              >
                <div className="w-3.5 h-3.5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
                Processing...
              </button>
            )}

            {docData.status === 'completed' && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate(`/document/${id}/results`)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <span className="material-symbols-outlined text-base">analytics</span>
                  View Full Report
                </button>
                <button
                  onClick={() => navigate(`/document/${id}/chat`)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">forum</span>
                  Ask Document AI
                </button>
              </div>
            )}

            {docData.status === 'failed' && (
              <button
                onClick={handleStartProcess}
                disabled={isProcessing}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <span className="material-symbols-outlined text-base">refresh</span>
                Retry Processing
              </button>
            )}

            <button
              disabled
              title="Document download will be available in future releases."
              className="px-4 py-2 bg-slate-100 text-slate-400 font-semibold text-xs rounded-xl cursor-not-allowed flex items-center gap-1.5 border border-slate-200"
            >
              <span className="material-symbols-outlined text-base">download</span>
              Download (Coming Soon)
            </button>

            <button
              onClick={() => setShowDeleteModal(true)}
              className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 border border-rose-200 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">delete</span>
              Delete Document
            </button>
          </div>
        </div>

        {/* Two-Column Responsive Layout */}
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Left Sidebar Navigation */}
          <DocumentNavigation
            activeSection={activeSection}
            setActiveSection={setActiveSection}
          />

          {/* Main Content Area */}
          <main className="flex-1 space-y-8 min-w-0">
            {/* Overview Section */}
            <OverviewSection document={docData} />

            {/* Document Information Section */}
            <DocumentInfoSection document={docData} />

            {/* Summary Placeholder Section */}
            <SummaryPlaceholder />

            {/* Key Clauses Placeholder Section */}
            <KeyClausesPlaceholder />

            {/* Risk Analysis Placeholder Section */}
            <RiskAnalysisPlaceholder />

            {/* AI Chat Placeholder Section */}
            <ChatPlaceholder />

            {/* Source / Document Reference Area */}
            <DocumentReferencesPlaceholder />
          </main>
        </div>
      </div>

      {/* ── Accessible Delete Confirmation Modal ── */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Document?"
        footer={
          <>
            <button
              onClick={() => setShowDeleteModal(false)}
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
              {isDeleting ? 'Deleting...' : 'Delete Document'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-rose-600">
            <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">delete_forever</span>
            </div>
            <div>
              <p className="text-xs text-slate-500">This action will permanently delete the document file.</p>
            </div>
          </div>

          <p className="text-sm text-slate-600">
            Are you sure you want to permanently delete <span className="font-bold text-slate-800">{docData.title || docData.filename}</span>? This action cannot be undone.
          </p>

          {deleteError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <span className="material-symbols-outlined text-sm shrink-0">error</span>
              <span>{deleteError}</span>
            </div>
          )}
        </div>
      </Modal>

    </div>
  );
};
