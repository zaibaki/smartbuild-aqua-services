import React from 'react';
import { WaveDivider } from './WaveDivider';

interface HeroProps {
  onOpenQuote: (defaultService?: string) => void;
  onOpenShop: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenQuote, onOpenShop }) => {
  return (
    <section
      id="home"
      className="relative pt-32 sm:pt-40 bg-gradient-to-br from-[#C8E0F1] via-[#DFEEF8] to-[#EEF6FC] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pb-20 sm:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* LEFT: Clean spacious headline + 2-line intro + 2 pill CTAs (matching reference image) */}
          <div className="lg:col-span-6">
            <h1 className="font-display font-bold text-[40px] sm:text-[52px] xl:text-[58px] leading-[1.06] tracking-[-0.03em] text-[#0F172A] uppercase">
              Expert Borehole
              <br />
              &amp; Water Services
            </h1>

            <p className="mt-6 text-[16px] sm:text-[17.5px] leading-[1.7] text-slate-700 max-w-lg">
              WRA-licensed hydrogeological surveys, deep borehole drilling,
              HDPE water pipelines, and dependable plumbing engineering across
              Kenya.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenQuote('Complete Borehole Turnkey Package')}
                className="px-7 py-3.5 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white font-semibold text-[15px] transition-colors cursor-pointer"
              >
                Request Free Quote
              </button>

              <a
                href="#services"
                className="px-7 py-3.5 rounded-full bg-white hover:bg-slate-50 text-[#0F172A] font-semibold text-[15px] border border-slate-200/80 transition-colors cursor-pointer"
              >
                Our Services
              </a>
            </div>
          </div>

          {/* RIGHT: Clean airy borehole rig geyser photo — zero clutter or overlapping boxes */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-[460px] rounded-[28px] overflow-hidden shadow-[0_28px_60px_-24px_rgba(15,23,42,0.22)] border border-white/80 bg-white">
              <img
                src="/media/borehole-rig-geyser.jpg"
                alt="Truck-mounted borehole drilling rig hitting clean groundwater in Kenya"
                className="w-full aspect-[4/4.4] object-cover block"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Smooth white wave transition matching the visual reference */}
      <WaveDivider fill="#FFFFFF" />
    </section>
  );
};
