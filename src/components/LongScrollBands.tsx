import React, { useState } from 'react';
import { Play, Phone, Mail, MapPin, ArrowRight } from 'lucide-react';
import {
  FIELD_VIDEOS,
  KENYA_STATS,
  TESTIMONIALS,
  FAQS,
  SiteSettings,
} from '../data/siteData';
import { WaveDivider } from './WaveDivider';

interface LongScrollBandsProps {
  siteSettings: SiteSettings;
  onOpenQuote: (defaultService?: string) => void;
  onPlayVideo: (src: string, title: string, poster: string) => void;
  onOpenShop: () => void;
}

export const LongScrollBands: React.FC<LongScrollBandsProps> = ({
  siteSettings,
  onOpenQuote,
  onPlayVideo,
  onOpenShop,
}) => {
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQS[0].id);

  return (
    <>
      {/* WAVE BAND 1: Soft Ice-Blue (#EBF4FB) — Site Analysis & Permitting */}
      <WaveDivider fill="#EBF4FB" bg="#FFFFFF" />
      <section className="py-20 lg:py-28 bg-[#EBF4FB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <h2 className="font-display font-bold text-[30px] sm:text-[38px] leading-[1.14] tracking-[-0.025em] text-[#0F172A]">
                Accurate Site Analysis
                <br />
                Before A Rig Moves In
              </h2>
              <p className="mt-5 text-[16px] leading-[1.75] text-slate-600 max-w-lg">
                Whether your plot sits on Kiambu red soil, Rift Valley volcanic
                rock, or Machakos basement strata, our geologists run Vertical
                Electrical Sounding (VES) scans and process WRA &amp; NEMA
                approvals so you never drill blind.
              </p>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onOpenQuote('Hydrogeological Site Analysis')}
                  className="px-7 py-3.5 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Book Site Survey
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-white shadow-[0_24px_50px_-24px_rgba(15,23,42,0.2)] aspect-[16/11]">
                <video
                  src="/media/video1-casing.mp4"
                  poster="/media/video1-poster.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    onPlayVideo(
                      '/media/video1-casing.mp4',
                      'Simultaneous PVC Casing — Nakuru',
                      '/media/video1-poster.jpg'
                    )
                  }
                  className="absolute bottom-4 right-4 w-11 h-11 rounded-full bg-white/95 hover:bg-[#145BE8] text-[#0F172A] hover:text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
                  aria-label="Play full casing video"
                >
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <WaveDivider fill="#FFFFFF" bg="#EBF4FB" />

      {/* WHITE BAND 2: Deep Drilling & Pipeline Reticulation */}
      <section className="py-24 lg:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="rounded-3xl overflow-hidden border border-slate-200/80 shadow-[0_24px_50px_-26px_rgba(15,23,42,0.16)] aspect-[16/11] bg-slate-100">
                <img
                  src="/media/borehole-water-strike.jpg"
                  alt="High-yield borehole water strike and casing pipes on Kenyan farm site"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <h2 className="font-display font-bold text-[30px] sm:text-[38px] leading-[1.14] tracking-[-0.025em] text-[#0F172A]">
                Deep Drilling, Casing &amp;
                <br />
                Water Pipeline Networks
              </h2>
              <p className="mt-5 text-[16px] leading-[1.75] text-slate-600 max-w-lg">
                We drill through hard bedrock up to 350 meters, install
                heavy-duty Class-D uPVC casings with washed river gravel packs,
                conduct 24-hour test pumping, and trench PN16 HDPE pipelines to
                your elevated tanks and buildings.
              </p>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onOpenQuote('Borehole Drilling & Casing')}
                  className="px-7 py-3.5 rounded-full bg-[#0F172A] hover:bg-[#145BE8] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Request Drilling Quote
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WAVE BAND 3: Soft Ice-Blue (#EBF4FB) — Kenyan Field Video Footage */}
      <WaveDivider fill="#EBF4FB" bg="#FFFFFF" />
      <section id="field-work" className="py-20 lg:py-28 bg-[#EBF4FB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-xl mx-auto mb-14">
            <h2 className="font-display font-bold text-[30px] sm:text-[38px] tracking-[-0.025em] text-[#0F172A]">
              Live From Kenyan Sites
            </h2>
            <p className="mt-3.5 text-[16px] leading-[1.7] text-slate-600">
              Real rig deployments and groundwater strikes across the country.
              Click any video to expand.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {FIELD_VIDEOS.map((vid) => (
              <button
                key={vid.id}
                type="button"
                onClick={() =>
                  onPlayVideo(vid.src, `${vid.title} — ${vid.county}`, vid.poster)
                }
                className="group text-left cursor-pointer focus:outline-none"
              >
                <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-white shadow-sm aspect-[9/14]">
                  <video
                    src={vid.src}
                    poster={vid.poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-3.5 right-3.5 w-10 h-10 rounded-full bg-white/95 group-hover:bg-[#145BE8] text-[#0F172A] group-hover:text-white flex items-center justify-center shadow-md transition-colors">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </span>
                </div>

                <div className="mt-3.5 px-0.5">
                  <h3 className="font-display font-bold text-[15.5px] text-[#0F172A] group-hover:text-[#145BE8] transition-colors">
                    {vid.title}
                  </h3>
                  <p className="font-mono text-xs text-slate-500 mt-1 tabular-nums">
                    {vid.county} • {vid.depth}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
      <WaveDivider fill="#FFFFFF" bg="#EBF4FB" />

      {/* WHITE BAND 4: Kenyan Track Record + Open-Canvas Client Reviews */}
      <section className="py-24 lg:py-32 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 pb-20 border-b border-slate-200/80 text-center">
            {KENYA_STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-display font-bold text-[36px] sm:text-[44px] text-[#145BE8] tabular-nums leading-none">
                  {stat.value}
                </p>
                <p className="mt-2.5 text-sm font-medium text-slate-600">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-20">
            <h2 className="font-display font-bold text-[28px] sm:text-[34px] tracking-[-0.025em] text-[#0F172A] text-center mb-14">
              Trusted Across Kenya
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14">
              {TESTIMONIALS.map((t) => (
                <article key={t.id}>
                  <div
                    className="font-display font-bold text-[44px] leading-[0.7] text-[#145BE8] mb-4 select-none"
                    aria-hidden="true"
                  >
                    &ldquo;
                  </div>
                  <p className="text-[15.5px] leading-[1.75] text-slate-700">
                    {t.quote}
                  </p>
                  <div className="mt-6">
                    <p className="font-display font-bold text-sm text-[#0F172A]">
                      {t.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{t.location}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* WAVE BAND 5: Soft Ice-Blue (#EBF4FB) — Kenyan Contact, Plumbing Shop Callout & FAQs */}
      <WaveDivider fill="#EBF4FB" bg="#FFFFFF" />
      <section id="contact" className="py-20 lg:py-28 bg-[#EBF4FB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <h2 className="font-display font-bold text-[30px] sm:text-[36px] leading-[1.15] tracking-[-0.025em] text-[#0F172A]">
                Talk To Our {siteSettings.headBranch}
                <br />
                Head Office Desk
              </h2>
              <p className="mt-4 text-[15.5px] leading-[1.7] text-slate-600">
                Need a site survey, borehole quotation in KES, or everyday
                plumbing parts from our store? Reach us directly.
              </p>

              <div className="mt-8 space-y-4 text-[15px] text-[#0F172A]">
                <a
                  href={`tel:${siteSettings.contactPhone}`}
                  className="flex items-center gap-3 hover:text-[#145BE8] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#145BE8] flex-shrink-0" />
                  <span className="font-mono font-semibold tabular-nums">
                    {siteSettings.contactPhone}
                  </span>
                </a>
                <a
                  href={`mailto:${siteSettings.notificationEmail}`}
                  className="flex items-center gap-3 hover:text-[#145BE8] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#145BE8] flex-shrink-0" />
                  <span>{siteSettings.notificationEmail}</span>
                </a>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#145BE8] flex-shrink-0 mt-1" />
                  <span>
                    {siteSettings.headBranch} Head Branch — Countrywide Borehole
                    &amp; Plumbing Operations
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenQuote('Complete Borehole Turnkey Package')}
                  className="px-6 py-3 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Book Site Survey
                </button>
                <button
                  type="button"
                  onClick={onOpenShop}
                  className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-white hover:bg-slate-50 text-[#0F172A] border border-slate-200 text-sm font-semibold transition-colors cursor-pointer"
                >
                  Open Plumbing Shop
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl p-7 sm:p-9 border border-slate-200/70">
              <h3 className="font-display font-bold text-xl text-[#0F172A] mb-6">
                Common Questions
              </h3>
              <div className="divide-y divide-slate-200">
                {FAQS.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id} className="py-4">
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                        aria-expanded={isOpen}
                      >
                        <span
                          className={`font-display font-bold text-[15.5px] ${
                            isOpen ? 'text-[#145BE8]' : 'text-[#0F172A]'
                          }`}
                        >
                          {faq.question}
                        </span>
                        <span className="font-mono text-lg text-slate-400">
                          {isOpen ? '−' : '+'}
                        </span>
                      </button>
                      {isOpen && (
                        <p className="mt-3 text-[14.5px] leading-[1.7] text-slate-600">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
