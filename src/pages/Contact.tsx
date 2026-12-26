import React, { useState } from 'react';
import { Mail, ShieldCheck, CheckCircle2, Send } from 'lucide-react';
import { SEO } from '../components/SEO';

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submittedDraft, setSubmittedDraft] = useState<{ name: string; email: string; message: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedDraft({ ...formData });
    setFormData({ name: '', email: '', message: '' });
  };

  const mailtoHref = submittedDraft
    ? `mailto:support@imageplumber.com?subject=${encodeURIComponent(
        `ImagePlumber Support Request from ${submittedDraft.name}`
      )}&body=${encodeURIComponent(
        `Name: ${submittedDraft.name}\nReply-To: ${submittedDraft.email}\n\n${submittedDraft.message}`
      )}`
    : 'mailto:support@imageplumber.com';

  return (
    <div className="w-full max-w-4xl mx-auto py-6">
      <SEO
        title="Contact Us - Support Team"
        description="Reach out to the ImagePlumber support team. Ask questions about browser image processing, report bugs, or suggest new image tool features."
        keywords="ImagePlumber contact, image tool support, report bug, feature request, contact support"
      />

      <div className="mb-10 max-w-2xl">
        <h1 className="text-3xl md:text-4xl font-bold text-[#161513] dark:text-[#f3f1ec] mb-3 tracking-tight">
          Contact Support
        </h1>
        <p className="text-sm md:text-base text-[#47443d] dark:text-[#b7b3a8] leading-relaxed">
          Have questions, bug reports, or tool requests? Send us a message directly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* Contact Info Column */}
        <div className="md:col-span-5 flex flex-col gap-5">
          <div className="studio-card p-6 rounded-xl flex-1 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <h2 className="font-semibold text-[#161513] dark:text-[#f3f1ec] text-base flex items-center gap-2">
                <Mail className="w-4.5 h-4.5 text-[#b83b14] dark:text-[#f59471]" />
                <span>General inquiries</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#47443d] dark:text-[#b7b3a8] leading-relaxed">
                Email us directly for partnerships, privacy questions, or technical support.
              </p>
            </div>
            <a
              href="mailto:support@imageplumber.com"
              className="inline-flex items-center text-xs sm:text-sm font-mono font-semibold text-[#b83b14] dark:text-[#f59471] hover:underline py-1"
            >
              support@imageplumber.com
            </a>
          </div>

          <div className="studio-card p-6 rounded-xl flex-1 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <h2 className="font-semibold text-[#161513] dark:text-[#f3f1ec] text-base flex items-center gap-2">
                <ShieldCheck className="w-4.5 h-4.5 text-[#0f5e4b] dark:text-[#63c7ad]" />
                <span>Open-source verification</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#47443d] dark:text-[#b7b3a8] leading-relaxed">
                Every tool runs locally in browser memory. Inspect the source code or open an issue on our{' '}
                <a
                  href="https://github.com/dszvivek/Image-Craft"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#b83b14] dark:text-[#f59471] hover:underline font-semibold"
                >
                  GitHub repository
                </a>
                .
              </p>
            </div>
          </div>
        </div>

        {/* Contact Form Column */}
        <div className="md:col-span-7 flex">
          <div className="studio-card p-6 sm:p-8 rounded-2xl w-full relative overflow-hidden">

            {submittedDraft ? (
              <div className="py-10 px-4 text-center flex flex-col items-center gap-4 animate-fade-in">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Message Draft Ready</h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-sm leading-relaxed font-medium">
                  ImagePlumber runs with zero backend servers or tracking databases. Click below to send your pre-filled message directly via your email app.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <a
                    href={mailtoHref}
                    className="min-h-[44px] py-2.5 px-5 bg-[#b83b14] hover:bg-[#9e310f] dark:bg-[#d94f22] dark:hover:bg-[#e05a2b] text-xs font-bold uppercase tracking-wider text-white rounded-xl shadow-md inline-flex items-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Open in Email App</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedDraft(null)}
                    className="min-h-[44px] py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 rounded-xl transition-colors cursor-pointer"
                  >
                    Write Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white mb-2">
                  Send a Message
                </h2>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300 uppercase tracking-wider block"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="glass-input w-full text-base sm:text-sm font-medium placeholder-slate-400 dark:placeholder-slate-500"
                    placeholder="Enter your name"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300 uppercase tracking-wider block"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="glass-input w-full text-base sm:text-sm font-medium placeholder-slate-400 dark:placeholder-slate-500"
                    placeholder="you@example.com"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-message"
                    className="text-[11px] font-extrabold text-slate-600 dark:text-slate-300 uppercase tracking-wider block"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="glass-input w-full text-base sm:text-sm font-medium placeholder-slate-400 dark:placeholder-slate-500 resize-y"
                    placeholder="Describe your issue or feature request..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[48px] py-3 px-5 bg-[#b83b14] hover:bg-[#9e310f] dark:bg-[#d94f22] dark:hover:bg-[#e05a2b] text-xs sm:text-sm font-bold uppercase tracking-wider text-white rounded-xl shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Support Request</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
