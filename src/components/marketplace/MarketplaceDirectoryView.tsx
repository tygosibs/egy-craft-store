import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Gift,
  LayoutGrid,
  Minus,
  Moon,
  Palette,
  Pencil,
  Plus,
  Search,
  Share2,
  ShoppingBag,
  Star,
  Store,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import {
  ArtisanStore,
  LayoutArchitecture,
  MarketplaceConfig,
  ProductItem,
  ThemePreset,
} from '../../types/platform';
import {
  ARCHITECTURE_INFO,
  THEME_CATEGORIES,
  THEME_PRESETS,
  buildStorefrontModePalette,
} from '../../data/themes';
import {
  WORKSHOP_TAXONOMY,
  getProductPricingForVariant,
  getProductTaxonomyBreadcrumbs,
  getProductVariantLabels,
} from '../../data/craftTaxonomy';
import { DEFAULT_STORE_OFFERS } from '../../utils/promoCalculator';
import { createDefaultWelcomePopup } from '../../data/seedStores';
import { WelcomeOfferModal } from '../shared/WelcomeOfferModal';
import { InlineVideoDropdown } from '../shared/InlineVideoDropdown';

interface MarketplaceDirectoryViewProps {
  marketplace: MarketplaceConfig;
  onUpdateMarketplace: (updater: (prev: MarketplaceConfig) => MarketplaceConfig) => void;
  onApplyThemeToMarketplace: (theme: ThemePreset) => void;
  stores: ArtisanStore[];
  activeStoreId: string;
  onSelectStoreForVisit: (storeId: string) => void;
  onSelectStoreForStudio: (storeId: string) => void;
  onCreateStore: (newStore: ArtisanStore) => void;
  onToggleStoreFeatured?: (storeId: string) => void;
  onSwitchStoreTheme?: (storeId: string, theme: ThemePreset) => void;
  onAddProductFromMarketplace?: (
    storeId: string,
    product: ProductItem,
    variant?: string,
    unitPrice?: number
  ) => void;
  onSelectProductFromMarketplace?: (storeId: string, product: ProductItem) => void;
  onUpdateCartQty?: (productId: string, variant: string | undefined, delta: number) => void;
  cartQuantities?: Record<string, number>;
  cartCount?: number;
  onOpenCart?: () => void;
  onApplyPromoCode?: (code: string) => void;
  onShareMarketplace?: () => void;
  onShareStore?: (store: ArtisanStore) => void;
  onShareProduct?: (store: ArtisanStore, product: ProductItem) => void;
  registerModalOpen: boolean;
  onSetRegisterModalOpen: (open: boolean) => void;
}

const WELCOME_SESSION_KEY = 'herfa_marketplace_welcome_seen_v1';

