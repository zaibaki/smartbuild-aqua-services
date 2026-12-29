import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY environment variables.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export interface ProductSpec {
  label: string;
  value: string;
}

export interface DbProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  price_kes: number;
  unit: string;
  short_desc: string;
  specs: ProductSpec[];
  image_url: string;
  stock_qty: number;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface DbOrderItem {
  product_id: string;
  sku: string;
  name: string;
  price_kes: number;
  quantity: number;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'dispatched'
  | 'completed'
  | 'cancelled';

export interface DbOrder {
  id: string;
  order_ref: string;
  customer_name: string;
  customer_phone: string;
  county: string;
  delivery_address: string;
  include_install: boolean;
  items: DbOrderItem[];
  subtotal_kes: number;
  install_fee_kes: number;
  total_kes: number;
  payment_method: string;
  status: OrderStatus;
  created_at: string;
}

export type QuoteStatus = 'new' | 'contacted' | 'scheduled' | 'archived';

export interface DbQuoteRequest {
  id: string;
  service: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  county: string;
  area: string;
  email_status: string;
  notified_email: string;
  status: QuoteStatus;
  created_at: string;
}

export interface DbSiteSettings {
  id: string;
  notification_email: string;
  contact_phone: string;
  head_branch: string;
  updated_at: string;
}
