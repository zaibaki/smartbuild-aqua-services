import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Lock,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Upload,
  CheckCircle2,
  Package,
  ShoppingBag,
  FileText,
  Settings,
  X,
  Loader2,
} from 'lucide-react';
import {
  supabase,
  DbOrder,
  DbQuoteRequest,
  OrderStatus,
  QuoteStatus,
  ProductSpec,
} from '../lib/supabase';
import { ProductItem } from '../data/shopData';
import { DEFAULT_SITE_SETTINGS, SiteSettings } from '../data/siteData';
import {
  checkIsAdmin,
  signInAdmin,
  signOutAdmin,
  sendAdminPasswordReset,
  updateAdminPassword,
  fetchAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImageWithCompression,
  fetchOrders,
  updateOrderStatus,
  fetchQuoteRequests,
  updateQuoteStatus,
  fetchSiteSettings,
  updateSiteSettings,
} from '../services/shopService';
import { formatBytes, CompressedImageResult } from '../utils/imageCompressor';
import { CachedImage } from './CachedImage';

interface AdminViewProps {
  onBackShop: () => void;
  onCatalogUpdated: () => void;
  onSettingsUpdated: (settings: SiteSettings) => void;
}

type AdminTab = 'products' | 'orders' | 'quotes' | 'settings';

const EMPTY_FORM = {
  sku: '',
  name: '',
  category: 'Pumps',
  priceKes: 0,
  unit: 'Per unit',
  shortDesc: '',
  imageUrl: '/shop/submersible-pump.jpg',
  stockQty: 10,
  isActive: true,
  sortOrder: 10,
  spec1Label: 'Specification',
  spec1Value: '',
  spec2Label: 'Rating',
  spec2Value: '',
};