export const MarketplaceDirectoryView: React.FC<MarketplaceDirectoryViewProps> = ({
  marketplace,
  onUpdateMarketplace,
  onApplyThemeToMarketplace,
  stores,
  activeStoreId,
  onSelectStoreForVisit,
  onSelectStoreForStudio,
  onCreateStore,
  onToggleStoreFeatured,
  onSwitchStoreTheme,
  onAddProductFromMarketplace,
  onSelectProductFromMarketplace,
  onUpdateCartQty,
  cartQuantities = {},
  cartCount = 0,
  onOpenCart,
  onApplyPromoCode,
  onShareMarketplace,
  onShareStore,
  onShareProduct,
  registerModalOpen,
  onSetRegisterModalOpen,
}) => {
  const [marketTab, setMarketTab] = useState<'products' | 'vendors'>('products');
  const [ownerCustomizerOpen, setOwnerCustomizerOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [workshopFilter, setWorkshopFilter] = useState('الكل');
  const [categoryFilter, setCategoryFilter] = useState('الكل');
  const [vendorFilter, setVendorFilter] = useState('الكل');
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'bestseller' | 'most-requested' | 'offer'>(
    'all'
  );
  const [cardVariants, setCardVariants] = useState<Record<string, string>>({});
  const [themeFilterQuery, setThemeFilterQuery] = useState('');

  // New Vendor Modal State
  const [brandName, setBrandName] = useState('');
  const [artistName, setArtistName] = useState('');
  const [specialty, setSpecialty] = useState('فخار وخزف يدوي');
  const [location, setLocation] = useState('القاهرة');
  const [bio, setBio] = useState('');
  const [selectedThemeId, setSelectedThemeId] = useState(THEME_PRESETS[0].id);
  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);

  // Trigger optional Welcome Offer Popup on entering Marketplace if enabled
  useEffect(() => {
    if (!marketplace.welcomePopup?.enabled) return;
    try {
      const seen = sessionStorage.getItem(WELCOME_SESSION_KEY);
      if (!seen) {
        const timer = window.setTimeout(() => {
          setWelcomeOpen(true);
          sessionStorage.setItem(WELCOME_SESSION_KEY, '1');
        }, 450);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors
    }
  }, [marketplace.welcomePopup?.enabled]);

  // Flatten all products across all registered vendors
  const allMarketProducts = useMemo(() => {
    const items: { store: ArtisanStore; product: ProductItem }[] = [];
    for (const st of stores) {
      for (const prod of st.products || []) {
        items.push({ store: st, product: prod });
      }
    }
    return items;
  }, [stores]);

  const availableWorkshops = useMemo(() => {
    const set = new Set<string>();
    for (const st of stores) {
      for (const cw of st.customWorkshops || []) {
        if (cw.name) set.add(cw.name);
      }
    }
    for (const { product } of allMarketProducts) {
      if (product.workshopStyle) set.add(product.workshopStyle);
    }
    for (const w of WORKSHOP_TAXONOMY.slice(0, 12)) {
      set.add(w.name);
    }
    return ['الكل', ...Array.from(set)];
  }, [allMarketProducts, stores]);

  const productCategories = useMemo(() => {
    const set = new Set<string>();
    for (const item of allMarketProducts) {
      if (workshopFilter === 'الكل' || item.product.workshopStyle === workshopFilter) {
        if (item.product.craftSubcategory) set.add(item.product.craftSubcategory);
        if (item.product.itemType || item.product.category) {
          set.add(item.product.itemType || item.product.category);
        }
      }
    }
    for (const st of stores) {
      for (const cw of st.customWorkshops || []) {
        if (workshopFilter === 'الكل' || cw.name === workshopFilter) {
          for (const sub of cw.subcategories || []) {
            if (sub.name) set.add(sub.name);
            for (const it of sub.itemTypes || []) {
              if (it) set.add(it);
            }
          }
        }
      }
    }
    return ['الكل', ...Array.from(set)];
  }, [allMarketProducts, workshopFilter, stores]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allMarketProducts.filter(({ store, product }) => {
      const matchWorkshop =
        workshopFilter === 'الكل' || product.workshopStyle === workshopFilter;
      const matchVendor = vendorFilter === 'الكل' || store.id === vendorFilter;
      const matchCat =
        categoryFilter === 'الكل' ||
        product.category === categoryFilter ||
        product.itemType === categoryFilter ||
        product.craftSubcategory === categoryFilter;
      const matchBadge = badgeFilter === 'all' || product.badge === badgeFilter;
      const matchQ =
        !q ||
        product.title.toLowerCase().includes(q) ||
        product.subtitle.toLowerCase().includes(q) ||
        (product.workshopStyle || '').toLowerCase().includes(q) ||
        (product.craftSubcategory || '').toLowerCase().includes(q) ||
        (product.itemType || '').toLowerCase().includes(q) ||
        store.brandName.toLowerCase().includes(q) ||
        store.artistName.toLowerCase().includes(q);
      return matchWorkshop && matchVendor && matchCat && matchBadge && matchQ;
    });
  }, [allMarketProducts, workshopFilter, vendorFilter, categoryFilter, badgeFilter, searchQuery]);

  const filteredVendors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stores.filter((st) => {
      const matchCat =
        categoryFilter === 'الكل' ||
        st.specialty.includes(categoryFilter) ||
        THEME_PRESETS.find((t) => t.id === st.activeThemeId)?.craftCategory === categoryFilter;
      const matchQ =
        !q ||
        st.brandName.toLowerCase().includes(q) ||
        st.artistName.toLowerCase().includes(q) ||
        st.location.toLowerCase().includes(q) ||
        st.specialty.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [stores, categoryFilter, searchQuery]);

  const filteredThemePresets = useMemo(() => {
    const q = themeFilterQuery.trim().toLowerCase();
    if (!q) return THEME_PRESETS;
    return THEME_PRESETS.filter(
      (t) =>
        t.nameAr.toLowerCase().includes(q) ||
        t.craftCategory.toLowerCase().includes(q) ||
        ARCHITECTURE_INFO[t.architecture].label.toLowerCase().includes(q)
    );
  }, [themeFilterQuery]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setLogoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim() || !artistName.trim()) return;

    const theme = THEME_PRESETS.find((t) => t.id === selectedThemeId) || THEME_PRESETS[0];
    const id = `store-${Date.now()}`;
    const initials = brandName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join('');

    const created: ArtisanStore = {
      id,
      slug: `brand-${Date.now()}`,
      brandName: brandName.trim(),
      artistName: artistName.trim(),
      specialty: specialty.trim() || 'أشغال يدوية',
      location: location.trim() || 'الورشة الرئيسية',
      bio:
        bio.trim() ||
        `متجر ${brandName.trim()} بإدارة الفنان ${artistName.trim()} لتقديم أعمال يدوية أصلية.`,
      logoUrl,
      logoInitials: initials || 'ح',
      activeThemeId: theme.id,
      architecture: theme.architecture,
      palette: { ...theme.palette },
      typography: { ...theme.typography },
      shape: { ...theme.shape },
      sections: theme.defaultSections.map((s) => ({ ...s })),
      products: theme.sampleExhibits.map((p, idx) => ({
        ...p,
        id: `${id}-prod-${idx + 1}`,
      })),
      promoOffers: DEFAULT_STORE_OFFERS.map((o) => ({ ...o })),
      welcomePopup: createDefaultWelcomePopup(brandName.trim()),
      shippingFee: 65,
      freeShippingThreshold: 2500,
      featuredInMarketplace: true,
      createdAt: new Date().toISOString(),
      orders: [],
    };

    onCreateStore(created);
    setBrandName('');
    setArtistName('');
    setBio('');
    setLogoUrl(undefined);
    onSetRegisterModalOpen(false);
  };

  const { palette, typography, shape } = marketplace;
  const activeMarketThemeName =
    THEME_PRESETS.find((t) => t.id === marketplace.activeThemeId)?.nameAr ||
    marketplace.activeThemeId;

  const gridColsCls =
    marketplace.architecture === 'minimal-grid' || marketplace.architecture === 'modern-boutique'
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
      : marketplace.architecture === 'editorial-split' ||
        marketplace.architecture === 'lookbook-magazine'
      ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  const inputCls =
    'w-full px-3 py-2 text-xs border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100';

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full max-w-full overflow-x-hidden transition-colors duration-300"
      style={{
        backgroundColor: palette.canvas,
        color: palette.text,
        fontFamily: `'${typography.bodyFont}', 'Cairo', sans-serif`,
      }}
    >
      {/* Platform Owner Marketplace Theme Bar */}
      <div className="bg-stone-900 dark:bg-stone-950 text-stone-100 border-b border-stone-800 px-4 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="font-bold text-amber-400 whitespace-nowrap">
              تحكم مدير سوق الحرفيين:
            </span>
            <span className="text-stone-300 truncate">
              الثيم المطبق على السوق حالياً: <strong>{activeMarketThemeName}</strong> ·{' '}
              {ARCHITECTURE_INFO[marketplace.architecture].label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setWelcomeOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-stone-950 font-bold hover:opacity-90 whitespace-nowrap"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>معاينة العرض الترحيبي</span>
            </button>
            <button
              type="button"
              onClick={() => setOwnerCustomizerOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-stone-900 font-bold hover:opacity-90 whitespace-nowrap"
            >
              <Palette className="w-3.5 h-3.5" />
              <span>
                {ownerCustomizerOpen
                  ? 'إغلاق محرر مظهر السوق'
                  : `تغيير ثيم السوق (${THEME_PRESETS.length} ثيماً)`}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Marketplace Owner Theme & Welcome Popup Customizer */}
      {ownerCustomizerOpen && (
        <div className="bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border-b border-stone-200 dark:border-stone-800 px-4 sm:px-6 py-5 shadow-md">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Column 1: Marketplace Identity & Layout */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">1. هوية وتوزيعة سوق الحرفيين العام</h3>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateMarketplace((prev) => ({
                        ...prev,
                        palette: buildStorefrontModePalette(prev.palette, 'light'),
                      }))
                    }
                    className="p-1.5 rounded border border-stone-300 bg-white text-stone-900"
                    title="مظهر سوق نهاري"
                  >
                    <Sun className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateMarketplace((prev) => ({
                        ...prev,
                        palette: buildStorefrontModePalette(prev.palette, 'dark'),
                      }))
                    }
                    className="p-1.5 rounded border border-stone-700 bg-stone-950 text-stone-100"
                    title="مظهر سوق ليلي"
                  >
                    <Moon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  value={marketplace.name}
                  onChange={(e) =>
                    onUpdateMarketplace((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="اسم السوق العام"
                  className={inputCls}
                />
                <input
                  type="text"
                  value={marketplace.heroTitle}
                  onChange={(e) =>
                    onUpdateMarketplace((prev) => ({ ...prev, heroTitle: e.target.value }))
                  }
                  placeholder="العنوان الترويجي للسوق"
                  className={inputCls}
                />
                <select
                  value={marketplace.architecture}
                  onChange={(e) =>
                    onUpdateMarketplace((prev) => ({
                      ...prev,
                      architecture: e.target.value as LayoutArchitecture,
                    }))
                  }
                  className={inputCls}
                >
                  {(Object.keys(ARCHITECTURE_INFO) as LayoutArchitecture[]).map((arch) => (
                    <option key={arch} value={arch}>
                      توزيعة السوق: {ARCHITECTURE_INFO[arch].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Column 2: Quick Theme Picker for Marketplace (64 Themes!) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold">
                  2. اختر ثيماً لسوق الحرفيين ({THEME_PRESETS.length})
                </h3>
                <input
                  type="text"
                  value={themeFilterQuery}
                  onChange={(e) => setThemeFilterQuery(e.target.value)}
                  placeholder="بحث في الثيمات..."
                  className="px-2.5 py-1 text-xs border border-stone-300 dark:border-stone-700 rounded-md bg-stone-50 dark:bg-stone-800 w-36"
                />
              </div>
              <div className="max-h-44 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 pr-1">
                {filteredThemePresets.map((t) => {
                  const active = marketplace.activeThemeId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onApplyThemeToMarketplace(t)}
                      className={`p-2 rounded-lg border text-right transition-colors flex items-center justify-between gap-2 ${
                        active
                          ? 'border-stone-900 dark:border-amber-400 bg-stone-100 dark:bg-stone-800 font-bold'
                          : 'border-stone-200 dark:border-stone-700 hover:border-stone-400'
                      }`}
                    >
                      <span className="text-[11px] truncate">{t.nameAr}</span>
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
                        style={{ backgroundColor: t.palette.accent }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Column 3: Marketplace Welcome Offer Popup Config */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">3. نافذة العرض الترحيبي للسوق</h3>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={marketplace.welcomePopup.enabled}
                    onChange={(e) =>
                      onUpdateMarketplace((prev) => ({
                        ...prev,
                        welcomePopup: { ...prev.welcomePopup, enabled: e.target.checked },
                      }))
                    }
                  />
                  <span>مفعّلة عند الدخول</span>
                </label>
              </div>
              <input
                type="text"
                value={marketplace.welcomePopup.headline}
                onChange={(e) =>
                  onUpdateMarketplace((prev) => ({
                    ...prev,
                    welcomePopup: { ...prev.welcomePopup, headline: e.target.value },
                  }))
                }
                placeholder="عنوان العرض الترحيبي"
                className={inputCls}
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={marketplace.welcomePopup.promoCode}
                  onChange={(e) =>
                    onUpdateMarketplace((prev) => ({
                      ...prev,
                      welcomePopup: {
                        ...prev.welcomePopup,
                        promoCode: e.target.value.toUpperCase(),
                      },
                    }))
                  }
                  placeholder="كود الخصم (HERFA15)"
                  className={`${inputCls} font-mono`}
                />
                <select
                  value={marketplace.welcomePopup.ctaAction}
                  onChange={(e) =>
                    onUpdateMarketplace((prev) => ({
                      ...prev,
                      welcomePopup: {
                        ...prev.welcomePopup,
                        ctaAction: e.target.value as 'apply-code' | 'register-customer' | 'register-vendor',
                      },
                    }))
                  }
                  className={inputCls}
                >
                  <option value="register-customer">تسجيل عميل + كود</option>
                  <option value="apply-code">تطبيق الكود مباشرة</option>
                  <option value="register-vendor">تسجيل تاجر جديد</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => setWelcomeOpen(true)}
                className="w-full py-2 text-xs font-bold rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90"
              >
                معاينة نافذة العرض المتحركة الآن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Marketplace Hero Banner (Styled dynamically by Marketplace Theme!) */}
      <section
        className="border-b py-8 sm:py-12 px-4 sm:px-8"
        style={{
          backgroundColor: palette.surfaceAlt,
          borderColor: palette.border,
        }}
      >
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-bold tracking-wide" style={{ color: palette.accent }}>
              {marketplace.name} · {stores.length} متاجر حرفية · {allMarketProducts.length} قطعة معروضة
            </p>
            <h1
              className="text-2xl sm:text-4xl font-extrabold leading-tight"
              style={{ fontFamily: `'${typography.displayFont}', 'Cairo', sans-serif` }}
            >
              {marketplace.heroTitle}
            </h1>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: palette.mutedText }}>
              {marketplace.heroSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {onShareMarketplace && (
              <button
                type="button"
                onClick={onShareMarketplace}
                className="inline-flex items-center gap-1.5 px-4 py-3 text-xs sm:text-sm font-bold transition-opacity hover:opacity-90 min-h-[44px]"
                style={{
                  backgroundColor: palette.surface,
                  color: palette.text,
                  border: `1px solid ${palette.border}`,
                  borderRadius: `${shape.buttonRadius}px`,
                }}
              >
                <Share2 className="w-4 h-4" />
                <span>مشاركة رابط السوق</span>
              </button>
            )}
            {onOpenCart && (
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold transition-opacity hover:opacity-90 min-h-[44px]"
                style={{
                  backgroundColor: palette.surface,
                  color: palette.text,
                  border: `1px solid ${palette.border}`,
                  borderRadius: `${shape.buttonRadius}px`,
                }}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>سلة التسوق ({cartCount})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onSetRegisterModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold transition-opacity hover:opacity-90 min-h-[44px]"
              style={{
                backgroundColor: palette.accent,
                color: palette.accentText,
                borderRadius: `${shape.buttonRadius}px`,
              }}
            >
              <Plus className="w-4 h-4" />
              <span>سجّل متجر فنان جديد</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Marketplace Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-7 sm:py-9 space-y-6">
        {/* Segmented Marketplace View Switcher + Search/Filter */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            className="inline-flex p-1 gap-1 self-start"
            style={{
              backgroundColor: palette.surfaceAlt,
              border: `1px solid ${palette.border}`,
              borderRadius: `${Math.max(10, shape.buttonRadius)}px`,
            }}
          >
            <button
              type="button"
              onClick={() => setMarketTab('products')}
              className="px-4 py-2 text-xs sm:text-sm font-bold transition-colors flex items-center gap-1.5"
              style={{
                backgroundColor: marketTab === 'products' ? palette.accent : 'transparent',
                color: marketTab === 'products' ? palette.accentText : palette.text,
                borderRadius: `${Math.max(6, shape.buttonRadius - 2)}px`,
              }}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>تسوق كل معروضات السوق ({allMarketProducts.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setMarketTab('vendors')}
              className="px-4 py-2 text-xs sm:text-sm font-bold transition-colors flex items-center gap-1.5"
              style={{
                backgroundColor: marketTab === 'vendors' ? palette.accent : 'transparent',
                color: marketTab === 'vendors' ? palette.accentText : palette.text,
                borderRadius: `${Math.max(6, shape.buttonRadius - 2)}px`,
              }}
            >
              <Store className="w-4 h-4" />
              <span>التجار والمتاجر المستقلة ({stores.length})</span>
            </button>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-2.5 flex-1 lg:justify-end">
            <div className="relative flex-1 min-w-[210px] max-w-sm">
              <Search
                className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: palette.mutedText }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن قطعة أو فنان أو متجر..."
                className="w-full pr-9 pl-3 py-2 text-xs sm:text-sm bg-transparent"
                style={{
                  backgroundColor: palette.surface,
                  border: `1px solid ${palette.border}`,
                  borderRadius: `${shape.buttonRadius}px`,
                }}
              />
            </div>

            {marketTab === 'products' && (
              <select
                value={workshopFilter}
                onChange={(e) => {
                  setWorkshopFilter(e.target.value);
                  setCategoryFilter('الكل');
                }}
                className="px-3 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: palette.surface,
                  border: `1px solid ${palette.border}`,
                  borderRadius: `${shape.buttonRadius}px`,
                }}
              >
                {availableWorkshops.map((w) => (
                  <option key={w} value={w}>
                    الورشة: {w}
                  </option>
                ))}
              </select>
            )}

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 text-xs font-semibold"
              style={{
                backgroundColor: palette.surface,
                border: `1px solid ${palette.border}`,
                borderRadius: `${shape.buttonRadius}px`,
              }}
            >
              {(marketTab === 'products' ? productCategories : THEME_CATEGORIES).map((c) => (
                <option key={c} value={c}>
                  الصنف: {c}
                </option>
              ))}
            </select>

            {marketTab === 'products' && (
              <>
                <select
                  value={vendorFilter}
                  onChange={(e) => setVendorFilter(e.target.value)}
                  className="px-3 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: palette.surface,
                    border: `1px solid ${palette.border}`,
                    borderRadius: `${shape.buttonRadius}px`,
                  }}
                >
                  <option value="الكل">كل المتاجر</option>
                  {stores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.brandName}
                    </option>
                  ))}
                </select>

                <select
                  value={badgeFilter}
                  onChange={(e) =>
                    setBadgeFilter(
                      e.target.value as 'all' | 'bestseller' | 'most-requested' | 'offer'
                    )
                  }
                  className="px-3 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: palette.surface,
                    border: `1px solid ${palette.border}`,
                    borderRadius: `${shape.buttonRadius}px`,
                  }}
                >
                  <option value="all">كل التصنيفات</option>
                  <option value="bestseller">الأكثر مبيعاً</option>
                  <option value="most-requested">الأكثر طلباً</option>
                  <option value="offer">عروض وخصومات</option>
                </select>
              </>
            )}
          </div>
        </div>

        {/* TAB 1: Unified Multi-Vendor Product Catalog (Amazon/Noon Style — Images First + Multi-Size Pricing + Share) */}
        {marketTab === 'products' && (
          <div className={`grid ${gridColsCls} gap-5 sm:gap-6`}>
            {filteredProducts.map(({ store, product }) => {
              const variantLabels = getProductVariantLabels(product);
              const selectedVariant = cardVariants[product.id] || variantLabels[0];
              const pricing = getProductPricingForVariant(product, selectedVariant);
              const breadcrumbs = getProductTaxonomyBreadcrumbs(product);
              const qtyKey = `${product.id}::${selectedVariant || ''}`;
              const currentQty = cartQuantities[qtyKey] || 0;

              return (
                <article
                  key={`${store.id}-${product.id}`}
                  className="overflow-hidden flex flex-col justify-between transition-transform hover:-translate-y-0.5"
                  style={{
                    backgroundColor: palette.surface,
                    border: `1px solid ${palette.border}`,
                    borderRadius: `${shape.cardRadius}px`,
                    boxShadow:
                      shape.cardStyle === 'elevated'
                        ? '0 10px 28px -8px rgba(0,0,0,0.09)'
                        : undefined,
                  }}
                >
                  <div>
                    <div
                      onClick={() => onSelectProductFromMarketplace?.(store.id, product)}
                      className="relative overflow-hidden cursor-pointer aspect-[4/3]"
                      style={{ backgroundColor: palette.surfaceAlt }}
                    >
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                      {onShareProduct && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onShareProduct(store, product);
                          }}
                          aria-label="مشاركة رابط المنتج"
                          title="مشاركة رابط المنتج بالصورة"
                          className="absolute top-2.5 left-2.5 w-8 h-8 rounded-full flex items-center justify-center bg-black/60 text-white backdrop-blur-sm hover:scale-105 transition-transform"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="p-4 space-y-2">
                      {/* Clean unboxed vendor attribution link + 3-tier craft breadcrumb */}
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <button
                          type="button"
                          onClick={() => onSelectStoreForVisit(store.id)}
                          className="font-bold hover:underline truncate"
                          style={{ color: palette.accent }}
                        >
                          {store.brandName}
                        </button>
                        <span className="truncate" style={{ color: palette.mutedText }}>
                          {breadcrumbs.slice(-2).join(' · ') || product.category}
                        </span>
                      </div>

                      <h3
                        onClick={() => onSelectProductFromMarketplace?.(store.id, product)}
                        className="text-base font-bold leading-snug cursor-pointer hover:underline"
                        style={{
                          fontFamily: `'${typography.displayFont}', 'Cairo', sans-serif`,
                        }}
                      >
                        {product.title}
                      </h3>
                      <p
                        className="text-xs line-clamp-2 leading-relaxed"
                        style={{ color: palette.mutedText }}
                      >
                        {product.subtitle}
                      </p>

                      {variantLabels.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {variantLabels.slice(0, 3).map((v) => {
                            const active = selectedVariant === v;
                            return (
                              <button
                                key={v}
                                type="button"
                                onClick={() =>
                                  setCardVariants((prev) => ({ ...prev, [product.id]: v }))
                                }
                                className="px-2 py-0.5 text-[10px] font-medium transition-colors whitespace-nowrap"
                                style={{
                                  backgroundColor: active ? palette.accent : palette.surfaceAlt,
                                  color: active ? palette.accentText : palette.mutedText,
                                  borderRadius: `${Math.min(shape.buttonRadius, 6)}px`,
                                  border: `1px solid ${active ? palette.accent : palette.border}`,
                                }}
                              >
                                {v}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {product.interactiveLink && (
                        <div className="pt-1">
                          <InlineVideoDropdown
                            url={product.interactiveLink}
                            label={product.interactiveLabel || 'شاهد كواليس الورشة'}
                            title={product.title}
                            palette={palette}
                            buttonRadius={shape.buttonRadius}
                            compact
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    className="p-4 pt-3 border-t flex items-center justify-between gap-2.5"
                    style={{ borderColor: palette.border }}
                  >
                    <div>
                      <span className="text-base font-extrabold tabular-nums">
                        {pricing.price.toLocaleString('ar-EG')} {product.currency}
                      </span>
                      {pricing.compareAtPrice && pricing.compareAtPrice > pricing.price && (
                        <span
                          className="block text-[11px] line-through tabular-nums"
                          style={{ color: palette.mutedText }}
                        >
                          {pricing.compareAtPrice.toLocaleString('ar-EG')} {product.currency}
                        </span>
                      )}
                    </div>

                    {currentQty > 0 && onUpdateCartQty ? (
                      <div
                        className="inline-flex items-center gap-2 px-2 py-1"
                        style={{
                          border: `1px solid ${palette.accent}`,
                          borderRadius: `${shape.buttonRadius}px`,
                          backgroundColor: palette.surfaceAlt,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(product.id, selectedVariant, -1)}
                          className="p-1"
                          aria-label="إنقاص الكمية"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold tabular-nums w-5 text-center">
                          {currentQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(product.id, selectedVariant, 1)}
                          className="p-1"
                          aria-label="زيادة الكمية"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onAddProductFromMarketplace?.(
                            store.id,
                            product,
                            selectedVariant,
                            pricing.price
                          )
                        }
                        className="px-3.5 py-2 text-xs font-bold transition-opacity hover:opacity-90 min-h-[38px]"
                        style={{
                          backgroundColor: palette.accent,
                          color: palette.accentText,
                          borderRadius: `${shape.buttonRadius}px`,
                        }}
                      >
                        أضف للسلة
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* TAB 2: Registered Vendors / Independent Artisan Stores */}
        {marketTab === 'vendors' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
            {filteredVendors.map((st) => {
              const isCurrent = st.id === activeStoreId;
              return (
                <article
                  key={st.id}
                  className="overflow-hidden flex flex-col justify-between transition-all"
                  style={{
                    backgroundColor: palette.surface,
                    border: isCurrent
                      ? `2px solid ${palette.accent}`
                      : `1px solid ${palette.border}`,
                    borderRadius: `${shape.cardRadius}px`,
                  }}
                >
                  <div
                    className="p-4 sm:p-5 border-b flex items-center justify-between gap-2.5"
                    style={{
                      backgroundColor: st.palette.canvas,
                      color: st.palette.text,
                      borderColor: st.palette.border,
                      fontFamily: `'${st.typography.bodyFont}', 'Cairo', sans-serif`,
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {st.logoUrl ? (
                        <img
                          src={st.logoUrl}
                          alt={st.brandName}
                          className="w-10 h-10 rounded-lg object-cover shrink-0 border"
                          style={{ borderColor: st.palette.border }}
                        />
                      ) : (
                        <span
                          className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xs shrink-0"
                          style={{
                            backgroundColor: st.palette.accent,
                            color: st.palette.accentText,
                          }}
                        >
                          {st.logoInitials}
                        </span>
                      )}
                      <div className="min-w-0">
                        <h2
                          className="text-base sm:text-lg font-bold truncate"
                          style={{
                            fontFamily: `'${st.typography.displayFont}', 'Cairo', sans-serif`,
                          }}
                        >
                          {st.brandName}
                        </h2>
                        <p className="text-[11px] opacity-80 truncate">
                          {st.artistName} · {st.location}
                        </p>
                      </div>
                    </div>

                    {onToggleStoreFeatured && (
                      <button
                        type="button"
                        onClick={() => onToggleStoreFeatured(st.id)}
                        className="p-1.5 rounded-lg border shrink-0"
                        style={{
                          borderColor: st.palette.border,
                          backgroundColor: st.featuredInMarketplace
                            ? st.palette.accent
                            : 'transparent',
                          color: st.featuredInMarketplace
                            ? st.palette.accentText
                            : st.palette.text,
                        }}
                        title={st.featuredInMarketplace ? 'متجر مميز' : 'تمييز المتجر'}
                      >
                        <Star
                          className="w-3.5 h-3.5"
                          fill={st.featuredInMarketplace ? 'currentColor' : 'none'}
                        />
                      </button>
                    )}
                  </div>

                  <div className="p-4 space-y-3.5 flex-1 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold" style={{ color: palette.accent }}>
                        {st.specialty} · {st.products.length} معروضات
                      </p>
                      <p
                        className="text-xs leading-relaxed line-clamp-2"
                        style={{ color: palette.mutedText }}
                      >
                        {st.bio}
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {st.products.slice(0, 3).map((p) => (
                          <div key={p.id} className="space-y-1 min-w-0">
                            <img
                              src={p.images[0]}
                              alt={p.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-16 sm:h-20 object-cover rounded-lg border"
                              style={{ borderColor: palette.border }}
                            />
                            <p className="text-[10px] font-medium truncate">{p.title}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-3 border-t" style={{ borderColor: palette.border }}>
                      {onSwitchStoreTheme && (
                        <select
                          value={st.activeThemeId}
                          onChange={(e) => {
                            const targetTheme = THEME_PRESETS.find((t) => t.id === e.target.value);
                            if (targetTheme) onSwitchStoreTheme(st.id, targetTheme);
                          }}
                          className="w-full px-2.5 py-1.5 text-[11px] rounded-lg bg-transparent"
                          style={{
                            border: `1px solid ${palette.border}`,
                            backgroundColor: palette.surfaceAlt,
                          }}
                        >
                          {THEME_PRESETS.map((t) => (
                            <option key={t.id} value={t.id}>
                              ثيم المتجر: {t.nameAr}
                            </option>
                          ))}
                        </select>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        {onShareStore && (
                          <button
                            type="button"
                            onClick={() => onShareStore(st)}
                            className="p-2 min-h-[38px] inline-flex items-center justify-center"
                            style={{
                              border: `1px solid ${palette.border}`,
                              borderRadius: `${shape.buttonRadius}px`,
                            }}
                            title="مشاركة رابط المتجر"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onSelectStoreForStudio(st.id)}
                          className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold min-h-[38px]"
                          style={{
                            border: `1px solid ${palette.border}`,
                            borderRadius: `${shape.buttonRadius}px`,
                          }}
                        >
                          <Pencil className="w-3 h-3" />
                          <span>تعديل</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectStoreForVisit(st.id)}
                          className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-bold min-h-[38px]"
                          style={{
                            backgroundColor: palette.accent,
                            color: palette.accentText,
                            borderRadius: `${shape.buttonRadius}px`,
                          }}
                        >
                          <span>دخول المتجر</span>
                          <ArrowLeft className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Animated Marketplace Welcome Offer Popup */}
      <WelcomeOfferModal
        open={welcomeOpen}
        config={marketplace.welcomePopup}
        storeOrMarketName={marketplace.name}
        palette={palette}
        shape={shape}
        onClose={() => setWelcomeOpen(false)}
        onApplyPromoCode={(code) => onApplyPromoCode?.(code)}
        onOpenVendorRegister={() => onSetRegisterModalOpen(true)}
      />

      {/* New Artist Store Registration Modal */}
      {registerModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={() => onSetRegisterModalOpen(false)}
        >
          <div
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-700 shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-amber-600" />
                <h3 className="text-base font-bold">تسجيل متجر وعلامة تجارية جديدة</h3>
              </div>
              <button
                type="button"
                onClick={() => onSetRegisterModalOpen(false)}
                className="p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                    اسم المتجر (البراند)
                  </label>
                  <input
                    type="text"
                    required
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="مثال: دار الخزف النوبي"
                    className={inputCls}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                    اسم الفنان / صاحب الحرفة
                  </label>
                  <input
                    type="text"
                    required
                    value={artistName}
                    onChange={(e) => setArtistName(e.target.value)}
                    placeholder="مثال: كريم الشاذلي"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                    التخصص الحرفي
                  </label>
                  <input
                    type="text"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                    المدينة / الورشة
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  اختر الثيم الابتدائي ({THEME_PRESETS.length} ثيماً متاحاً)
                </label>
                <select
                  value={selectedThemeId}
                  onChange={(e) => setSelectedThemeId(e.target.value)}
                  className={inputCls}
                >
                  {THEME_PRESETS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nameAr} — ({t.craftCategory} · {ARCHITECTURE_INFO[t.architecture].label})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  شعار المتجر (اختياري)
                </label>
                <div className="flex items-center gap-3">
                  {logoUrl && (
                    <img
                      src={logoUrl}
                      alt="logo"
                      className="w-10 h-10 rounded object-cover border border-stone-200 dark:border-stone-700"
                    />
                  )}
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>رفع صورة الشعار</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  وصف مختصر عن الحرفة
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="أخبر الزوار عن قصتك وخاماتك الطبيعية..."
                  className={inputCls}
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onSetRegisterModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold border border-stone-300 dark:border-stone-700 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-lg hover:opacity-90"
                >
                  إنشاء المتجر والبدء في التخصيص
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
