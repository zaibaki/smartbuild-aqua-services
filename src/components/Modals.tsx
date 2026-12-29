import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, Loader2 } from 'lucide-react';
import { KENYAN_COUNTIES, SiteSettings } from '../data/siteData';
import { submitQuoteRequest } from '../services/shopService';

interface QuoteModalProps {
  open: boolean;
  siteSettings: SiteSettings;
  defaultService?: string;
  onClose: () => void;
}

export const QuoteModal: React.FC<QuoteModalProps> = ({
  open,
  siteSettings,
  defaultService = 'Hydrogeological Site Analysis',
  onClose,
}) => {
  const [service, setService] = useState(defaultService);
  const [county, setCounty] = useState(KENYAN_COUNTIES[0]);
  const [town, setTown] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{
    notifiedEmail: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setService(defaultService);
  }, [defaultService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await submitQuoteRequest({
        service,
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        county,
        area: town,
      });
      setSubmittedInfo({ notifiedEmail: res.notifiedEmail });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to log request right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmittedInfo(null);
    setErrorMsg(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 bg-[#0F172A]/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-3xl bg-white p-7 sm:p-8 shadow-2xl border border-slate-200"
          >
            <button
              type="button"
              onClick={handleClose}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-[#0F172A] cursor-pointer"
              aria-label="Close quote modal"
            >
              <X className="w-4 h-4" />
            </button>

            {submittedInfo ? (
              <div className="text-center py-6">
                <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-display font-bold text-2xl text-[#0F172A]">
                  Quote Request Sent
                </h3>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  Asante, <strong>{name}</strong>. Your request for{' '}
                  <strong className="text-[#145BE8]">{service}</strong> in{' '}
                  <strong>{town || county}</strong> has been logged and
                  dispatched to <strong>{email}</strong> and our{' '}
                  {siteSettings.headBranch} desk (
                  <strong>{submittedInfo.notifiedEmail}</strong>). We will reach
                  you on <strong>{phone}</strong>.
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-6 px-7 py-3 rounded-full bg-[#145BE8] text-white text-sm font-semibold cursor-pointer"
                >
                  Back to Page
                </button>
              </div>
            ) : (
              <>
                <h3 className="font-display font-bold text-2xl text-[#0F172A]">
                  Request Project Quote (KES)
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Head Office: {siteSettings.headBranch} •{' '}
                  {siteSettings.contactPhone}
                </p>

                {errorMsg && (
                  <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                    {errorMsg}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Service Needed
                    </label>
                    <select
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm bg-white"
                    >
                      <option>Complete Borehole Turnkey Package</option>
                      <option>Hydrogeological Site Analysis</option>
                      <option>Borehole Drilling &amp; Casing</option>
                      <option>Water Pipeline &amp; Reticulation</option>
                      <option>Solar Pump &amp; Tank Installation</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        Your Name
                      </label>
                      <input
                        required
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        Phone Number
                      </label>
                      <input
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0723322280"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Your Email Address
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        County
                      </label>
                      <select
                        value={county}
                        onChange={(e) => setCounty(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm bg-white"
                      >
                        {KENYAN_COUNTIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                        Area / Estate
                      </label>
                      <input
                        required
                        type="text"
                        value={town}
                        onChange={(e) => setTown(e.target.value)}
                        placeholder="e.g. Milimani, Naivasha"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    Submit Quote Request
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface VideoLightboxProps {
  video: { src: string; title: string; poster: string } | null;
  onClose: () => void;
  onBookRig: () => void;
}

export const VideoLightbox: React.FC<VideoLightboxProps> = ({
  video,
  onClose,
  onBookRig,
}) => {
  return (
    <AnimatePresence>
      {video && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#0F172A]/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-[#0F172A] rounded-3xl overflow-hidden shadow-2xl border border-white/10"
          >
            <div className="px-5 py-4 flex items-center justify-between border-b border-white/10">
              <h3 className="font-display font-bold text-white text-sm sm:text-base truncate pr-3">
                {video.title}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer flex-shrink-0"
                aria-label="Close video player"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-black flex items-center justify-center max-h-[70vh]">
              <video
                src={video.src}
                poster={video.poster}
                controls
                autoPlay
                loop
                playsInline
                className="w-full max-h-[68vh] object-contain"
              />
            </div>

            <div className="px-5 py-4 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-300">
                Book this rig for your site
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookRig();
                }}
                className="px-4 py-2 rounded-full bg-[#145BE8] text-white text-xs font-semibold cursor-pointer"
              >
                Request Quote
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
