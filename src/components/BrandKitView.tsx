import React, { useState } from 'react';
import {
  ArrowLeft,
  Download,
  Copy,
  Check,
  Printer,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Logo } from './Logo';
import { SiteSettings } from '../data/siteData';

interface BrandKitViewProps {
  siteSettings: SiteSettings;
  onBackHome: () => void;
}

const BRAND_COLORS = [
  {
    name: 'Cobalt Aqua',
    token: 'Primary Brand',
    hex: '#145BE8',
    rgb: 'rgb(20, 91, 232)',
    usage: 'Primary CTAs, footer canvas, quote accents, active states',
    darkText: false,
  },
  {
    name: 'Sky Mist',
    token: 'Hero & Wave Tint',
    hex: '#EBF4FB',
    rgb: 'rgb(235, 244, 251)',
    usage: 'Alternating wave bands, compliance callouts, calm airiness',
    darkText: true,
  },
  {
    name: 'Horizon Blue',
    token: 'Hero Gradient',
    hex: '#C8E0F1',
    rgb: 'rgb(200, 224, 241)',
    usage: 'Top atmospheric sky-blue hero gradient backdrop',
    darkText: true,
  },
  {
    name: 'Deep Slate Ink',
    token: 'Display & Ink',
    hex: '#0F172A',
    rgb: 'rgb(15, 23, 42)',
    usage: 'Headlines, dark pill buttons, technical legibility',
    darkText: false,
  },
  {
    name: 'Slate Muted',
    token: 'Body Copy',
    hex: '#475569',
    rgb: 'rgb(71, 85, 105)',
    usage: 'Paragraphs, technical captions, secondary UI labels',
    darkText: false,
  },
  {
    name: 'Studio Pearl',
    token: 'Product Surface',
    hex: '#F5F8FD',
    rgb: 'rgb(245, 248, 253)',
    usage: 'Plumbing equipment studio image backdrops & UI cards',
    darkText: true,
  },
];

const LOGO_ASSETS = [
  {
    id: 'primary',
    title: 'Primary Full-Color Lockup',
    subtitle: 'White & light sky-blue backgrounds, website header, quotes',
    svgUrl: '/brand-kit/logo-primary.svg',
    fileName: 'smartbuild-aqua-logo-primary',
    bgClass: 'bg-white border border-slate-200',
    renderW: 1280,
    renderH: 272,
  },
  {
    id: 'white',
    title: 'Reversed White Lockup',
    subtitle: 'Cobalt rig doors, branded crew overalls, signage, dark banners',
    svgUrl: '/brand-kit/logo-white.svg',
    fileName: 'smartbuild-aqua-logo-white',
    bgClass: 'bg-[#145BE8]',
    renderW: 1280,
    renderH: 272,
  },
  {
    id: 'mono',
    title: 'Monochrome Ink Lockup',
    subtitle: 'Stamped WRA/NEMA borehole reports, black-and-white invoices',
    svgUrl: '/brand-kit/logo-monochrome.svg',
    fileName: 'smartbuild-aqua-logo-monochrome',
    bgClass: 'bg-[#F8FAFC] border border-slate-200',
    renderW: 1280,
    renderH: 272,
  },
  {
    id: 'icon',
    title: 'Standalone Droplet-Drill Mark',
    subtitle: 'Favicons, hard-hat decals, water tank stencils, stamps',
    svgUrl: '/brand-kit/brand-mark-icon.svg',
    fileName: 'smartbuild-aqua-icon-mark',
    bgClass: 'bg-white border border-slate-200',
    renderW: 1024,
    renderH: 1024,
  },
  {
    id: 'avatar',
    title: 'Social & WhatsApp Business Avatar',
    subtitle: 'WhatsApp Business (+254 723 322 280), LinkedIn, Instagram',
    svgUrl: '/brand-kit/brand-mark-square.svg',
    fileName: 'smartbuild-aqua-social-avatar',
    bgClass: 'bg-[#EBF4FB] border border-blue-100',
    renderW: 1024,
    renderH: 1024,
  },
];

