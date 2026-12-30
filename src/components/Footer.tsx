import React from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';
import { Logo } from './Logo';
import { ActivePage } from './Navbar';
import { SiteSettings } from '../data/siteData';

interface FooterProps {
  siteSettings: SiteSettings;
  onNavigate: (page: ActivePage, sectionId?: string) => void;
  onOpenQuote: (defaultService?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  siteSettings,
  onNavigate,
  onOpenQuote,
}) => {
  return (
    <footer className="bg-[#145BE8] text-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          <div className="lg:col-span-4">
            <Logo variant="white" showTagline />
            <p className="mt-5 text-[14.5px] leading-[1.7] text-blue-100/90 max-w-xs">
              WRA-licensed borehole drilling, hydrogeological site analysis, HDPE
              pipelines, and everyday plumbing hardware across Kenya.
            </p>
            <button
              type="button"
              onClick={() => onOpenQuote('Complete Borehole Turnkey Package')}
              className="mt-6 px-5 py-2.5 rounded-full bg-white text-[#145BE8] hover:bg-[#0F172A] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Request Site Quote
            </button>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display font-bold text-[15px] text-white mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-[14px] text-blue-100/85">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'home')}
                  className="hover:text-white transition cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'services')}
                  className="hover:text-white transition cursor-pointer"
                >
                  Services
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'field-work')}
                  className="hover:text-white transition cursor-pointer"
                >
                  Field Work
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="hover:text-white transition cursor-pointer"
                >
                  Plumbing Shop
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display font-bold text-[15px] text-white mb-4">
              Core Services
            </h3>
            <ul className="space-y-2.5 text-[14px] text-blue-100/85">
              <li>Site Analysis (VES)</li>
              <li>Borehole Drilling</li>
              <li>Class-D uPVC Casing</li>
              <li>HDPE Pipelines</li>
              <li>Solar Pump Setup</li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h3 className="font-display font-bold text-[15px] text-white mb-4">
              {siteSettings.headBranch} Head Branch
            </h3>
            <ul className="space-y-3 text-[14px] text-blue-100/90">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-sky-200 flex-shrink-0" />
                <a
                  href={`mailto:${siteSettings.notificationEmail}`}
                  className="hover:text-white transition"
                >
                  {siteSettings.notificationEmail}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-sky-200 flex-shrink-0" />
                <a
                  href={`tel:${siteSettings.contactPhone}`}
                  className="font-mono text-[13px] tabular-nums hover:text-white transition"
                >
                  {siteSettings.contactPhone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-sky-200 flex-shrink-0 mt-0.5" />
                <span>
                  {siteSettings.headBranch} Head Office &amp; Countrywide Rig
                  Dispatch, Kenya
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-blue-100/80">
          <p>
            &copy; {new Date().getFullYear()} Smartbuild Aqua Services Ltd.{' '}
            {siteSettings.headBranch}, Kenya.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onNavigate('brand-kit')}
              className="hover:text-white transition cursor-pointer"
            >
              Brand Kit
            </button>
            <button
              type="button"
              onClick={() => onNavigate('terms')}
              className="hover:text-white transition cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => onNavigate('privacy')}
              className="hover:text-white transition cursor-pointer"
            >
              Privacy Policy
            </button>
            <span className="font-mono text-xs">ALL PRICING IN KES</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
