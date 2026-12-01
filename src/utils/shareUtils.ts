import { ArtisanStore, MarketplaceConfig, ProductItem } from '../types/platform';
import { getProductPricingForVariant, getProductTaxonomyBreadcrumbs } from '../data/craftTaxonomy';

export interface SharePayload {
  kind: 'product' | 'store' | 'marketplace';
  title: string;
  subtitle: string;
  description: string;
  priceText?: string;
  imageUrl: string;
  shareUrl: string;
  badgeText?: string;
}

function getBaseOrigin(): string {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${window.location.pathname}`;
  }
  return '';
}

export function resolveAbsoluteImageUrl(imgPath?: string): string {
  if (!imgPath) return '';
  if (imgPath.startsWith('http://') || imgPath.startsWith('https://') || imgPath.startsWith('data:')) {
    return imgPath;
  }
  if (typeof window !== 'undefined') {
    return new URL(imgPath, window.location.origin).toString();
  }
  return imgPath;
}

export function getMarketplaceShareUrl(): string {
  const base = getBaseOrigin();
  return `${base}?view=marketplace`;
}

export function getStoreShareUrl(store: ArtisanStore): string {
  const base = getBaseOrigin();
  const key = encodeURIComponent(store.slug || store.id);
  return `${base}?store=${key}`;
}

export function getProductShareUrl(store: ArtisanStore, product: ProductItem): string {
  const base = getBaseOrigin();
  const storeKey = encodeURIComponent(store.slug || store.id);
  const prodKey = encodeURIComponent(product.id);
  return `${base}?store=${storeKey}&product=${prodKey}`;
}

export function buildProductSharePayload(store: ArtisanStore, product: ProductItem): SharePayload {
  const pricing = getProductPricingForVariant(product);
  const tax = getProductTaxonomyBreadcrumbs(product).join(' · ');
  return {
    kind: 'product',
    title: `${product.title} — ${store.brandName}`,
    subtitle: tax || product.category,
    description: product.subtitle || product.description,
    priceText: `${pricing.price.toLocaleString('ar-EG')} ${product.currency}`,
    imageUrl: resolveAbsoluteImageUrl(product.images[0]),
    shareUrl: getProductShareUrl(store, product),
    badgeText: `صناعة يدوية بواسطة ${store.artistName}`,
  };
}

export function buildStoreSharePayload(store: ArtisanStore): SharePayload {
  const firstImg = store.sections.find((s) => s.mediaUrl)?.mediaUrl || store.products[0]?.images[0];
  return {
    kind: 'store',
    title: `${store.brandName} | ${store.specialty}`,
    subtitle: `${store.artistName} · ${store.location}`,
    description: store.bio,
    imageUrl: resolveAbsoluteImageUrl(store.logoUrl || firstImg),
    shareUrl: getStoreShareUrl(store),
    badgeText: `${store.products.length} قطعة يدوية متاحة`,
  };
}

export function buildMarketplaceSharePayload(
  marketplace: MarketplaceConfig,
  storeCount: number,
  productCount: number,
  sampleImage?: string
): SharePayload {
  return {
    kind: 'marketplace',
    title: marketplace.name,
    subtitle: `${storeCount} ورش حرفية · ${productCount} قطعة يدوية`,
    description: marketplace.heroSubtitle,
    imageUrl: resolveAbsoluteImageUrl(marketplace.welcomePopup.imageUrl || sampleImage),
    shareUrl: getMarketplaceShareUrl(),
    badgeText: 'سوق الحرفيين متعدد التجار',
  };
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  if (typeof document === 'undefined' || !content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function syncDocumentSocialMeta(payload: SharePayload): void {
  if (typeof document === 'undefined') return;
  document.title = payload.title;
  setMetaTag('name', 'description', payload.description);
  setMetaTag('property', 'og:title', payload.title);
  setMetaTag('property', 'og:description', payload.description);
  setMetaTag('property', 'og:url', payload.shareUrl);
  if (payload.imageUrl && !payload.imageUrl.startsWith('data:')) {
    setMetaTag('property', 'og:image', payload.imageUrl);
    setMetaTag('name', 'twitter:image', payload.imageUrl);
  }
  setMetaTag('name', 'twitter:title', payload.title);
  setMetaTag('name', 'twitter:description', payload.description);
}
