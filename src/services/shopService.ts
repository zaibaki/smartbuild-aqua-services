import {
  supabase,
  DbProduct,
  DbOrder,
  DbQuoteRequest,
  DbSiteSettings,
  OrderStatus,
  QuoteStatus,
  ProductSpec,
} from '../lib/supabase';
import { ProductItem, FALLBACK_SHOP_PRODUCTS } from '../data/shopData';
import { DEFAULT_SITE_SETTINGS, SiteSettings } from '../data/siteData';
import { compressProductImage, CompressedImageResult } from '../utils/imageCompressor';
import {
  readCachedProducts,
  writeCachedProducts,
  warmImageCache,
  primeImageInCache,
} from '../utils/shopCache';

export function mapDbProduct(row: DbProduct): ProductItem {
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    category: row.category,
    priceKes: row.price_kes,
    unit: row.unit,
    image: row.image_url,
    shortDesc: row.short_desc,
    specs: Array.isArray(row.specs) ? row.specs : [],
    stockQty: row.stock_qty,
    isActive: row.is_active,
    sortOrder: row.sort_order,
  };
}

/**
 * Fetches active storefront products from Supabase and refreshes client-side cache + image CacheStorage.
 */
export async function fetchStorefrontProducts(): Promise<ProductItem[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    const cached = readCachedProducts();
    return cached ?? FALLBACK_SHOP_PRODUCTS;
  }

  const mapped = (data as DbProduct[]).map(mapDbProduct);
  writeCachedProducts(mapped);
  void warmImageCache(mapped.map((p) => p.image));
  return mapped;
}

/**
 * Fetches all products (including hidden/inactive) for Admin dashboard.
 */
export async function fetchAdminProducts(): Promise<ProductItem[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw error;
  const mapped = (data as DbProduct[]).map(mapDbProduct);
  void warmImageCache(mapped.map((p) => p.image));
  return mapped;
}

export interface PlaceOrderPayload {
  customerName: string;
  customerPhone: string;
  county: string;
  deliveryAddress: string;
  includeInstall: boolean;
  paymentMethod: string;
  items: { productId: string; quantity: number }[];
}

export interface PlaceOrderResult {
  order_ref: string;
  subtotal_kes: number;
  install_fee_kes: number;
  total_kes: number;
}

export async function placeShopOrder(
  payload: PlaceOrderPayload
): Promise<PlaceOrderResult> {
  const { data, error } = await supabase.rpc('place_shop_order', {
    p_customer_name: payload.customerName,
    p_customer_phone: payload.customerPhone,
    p_county: payload.county,
    p_delivery_address: payload.deliveryAddress,
    p_include_install: payload.includeInstall,
    p_payment_method: payload.paymentMethod,
    p_items: payload.items.map((i) => ({
      product_id: i.productId,
      quantity: i.quantity,
    })),
  });

  if (error) {
    throw new Error(error.message || 'Could not submit order');
  }
  return data as PlaceOrderResult;
}

export interface SubmitQuoteResult {
  notifiedEmail: string;
  emailStatus: string;
}

export async function submitQuoteRequest(payload: {
  service: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  county: string;
  area: string;
}): Promise<SubmitQuoteResult> {
  const quoteId = crypto.randomUUID();

  const { error } = await supabase.from('quote_requests').insert({
    id: quoteId,
    service: payload.service,
    customer_name: payload.customerName,
    customer_email: payload.customerEmail.trim(),
    customer_phone: payload.customerPhone,
    county: payload.county,
    area: payload.area,
  });
  if (error) throw new Error(error.message);

  // Trigger Edge Function to dispatch emails to customer & configured admin email
  try {
    const { data: fnData } = await supabase.functions.invoke(
      'dispatch-quote-email',
      {
        body: {
          quoteId,
          service: payload.service,
          customerName: payload.customerName,
          customerEmail: payload.customerEmail.trim(),
          customerPhone: payload.customerPhone,
          county: payload.county,
          area: payload.area,
        },
      }
    );
    return {
      notifiedEmail:
        fnData?.notifiedEmail || DEFAULT_SITE_SETTINGS.notificationEmail,
      emailStatus: fnData?.emailStatus || 'logged',
    };
  } catch {
    return {
      notifiedEmail: DEFAULT_SITE_SETTINGS.notificationEmail,
      emailStatus: 'logged',
    };
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const { data, error } = await supabase
    .from('site_settings')
    .select('notification_email, contact_phone, head_branch')
    .eq('id', 'default')
    .maybeSingle();

  if (error || !data) return DEFAULT_SITE_SETTINGS;
  const row = data as Pick<
    DbSiteSettings,
    'notification_email' | 'contact_phone' | 'head_branch'
  >;
  return {
    notificationEmail:
      row.notification_email || DEFAULT_SITE_SETTINGS.notificationEmail,
    contactPhone: row.contact_phone || DEFAULT_SITE_SETTINGS.contactPhone,
    headBranch: row.head_branch || DEFAULT_SITE_SETTINGS.headBranch,
  };
}

export async function updateSiteSettings(
  settings: SiteSettings
): Promise<SiteSettings> {
  const { data, error } = await supabase
    .from('site_settings')
    .upsert({
      id: 'default',
      notification_email: settings.notificationEmail.trim(),
      contact_phone: settings.contactPhone.trim(),
      head_branch: settings.headBranch.trim(),
      updated_at: new Date().toISOString(),
    })
    .select('notification_email, contact_phone, head_branch')
    .single();

  if (error) throw new Error(error.message);
  return {
    notificationEmail: data.notification_email,
    contactPhone: data.contact_phone,
    headBranch: data.head_branch,
  };
}

/* ==================== ADMIN AUTH & CRUD ==================== */

export async function signInAdmin(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw error;

  const isAdmin = await checkIsAdmin();
  if (!isAdmin) {
    await supabase.auth.signOut();
    throw new Error('This account is not authorized as a Smartbuild Admin.');
  }
  return data;
}

export async function signOutAdmin() {
  await supabase.auth.signOut();
}

export async function sendAdminPasswordReset(
  email: string
): Promise<{ provider: string; message: string }> {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  const res = await fetch(
    `${supabaseUrl}/functions/v1/admin-password-reset`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseKey,
      },
      body: JSON.stringify({
        email: email.trim(),
        redirectTo: `${window.location.origin}/admin`,
      }),
    }
  );

  const data = (await res.json()) as {
    ok?: boolean;
    provider?: string;
    message?: string;
    error?: string;
  };

  if (!res.ok || !data.ok) {
    throw new Error(
      data.error || 'Password reset is restricted to seeded admin accounts.'
    );
  }

  return {
    provider: data.provider || 'supabase_builtin',
    message:
      data.message ||
      'Password reset link sent. Check your admin inbox to continue.',
  };
}

