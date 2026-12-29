import React from 'react';
import { CORE_SERVICES } from '../data/siteData';

interface CoreServicesRowProps {
  onSelectService: (serviceTitle: string) => void;
}

/**
 * Spacious 3-card centered service showcase directly inspired by the clean white section in the reference.
 */
export const CoreServicesRow: React.FC<CoreServicesRowProps> = ({
  onSelectService,
}) => {
  return (
    <section id="services" className="py-24 lg:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-display font-bold text-[30px] sm:text-[38px] tracking-[-0.025em] text-[#0F172A] uppercase">
            Built For Kenyan Homes &amp; Farms
          </h2>
          <p className="mt-4 text-[16px] leading-[1.7] text-slate-600">
            Three straightforward stages—surveyed accurately, drilled safely,
            and piped cleanly to your storage tanks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          {CORE_SERVICES.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl bg-[#F7FAFD] border border-slate-200/70 p-8 sm:p-9"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-xs"
                  />
                  <span className="font-mono text-xs font-medium text-slate-400">
                    {item.tag}
                  </span>
                </div>

                <h3 className="font-display font-bold text-[18px] tracking-[-0.01em] text-[#0F172A] uppercase">
                  {item.title}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.7] text-slate-600">
                  {item.subtitle}
                </p>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onSelectService(item.serviceName)}
                  className="px-5 py-2.5 rounded-full bg-[#DCEBFA] hover:bg-[#145BE8] text-[#145BE8] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Book Service
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
