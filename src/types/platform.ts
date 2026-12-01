export type LayoutArchitecture =
  | 'editorial-split'
  | 'gallery-masonry'
  | 'dark-atelier'
  | 'minimal-grid'
  | 'lookbook-magazine'
  | 'heritage-souq'
  | 'bento-showcase'
  | 'workshop-craft'
  | 'museum-strip'
  | 'modern-boutique';

export type HeaderStyle = 'split-rtl' | 'centered' | 'minimal-bar' | 'editorial-stack';
export type CardStyle = 'hairline' | 'elevated' | 'flat' | 'editorial';
export type ImageAspect = '4:3' | '1:1' | '3:4' | '16:9';

export interface ThemePalette {
  canvas: string;
  surface: string;
  surfaceAlt: string;
  accent: string;
  accentText: string;
  text: string;
  mutedText: string;
  border: string;
}

export interface ThemeTypography {
  displayFont: string;
  bodyFont: string;
  headingWeight: number;
  baseScale: number; // 0.9 - 1.15
  letterSpacing: string;
}

export interface ThemeShape {
  cardRadius: number;
  buttonRadius: number;
  imageAspect: ImageAspect;
  cardStyle: CardStyle;
  headerStyle: HeaderStyle;
}

export type MediaKind =
  | 'image'
  | 'youtube'
  | 'youtube-shorts'
  | 'tiktok'
  | 'facebook'
  | 'video-file';

export interface ProductMediaItem {
  id: string;
  kind: MediaKind;
  url: string;
  interactiveLink?: string;
  interactiveLabel?: string;
  caption?: string;
}

export type ProductBadge = 'bestseller' | 'most-requested' | 'offer' | 'limited' | 'new';

export interface ProductVariantOption {
  id: string;
  label: string;
  dimensions?: string;
  price: number;
  compareAtPrice?: number;
  stock?: number;
}

export interface ProductItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  currency: string;
  category: string;
  workshopStyle?: string;
  craftSubcategory?: string;
  itemType?: string;
  badge?: ProductBadge;
  images: string[];
  media?: ProductMediaItem[];
  videoUrl?: string;
  interactiveLink?: string;
  interactiveLabel?: string;
  variants?: string[];
  variantOptions?: ProductVariantOption[];
  stock: number;
  ordersCount: number;
  craftNotes?: string;
}

export type SectionType =
  | 'hero'
  | 'media-reel'
  | 'bestsellers'
  | 'most-requested'
  | 'offers'
  | 'catalog'
  | 'story'
  | 'testimonials'
  | 'promo-banner';

export interface StoreSection {
  id: string;
  type: SectionType;
  visible: boolean;
  title: string;
  subtitle: string;
  eyebrow?: string;
  ctaText?: string;
  ctaLink?: string;
  mediaUrl?: string;
  mediaLink?: string;
  mediaLinkLabel?: string;
  secondaryMediaUrl?: string;
  columns?: 2 | 3 | 4;
  customQuote?: {
    quote: string;
    author: string;
    role: string;
  }[];
}

export type PromoOfferType = 'percent' | 'fixed' | 'free-shipping' | 'buy-x-get-y';

export interface PromoOffer {
  id: string;
  code: string;
  title: string;
  description: string;
  type: PromoOfferType;
  value: number; // percent (e.g. 15) or fixed amount (e.g. 100) or buyCount for BOGO
  giftCount?: number; // for buy-x-get-y (e.g. buy 2 get 1)
  minOrderAmount?: number;
  active: boolean;
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  variant?: string;
  image?: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  storeId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  paymentMethod: 'cod' | 'card';
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  appliedPromoCode?: string;
  freeGiftNote?: string;
  total: number;
  currency: string;
  status: 'confirmed' | 'crafting' | 'shipped';
  createdAt: string;
}

export interface CustomSubcategoryEntry {
  id: string;
  name: string;
  itemTypes: string[];
}

export interface CustomWorkshopEntry {
  id: string;
  name: string;
  tagline?: string;
  subcategories: CustomSubcategoryEntry[];
}

export interface WelcomePopupConfig {
  enabled: boolean;
  headline: string;
  subheadline: string;
  promoCode: string;
  badgeText: string;
  ctaText: string;
  ctaAction: 'apply-code' | 'register-customer' | 'register-vendor';
  imageUrl?: string;
}

export interface MarketplaceConfig {
  name: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  activeThemeId: string;
  architecture: LayoutArchitecture;
  palette: ThemePalette;
  typography: ThemeTypography;
  shape: ThemeShape;
  welcomePopup: WelcomePopupConfig;
  customWorkshops?: CustomWorkshopEntry[];
}

export interface ArtisanStore {
  id: string;
  slug: string;
  brandName: string;
  artistName: string;
  specialty: string;
  location: string;
  bio: string;
  logoUrl?: string;
  logoInitials: string;
  activeThemeId: string;
  architecture: LayoutArchitecture;
  palette: ThemePalette;
  typography: ThemeTypography;
  shape: ThemeShape;
  sections: StoreSection[];
  products: ProductItem[];
  customWorkshops?: CustomWorkshopEntry[];
  promoOffers?: PromoOffer[];
  welcomePopup?: WelcomePopupConfig;
  shippingFee?: number;
  freeShippingThreshold?: number;
  featuredInMarketplace?: boolean;
  createdAt: string;
  orders: OrderRecord[];
}

export interface ThemePreset {
  id: string;
  nameAr: string;
  nameEn: string;
  craftCategory: string;
  description: string;
  isDark?: boolean;
  architecture: LayoutArchitecture;
  palette: ThemePalette;
  typography: ThemeTypography;
  shape: ThemeShape;
  defaultSections: StoreSection[];
  sampleExhibits: ProductItem[];
}

export interface CartEntry {
  product: ProductItem;
  quantity: number;
  variant?: string;
  unitPrice?: number;
}

export type AppWorkspaceMode = 'storefront' | 'studio' | 'themes' | 'marketplace';
