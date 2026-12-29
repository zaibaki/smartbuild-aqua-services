import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Wrench,
  CheckCircle2,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { ProductItem } from '../data/shopData';
import { KENYAN_COUNTIES } from '../data/siteData';
import { placeShopOrder } from '../services/shopService';
import { CachedImage } from './CachedImage';

export interface CartEntry {
  product: ProductItem;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartEntry[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onClearCart: () => void;
  onOrderComplete: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClearCart,
  onOrderComplete,
}) => {
  const [includeInstall, setIncludeInstall] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [county, setCounty] = useState(KENYAN_COUNTIES[0]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(
    'M-Pesa Till / Pay on Dispatch'
  );
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'checkout' | 'done'>(
    'cart'
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [orderSummary, setOrderSummary] = useState<{
    ref: string;
    totalKes: number;
  } | null>(null);

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.priceKes * item.quantity,
    0
  );
  const installFee = includeInstall && items.length > 0 ? 8500 : 0;
  const total = subtotal + installFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await placeShopOrder({
        customerName,
        customerPhone,
        county,
        deliveryAddress,
        includeInstall,
        paymentMethod,
        items: items.map((entry) => ({
          productId: entry.product.id,
          quantity: entry.quantity,
        })),
      });
      setOrderSummary({ ref: res.order_ref, totalKes: res.total_kes });
      setCheckoutStep('done');
      onClearCart();
      onOrderComplete();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit order right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setErrorMsg(null);
    setCheckoutStep('cart');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetAndClose}
            className="fixed inset-0 z-50 bg-[#0F172A]/45 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col"
            aria-label="Equipment shopping cart"
          >
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#EBF4FB] text-[#145BE8] flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-lg text-[#0F172A] leading-none">
                    Plumbing Cart
                  </h2>
                  <p className="font-mono text-xs text-slate-500 mt-1 tabular-nums">
                    {items.reduce((s, i) => s + i.quantity, 0)} item(s)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-[#0F172A] cursor-pointer"
                aria-label="Close cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {checkoutStep === 'done' && orderSummary ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-8">
                  <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="font-display font-bold text-2xl text-[#0F172A]">
                    Order Saved!
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 max-w-xs leading-relaxed">
                    Reference{' '}
                    <strong className="font-mono text-[#145BE8]">
                      {orderSummary.ref}
                    </strong>{' '}
                    (KES {orderSummary.totalKes.toLocaleString()}) for{' '}
                    <strong>{county}</strong> has been logged in our dispatch
                    system. Our Industrial Area team will reach{' '}
                    <strong>{customerPhone}</strong> shortly.
                  </p>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="mt-7 px-7 py-3 rounded-full bg-[#145BE8] text-white text-sm font-semibold cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10">
                  <ShoppingBag className="w-8 h-8 text-slate-300 mb-3" />
                  <h3 className="font-display font-bold text-lg text-[#0F172A]">
                    Your cart is empty
                  </h3>
                  <p className="text-sm text-slate-500 mt-1.5 max-w-xs">
                    Add submersible pumps, HDPE pipe rolls, or brass valve kits
                    from the Plumbing Shop.
                  </p>
                </div>
              ) : checkoutStep === 'checkout' ? (
                <form
                  id="cart-checkout-form"
                  onSubmit={handlePlaceOrder}
                  className="space-y-4"
                >
                  <div className="p-4 rounded-2xl bg-[#EBF4FB] border border-blue-100">
                    <p className="font-mono text-[11px] font-semibold uppercase text-[#145BE8]">
                      Order Total (KES)
                    </p>
                    <p className="font-display font-bold text-2xl text-[#0F172A] tabular-nums mt-1">
                      KES {total.toLocaleString()}
                    </p>
                  </div>

                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                      {errorMsg}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Full Name / Company
                    </label>
                    <input
                      required
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. David Kamau"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Safaricom / Airtel Phone
                    </label>
                    <input
                      required
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+254 712 345 678"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Delivery County / Town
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
                      Payment Preference
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm bg-white"
                    >
                      <option>M-Pesa Till / Pay on Dispatch</option>
                      <option>M-Pesa STK Push on Confirmation</option>
                      <option>Bank EFT / Corporate LPO</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                      Estate / Stage / Landmarks
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="e.g. Ruiru Bypass, Kamakis..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm resize-none"
                    />
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  {items.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex gap-3.5 p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80"
                    >
                      <div className="w-18 h-18 rounded-xl bg-[#F5F8FD] p-2 flex items-center justify-center flex-shrink-0">
                        <CachedImage
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-contain"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-display font-bold text-[13.5px] text-[#0F172A] leading-snug">
                            {product.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => onRemove(product.id)}
                            className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                            aria-label={`Remove ${product.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="font-mono text-xs text-slate-500 mt-0.5 tabular-nums">
                          KES {product.priceKes.toLocaleString()}
                        </p>

                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="inline-flex items-center gap-2 bg-white rounded-full border border-slate-200 px-2 py-0.5">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, -1)}
                              className="w-6 h-6 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-mono text-xs font-semibold w-4 text-center tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              disabled={quantity >= product.stockQty}
                              onClick={() => onUpdateQty(product.id, 1)}
                              className="w-6 h-6 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer disabled:opacity-40"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="font-display font-bold text-sm text-[#0F172A] tabular-nums">
                            KES {(product.priceKes * quantity).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#EBF4FB] border border-blue-100 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={includeInstall}
                      onChange={(e) => setIncludeInstall(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[#145BE8] rounded"
                    />
                    <div className="text-xs">
                      <span className="font-semibold text-[#0F172A] flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-[#145BE8]" />
                        Add Technician Installation (+ KES 8,500)
                      </span>
                      <p className="text-slate-600 mt-0.5">
                        Certified Smartbuild plumber fits and pressure-tests on
                        site.
                      </p>
                    </div>
                  </label>
                </div>
              )}
            </div>

            {items.length > 0 && checkoutStep !== 'done' && (
              <div className="p-6 border-t border-slate-200 bg-white space-y-3">
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    KES {subtotal.toLocaleString()}
                  </span>
                </div>
                {includeInstall && (
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>Technician Fitting</span>
                    <span className="font-mono font-semibold text-[#145BE8] tabular-nums">
                      KES 8,500
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="font-display font-bold text-base text-[#0F172A]">
                    Total
                  </span>
                  <span className="font-display font-bold text-2xl text-[#145BE8] tabular-nums">
                    KES {total.toLocaleString()}
                  </span>
                </div>

                {checkoutStep === 'cart' ? (
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('checkout')}
                    className="w-full py-3.5 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    Proceed to Dispatch
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => setCheckoutStep('cart')}
                      className="px-5 py-3.5 rounded-full border border-slate-200 text-sm font-semibold text-[#0F172A] cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      form="cart-checkout-form"
                      className="flex-1 py-3.5 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer tabular-nums disabled:opacity-70"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      Confirm (KES {total.toLocaleString()})
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
