import React from 'react';
import { Scale, AlertTriangle } from 'lucide-react';

export const TermsOfService = () => {
  return (
    <div className="bg-[#F8FAFC] min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* ── Page Header ── */}
        <div className="text-center space-y-3 pb-6 border-b border-slate-200">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/60 text-indigo-700 text-xs font-bold">
            <Scale className="w-3.5 h-3.5" />
            <span>Platform Agreement</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
            Last Updated: October 2026 • Please read these terms carefully before accessing or using LegalMitra.
          </p>
        </div>

        {/* ── Prominent Legal Disclaimer Callout ── */}
        <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-6 space-y-3 shadow-xs">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5 stroke-[2]" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-extrabold text-amber-950 text-sm sm:text-base">
                CRITICAL NOTICE: NOT A LAW FIRM & NO ATTORNEY-CLIENT RELATIONSHIP
              </h3>
              <p className="text-amber-900/90 text-xs sm:text-sm leading-relaxed">
                LegalMitra provides automated software designed solely to assist non-lawyers with reading, summarizing, and understanding legal contracts and public notices. 
                <strong> LegalMitra does not offer legal advice, legal opinions, attorney recommendations, or legal representation.</strong> 
                No attorney-client relationship is formed between you and LegalMitra. For high-stakes disputes, court filings, or binding obligations, always consult an attorney licensed in your jurisdiction.
              </p>
            </div>
          </div>
        </div>

        {/* ── Detailed Terms Sections ── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-10 shadow-xs space-y-8 text-slate-700 text-xs sm:text-sm leading-relaxed">

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center">1</span>
              Acceptance and Eligibility
            </h2>
            <p>
              By creating an account, uploading documents, or utilizing the LegalMitra platform, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree with any part of these terms, you must not access or use the platform.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3 pt-6 border-t border-slate-100">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center">2</span>
              User Responsibilities & Permitted Use
            </h2>
            <p>When utilizing our document upload and chat assistant features, you agree to:</p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
              <li>Only upload documents that you have lawful right, authorization, or ownership to inspect.</li>
              <li>Not upload malicious files, virus payloads, or documents intended to disrupt system operations.</li>
              <li>Maintain the confidentiality of your login credentials and session tokens.</li>
              <li>Verify all automated dates, risk ratings, and summaries independently against the original source text.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3 pt-6 border-t border-slate-100">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center">3</span>
              AI Technology Limitations & No Warranty
            </h2>
            <p>
              While LegalMitra employs state-of-the-art OCR, LLM extraction pipelines, and retrieval-augmented verification to ground all summaries in verbatim text, artificial intelligence systems can make errors, hallucinate, or misinterpret nuances in complex local case law. 
            </p>
            <p className="font-semibold text-slate-800">
              The services are provided on an "AS IS" and "AS AVAILABLE" basis without warranties of any kind, whether express, statutory, or implied.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3 pt-6 border-t border-slate-100">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center">4</span>
              Intellectual Property & Document Ownership
            </h2>
            <p>
              You retain 100% of your rights and intellectual property in the documents you upload. LegalMitra claims no ownership, copyright, or commercial rights over your contracts, agreements, or private files. You grant LegalMitra only the temporary, limited license required to parse, index, and analyze your files for your authenticated account.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3 pt-6 border-t border-slate-100">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center">5</span>
              Limitation of Liability
            </h2>
            <p>
              To the fullest extent permitted by law, LegalMitra, its founders, and contributors shall not be liable for any indirect, incidental, punitive, or consequential damages resulting from your reliance on automated document summaries, missed contract deadlines, or legal disputes.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3 pt-6 border-t border-slate-100">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center">6</span>
              Questions & Inquiries
            </h2>
            <p>
              For questions regarding these terms, please contact our support desk at:
            </p>
            <p className="font-semibold text-indigo-600">
              legal@legalmitra.ai • LegalMitra Terms Compliance
            </p>
          </section>

        </div>

      </div>
    </div>
  );
};