const SOCIAL_KIT_ASSETS = [
  {
    id: 'sm-avatar',
    title: 'Profile Picture (Instagram, LinkedIn, TikTok, WhatsApp)',
    dimensions: '1080 × 1080 px',
    svgUrl: '/brand-kit/social/social-avatar-1080.svg',
    fileName: 'smartbuild-social-avatar-1080x1080',
    aspectClass: 'aspect-square max-h-64',
    renderW: 1080,
    renderH: 1080,
  },
  {
    id: 'sm-post',
    title: 'Square Feed Post Template (3-Service Grid)',
    dimensions: '1080 × 1080 px',
    svgUrl: '/brand-kit/social/instagram-post-1080x1080.svg',
    fileName: 'smartbuild-instagram-post-1080x1080',
    aspectClass: 'aspect-square max-h-64',
    renderW: 1080,
    renderH: 1080,
  },
  {
    id: 'sm-linkedin',
    title: 'LinkedIn Company Page Cover Banner',
    dimensions: '1584 × 396 px',
    svgUrl: '/brand-kit/social/linkedin-banner-1584x396.svg',
    fileName: 'smartbuild-linkedin-banner-1584x396',
    aspectClass: 'aspect-[4/1]',
    renderW: 1584,
    renderH: 396,
  },
  {
    id: 'sm-facebook',
    title: 'Facebook / X Cover Photo (100+ Boreholes)',
    dimensions: '1640 × 924 px',
    svgUrl: '/brand-kit/social/facebook-cover-1640x924.svg',
    fileName: 'smartbuild-facebook-cover-1640x924',
    aspectClass: 'aspect-video',
    renderW: 1640,
    renderH: 924,
  },
  {
    id: 'sm-story',
    title: 'WhatsApp Status / Instagram Story / Reel Cover',
    dimensions: '1080 × 1920 px',
    svgUrl: '/brand-kit/social/instagram-story-1080x1920.svg',
    fileName: 'smartbuild-story-1080x1920',
    aspectClass: 'aspect-[9/16] max-h-80',
    renderW: 1080,
    renderH: 1920,
  },
];

async function exportSvgAsPng(
  svgUrl: string,
  fileName: string,
  width: number,
  height: number
) {
  const res = await fetch(svgUrl);
  const svgText = await res.text();
  const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to load SVG for PNG export'));
    img.src = blobUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(img, 0, 0, width, height);
    canvas.toBlob((pngBlob) => {
      if (!pngBlob) return;
      const dlUrl = URL.createObjectURL(pngBlob);
      const a = document.createElement('a');
      a.href = dlUrl;
      a.download = `${fileName}.png`;
      a.click();
      URL.revokeObjectURL(dlUrl);
    }, 'image/png');
  }
  URL.revokeObjectURL(blobUrl);
}

