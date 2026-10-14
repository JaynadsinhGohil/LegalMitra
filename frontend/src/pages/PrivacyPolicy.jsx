import React from 'react';
import { ShieldCheck, Lock, Trash2, EyeOff, CheckCircle2 } from 'lucide-react';

export const PrivacyPolicy = () => {
  return (
    <div className="bg-[#F8FAFC] min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* ── Page Header ── */}
        <div className="text-center space-y-3 pb-6 border-b border-slate-200">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/60 text-indigo-700 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Privacy & Data Protection</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
            Last Updated: October 2026 • Your legal documents and personal data are strictly private and confidential.
          </p>
        </div>

        {/* ── Core Commitments Highlight ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-2 shadow-xs">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <EyeOff className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">No Model Training</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              We never use your uploaded contracts or legal agreements to train public AI models.
            </p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-2 shadow-xs">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Tenant-Isolated Vault</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Every document, chunk vector, and chat message is cryptographically isolated to your authenticated account.
            </p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-2 shadow-xs">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Trash2 className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Right to Erasure</h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              When you delete a document, the file on disk, extracted text, analysis, embeddings, and chat history are permanently expunged.
            </p>
          </div>
        </div>

        {/* ── Detailed Policy Sections ── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-10 shadow-xs space-y-8 text-slate-700 text-xs sm:text-sm leading-relaxed">

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center">1</span>
              Information We Collect
            </h2>
            <p>
              When you register and use LegalMitra, we collect only the information necessary to provide automated legal comprehension services:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
              <li><strong>Account Credentials:</strong> Your username, email address, and securely hashed passwords (using bcrypt).</li>
              <li><strong>Uploaded Legal Documents:</strong> PDFs, Word documents (.docx), and scans you choose to upload for comprehension.</li>
              <li><strong>Extracted Text & Vector Embeddings:</strong> Text extracted from your documents, stored solely to enable your document analysis and grounded chat.</li>
              <li><strong>Conversation History:</strong> Queries and responses generated during your authenticated chat sessions.</li>
            </ul>
          </section>

          {/* Section 2 */}
          <section className="space-y-3 pt-6 border-t border-slate-100">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center">2</span>
              How We Process and Protect Your Documents
            </h2>
            <p>
              Your uploaded documents are processed through our isolated processing pipeline:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
              <li><strong>Confidential Analysis:</strong> Documents are transmitted using TLS 1.3 encryption. Analysis is performed using enterprise API endpoints governed by strict zero-data-retention commitments.</li>
              <li><strong>Zero Content Leaks:</strong> We do not log full document contents, plain text excerpts, or prompt payloads to server logs.</li>
              <li><strong>Multi-Tenant Isolation:</strong> Access control checks are strictly enforced on every API route to ensure users can only ever view and interact with their own files.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3 pt-6 border-t border-slate-100">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center">3</span>
              Full Deletion and Data Retention
            </h2>
            <p>
              You maintain absolute control over your legal records. When you click "Delete Document" from your vault:
            </p>
            <div className="bg-slate-50 border border-slate-200/70 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Complete Cascade Purge Guarantee:</span>
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                The physical file on the storage drive is shredded, the extracted text and structured analysis are removed from MongoDB, all vector embeddings and chunks are deleted, all associated chat messages are expunged, and scheduled deadline reminders are cancelled.
              </p>
            </div>
          </section>

          {/* Section 4 */}
          <section className="space-y-3 pt-6 border-t border-slate-100">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center">4</span>
              Third-Party Sharing & Commercial Sale
            </h2>
            <p>
              <strong>We do not sell, rent, monetize, or broker your personal information or legal documents to any third party.</strong> We only interface with external LLM API providers under strict data processing agreements that forbid model training on customer payloads.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3 pt-6 border-t border-slate-100">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center">5</span>
              Contact Us Regarding Privacy
            </h2>
            <p>
              If you have any questions, concerns, or requests regarding your personal data or privacy rights under applicable data protection laws, contact our privacy team at:
            </p>
            <p className="font-semibold text-indigo-600">
              privacy@legalmitra.ai • LegalMitra Privacy & Security Team
            </p>
          </section>

        </div>

      </div>
    </div>
  );
};
