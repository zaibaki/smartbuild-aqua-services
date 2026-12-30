import React, { useEffect, useState } from 'react';
import { Menu, X, ShoppingBag } from 'lucide-react';
import { Logo } from './Logo';

export type ActivePage = 'home' | 'shop' | 'admin' | 'terms' | 'privacy' | 'brand-kit';

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage, sectionId?: string) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenQuote: (defaultService?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  cartCount,
  onOpenCart,
  onOpenQuote,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (page: ActivePage, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(page, sectionId);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled || activePage !== 'home'
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/80 py-3.5'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => handleNavClick('home', 'home')}
          className="cursor-pointer text-left"
          aria-label="Smartbuild Aqua Services Home"
        >
          <Logo />
        </button>

        <nav className="hidden lg:flex items-center gap-8" aria-label="Main navigation">
          <button
            type="button"
            onClick={() => handleNavClick('home', 'home')}
            className={`text-[14.5px] font-medium transition-colors cursor-pointer ${
              activePage === 'home'
                ? 'text-[#0F172A] font-semibold'
                : 'text-slate-600 hover:text-[#145BE8]'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'services')}
            className="text-[14.5px] font-medium text-slate-600 hover:text-[#145BE8] transition-colors cursor-pointer"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'field-work')}
            className="text-[14.5px] font-medium text-slate-600 hover:text-[#145BE8] transition-colors cursor-pointer"
          >
            Field Work
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('shop')}
            className={`text-[14.5px] font-medium transition-colors cursor-pointer ${
              activePage === 'shop'
                ? 'text-[#145BE8] font-semibold'
                : 'text-slate-600 hover:text-[#145BE8]'
            }`}
          >
            Plumbing Shop
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'contact')}
            className="text-[14.5px] font-medium text-slate-600 hover:text-[#145BE8] transition-colors cursor-pointer"
          >
            Contact
          </button>
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {cartCount > 0 && (
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-slate-200 bg-white hover:border-[#145BE8] text-[#0F172A] text-sm font-medium transition-colors cursor-pointer"
              aria-label="Open equipment shopping cart"
            >
              <ShoppingBag className="w-4 h-4 text-[#145BE8]" />
              <span className="tabular-nums font-mono text-xs font-semibold">
                {cartCount}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenQuote('Hydrogeological Site Analysis')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Get A Quote
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-200 bg-white text-[#0F172A] cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-6 py-5 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => handleNavClick('home', 'home')}
            className="py-2 text-left text-base font-medium text-[#0F172A]"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'services')}
            className="py-2 text-left text-base font-medium text-[#0F172A]"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'field-work')}
            className="py-2 text-left text-base font-medium text-[#0F172A]"
          >
            Field Work
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('shop')}
            className="py-2 text-left text-base font-semibold text-[#145BE8]"
          >
            Plumbing Shop
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'contact')}
            className="py-2 text-left text-base font-medium text-[#0F172A]"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenQuote('Hydrogeological Site Analysis');
            }}
            className="mt-2 w-full py-3 rounded-full bg-[#145BE8] text-white font-semibold text-sm"
          >
            Get A Quote
          </button>
        </div>
      )}
    </header>
  );
};
