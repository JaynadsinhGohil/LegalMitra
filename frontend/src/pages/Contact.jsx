import React, { useState } from 'react';
import { Mail, Send, CheckCircle2, School, Code2, AlertCircle } from 'lucide-react';
import { API_URL } from '../services/api';

export const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok || data.success === false) {
        throw new Error(data.message || 'Unable to send inquiry. Please try again.');
      }
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Network error while sending message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-200/60 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full shadow-2xs">
            <Mail className="w-3.5 h-3.5" />
            <span>Support & Collaboration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Contact the Team
          </h1>
          <p className="text-slate-500 max-w-md mx-auto text-xs sm:text-sm leading-relaxed">
            Have questions about LegalMitra, an issue to report, or ideas to share? Reach out to our project team.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          
          {/* Contact Info Cards */}
          <div className="space-y-4">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <School className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Academic Base</p>
                <p className="text-xs sm:text-sm font-semibold text-slate-900 mt-0.5">B.Tech CSE, 5th Semester</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Gujarat, India</p>
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Email</p>
                <p className="text-xs sm:text-sm font-semibold text-slate-900 mt-0.5">legalmitra.ai@gmail.com</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Response within 24 hours</p>
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Code2 className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Project Scope</p>
                <p className="text-xs sm:text-sm font-semibold text-slate-900 mt-0.5">Open AI Legal RAG</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Full Stack Student Initiative</p>
              </div>
            </div>

            <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 text-[11px] text-amber-900 leading-relaxed">
              <span className="font-bold">Notice:</span> LegalMitra is an academic research platform and does not offer certified legal services.
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            {submitted ? (
              <div className="bg-white border border-emerald-200/80 rounded-2xl shadow-xs p-8 text-center space-y-4">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-2xs">
                  <CheckCircle2 className="w-6 h-6 stroke-[2]" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900">Message Received</h3>
                  <p className="text-slate-500 text-xs sm:text-sm">Thank you for getting in touch. Our team will review your note shortly.</p>
                </div>
                <button 
                  onClick={() => { setSubmitted(false); setForm({ name: '', email: '', subject: '', message: '' }); }}
                  className="px-4 py-2 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6 sm:p-7 space-y-4">
                <h3 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">Send an Inquiry</h3>

                {error && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">Full Name</label>
                    <input 
                      type="text" 
                      value={form.name} 
                      onChange={(e) => setForm({...form, name: e.target.value})} 
                      required 
                      placeholder="Your full name"
                      className="w-full min-h-[42px] px-3.5 py-2 border border-slate-200/90 rounded-xl bg-white text-slate-900 text-xs sm:text-sm focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all shadow-2xs" 
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">Email Address</label>
                    <input 
                      type="email" 
                      value={form.email} 
                      onChange={(e) => setForm({...form, email: e.target.value})} 
                      required 
                      placeholder="you@example.com"
                      className="w-full min-h-[42px] px-3.5 py-2 border border-slate-200/90 rounded-xl bg-white text-slate-900 text-xs sm:text-sm focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all shadow-2xs" 
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Subject</label>
                  <select 
                    value={form.subject} 
                    onChange={(e) => setForm({...form, subject: e.target.value})} 
                    required
                    className="w-full min-h-[42px] px-3.5 py-2 border border-slate-200/90 rounded-xl text-xs sm:text-sm text-slate-900 bg-white focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all shadow-2xs cursor-pointer"
                  >
                    <option value="">Select inquiry topic...</option>
                    <option value="bug">Report an issue or bug</option>
                    <option value="feature">Suggest a legal feature</option>
                    <option value="academic">Academic & University collaboration</option>
                    <option value="other">General question</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Message</label>
                  <textarea 
                    value={form.message} 
                    onChange={(e) => setForm({...form, message: e.target.value})} 
                    rows={4} 
                    required 
                    placeholder="Describe your inquiry..."
                    className="w-full p-3 border border-slate-200/90 rounded-xl bg-white text-slate-900 text-xs sm:text-sm focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all shadow-2xs leading-relaxed" 
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={submitting}
                  className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
