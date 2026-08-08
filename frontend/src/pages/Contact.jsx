import React, { useState } from 'react';

export const Contact = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-16 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">

        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold px-4 py-1.5 rounded-full">
            <span className="material-symbols-outlined text-sm">mail</span>
            Get In Touch
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900">Contact Us</h1>
          <p className="text-slate-500 max-w-xl mx-auto text-sm leading-relaxed">
            Have a question about LegalMitra, a bug to report, or want to collaborate? We'd love to hear from you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Info */}
          <div className="space-y-5">
            {[
              { icon: 'school', title: 'Institution', desc: 'B.Tech CSE, 5th Semester', sub: 'Gujarat, India' },
              { icon: 'mail', title: 'Email Support', desc: 'legalmitra.ai@email.com', sub: 'We respond within 24 hours' },
              { icon: 'code', title: 'Project Type', desc: 'Academic AI/ML Project', sub: 'React + FastAPI + LangChain' },
            ].map((item) => (
              <div key={item.title} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-lg" style={{fontVariationSettings:"'FILL' 1"}}>{item.icon}</span>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">{item.title}</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{item.desc}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{item.sub}</p>
                </div>
              </div>
            ))}

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-xs text-amber-800 leading-relaxed">
              <span className="font-bold">Note:</span> LegalMitra is a student academic project. For urgent legal matters, please consult a qualified lawyer.
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-2">
            {submitted ? (
              <div className="bg-white border border-emerald-200 rounded-2xl shadow-sm p-10 text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <span className="material-symbols-outlined text-3xl" style={{fontVariationSettings:"'FILL' 1"}}>check_circle</span>
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">Message Sent!</h2>
                <p className="text-slate-500 text-sm">Thank you for reaching out. We'll get back to you within 24 hours.</p>
                <button onClick={() => { setSubmitted(false); setForm({ name: '', email: '', subject: '', message: '' }); }}
                  className="px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors">
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="bg-white border border-slate-100 rounded-2xl shadow-sm p-7 space-y-5">
                <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-4">Send a Message</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Full Name</label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-base">person</span>
                      <input type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required placeholder="Your name"
                        className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-white text-slate-800 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Email Address</label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-base">mail</span>
                      <input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} required placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl bg-white text-slate-800 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                    </div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Subject</label>
                  <select value={form.subject} onChange={(e) => setForm({...form, subject: e.target.value})} required
                    className="w-full border border-slate-200 rounded-xl px-3 py-3 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all">
                    <option value="">Select a subject...</option>
                    <option value="bug">Bug / Issue Report</option>
                    <option value="feature">Feature Request</option>
                    <option value="collaboration">Project Collaboration</option>
                    <option value="academic">Academic Inquiry</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Message</label>
                  <textarea value={form.message} onChange={(e) => setForm({...form, message: e.target.value})} required rows={5} placeholder="Describe your question or feedback..."
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none transition-all" />
                </div>
                <button type="submit"
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-100 transition-all text-sm flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-base" style={{fontVariationSettings:"'FILL' 1"}}>send</span>
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
