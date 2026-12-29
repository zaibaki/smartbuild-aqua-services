import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Check,
  ShoppingBag,
  Search,
  Eye,
  X,
  RefreshCw,
} from 'lucide-react';
import { ProductItem } from '../data/shopData';
import { SiteSettings } from '../data/siteData';
import { CachedImage } from './CachedImage';

interface ShopViewProps {
  siteSettings: SiteSettings;
  products: ProductItem[];
  loading: boolean;
  onRefresh: () => void;
  onBackHome: () => void;
  onAddToCart: (product: ProductItem, quantity?: number) => void;
  onOpenCart: () => void;
  cartCount: number;
}

export const ShopView: React.FC<ShopViewProps> = ({
  siteSettings,
  products,
  loading,
  onRefresh,
  onBackHome,
  onAddToCart,
  onOpenCart,
  cartCount,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [quickView, setQuickView] = useState<ProductItem | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ['All', ...unique];
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const catOk =
        selectedCategory === 'All' || p.category === selectedCategory;
      const q = query.trim().toLowerCase();
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [products, selectedCategory, query]);

  const handleAdd = (product: ProductItem) => {
    if (product.stockQty <= 0) return;
    onAddToCart(product, 1);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  return (
    <section className="pt-32 pb-28 bg-white min-h-[85vh]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-end justify-between gap-4 pb-8 mb-8 border-b border-slate-200">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#145BE8] transition-colors cursor-pointer mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Main Page
            </button>
            <h1 className="font-display font-bold text-[34px] sm:text-[44px] tracking-[-0.03em] text-[#0F172A]">
              Plumbing &amp; Borehole Shop
            </h1>
            <p className="mt-2.5 text-[16px] text-slate-600 max-w-xl">
              Everyday plumbing &amp; borehole hardware dispatched from our{' '}
              {siteSettings.headBranch} Head Branch nationwide. Prices in
              Kenyan Shillings (KES).
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-200 bg-white hover:border-[#145BE8] text-slate-500 hover:text-[#145BE8] transition-colors cursor-pointer"
              title="Sync latest stock"
              aria-label="Sync latest stock"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? 'animate-spin text-[#145BE8]' : ''}`}
              />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#F7FAFD] border border-slate-200 hover:border-[#145BE8] text-[#0F172A] text-sm font-semibold transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#145BE8]" />
              <span>Cart</span>
              <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-[#145BE8] text-white tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Category Filter + Search (shown cleanly) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#145BE8] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pumps, pipes, valves..."
              className="w-full pl-9 pr-4 py-2 rounded-full border border-slate-200 focus:border-[#145BE8] text-sm outline-none"
            />
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          {filtered.map((product) => {
            const isAdded = justAddedId === product.id;
            const outOfStock = product.stockQty <= 0;
            return (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-2xl bg-white border border-slate-200 overflow-hidden"
              >
                <div>
                  <div className="relative bg-[#F5F8FD] aspect-[4/3.4] p-7 flex items-center justify-center">
                    <CachedImage
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setQuickView(product)}
                      className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/95 hover:bg-[#145BE8] text-[#0F172A] hover:text-white border border-slate-200/80 flex items-center justify-center transition-colors cursor-pointer"
                      aria-label={`Inspect ${product.name}`}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-7">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-mono font-semibold text-[#145BE8] uppercase">
                        {product.category}
                      </span>
                      <span
                        className={`font-mono text-[11px] tabular-nums ${
                          outOfStock ? 'text-rose-600 font-semibold' : 'text-slate-400'
                        }`}
                      >
                        {outOfStock ? 'Out of stock' : `${product.stockQty} in stock`}
                      </span>
                    </div>

                    <h2 className="font-display font-bold text-[19px] text-[#0F172A] leading-snug">
                      {product.name}
                    </h2>
                    <p className="mt-2.5 text-[14.5px] leading-[1.65] text-slate-600">
                      {product.shortDesc}
                    </p>

                    {product.specs.length > 0 && (
                      <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
                        {product.specs.slice(0, 2).map((spec) => (
                          <div key={spec.label}>
                            <p className="font-mono text-[10px] uppercase text-slate-400">
                              {spec.label}
                            </p>
                            <p className="font-mono text-xs font-semibold text-[#0F172A] mt-0.5">
                              {spec.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-7 pb-7 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display font-bold text-2xl text-[#0F172A] tabular-nums">
                      KES {product.priceKes.toLocaleString()}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500 mt-0.5">
                      {product.unit}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={outOfStock}
                    onClick={() => handleAdd(product)}
                    className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
                      outOfStock
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : isAdded
                        ? 'bg-emerald-600 text-white cursor-pointer'
                        : 'bg-[#145BE8] hover:bg-[#0F172A] text-white cursor-pointer'
                    }`}
                  >
                    {outOfStock ? (
                      'Sold Out'
                    ) : isAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        Added
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        Add
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Kenyan Delivery & M-Pesa Footer Strip */}
        <div className="mt-14 rounded-2xl bg-[#EBF4FB] p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-lg text-[#0F172A]">
              Same-Day {siteSettings.headBranch} Dispatch &amp; Countrywide Courier
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Pay via M-Pesa Till or Bank Transfer on dispatch. Need bulk pipes
              or borehole sizing? Call {siteSettings.contactPhone}.
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#145BE8] uppercase whitespace-nowrap">
            PRICES IN KES • VAT INCLUSIVE
          </span>
        </div>
      </div>

      {/* Quick View Modal */}
      {quickView && (
        <div
          onClick={() => setQuickView(null)}
          className="fixed inset-0 z-50 bg-[#0F172A]/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-2"
          >
            <button
              type="button"
              onClick={() => setQuickView(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center cursor-pointer"
              aria-label="Close quick view"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="bg-[#F5F8FD] p-8 flex items-center justify-center">
              <CachedImage
                src={quickView.image}
                alt={quickView.name}
                className="w-full max-h-72 object-contain"
              />
            </div>

            <div className="p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <span className="font-mono text-[11px] font-medium uppercase text-[#145BE8]">
                  {quickView.sku} • {quickView.category}
                </span>
                <h3 className="font-display font-bold text-xl text-[#0F172A] mt-1.5">
                  {quickView.name}
                </h3>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  {quickView.shortDesc}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3 pt-4 border-t border-slate-100">
                  {quickView.specs.map((spec) => (
                    <div key={spec.label}>
                      <p className="font-mono text-[10px] uppercase text-slate-400">
                        {spec.label}
                      </p>
                      <p className="font-mono text-xs font-semibold text-[#0F172A] mt-0.5">
                        {spec.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <div>
                  <p className="font-display font-bold text-2xl text-[#0F172A] tabular-nums">
                    KES {quickView.priceKes.toLocaleString()}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500">
                    {quickView.stockQty} available
                  </p>
                </div>
                <button
                  type="button"
                  disabled={quickView.stockQty <= 0}
                  onClick={() => {
                    onAddToCart(quickView, 1);
                    setQuickView(null);
                    onOpenCart();
                  }}
                  className="px-5 py-3 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white text-sm font-semibold cursor-pointer disabled:bg-slate-200 disabled:text-slate-400"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
