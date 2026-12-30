import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { Navbar, ActivePage } from './components/Navbar';
import { Hero } from './components/Hero';
import { CoreServicesRow } from './components/CoreServicesRow';
import { LongScrollBands } from './components/LongScrollBands';
import { ShopView } from './components/ShopView';
import { AdminView } from './components/AdminView';
import { LegalView } from './components/LegalViews';
import { BrandKitView } from './components/BrandKitView';
import { CartDrawer, CartEntry } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { QuoteModal, VideoLightbox } from './components/Modals';
import { FALLBACK_SHOP_PRODUCTS, ProductItem } from './data/shopData';
import { DEFAULT_SITE_SETTINGS, SiteSettings } from './data/siteData';
import {
  fetchSiteSettings,
  fetchStorefrontProducts,
} from './services/shopService';
import { readCachedProducts, warmImageCache } from './utils/shopCache';

const CART_STORAGE_KEY = 'smartbuild_aqua_ke_cart_v1';

function resolvePageFromUrl(): ActivePage {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/admin' || window.location.hash === '#admin') return 'admin';
  if (path === '/shop' || window.location.hash === '#shop') return 'shop';
  if (path === '/terms' || window.location.hash === '#terms') return 'terms';
  if (path === '/privacy' || window.location.hash === '#privacy') return 'privacy';
  if (path === '/brand-kit' || window.location.hash === '#brand-kit') return 'brand-kit';
  return 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>(resolvePageFromUrl);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(
    DEFAULT_SITE_SETTINGS
  );

  const [products, setProducts] = useState<ProductItem[]>(() => {
    const cached = readCachedProducts();
    return cached && cached.length > 0 ? cached : FALLBACK_SHOP_PRODUCTS;
  });
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [quoteModal, setQuoteModal] = useState<{
    open: boolean;
    service?: string;
  }>({ open: false });

  const [activeVideo, setActiveVideo] = useState<{
    src: string;
    title: string;
    poster: string;
  } | null>(null);

  const syncProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const [liveProducts, liveSettings] = await Promise.all([
        fetchStorefrontProducts(),
        fetchSiteSettings(),
      ]);
      setProducts(liveProducts);
      setSiteSettings(liveSettings);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    void syncProducts();
  }, [syncProducts]);

  useEffect(() => {
    void warmImageCache(products.map((p) => p.image));
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    const onRouteChange = () => setActivePage(resolvePageFromUrl());
    window.addEventListener('popstate', onRouteChange);
    window.addEventListener('hashchange', onRouteChange);
    return () => {
      window.removeEventListener('popstate', onRouteChange);
      window.removeEventListener('hashchange', onRouteChange);
    };
  }, []);

  const handleNavigate = (page: ActivePage, sectionId?: string) => {
    setActivePage(page);
    if (page === 'shop') {
      window.history.pushState(null, '', '/shop');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      void syncProducts();
      return;
    }
    if (page === 'admin') {
      window.history.pushState(null, '', '/admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (page === 'terms' || page === 'privacy' || page === 'brand-kit') {
      window.history.pushState(null, '', `/${page}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.history.pushState(
      null,
      '',
      sectionId && sectionId !== 'home' ? `/#${sectionId}` : '/'
    );
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const totalCartItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  const handleAddToCart = (product: ProductItem, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? {
                ...i,
                quantity: Math.min(product.stockQty, i.quantity + quantity),
              }
            : i
        );
      }
      return [...prev, { product, quantity }];
    });
    setToastMsg(`Added ${product.name} to cart`);
    window.setTimeout(() => {
      setToastMsg(null);
    }, 2600);
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  return (
    <div className="min-h-screen bg-white text-[#0F172A] selection:bg-[#145BE8] selection:text-white">
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        cartCount={totalCartItems}
        onOpenCart={() => setCartOpen(true)}
        onOpenQuote={(service) => setQuoteModal({ open: true, service })}
      />

      <main>
        {activePage === 'admin' ? (
          <AdminView
            onBackShop={() => handleNavigate('shop')}
            onCatalogUpdated={() => void syncProducts()}
            onSettingsUpdated={(saved) => setSiteSettings(saved)}
          />
        ) : activePage === 'brand-kit' ? (
          <BrandKitView
            siteSettings={siteSettings}
            onBackHome={() => handleNavigate('home', 'home')}
          />
        ) : activePage === 'terms' || activePage === 'privacy' ? (
          <LegalView
            mode={activePage}
            siteSettings={siteSettings}
            onBackHome={() => handleNavigate('home', 'home')}
            onSwitchMode={(m) => handleNavigate(m)}
          />
        ) : activePage === 'shop' ? (
          <ShopView
            siteSettings={siteSettings}
            products={products}
            loading={loadingProducts}
            onRefresh={() => void syncProducts()}
            onBackHome={() => handleNavigate('home', 'home')}
            onAddToCart={handleAddToCart}
            onOpenCart={() => setCartOpen(true)}
            cartCount={totalCartItems}
          />
        ) : (
          <>
            <Hero
              onOpenQuote={(service) => setQuoteModal({ open: true, service })}
              onOpenShop={() => handleNavigate('shop')}
            />
            <CoreServicesRow
              onSelectService={(service) =>
                setQuoteModal({ open: true, service })
              }
            />
            <LongScrollBands
              siteSettings={siteSettings}
              onOpenQuote={(service) => setQuoteModal({ open: true, service })}
              onPlayVideo={(src, title, poster) =>
                setActiveVideo({ src, title, poster })
              }
              onOpenShop={() => handleNavigate('shop')}
            />
          </>
        )}
      </main>

      <Footer
        siteSettings={siteSettings}
        onNavigate={handleNavigate}
        onOpenQuote={(service) => setQuoteModal({ open: true, service })}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onClearCart={() => setCart([])}
        onOrderComplete={() => void syncProducts()}
      />

      <QuoteModal
        open={quoteModal.open}
        siteSettings={siteSettings}
        defaultService={quoteModal.service}
        onClose={() => setQuoteModal({ open: false })}
      />

      <VideoLightbox
        video={activeVideo}
        onClose={() => setActiveVideo(null)}
        onBookRig={() =>
          setQuoteModal({ open: true, service: 'Borehole Drilling & Casing' })
        }
      />

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-full bg-[#0F172A] text-white text-xs sm:text-sm font-medium shadow-xl"
          >
            <CheckCircle2 className="w-4 h-4 text-sky-400 flex-shrink-0" />
            <span className="truncate max-w-[240px] sm:max-w-md">{toastMsg}</span>
            <button
              type="button"
              onClick={() => {
                setToastMsg(null);
                setCartOpen(true);
              }}
              className="text-sky-300 hover:text-white font-semibold underline underline-offset-2 cursor-pointer"
            >
              View Cart
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