export const AdminView: React.FC<AdminViewProps> = ({
  onBackShop,
  onCatalogUpdated,
  onSettingsUpdated,
}) => {
  const [authChecking, setAuthChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Login & Reset Password state
  const [authMode, setAuthMode] = useState<'login' | 'reset' | 'set-new'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Dashboard data
  const [tab, setTab] = useState<AdminTab>('products');
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [quotes, setQuotes] = useState<DbQuoteRequest[]>([]);
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Product editor modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [compressionStats, setCompressionStats] =
    useState<CompressedImageResult | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const loadDashboard = async () => {
    setLoadingData(true);
    try {
      const [prods, ords, qts, cfg] = await Promise.all([
        fetchAdminProducts(),
        fetchOrders(),
        fetchQuoteRequests(),
        fetchSiteSettings(),
      ]);
      setProducts(prods);
      setOrders(ords);
      setQuotes(qts);
      setSettingsForm(cfg);
    } finally {
      setLoadingData(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSavedMsg(null);
    try {
      const saved = await updateSiteSettings(settingsForm);
      setSettingsForm(saved);
      onSettingsUpdated(saved);
      setSettingsSavedMsg(
        `Saved! Quote alerts and site contacts now route to ${saved.notificationEmail} (${saved.headBranch} Branch • ${saved.contactPhone}).`
      );
    } finally {
      setSavingSettings(false);
    }
  };

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('set-new');
        setIsAuthenticated(false);
        setAuthChecking(false);
      }
    });

    checkIsAdmin().then((ok) => {
      setIsAuthenticated(ok);
      setAuthChecking(false);
      if (ok) {
        void loadDashboard();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setSigningIn(true);
    try {
      await signInAdmin(email, password);
      setIsAuthenticated(true);
      await loadDashboard();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Invalid admin credentials'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setSigningIn(true);
    try {
      await sendAdminPasswordReset(email);
      setAuthSuccess(
        'Password reset link sent. Check your admin inbox to continue.'
      );
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Could not send reset email.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSetNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);
    setSigningIn(true);
    try {
      await updateAdminPassword(newPassword);
      const ok = await checkIsAdmin();
      if (ok) {
        setIsAuthenticated(true);
        await loadDashboard();
      } else {
        setAuthMode('login');
        setAuthSuccess('Password updated. You can now sign in.');
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Could not update password.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setIsAuthenticated(false);
    setPassword('');
  };

  const openNewProduct = () => {
    setEditingId(null);
    setCompressionStats(null);
    setFormError(null);
    setForm({
      ...EMPTY_FORM,
      sku: `SBA-EQP-${Math.floor(100 + Math.random() * 900)}`,
      sortOrder: products.length + 1,
    });
    setEditorOpen(true);
  };

  const openEditProduct = (p: ProductItem) => {
    setEditingId(p.id);
    setCompressionStats(null);
    setFormError(null);
    setForm({
      sku: p.sku,
      name: p.name,
      category: p.category,
      priceKes: p.priceKes,
      unit: p.unit,
      shortDesc: p.shortDesc,
      imageUrl: p.image,
      stockQty: p.stockQty,
      isActive: p.isActive,
      sortOrder: p.sortOrder,
      spec1Label: p.specs[0]?.label || 'Specification',
      spec1Value: p.specs[0]?.value || '',
      spec2Label: p.specs[1]?.label || 'Rating',
      spec2Value: p.specs[1]?.value || '',
    });
    setEditorOpen(true);
  };

  const handleImageFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setUploadingImg(true);
    try {
      const { publicUrl, stats } = await uploadProductImageWithCompression(file);
      setCompressionStats(stats);
      setForm((prev) => ({ ...prev, imageUrl: publicUrl }));
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Could not compress & upload image'
      );
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSavingProduct(true);
    try {
      const specs: ProductSpec[] = [];
      if (form.spec1Value.trim()) {
        specs.push({
          label: form.spec1Label.trim() || 'Spec',
          value: form.spec1Value.trim(),
        });
      }
      if (form.spec2Value.trim()) {
        specs.push({
          label: form.spec2Label.trim() || 'Rating',
          value: form.spec2Value.trim(),
        });
      }

      const payload = {
        sku: form.sku,
        name: form.name,
        category: form.category,
        priceKes: Number(form.priceKes),
        unit: form.unit,
        shortDesc: form.shortDesc,
        specs,
        imageUrl: form.imageUrl,
        stockQty: Number(form.stockQty),
        isActive: form.isActive,
        sortOrder: Number(form.sortOrder),
      };

      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await createProduct(payload);
      }
      setEditorOpen(false);
      await loadDashboard();
      onCatalogUpdated();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to save product'
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (p: ProductItem) => {
    if (!window.confirm(`Delete "${p.name}" from the catalog?`)) return;
    await deleteProduct(p.id);
    await loadDashboard();
    onCatalogUpdated();
  };

  const handleOrderStatusChange = async (id: string, status: OrderStatus) => {
    await updateOrderStatus(id, status);
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const handleQuoteStatusChange = async (id: string, status: QuoteStatus) => {
    await updateQuoteStatus(id, status);
    setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
  };

  if (authChecking) {
    return (
      <section className="pt-36 pb-28 min-h-[80vh] flex items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="w-7 h-7 animate-spin text-[#145BE8]" />
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="pt-32 pb-28 min-h-[85vh] bg-[#EBF4FB]/65 flex items-center justify-center px-5">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
          <div className="w-11 h-11 rounded-2xl bg-[#EBF4FB] text-[#145BE8] flex items-center justify-center mb-4">
            <Lock className="w-5 h-5" />
          </div>

          <h1 className="font-display font-bold text-2xl text-[#0F172A]">
            {authMode === 'login'
              ? 'Admin Login'
              : authMode === 'reset'
              ? 'Reset Admin Password'
              : 'Set New Password'}
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            {authMode === 'login'
              ? 'Sign in to manage Smartbuild Aqua inventory and orders.'
              : authMode === 'reset'
              ? 'Enter your admin email to receive a password reset link.'
              : 'Choose a new password for your admin account.'}
          </p>

          {authError && (
            <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {authError}
            </div>
          )}

          {authSuccess && (
            <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-medium">
              {authSuccess}
            </div>
          )}

          {authMode === 'login' ? (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Admin Email
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@smartbuildaqua.co.ke"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Password
                </label>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={signingIn}
                className="w-full py-3.5 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
              >
                {signingIn && <Loader2 className="w-4 h-4 animate-spin" />}
                Login
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setAuthSuccess(null);
                    setAuthMode('reset');
                  }}
                  className="text-xs font-semibold text-[#145BE8] hover:underline cursor-pointer"
                >
                  Reset Password
                </button>
              </div>
            </form>
          ) : authMode === 'reset' ? (
            <form onSubmit={handleRequestReset} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Admin Email
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@smartbuildaqua.co.ke"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={signingIn}
                className="w-full py-3.5 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
              >
                {signingIn && <Loader2 className="w-4 h-4 animate-spin" />}
                Send Reset Link
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setAuthSuccess(null);
                    setAuthMode('login');
                  }}
                  className="text-xs font-semibold text-[#145BE8] hover:underline cursor-pointer"
                >
                  Back to Login
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSetNewPassword} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  New Password
                </label>
                <input
                  required
                  minLength={8}
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={signingIn}
                className="w-full py-3.5 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
              >
                {signingIn && <Loader2 className="w-4 h-4 animate-spin" />}
                Update Password
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setAuthSuccess(null);
                    setAuthMode('login');
                  }}
                  className="text-xs font-semibold text-[#145BE8] hover:underline cursor-pointer"
                >
                  Back to Login
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="pt-32 pb-28 min-h-[85vh] bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top Admin Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200">
          <div>
            <button
              type="button"
              onClick={onBackShop}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#145BE8] mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              View Live Plumbing Shop
            </button>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#0F172A]">
              Smartbuild Aqua Admin Console
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {tab === 'products' && (
              <button
                type="button"
                onClick={openNewProduct}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Equipment
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-slate-200 hover:border-rose-300 text-xs font-semibold text-slate-700 hover:text-rose-600 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setTab('products')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
              tab === 'products'
                ? 'bg-[#0F172A] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-[#145BE8]'
            }`}
          >
            <Package className="w-4 h-4" />
            Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
              tab === 'orders'
                ? 'bg-[#0F172A] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-[#145BE8]'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('quotes')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
              tab === 'quotes'
                ? 'bg-[#0F172A] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-[#145BE8]'
            }`}
          >
            <FileText className="w-4 h-4" />
            Survey &amp; Quote Leads ({quotes.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('settings')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer transition-colors ${
              tab === 'settings'
                ? 'bg-[#0F172A] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-[#145BE8]'
            }`}
          >
            <Settings className="w-4 h-4" />
            Branch &amp; Email Settings
          </button>
        </div>

        {loadingData ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#145BE8]" />
          </div>
        ) : tab === 'products' ? (
          /* PRODUCTS LIST */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="bg-[#F5F8FD] aspect-[4/3] p-5 flex items-center justify-center relative">
                    <CachedImage
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-contain"
                    />
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-1 rounded-full font-mono text-[10px] font-semibold uppercase ${
                        p.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {p.isActive ? 'Live' : 'Hidden'}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-mono text-[#145BE8] font-semibold">
                        {p.sku}
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        Stock: {p.stockQty}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-[#0F172A]">
                      {p.name}
                    </h3>
                    <p className="font-display font-bold text-lg text-[#0F172A] tabular-nums mt-2">
                      KES {p.priceKes.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => openEditProduct(p)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#145BE8] hover:underline cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit Item
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(p)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : tab === 'orders' ? (
          /* ORDERS LIST */
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
                No customer orders yet. Orders submitted from the Cart Drawer
                appear here immediately.
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-[#145BE8]">
                        {ord.order_ref}
                      </span>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="font-semibold text-sm text-[#0F172A]">
                        {ord.customer_name}
                      </span>
                      <span className="font-mono text-xs text-slate-500">
                        {ord.customer_phone}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {ord.county} — {ord.delivery_address} •{' '}
                      <span className="font-medium">{ord.payment_method}</span>
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {ord.items.map((it, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 font-mono text-[11px] text-slate-700"
                        >
                          {it.quantity}× {it.name} (KES{' '}
                          {it.price_kes.toLocaleString()})
                        </span>
                      ))}
                      {ord.include_install && (
                        <span className="px-2.5 py-1 rounded-lg bg-blue-50 font-mono text-[11px] text-[#145BE8]">
                          + Technician Install (KES 8,500)
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-right">
                      <p className="font-display font-bold text-xl text-[#0F172A] tabular-nums">
                        KES {ord.total_kes.toLocaleString()}
                      </p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {new Date(ord.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <select
                      value={ord.status}
                      onChange={(e) =>
                        handleOrderStatusChange(
                          ord.id,
                          e.target.value as OrderStatus
                        )
                      }
                      className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="dispatched">Dispatched</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : tab === 'quotes' ? (
          /* SURVEY & QUOTE LEADS */
          <div className="space-y-4">
            {quotes.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
                No borehole survey or quotation requests yet.
              </div>
            ) : (
              quotes.map((q) => (
                <div
                  key={q.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-mono text-xs font-semibold text-[#145BE8] uppercase">
                        {q.service}
                      </p>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 font-mono text-[10px] text-slate-600">
                        Email: {q.email_status || 'logged'}
                        {q.notified_email ? ` → ${q.notified_email}` : ''}
                      </span>
                    </div>
                    <h4 className="font-display font-bold text-base text-[#0F172A] mt-1">
                      {q.customer_name} •{' '}
                      <span className="font-mono text-sm font-normal text-slate-600">
                        {q.customer_phone}
                      </span>
                      {q.customer_email && (
                        <span className="text-sm font-normal text-slate-500">
                          {' '}
                          • {q.customer_email}
                        </span>
                      )}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {q.county} ({q.area}) •{' '}
                      {new Date(q.created_at).toLocaleString()}
                    </p>
                  </div>

                  <select
                    value={q.status}
                    onChange={(e) =>
                      handleQuoteStatusChange(
                        q.id,
                        e.target.value as QuoteStatus
                      )
                    }
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white cursor-pointer"
                  >
                    <option value="new">New Lead</option>
                    <option value="contacted">Contacted</option>
                    <option value="scheduled">Survey Scheduled</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              ))
            )}
          </div>
        ) : (
          /* SITE & EMAIL NOTIFICATION SETTINGS */
          <div className="max-w-2xl bg-white rounded-3xl border border-slate-200 p-7 sm:p-8">
            <h2 className="font-display font-bold text-xl text-[#0F172A]">
              Branch Contact &amp; Quote Email Dispatch
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Configure the live phone number, head branch, and destination
              email used on the landing page and for automatic quote alerts.
            </p>

            {settingsSavedMsg && (
              <div className="mt-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
                {settingsSavedMsg}
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Admin Notification &amp; Landing Page Email
                </label>
                <input
                  required
                  type="email"
                  value={settingsForm.notificationEmail}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      notificationEmail: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Contact Phone Number
                  </label>
                  <input
                    required
                    type="text"
                    value={settingsForm.contactPhone}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        contactPhone: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Head Branch City
                  </label>
                  <input
                    required
                    type="text"
                    value={settingsForm.headBranch}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        headBranch: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#145BE8] outline-none text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="px-7 py-3 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                {savingSettings && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Settings
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal with Lossless-Look Image Compression */}
      {editorOpen && (
        <div
          onClick={() => setEditorOpen(false)}
          className="fixed inset-0 z-50 bg-[#0F172A]/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 my-8"
          >
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              aria-label="Close product editor"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="font-display font-bold text-xl text-[#0F172A]">
              {editingId ? 'Edit Plumbing Equipment' : 'Add New Plumbing Equipment'}
            </h2>

            {formError && (
              <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="mt-5 space-y-4">
              {/* Image Uploader + Compression Telemetry */}
              <div className="rounded-2xl bg-[#F5F8FD] border border-slate-200 p-4 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-24 h-24 rounded-xl bg-white border border-slate-200 p-2 flex items-center justify-center flex-shrink-0 overflow-hidden">
                  <CachedImage
                    src={form.imageUrl}
                    alt="Preview"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#0F172A]">
                    Product Image (Auto-Compressed WebP &amp; Client-Cached)
                  </p>
                  <p className="text-[11.5px] text-slate-500 mt-0.5">
                    Images are automatically optimized to high-fidelity WebP
                    before upload to Supabase Storage and cached in browser
                    CacheStorage.
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white text-xs font-semibold cursor-pointer transition-colors">
                      {uploadingImg ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      {uploadingImg ? 'Compressing & Uploading...' : 'Upload Image'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="hidden"
                      />
                    </label>
                    {compressionStats && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        {formatBytes(compressionStats.originalSize)} →{' '}
                        {formatBytes(compressionStats.compressedSize)} (
                        {compressionStats.savingsPercent}% saved)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Product Name
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#145BE8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    SKU Code
                  </label>
                  <input
                    required
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-sm outline-none focus:border-[#145BE8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Category
                  </label>
                  <input
                    required
                    type="text"
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#145BE8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Price (KES)
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={form.priceKes}
                    onChange={(e) =>
                      setForm({ ...form, priceKes: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-sm outline-none focus:border-[#145BE8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Stock Qty
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={form.stockQty}
                    onChange={(e) =>
                      setForm({ ...form, stockQty: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-sm outline-none focus:border-[#145BE8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Unit Label
                </label>
                <input
                  required
                  type="text"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  placeholder="e.g. Per 100m coil"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#145BE8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Description
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.shortDesc}
                  onChange={(e) =>
                    setForm({ ...form, shortDesc: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#145BE8] resize-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <input
                  type="text"
                  value={form.spec1Label}
                  onChange={(e) =>
                    setForm({ ...form, spec1Label: e.target.value })
                  }
                  placeholder="Spec 1 Label"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={form.spec1Value}
                  onChange={(e) =>
                    setForm({ ...form, spec1Value: e.target.value })
                  }
                  placeholder="Spec 1 Value"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                />
                <input
                  type="text"
                  value={form.spec2Label}
                  onChange={(e) =>
                    setForm({ ...form, spec2Label: e.target.value })
                  }
                  placeholder="Spec 2 Label"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={form.spec2Value}
                  onChange={(e) =>
                    setForm({ ...form, spec2Value: e.target.value })
                  }
                  placeholder="Spec 2 Value"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm({ ...form, isActive: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#145BE8]"
                  />
                  Visible in Plumbing Shop
                </label>

                <button
                  type="submit"
                  disabled={savingProduct || uploadingImg}
                  className="px-6 py-3 rounded-full bg-[#145BE8] hover:bg-[#0F172A] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {savingProduct && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
