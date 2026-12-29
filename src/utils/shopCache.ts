import { ProductItem } from '../data/shopData';

const PRODUCTS_CACHE_KEY = 'smartbuild_aqua_catalog_cache_v1';
const IMAGE_CACHE_NAME = 'smartbuild-aqua-shop-images-v1';

interface CachedCatalogPayload {
  updatedAt: number;
  items: ProductItem[];
}

const memoryBlobUrlMap = new Map<string, string>();

/**
 * Reads cached shop catalog from localStorage for instant zero-latency hydration.
 */
export function readCachedProducts(): ProductItem[] | null {
  try {
    const raw = localStorage.getItem(PRODUCTS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedCatalogPayload;
    if (!Array.isArray(parsed.items)) return null;
    return parsed.items;
  } catch {
    return null;
  }
}

/**
 * Persists the latest product catalog to client-side storage.
 */
export function writeCachedProducts(items: ProductItem[]): void {
  try {
    const payload: CachedCatalogPayload = {
      updatedAt: Date.now(),
      items,
    };
    localStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota limits
  }
}

/**
 * Pre-warms browser CacheStorage with all product image URLs so repeat views
 * and slow mobile connections serve images straight from client-side cache.
 */
export async function warmImageCache(urls: string[]): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await caches.open(IMAGE_CACHE_NAME);
    await Promise.all(
      urls.map(async (url) => {
        if (!url) return;
        const hit = await cache.match(url);
        if (!hit) {
          try {
            const resp = await fetch(url, { mode: 'cors' });
            if (resp.ok) {
              await cache.put(url, resp.clone());
            }
          } catch {
            // ignore transient network errors during background warm
          }
        }
      })
    );
  } catch {
    // Cache API unavailable (e.g. private browsing restrictions)
  }
}

/**
 * Resolves an image URL from client-side CacheStorage (or fetches & caches it).
 */
export async function getCachedImageSrc(url: string): Promise<string> {
  if (!url) return url;
  const existingMem = memoryBlobUrlMap.get(url);
  if (existingMem) return existingMem;

  if (typeof window === 'undefined' || !('caches' in window)) {
    return url;
  }

  try {
    const cache = await caches.open(IMAGE_CACHE_NAME);
    let response = await cache.match(url);
    if (!response) {
      response = await fetch(url, { mode: 'cors' });
      if (response.ok) {
        await cache.put(url, response.clone());
      } else {
        return url;
      }
    }
    const blob = await response.blob();
    const objUrl = URL.createObjectURL(blob);
    memoryBlobUrlMap.set(url, objUrl);
    return objUrl;
  } catch {
    return url;
  }
}

/**
 * Immediately stores an uploaded compressed image Blob into client-side CacheStorage
 * under its public Supabase Storage URL so it renders instantaneously after upload.
 */
export async function primeImageInCache(
  publicUrl: string,
  file: Blob
): Promise<void> {
  const objUrl = URL.createObjectURL(file);
  memoryBlobUrlMap.set(publicUrl, objUrl);

  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await caches.open(IMAGE_CACHE_NAME);
    const response = new Response(file, {
      status: 200,
      headers: {
        'Content-Type': file.type || 'image/webp',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
    await cache.put(publicUrl, response);
  } catch {
    // ignore CacheStorage error
  }
}