export const BrandKitView: React.FC<BrandKitViewProps> = ({
  siteSettings,
  onBackHome,
}) => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);

  const handleCopy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handlePngDownload = async (asset: {
    id: string;
    svgUrl: string;
    fileName: string;
    renderW: number;
    renderH: number;
  }) => {
    setExportingId(asset.id);
    try {
      await exportSvgAsPng(
        asset.svgUrl,
        asset.fileName,
        asset.renderW,
        asset.renderH
      );
    } finally {
      setExportingId(null);
    }
  };

  return (
    <section className="pt-32 pb-28 bg-white min-h-screen">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-20">
        {/* Header */}
        <div className="pb-10 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="print:hidden inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#145BE8] transition-colors cursor-pointer mb-5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </button>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#145BE8]">
              Identity &amp; Design System v1.0
            </p>
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.03em] text-[#0F172A] mt-2">
              Smartbuild Aqua Brand Kit
            </h1>
            <p className="mt-3 text-[16px] text-slate-600 max-w-2xl leading-relaxed">
              Official logos, color tokens, typography scale, and field/document
              applications for Smartbuild Aqua Services Ltd. (
              {siteSettings.headBranch} Head Branch, Kenya).
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="print:hidden inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#0F172A] hover:bg-[#145BE8] text-white text-sm font-semibold transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Printer className="w-4 h-4" />
            Save / Print PDF
          </button>
        </div>

        {/* 01. Brand Essence & Voice */}
        <div>
          <div className="mb-8">
            <span className="font-mono text-xs font-semibold text-[#145BE8] uppercase tracking-wider">
              01 / Brand Essence
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#0F172A] mt-1">
              Hydro-Engineering Clarity
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl bg-[#EBF4FB] p-7 border border-blue-100">
              <p className="font-mono text-xs font-semibold text-[#145BE8] uppercase">
                Symbolism
              </p>
              <h3 className="font-display font-bold text-lg text-[#0F172A] mt-2">
                Droplet × Drill Spear
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Our emblem fuses a pure water droplet with a vertical drill bit
                descending into two rising aquifer wave crests—representing
                precision geophysics meeting sustainable groundwater.
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] p-7 border border-slate-200">
              <p className="font-mono text-xs font-semibold text-[#145BE8] uppercase">
                Brand Voice
              </p>
              <h3 className="font-display font-bold text-lg text-[#0F172A] mt-2">
                Direct, Technical, Kenyan
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Never hype or vague SaaS fluff. Always ground claims in Kenyan
                reality: KES transparency, WRA &amp; NEMA standards, real depths
                (100m–350m), and county reach from {siteSettings.headBranch}.
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] p-7 border border-slate-200">
              <p className="font-mono text-xs font-semibold text-[#145BE8] uppercase">
                Visual Rhythm
              </p>
              <h3 className="font-display font-bold text-lg text-[#0F172A] mt-2">
                Airy Blue &amp; Pure White
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Generous white canvas alternating with curved Sky Mist (#EBF4FB)
                water waves and crisp Cobalt (#145BE8) focal anchors.
              </p>
            </div>
          </div>
        </div>

        {/* 02. Downloadable Logo System */}
        <div>
          <div className="mb-8">
            <span className="font-mono text-xs font-semibold text-[#145BE8] uppercase tracking-wider">
              02 / Logo System &amp; Exports
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#0F172A] mt-1">
              Logo Lockups (SVG &amp; High-Res PNG)
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {LOGO_ASSETS.map((asset) => (
              <div
                key={asset.id}
                className="rounded-2xl border border-slate-200 overflow-hidden bg-white flex flex-col justify-between"
              >
                <div
                  className={`${asset.bgClass} h-44 p-8 flex items-center justify-center`}
                >
                  <img
                    src={asset.svgUrl}
                    alt={asset.title}
                    className="max-h-24 w-auto object-contain"
                  />
                </div>

                <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100">
                  <div>
                    <h3 className="font-display font-bold text-base text-[#0F172A]">
                      {asset.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {asset.subtitle}
                    </p>
                  </div>

                  <div className="print:hidden flex items-center gap-2 flex-shrink-0">
                    <a
                      href={asset.svgUrl}
                      download={`${asset.fileName}.svg`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100 hover:bg-[#0F172A] text-[#0F172A] hover:text-white text-xs font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      SVG
                    </a>
                    <button
                      type="button"
                      disabled={exportingId === asset.id}
                      onClick={() => handlePngDownload(asset)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {exportingId === asset.id ? '...' : 'PNG'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Clearspace & Usage Guardrails */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-6">
              <div className="flex items-center gap-2 font-display font-bold text-sm text-emerald-800 mb-3">
                <CheckCircle2 className="w-4 h-4" />
                Logo Best Practices
              </div>
              <ul className="text-xs sm:text-sm text-slate-700 space-y-1.5">
                <li>
                  • Maintain clearspace equal to the droplet width on all 4
                  sides.
                </li>
                <li>
                  • Minimum digital display width: <strong>140px</strong>{' '}
                  (lockup) or <strong>24px</strong> (droplet icon).
                </li>
                <li>
                  • Use the Reversed White lockup on cobalt trucks, overalls, and
                  signboards.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-6">
              <div className="flex items-center gap-2 font-display font-bold text-sm text-rose-800 mb-3">
                <XCircle className="w-4 h-4" />
                Avoid Doing This
              </div>
              <ul className="text-xs sm:text-sm text-slate-700 space-y-1.5">
                <li>
                  • Do not stretch, skew, or rotate the droplet mark.
                </li>
                <li>
                  • Do not place the full-color cobalt mark directly over busy
                  mud/rock photos without a white/solid backing.
                </li>
                <li>
                  • Do not alter the wordmark colors outside Cobalt (#145BE8),
                  Deep Slate (#0F172A), and White (#FFFFFF).
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* 03. Color Palette */}
        <div>
          <div className="mb-8">
            <span className="font-mono text-xs font-semibold text-[#145BE8] uppercase tracking-wider">
              03 / Color System
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#0F172A] mt-1">
              Click Any Swatch to Copy HEX
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {BRAND_COLORS.map((c) => {
              const copied = copiedHex === c.hex;
              return (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => handleCopy(c.hex)}
                  className="text-left rounded-2xl border border-slate-200 overflow-hidden bg-white hover:border-[#145BE8] transition-colors cursor-pointer group"
                >
                  <div
                    className="h-28 p-5 flex items-end justify-between"
                    style={{ backgroundColor: c.hex }}
                  >
                    <span
                      className={`font-mono text-xs font-semibold uppercase tracking-wider ${
                        c.darkText ? 'text-[#0F172A]/75' : 'text-white/90'
                      }`}
                    >
                      {c.token}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold ${
                        c.darkText
                          ? 'bg-white/85 text-[#0F172A]'
                          : 'bg-white/15 text-white'
                      }`}
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> {c.hex}
                        </>
                      )}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display font-bold text-base text-[#0F172A]">
                        {c.name}
                      </h3>
                      <span className="font-mono text-[11px] text-slate-400">
                        {c.rgb}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {c.usage}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 04. Typography Specimen */}
        <div>
          <div className="mb-8">
            <span className="font-mono text-xs font-semibold text-[#145BE8] uppercase tracking-wider">
              04 / Typography
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#0F172A] mt-1">
              Type Hierarchy
            </h2>
          </div>

          <div className="rounded-3xl border border-slate-200 divide-y divide-slate-200 overflow-hidden">
            <div className="p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-4">
                <span className="font-mono text-xs font-semibold text-[#145BE8]">
                  DISPLAY / HEADLINES
                </span>
                <p className="font-display font-bold text-lg text-[#0F172A] mt-1">
                  Space Grotesk (600 / 700)
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Tracking: -0.03em • Line-height: 1.06–1.15
                </p>
              </div>
              <div className="lg:col-span-8">
                <p className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.03em] text-[#0F172A]">
                  EXPERT BOREHOLE &amp; WATER SERVICES
                </p>
              </div>
            </div>

            <div className="p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-4">
                <span className="font-mono text-xs font-semibold text-[#145BE8]">
                  BODY / EDITORIAL
                </span>
                <p className="font-display font-bold text-lg text-[#0F172A] mt-1">
                  Inter (400 / 500 / 600)
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Line-height: 1.65–1.75 • High optical clarity
                </p>
              </div>
              <div className="lg:col-span-8">
                <p className="text-[16px] leading-[1.7] text-slate-700">
                  WRA-licensed hydrogeological surveys, deep rock drilling up to
                  350 meters, Class-D uPVC casing, and PN16 HDPE water pipelines
                  engineered for Kenyan homes, estates, and farms.
                </p>
              </div>
            </div>

            <div className="p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-[#F8FAFC]">
              <div className="lg:col-span-4">
                <span className="font-mono text-xs font-semibold text-[#145BE8]">
                  TECHNICAL DATA / SPECS
                </span>
                <p className="font-display font-bold text-lg text-[#0F172A] mt-1">
                  JetBrains Mono (400 / 500 / 600)
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Tabular numerals for KES pricing, depths &amp; SKUs
                </p>
              </div>
              <div className="lg:col-span-8 flex flex-wrap gap-4 font-mono text-sm text-[#0F172A] tabular-nums">
                <span className="px-3.5 py-2 rounded-xl bg-white border border-slate-200">
                  DEPTH: 185M
                </span>
                <span className="px-3.5 py-2 rounded-xl bg-white border border-slate-200">
                  PN16 / 16 BAR
                </span>
                <span className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-[#145BE8] font-semibold">
                  KES 58,500
                </span>
                <span className="px-3.5 py-2 rounded-xl bg-white border border-slate-200">
                  {siteSettings.contactPhone}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 05. Real-World Applications */}
        <div>
          <div className="mb-8">
            <span className="font-mono text-xs font-semibold text-[#145BE8] uppercase tracking-wider">
              05 / Brand in Action
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#0F172A] mt-1">
              Stationery, Rig Branding &amp; Social Profiles
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Official Quote / Letterhead Mockup */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="h-2 bg-[#145BE8]" />
              <div className="p-7">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
                  <Logo showTagline />
                  <div className="text-right font-mono text-[11px] text-slate-500 space-y-0.5">
                    <p className="font-semibold text-[#0F172A]">
                      {siteSettings.headBranch} Head Branch, Kenya
                    </p>
                    <p>Tel: {siteSettings.contactPhone}</p>
                    <p>{siteSettings.notificationEmail}</p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#145BE8]">
                      QUOTATION #SBA-2026-041
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      CURRENCY: KES
                    </span>
                  </div>
                  <p className="font-display font-bold text-base text-[#0F172A]">
                    Hydrogeological VES Survey &amp; 180m Borehole Package
                  </p>
                  <div className="rounded-xl bg-[#F8FAFC] p-4 border border-slate-200/70 space-y-2 font-mono text-xs">
                    <div className="flex justify-between">
                      <span>01. WRA Hydrogeological Site Analysis</span>
                      <span className="font-semibold">KES 35,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span>02. Rotary Drilling &amp; 6&quot; Class-D uPVC</span>
                      <span className="font-semibold">KES 1,180,000</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-slate-200 text-[#145BE8] font-bold">
                      <span>VALIDITY: 30 DAYS • NAKURU DISPATCH</span>
                      <span>KES 1,215,000</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Rig Door Decal & WhatsApp Business Card */}
            <div className="lg:col-span-5 space-y-6">
              {/* Rig / Truck Cobalt Door Panel */}
              <div className="rounded-2xl bg-[#145BE8] p-7 text-white relative overflow-hidden">
                <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-white/10" />
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-blue-100 mb-3">
                  Field Rig Door &amp; Overall Decal
                </p>
                <Logo variant="white" showTagline />
                <p className="font-mono text-xs text-blue-100 mt-5">
                  {siteSettings.headBranch.toUpperCase()} HEAD OFFICE •{' '}
                  {siteSettings.contactPhone}
                </p>
              </div>

              {/* WhatsApp Business Profile Card */}
              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 flex items-center gap-4">
                <img
                  src="/brand-kit/brand-mark-square.svg"
                  alt="Smartbuild Aqua Social Avatar"
                  className="w-16 h-16 rounded-2xl shadow-xs flex-shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-display font-bold text-base text-[#0F172A] truncate">
                    Smartbuild Aqua Services
                  </p>
                  <p className="font-mono text-xs text-[#145BE8] mt-0.5">
                    {siteSettings.contactPhone} • {siteSettings.headBranch}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 truncate">
                    Borehole Drilling • Site Surveys • Plumbing Shop
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 06. Complete Social Media Kit */}
        <div>
          <div className="mb-8">
            <span className="font-mono text-xs font-semibold text-[#145BE8] uppercase tracking-wider">
              06 / Social Media Kit
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#0F172A] mt-1">
              Ready-to-Post Covers, Avatars, Posts &amp; Stories
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Download vector SVGs or full-resolution PNGs sized cleanly for
              Instagram, Facebook, LinkedIn, X, and WhatsApp Business.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SOCIAL_KIT_ASSETS.map((asset) => (
              <div
                key={asset.id}
                className={`rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between ${
                  asset.id === 'sm-linkedin' ? 'md:col-span-2' : ''
                }`}
              >
                <div className="bg-[#F8FAFC] p-6 flex items-center justify-center">
                  <img
                    src={asset.svgUrl}
                    alt={asset.title}
                    className={`w-auto rounded-xl shadow-xs border border-slate-200/70 object-contain ${asset.aspectClass}`}
                  />
                </div>

                <div className="p-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display font-bold text-base text-[#0F172A]">
                      {asset.title}
                    </h3>
                    <p className="font-mono text-xs text-[#145BE8] mt-0.5">
                      {asset.dimensions}
                    </p>
                  </div>

                  <div className="print:hidden flex items-center gap-2 flex-shrink-0">
                    <a
                      href={asset.svgUrl}
                      download={`${asset.fileName}.svg`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-100 hover:bg-[#0F172A] text-[#0F172A] hover:text-white text-xs font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      SVG
                    </a>
                    <button
                      type="button"
                      disabled={exportingId === asset.id}
                      onClick={() => handlePngDownload(asset)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {exportingId === asset.id ? '...' : 'PNG'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
