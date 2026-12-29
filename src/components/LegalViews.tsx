import React from 'react';
import { ArrowLeft, ShieldCheck, Scale, Leaf } from 'lucide-react';
import { SiteSettings } from '../data/siteData';

interface LegalViewProps {
  mode: 'terms' | 'privacy';
  siteSettings: SiteSettings;
  onBackHome: () => void;
  onSwitchMode: (mode: 'terms' | 'privacy') => void;
}

export const LegalView: React.FC<LegalViewProps> = ({
  mode,
  siteSettings,
  onBackHome,
  onSwitchMode,
}) => {
  const effectiveDate = 'December 30, 2026';

  return (
    <section className="pt-32 pb-28 bg-white min-h-[85vh]">
      <div className="max-w-4xl mx-auto px-5 sm:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#145BE8] transition-colors cursor-pointer mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        {/* Clean Switcher */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <button
            type="button"
            onClick={() => onSwitchMode('terms')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
              mode === 'terms'
                ? 'bg-[#145BE8] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Scale className="w-4 h-4" />
            Terms of Service &amp; Environmental Compliance
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('privacy')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
              mode === 'privacy'
                ? 'bg-[#145BE8] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            Privacy Policy (Kenya DPA 2019)
          </button>
        </div>

        {mode === 'terms' ? (
          <article className="space-y-8 text-slate-700 leading-[1.75]">
            <header className="pb-6 border-b border-slate-200">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#145BE8]">
                Republic of Kenya • Water, Environmental &amp; Commercial Terms
              </p>
              <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#0F172A] mt-2">
                Terms of Service
              </h1>
              <p className="text-sm text-slate-500 mt-2">
                Effective Date: {effectiveDate} • Smartbuild Aqua Services Ltd. (
                {siteSettings.headBranch} Head Branch)
              </p>
            </header>

            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[#0F172A]">
                1. Scope of Services &amp; Acceptance
              </h2>
              <p>
                These Terms of Service govern all hydrogeological site analyses,
                borehole drilling, casing, test pumping, water pipeline
                reticulation, plumbing engineering works, and plumbing equipment
                purchases (&ldquo;Services&rdquo; and &ldquo;Goods&rdquo;)
                provided by <strong>Smartbuild Aqua Services Ltd.</strong> (head
                branch in <strong>{siteSettings.headBranch}, Kenya</strong>). By
                requesting a quotation, mobilizing our field team, or ordering
                hardware through our Plumbing Shop, you agree to be bound by
                these Terms under the laws of the Republic of Kenya.
              </p>
            </section>

            <section className="rounded-2xl bg-[#EBF4FB] p-6 sm:p-7 space-y-3 border border-blue-100">
              <div className="flex items-center gap-2 text-[#145BE8]">
                <Leaf className="w-5 h-5" />
                <h2 className="font-display font-bold text-xl text-[#0F172A]">
                  2. Kenyan Water &amp; Environmental Law Compliance
                </h2>
              </div>
              <p>
                All groundwater exploration, drilling, and reticulation works
                are executed strictly in accordance with Kenyan environmental
                and water statutes:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-[15px]">
                <li>
                  <strong>Water Act, 2016 (No. 43 of 2016) &amp; Water Resources Regulations, 2021:</strong>{' '}
                  Groundwater resources are vested in the State. Borehole
                  drilling and groundwater abstraction require valid{' '}
                  <strong>Water Resources Authority (WRA)</strong> authorization
                  and permitting prior to mobilization. All completed boreholes
                  include sanitary wellhead sealing, gravel packing, and
                  master-meter / piezometer provisions to protect shared
                  aquifers from contamination.
                </li>
                <li>
                  <strong>Environmental Management and Co-ordination Act (EMCA, Cap 387):</strong>{' '}
                  Applicable drilling and commercial water projects are subject
                  to <strong>NEMA</strong> Environmental Impact Assessment (EIA)
                  / Project Report approval and ongoing environmental audit
                  obligations.
                </li>
                <li>
                  <strong>Drilling Waste, Riparian &amp; Aquifer Stewardship:</strong>{' '}
                  Smartbuild Aqua enforces controlled mud-pit containment of
                  drilling cuttings, biodegradable foam/bentonite additives,
                  fuel/oil spill trays, dust and noise suppression, and proper
                  drill-pad rehabilitation. No drilling slurry or effluent may
                  be discharged into rivers, wetlands, public storm drains, or
                  riparian reserves.
                </li>
                <li>
                  <strong>Sanitary Setback &amp; Land Use Rules:</strong>{' '}
                  Drilling points must observe statutory minimum setbacks from
                  septic tanks, pit latrines, soakaways, fuel storage, and
                  neighboring boreholes pursuant to WRA, County Public Health,
                  and the <strong>Physical and Land Use Planning Act, 2019</strong>.
                </li>
                <li>
                  <strong>Occupational Safety and Health Act, 2007 (OSHA):</strong>{' '}
                  Client must disclose all known underground utilities (power
                  cables, water mains, sewer lines, fiber cables) before
                  drilling or trenching begins. Rig zones are restricted to
                  authorized PPE-equipped personnel.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[#0F172A]">
                3. Hydrogeological Surveys &amp; Drilling Conditions
              </h2>
              <p>
                Vertical Electrical Sounding (VES) surveys scientifically assess
                subsurface resistivity, fracture zones, and aquifer potential.
                Because groundwater occurs within natural geological
                formations, Smartbuild Aqua guarantees technical survey diligence
                and WRA-standard logging, but cannot warrant an exact fixed
                liter-per-hour yield before drilling reaches target bedrock.
                Final casing depths, screen intervals, and pump sizing are
                determined by actual strata encountered and 24-hour constant-rate
                test pumping results.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[#0F172A]">
                4. Plumbing Shop E-Commerce Terms (KES, Consumer Protection Act, 2012)
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-[15px]">
                <li>
                  <strong>Pricing &amp; Currency:</strong> All equipment prices
                  are quoted in <strong>Kenyan Shillings (KES)</strong>. Orders
                  are confirmed upon stock check and payment arrangement via
                  M-Pesa Till / STK, Bank EFT, or agreed dispatch terms.
                </li>
                <li>
                  <strong>Delivery &amp; Inspection:</strong> Goods dispatch
                  from our <strong>{siteSettings.headBranch} Head Branch</strong>{' '}
                  across Kenya. Clients should inspect delivered items upon
                  receipt and report transit damage within 24 hours.
                </li>
                <li>
                  <strong>Returns &amp; Defective Goods:</strong> Unused hardware
                  in original sealed condition may be returned or exchanged
                  within 7 days in compliance with the{' '}
                  <strong>Consumer Protection Act, 2012</strong> and the{' '}
                  <strong>Sale of Goods Act (Cap 31)</strong>.
                </li>
                <li>
                  <strong>Equipment Warranties:</strong> Submersible pumps and
                  control gear carry manufacturer defect warranties (typically
                  24 months where stated), provided installation includes
                  required dry-run sensors, voltage/surge protection, and
                  correct Total Dynamic Head (TDH) sizing.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[#0F172A]">
                5. Site Access, Delays &amp; Liability
              </h2>
              <p>
                Client is responsible for clear, safe truck-rig access to the
                pegged drilling point and lawful title/permission to work on the
                land. Neither party shall be liable for delays caused by force
                majeure events (including severe rainfall, impassable terrain,
                flooding, or statutory permitting delays). To the maximum extent
                permitted by Kenyan law, Smartbuild Aqua&rsquo;s aggregate
                liability for any claim is limited to the fees paid for the
                specific service or goods giving rise to the claim.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[#0F172A]">
                6. Governing Law &amp; Dispute Resolution
              </h2>
              <p>
                These Terms are governed by the laws of the{' '}
                <strong>Republic of Kenya</strong>. Any dispute shall first be
                addressed through good-faith negotiation within 14 days, failing
                which it may be referred to mediation or arbitration in{' '}
                <strong>{siteSettings.headBranch}</strong> or Nairobi under the{' '}
                <strong>Arbitration Act (Cap 49, Laws of Kenya)</strong>, or the
                courts of Kenya of competent jurisdiction.
              </p>
            </section>

            <section className="pt-4 border-t border-slate-200 text-sm text-slate-600">
              <strong>Contact for Legal &amp; Compliance Inquiries:</strong>{' '}
              Smartbuild Aqua Services Ltd., {siteSettings.headBranch} Head
              Branch • Tel:{' '}
              <span className="font-mono">{siteSettings.contactPhone}</span> •
              Email: {siteSettings.notificationEmail}
            </section>
          </article>
        ) : (
          <article className="space-y-8 text-slate-700 leading-[1.75]">
            <header className="pb-6 border-b border-slate-200">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#145BE8]">
                Kenya Data Protection Act, 2019 (ODPC Compliant)
              </p>
              <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#0F172A] mt-2">
                Privacy Policy
              </h1>
              <p className="text-sm text-slate-500 mt-2">
                Effective Date: {effectiveDate} • Data Controller: Smartbuild
                Aqua Services Ltd. ({siteSettings.headBranch} Head Branch)
              </p>
            </header>

            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[#0F172A]">
                1. Statutory Commitment (Data Protection Act, 2019)
              </h2>
              <p>
                Smartbuild Aqua Services Ltd. respects your privacy and processes
                personal data in strict compliance with the{' '}
                <strong>
                  Data Protection Act, No. 24 of 2019 (Laws of Kenya)
                </strong>{' '}
                and the{' '}
                <strong>Data Protection (General) Regulations, 2021</strong>,
                under the oversight of the{' '}
                <strong>
                  Office of the Data Protection Commissioner (ODPC)
                </strong>
                .
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[#0F172A]">
                2. Personal Data We Collect
              </h2>
              <ul className="list-disc pl-5 space-y-2 text-[15px]">
                <li>
                  <strong>Identity &amp; Contact Information:</strong> Full name
                  or company name, email address, and Safaricom/Airtel telephone
                  number provided when submitting a quote request or order.
                </li>
                <li>
                  <strong>Property &amp; Site Data:</strong> County, town/estate,
                  and parcel access instructions required to schedule VES site
                  surveys, borehole drilling, or equipment delivery.
                </li>
                <li>
                  <strong>Transaction &amp; Dispatch Records:</strong> Items
                  ordered, KES invoice totals, technician fitting requests, and
                  selected payment channel (we never collect or store M-Pesa PINs
                  or payment card credentials).
                </li>
                <li>
                  <strong>Local Client Cache:</strong> Essential browser{' '}
                  <code>localStorage</code> and <code>CacheStorage</code> are
                  used strictly to keep your shopping cart and store product
                  images fast and reliable—no third-party advertising trackers
                  are used.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[#0F172A]">
                3. Lawful Basis &amp; Purpose of Processing
              </h2>
              <p>
                Pursuant to Section 30 of the Data Protection Act, 2019, we
                process your personal data only on lawful bases:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-[15px]">
                <li>
                  <strong>Contract Performance:</strong> Preparing KES project
                  quotations, dispatching field rigs, supplying plumbing parts,
                  and sending email confirmations.
                </li>
                <li>
                  <strong>Legal &amp; Regulatory Obligation:</strong> Preparing
                  and filing statutory borehole authorization dossiers with{' '}
                  <strong>WRA</strong>, environmental project reports with{' '}
                  <strong>NEMA</strong>, and tax/accounting records required by
                  the <strong>Kenya Revenue Authority (KRA)</strong>.
                </li>
                <li>
                  <strong>Consent &amp; Legitimate Interest:</strong> Responding
                  directly to inquiries you initiate with our{' '}
                  {siteSettings.headBranch} engineering desk.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[#0F172A]">
                4. Data Sharing &amp; Cross-Border Safeguards
              </h2>
              <p>
                We never sell or rent personal data. Information is shared
                solely with: (a) Kenyan regulatory bodies (WRA, NEMA, County
                authorities) where required by law for your water project; (b)
                field hydrogeologists, drilling crews, and couriers fulfilling
                your order; and (c) vetted cloud infrastructure providers
                (Supabase, Vercel, and transactional email dispatch) operating
                under HTTPS/TLS encryption and strict access controls.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[#0F172A]">
                5. Security &amp; Retention Periods
              </h2>
              <p>
                Access to quote leads and customer orders is restricted via
                authenticated role-based Row-Level Security (RLS). Borehole
                geological logs and statutory compliance records are retained as
                long-term engineering archives, financial order records are kept
                for 7 years under Kenyan tax law, and general inquiries may be
                deleted upon verified request.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-[#0F172A]">
                6. Your Rights Under Section 26 (Kenya DPA 2019)
              </h2>
              <p>You have the legal right to:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-[15px]">
                <li>Be informed of how your personal data is used;</li>
                <li>Request access to a copy of the personal data we hold;</li>
                <li>Request correction or deletion of inaccurate or outdated data;</li>
                <li>Object to or restrict specific processing activities; and</li>
                <li>
                  Lodge a complaint with the{' '}
                  <strong>
                    Office of the Data Protection Commissioner (ODPC)
                  </strong>{' '}
                  at <em>info@odpc.go.ke</em> if you believe your data rights
                  have been infringed.
                </li>
              </ul>
            </section>

            <section className="pt-4 border-t border-slate-200 text-sm text-slate-600">
              <strong>Data Protection Contact:</strong> Smartbuild Aqua Services
              Ltd., {siteSettings.headBranch} Head Branch • Tel:{' '}
              <span className="font-mono">{siteSettings.contactPhone}</span> •
              Email: {siteSettings.notificationEmail}
            </section>
          </article>
        )}
      </div>
    </section>
  );
};