export async function updateAdminPassword(newPassword: string) {
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  if (error) throw error;
}

export async function checkIsAdmin(): Promise<boolean> {
  const { data: userRes } = await supabase.auth.getUser();
  if (!userRes.user) return false;
  const { data, error } = await supabase.rpc('is_admin');
  if (error) return false;
  return Boolean(data);
}

export async function uploadProductImageWithCompression(file: File): Promise<{
  publicUrl: string;
  stats: CompressedImageResult;
}> {
  const stats = await compressProductImage(file);
  const filePath = `products/${Date.now()}-${stats.file.name}`;

  const { error: uploadErr } = await supabase.storage
    .from('shop-images')
    .upload(filePath, stats.file, {
      cacheControl: '31536000',
      upsert: false,
      contentType: stats.file.type,
    });

  if (uploadErr) {
    throw new Error(uploadErr.message || 'Image upload failed');
  }

  const { data } = supabase.storage.from('shop-images').getPublicUrl(filePath);
  const publicUrl = data.publicUrl;

  await primeImageInCache(publicUrl, stats.file);
  return { publicUrl, stats };
}

export interface ProductInput {
  sku: string;
  name: string;
  category: string;
  priceKes: number;
  unit: string;
  shortDesc: string;
  specs: ProductSpec[];
  imageUrl: string;
  stockQty: number;
  isActive: boolean;
  sortOrder: number;
}

export async function createProduct(input: ProductInput): Promise<ProductItem> {
  const { data, error } = await supabase
    .from('products')
    .insert({
      sku: input.sku.trim(),
      name: input.name.trim(),
      category: input.category.trim(),
      price_kes: input.priceKes,
      unit: input.unit.trim(),
      short_desc: input.shortDesc.trim(),
      specs: input.specs,
      image_url: input.imageUrl,
      stock_qty: input.stockQty,
      is_active: input.isActive,
      sort_order: input.sortOrder,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return mapDbProduct(data as DbProduct);
}

export async function updateProduct(
  id: string,
  input: ProductInput
): Promise<ProductItem> {
  const { data, error } = await supabase
    .from('products')
    .update({
      sku: input.sku.trim(),
      name: input.name.trim(),
      category: input.category.trim(),
      price_kes: input.priceKes,
      unit: input.unit.trim(),
      short_desc: input.shortDesc.trim(),
      specs: input.specs,
      image_url: input.imageUrl,
      stock_qty: input.stockQty,
      is_active: input.isActive,
      sort_order: input.sortOrder,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return mapDbProduct(data as DbProduct);
}

export async function deleteProduct(id: string): Promise<void> {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchOrders(): Promise<DbOrder[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data as DbOrder[];
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<void> {
  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchQuoteRequests(): Promise<DbQuoteRequest[]> {
  const { data, error } = await supabase
    .from('quote_requests')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data as DbQuoteRequest[];
}

export async function updateQuoteStatus(
  id: string,
  status: QuoteStatus
): Promise<void> {
  const { error } = await supabase
    .from('quote_requests')
    .update({ status })
    .eq('id', id);
  if (error) throw new Error(error.message);
}
