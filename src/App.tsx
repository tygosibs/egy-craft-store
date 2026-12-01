import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Compass, Gift, Menu, Moon, Sun, X } from 'lucide-react';
import {
  AppWorkspaceMode,
  ArtisanStore,
  CartEntry,
  MarketplaceConfig,
  OrderRecord,
  ProductItem,
  ThemePalette,
  ThemePreset,
  ThemeShape,
} from './types/platform';
import {
  DEFAULT_MARKETPLACE_CONFIG,
  INITIAL_SEED_STORES,
  createDefaultWelcomePopup,
} from './data/seedStores';
import { getProductPricingForVariant } from './data/craftTaxonomy';
import { StorefrontRenderer } from './components/storefront/StorefrontRenderer';
import { CartDrawer, ProductDetailModal } from './components/storefront/StorefrontModals';
import { ArtistStudio } from './components/studio/ArtistStudio';
import { ThemesGalleryView } from './components/themes/ThemesGalleryView';
import { MarketplaceDirectoryView } from './components/marketplace/MarketplaceDirectoryView';
import { WelcomeOfferModal } from './components/shared/WelcomeOfferModal';
import { OnboardingTourModal } from './components/shared/OnboardingTourModal';
import { PlatformGuidePanel } from './components/shared/PlatformGuidePanel';
import { ShareSheetModal } from './components/shared/ShareSheetModal';
import {
  SharePayload,
  buildMarketplaceSharePayload,
  buildProductSharePayload,
  buildStoreSharePayload,
  syncDocumentSocialMeta,
} from './utils/shareUtils';

const STORAGE_KEY = 'herfa_studio_stores_v1';
const MARKETPLACE_KEY = 'herfa_marketplace_config_v1';
const THEME_MODE_KEY = 'herfa_platform_theme_mode_v1';
const ONBOARDING_KEY = 'herfa_onboarding_seen_v1';

export default function App() {
  const [stores, setStores] = useState<ArtisanStore[]>(INITIAL_SEED_STORES);
  const [marketplace, setMarketplace] = useState<MarketplaceConfig>(DEFAULT_MARKETPLACE_CONFIG);
  const [activeStoreId, setActiveStoreId] = useState<string>(INITIAL_SEED_STORES[0].id);
  const [mode, setMode] = useState<AppWorkspaceMode>('studio');
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [guideDrawerOpen, setGuideDrawerOpen] = useState(false);
  const [storeWelcomeOpen, setStoreWelcomeOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ONBOARDING_KEY) !== '1';
    } catch {
      return false;
    }
  });

  // Dual Light / Dark Platform Mode
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_MODE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_MODE_KEY, isDarkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage failures
    }
  }, [isDarkMode]);

  // Undo / Redo stacks per session
  const [undoStack, setUndoStack] = useState<ArtisanStore[]>([]);
  const [redoStack, setRedoStack] = useState<ArtisanStore[]>([]);

  // Shopping Cart, Promo & Modals
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [activePromoCode, setActivePromoCode] = useState<string>('');
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [shareState, setShareState] = useState<{
    payload: SharePayload;
    palette?: ThemePalette;
    shape?: ThemeShape;
  } | null>(null);
  const [savingState, setSavingState] = useState<'saved' | 'saving'>('saved');
  const [notice, setNotice] = useState<string | null>(null);
  const deepLinkAppliedRef = useRef(false);

  const saveTimerRef = useRef<number | null>(null);
  const marketSaveTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  const applyDeepLinkFromUrl = useCallback((loadedStores: ArtisanStore[]) => {
    if (deepLinkAppliedRef.current || typeof window === 'undefined') return;
    deepLinkAppliedRef.current = true;
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view');
    const storeParam = params.get('store');
    const productParam = params.get('product');

    if (storeParam) {
      const targetStore = loadedStores.find(
        (s) => s.slug === storeParam || s.id === storeParam
      );
      if (targetStore) {
        setActiveStoreId(targetStore.id);
        setMode('storefront');
        setTourOpen(false);
        if (productParam) {
          const targetProd = targetStore.products.find((p) => p.id === productParam);
          if (targetProd) {
            setSelectedProduct(targetProd);
          }
        }
        return;
      }
    }

    if (viewParam === 'marketplace') {
      setMode('marketplace');
      setTourOpen(false);
    }
  }, []);

  // Load persisted stores & marketplace config from Express API (or localStorage fallback)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch('/api/stores');
        if (res.ok) {
          const data = await res.json();
          if (mounted) {
            if (Array.isArray(data.stores) && data.stores.length > 0) {
              setStores(data.stores);
              setActiveStoreId(data.stores[0].id);
              localStorage.setItem(STORAGE_KEY, JSON.stringify(data.stores));
              applyDeepLinkFromUrl(data.stores);
            }
            if (data.marketplace) {
              setMarketplace(data.marketplace);
              localStorage.setItem(MARKETPLACE_KEY, JSON.stringify(data.marketplace));
            }
            return;
          }
        }
      } catch {
        // Fallback to localStorage
      }
      if (!mounted) return;
      try {
        const cachedMarket = localStorage.getItem(MARKETPLACE_KEY);
        if (cachedMarket) {
          setMarketplace(JSON.parse(cachedMarket) as MarketplaceConfig);
        }
      } catch {
        // Keep default marketplace config
      }
      try {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as ArtisanStore[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            const curatedIds = new Set(INITIAL_SEED_STORES.map((s) => s.id));
            const cleaned = parsed
              .filter(
                (st) =>
                  curatedIds.has(st.id) ||
                  (st.orders && st.orders.length > 0) ||
                  /^store-\d+$/.test(st.id)
              )
              .map((st) => {
                const seedMatch = INITIAL_SEED_STORES.find((s) => s.id === st.id);
                if (!seedMatch) return st;
                return {
                  ...st,
                  products: st.products.map((p, idx) => {
                    const seedProd = seedMatch.products[idx];
                    if (p.workshopStyle && p.variantOptions?.length) return p;
                    return {
                      ...p,
                      workshopStyle: p.workshopStyle || seedProd?.workshopStyle,
                      craftSubcategory: p.craftSubcategory || seedProd?.craftSubcategory,
                      itemType: p.itemType || seedProd?.itemType,
                      variantOptions: p.variantOptions || seedProd?.variantOptions,
                    };
                  }),
                };
              });
            const existingIds = new Set(cleaned.map((s) => s.id));
            const missingSeeds = INITIAL_SEED_STORES.filter((s) => !existingIds.has(s.id));
            const merged = [...cleaned, ...missingSeeds];
            setStores(merged);
            setActiveStoreId(merged[0].id);
            applyDeepLinkFromUrl(merged);
            return;
          }
        }
      } catch {
        // Keep seed stores
      }
      applyDeepLinkFromUrl(INITIAL_SEED_STORES);
    })();
    return () => {
      mounted = false;
    };
  }, [applyDeepLinkFromUrl]);

  const activeStore = useMemo(
    () => stores.find((s) => s.id === activeStoreId) || stores[0],
    [stores, activeStoreId]
  );

  // Sync page <title> & OpenGraph tags dynamically with active product / store / marketplace
  useEffect(() => {
    if (selectedProduct) {
      syncDocumentSocialMeta(buildProductSharePayload(activeStore, selectedProduct));
    } else if (mode === 'marketplace') {
      const totalProds = stores.reduce((acc, s) => acc + (s.products?.length || 0), 0);
      syncDocumentSocialMeta(
        buildMarketplaceSharePayload(
          marketplace,
          stores.length,
          totalProds,
          stores[0]?.products[0]?.images[0]
        )
      );
    } else if (mode === 'storefront') {
      syncDocumentSocialMeta(buildStoreSharePayload(activeStore));
    }
  }, [selectedProduct, mode, activeStore, marketplace, stores]);

  const persistMarketplaceToServer = useCallback((nextMarket: MarketplaceConfig) => {
    if (marketSaveTimerRef.current) window.clearTimeout(marketSaveTimerRef.current);
    marketSaveTimerRef.current = window.setTimeout(async () => {
      try {
        await fetch('/api/marketplace', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(nextMarket),
        });
      } catch {
        // LocalStorage persists state
      }
    }, 350);
  }, []);

  const handleUpdateMarketplace = useCallback(
    (updater: (prev: MarketplaceConfig) => MarketplaceConfig) => {
      setMarketplace((prev) => {
        const next = updater(prev);
        try {
          localStorage.setItem(MARKETPLACE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        persistMarketplaceToServer(next);
        return next;
      });
    },
    [persistMarketplaceToServer]
  );

  const handleApplyThemeToMarketplace = useCallback(
    (theme: ThemePreset) => {
      handleUpdateMarketplace((prev) => ({
        ...prev,
        activeThemeId: theme.id,
        architecture: theme.architecture,
        palette: { ...theme.palette },
        typography: { ...theme.typography },
        shape: { ...theme.shape },
      }));
      showNotice(`تم تغيير مظهر «سوق الحرفيين العام» إلى ثيم "${theme.nameAr}"`);
    },
    [handleUpdateMarketplace, showNotice]
  );

  const persistStoreToServer = useCallback((storeToSave: ArtisanStore) => {
    setSavingState('saving');
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(async () => {
      try {
        await fetch(`/api/stores/${storeToSave.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(storeToSave),
        });
      } catch {
        // LocalStorage already persists state cleanly
      } finally {
        setSavingState('saved');
      }
    }, 400);
  }, []);

  const handleUpdateActiveStore = useCallback(
    (updater: (prev: ArtisanStore) => ArtisanStore) => {
      setStores((prevStores) => {
        const current = prevStores.find((s) => s.id === activeStoreId);
        if (!current) return prevStores;
        const nextStore = updater(current);

        setUndoStack((u) => [...u.slice(-19), current]);
        setRedoStack([]);

        const updatedAll = prevStores.map((s) => (s.id === activeStoreId ? nextStore : s));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedAll));
        persistStoreToServer(nextStore);
        return updatedAll;
      });
    },
    [activeStoreId, persistStoreToServer]
  );

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prevSnapshot = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, activeStore]);
    setStores((all) => {
      const updated = all.map((s) => (s.id === prevSnapshot.id ? prevSnapshot : s));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      persistStoreToServer(prevSnapshot);
      return updated;
    });
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const nextSnapshot = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, activeStore]);
    setStores((all) => {
      const updated = all.map((s) => (s.id === nextSnapshot.id ? nextSnapshot : s));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      persistStoreToServer(nextSnapshot);
      return updated;
    });
  };

  // Apply theme while strictly preserving the artist's existing products
  const handleApplyThemeKeepProducts = (theme: ThemePreset) => {
    handleUpdateActiveStore((prev) => ({
      ...prev,
      activeThemeId: theme.id,
      architecture: theme.architecture,
      palette: { ...theme.palette },
      typography: { ...theme.typography },
      shape: { ...theme.shape },
    }));
    showNotice(`تم تطبيق ثيم "${theme.nameAr}" مع الاحتفاظ بجميع منتجاتك كما هي`);
  };

  const handleImportSampleExhibits = (theme: ThemePreset) => {
    handleUpdateActiveStore((prev) => ({
      ...prev,
      activeThemeId: theme.id,
      architecture: theme.architecture,
      palette: { ...theme.palette },
      typography: { ...theme.typography },
      shape: { ...theme.shape },
      products: [
        ...prev.products,
        ...theme.sampleExhibits.map((ex, i) => ({
          ...ex,
          id: `${prev.id}-imp-${Date.now()}-${i}`,
        })),
      ],
    }));
    showNotice(`تم تطبيق ثيم "${theme.nameAr}" وإضافة معروضاته إلى متجرك`);
  };

  const handleApplyThemeAndResetExhibits = (theme: ThemePreset) => {
    handleUpdateActiveStore((prev) => ({
      ...prev,
      activeThemeId: theme.id,
      architecture: theme.architecture,
      palette: { ...theme.palette },
      typography: { ...theme.typography },
      shape: { ...theme.shape },
      sections: theme.defaultSections.map((s) => ({ ...s })),
      products: theme.sampleExhibits.map((ex, i) => ({
        ...ex,
        id: `${prev.id}-ex-${Date.now()}-${i}`,
      })),
    }));
    showNotice(`تم تطبيق ثيم "${theme.nameAr}" مع معروضاته النموذجية`);
  };

  const handleCreateStore = async (newStore: ArtisanStore) => {
    setStores((prev) => {
      const next = [newStore, ...prev];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    setActiveStoreId(newStore.id);
    setUndoStack([]);
    setRedoStack([]);
    setMode('studio');
    try {
      await fetch('/api/stores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStore),
      });
    } catch {
      // Saved locally
    }
    showNotice(`تم إنشاء متجر "${newStore.brandName}" بنجاح — يمكنك تخصيصه الآن`);
  };

  const handleAddToCart = (
    product: ProductItem,
    variant?: string,
    qty = 1,
    unitPrice?: number
  ) => {
    const resolvedPrice =
      unitPrice ?? getProductPricingForVariant(product, variant).price;
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.product.id === product.id && c.variant === variant);
      if (idx > -1) {
        return prev.map((c, i) =>
          i === idx ? { ...c, quantity: c.quantity + qty, unitPrice: resolvedPrice } : c
        );
      }
      return [...prev, { product, quantity: qty, variant, unitPrice: resolvedPrice }];
    });
    showNotice(`تمت إضافة "${product.title}" إلى السلة`);
  };

  const handleUpdateCartQty = (
    productId: string,
    variant: string | undefined,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.product.id === productId && c.variant === variant
            ? { ...c, quantity: c.quantity + delta }
            : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, variant: string | undefined) => {
    setCart((prev) =>
      prev.filter((c) => !(c.product.id === productId && c.variant === variant))
    );
  };

  const handleCheckoutSuccess = (order: OrderRecord) => {
    setCart([]);
    setActivePromoCode('');
    handleUpdateActiveStore((prev) => ({
      ...prev,
      orders: [order, ...(prev.orders || [])],
    }));
  };

  const handleToggleStoreFeatured = useCallback(
    (storeId: string) => {
      setStores((prev) => {
        const updated = prev.map((s) =>
          s.id === storeId ? { ...s, featuredInMarketplace: !s.featuredInMarketplace } : s
        );
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        const target = updated.find((s) => s.id === storeId);
        if (target) persistStoreToServer(target);
        return updated;
      });
    },
    [persistStoreToServer]
  );

  const handleSwitchStoreTheme = useCallback(
    (storeId: string, theme: ThemePreset) => {
      setStores((prev) => {
        const updated = prev.map((s) =>
          s.id === storeId
            ? {
                ...s,
                activeThemeId: theme.id,
                architecture: theme.architecture,
                palette: { ...theme.palette },
                typography: { ...theme.typography },
                shape: { ...theme.shape },
              }
            : s
        );
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        const target = updated.find((s) => s.id === storeId);
        if (target) persistStoreToServer(target);
        return updated;
      });
      showNotice(`تم تغيير ثيم المتجر إلى "${theme.nameAr}" مع الحفاظ على منتجاته`);
    },
    [persistStoreToServer, showNotice]
  );

  const cartQuantities = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of cart) {
      map[`${item.product.id}::${item.variant || ''}`] = item.quantity;
    }
    return map;
  }, [cart]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navItems: { id: AppWorkspaceMode; label: string }[] = [
    { id: 'studio', label: 'استوديو التصميم' },
    { id: 'storefront', label: 'المتجر المباشر' },
    { id: 'themes', label: 'معرض الثيمات' },
    { id: 'marketplace', label: 'سوق الحرفيين' },
  ];

  return (
    <div
      dir="rtl"
      className="min-h-dvh w-full max-w-full overflow-x-hidden flex flex-col bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 transition-colors duration-200"
    >
      {/* Global Platform 3-Zone Top Bar Contract (Zero overflow on Android/iOS) */}
      <header className="bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 sticky top-0 z-40">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen((o) => !o)}
              className="md:hidden p-2 -mr-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
              aria-label="فتح القائمة"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('studio');
                setMobileNavOpen(false);
              }}
              className="text-base sm:text-lg font-extrabold tracking-tight text-stone-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              حِرفة ستوديو
            </button>
          </div>

          {/* Zone 2: 4 Clean Single-Line Nav Links (Desktop & Tablet) */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((nav) => {
              const active = mode === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setMode(nav.id)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'border-stone-900 dark:border-amber-400 text-stone-900 dark:text-white font-bold'
                      : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  {nav.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setMode('marketplace');
                setRegisterModalOpen(true);
                setMobileNavOpen(false);
              }}
              className="px-3.5 sm:px-4 py-2 text-xs font-semibold bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-lg hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 min-h-[38px]"
            >
              متجر جديد
            </button>
          </div>
        </div>

        {/* Mobile Collapsible Navigation Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 px-4 py-3 space-y-2">
            {navItems.map((nav) => {
              const active = mode === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => {
                    setMode(nav.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full text-right px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                      : 'text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  {nav.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Secondary Workspace Context Bar: Active Store Switcher + Platform Day/Night Mode Switch */}
      <div className="bg-stone-100 dark:bg-stone-900/70 border-b border-stone-200 dark:border-stone-800 px-3 sm:px-6 py-2">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-stone-500 dark:text-stone-400 hidden sm:inline shrink-0">
              المتجر النشط:
            </span>
            <select
              value={activeStore.id}
              onChange={(e) => {
                setActiveStoreId(e.target.value);
                setUndoStack([]);
                setRedoStack([]);
                setCart([]);
                setActivePromoCode('');
              }}
              className="px-2.5 py-1.5 bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-md font-semibold text-stone-900 dark:text-stone-100 max-w-[220px] sm:max-w-xs truncate"
            >
              {stores.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.brandName} — {s.artistName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTourOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>جولة سريعة</span>
            </button>

            <button
              type="button"
              onClick={() => setGuideDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-100 font-medium hover:bg-stone-50 dark:hover:bg-stone-700 whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>دليل الاستخدام</span>
            </button>

            {mode === 'storefront' && activeStore.welcomePopup?.enabled && (
              <button
                type="button"
                onClick={() => setStoreWelcomeOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-emerald-600 text-white font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>العرض الترحيبي</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsDarkMode((d) => !d)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-100 font-medium hover:bg-stone-50 dark:hover:bg-stone-700 whitespace-nowrap shrink-0"
              title="التبديل بين الوضع النهاري والليلي"
            >
              {isDarkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>الوضع النهاري</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-stone-700" />
                  <span>الوضع الليلي</span>
                </>
              )}
            </button>

            {mode !== 'studio' && (
              <button
                type="button"
                onClick={() => setMode('studio')}
                className="text-stone-700 dark:text-amber-400 font-semibold hover:underline whitespace-nowrap shrink-0"
              >
                فتح الاستوديو ←
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Workspace Views */}
      <div className="flex-1 w-full max-w-full overflow-x-hidden">
        {mode === 'studio' && (
          <ArtistStudio
            store={activeStore}
            canUndo={undoStack.length > 0}
            canRedo={redoStack.length > 0}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onUpdateStore={handleUpdateActiveStore}
            onApplyThemeKeepProducts={handleApplyThemeKeepProducts}
            onImportSampleExhibits={handleImportSampleExhibits}
            onPreviewLiveStorefront={() => {
              setMode('storefront');
              if (activeStore.welcomePopup?.enabled) {
                setStoreWelcomeOpen(true);
              }
            }}
            onNavigateMode={(nextMode) => setMode(nextMode)}
            onStartTour={() => setTourOpen(true)}
            onShareStore={() =>
              setShareState({
                payload: buildStoreSharePayload(activeStore),
                palette: activeStore.palette,
                shape: activeStore.shape,
              })
            }
            onShareProduct={(prod) =>
              setShareState({
                payload: buildProductSharePayload(activeStore, prod),
                palette: activeStore.palette,
                shape: activeStore.shape,
              })
            }
            savingState={savingState}
          />
        )}

        {mode === 'storefront' && (
          <StorefrontRenderer
            store={activeStore}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onAddToCart={(p, v, price) => handleAddToCart(p, v, 1, price)}
            onUpdateCartQty={handleUpdateCartQty}
            cartQuantities={cartQuantities}
            onApplyPromoCode={(code) => {
              setActivePromoCode(code);
              setCartOpen(true);
              showNotice(`تم تفعيل كود الخصم ${code}`);
            }}
            onShareProduct={(prod) =>
              setShareState({
                payload: buildProductSharePayload(activeStore, prod),
                palette: activeStore.palette,
                shape: activeStore.shape,
              })
            }
            onShareStore={() =>
              setShareState({
                payload: buildStoreSharePayload(activeStore),
                palette: activeStore.palette,
                shape: activeStore.shape,
              })
            }
            cartCount={cartCount}
            onOpenCart={() => setCartOpen(true)}
          />
        )}

        {mode === 'themes' && (
          <ThemesGalleryView
            activeStore={activeStore}
            activeMarketplaceThemeId={marketplace.activeThemeId}
            onApplyThemeKeepProducts={handleApplyThemeKeepProducts}
            onApplyThemeAndResetExhibits={handleApplyThemeAndResetExhibits}
            onApplyThemeToMarketplace={(theme) => {
              handleApplyThemeToMarketplace(theme);
              setMode('marketplace');
            }}
          />
        )}

        {mode === 'marketplace' && (
          <MarketplaceDirectoryView
            marketplace={marketplace}
            onUpdateMarketplace={handleUpdateMarketplace}
            onApplyThemeToMarketplace={handleApplyThemeToMarketplace}
            stores={stores}
            activeStoreId={activeStore.id}
            onSelectStoreForVisit={(id) => {
              setActiveStoreId(id);
              setCart([]);
              setActivePromoCode('');
              setMode('storefront');
              const target = stores.find((s) => s.id === id);
              if (target?.welcomePopup?.enabled) setStoreWelcomeOpen(true);
            }}
            onSelectStoreForStudio={(id) => {
              setActiveStoreId(id);
              setUndoStack([]);
              setRedoStack([]);
              setMode('studio');
            }}
            onCreateStore={handleCreateStore}
            onToggleStoreFeatured={handleToggleStoreFeatured}
            onSwitchStoreTheme={handleSwitchStoreTheme}
            onAddProductFromMarketplace={(storeId, prod, variant, unitPrice) => {
              if (storeId !== activeStoreId) {
                setActiveStoreId(storeId);
              }
              handleAddToCart(prod, variant, 1, unitPrice);
            }}
            onSelectProductFromMarketplace={(storeId, prod) => {
              if (storeId !== activeStoreId) {
                setActiveStoreId(storeId);
              }
              setSelectedProduct(prod);
            }}
            onUpdateCartQty={handleUpdateCartQty}
            cartQuantities={cartQuantities}
            cartCount={cartCount}
            onOpenCart={() => setCartOpen(true)}
            onApplyPromoCode={(code) => {
              setActivePromoCode(code);
              setCartOpen(true);
              showNotice(`تم تفعيل كود الخصم ${code}`);
            }}
            onShareMarketplace={() => {
              const totalProds = stores.reduce(
                (acc, s) => acc + (s.products?.length || 0),
                0
              );
              setShareState({
                payload: buildMarketplaceSharePayload(
                  marketplace,
                  stores.length,
                  totalProds,
                  stores[0]?.products[0]?.images[0]
                ),
                palette: marketplace.palette,
                shape: marketplace.shape,
              });
            }}
            onShareStore={(st) =>
              setShareState({
                payload: buildStoreSharePayload(st),
                palette: st.palette,
                shape: st.shape,
              })
            }
            onShareProduct={(st, prod) =>
              setShareState({
                payload: buildProductSharePayload(st, prod),
                palette: st.palette,
                shape: st.shape,
              })
            }
            registerModalOpen={registerModalOpen}
            onSetRegisterModalOpen={setRegisterModalOpen}
          />
        )}
      </div>

      {/* Storefront Animated Welcome Offer Popup */}
      <WelcomeOfferModal
        open={mode === 'storefront' && storeWelcomeOpen}
        config={activeStore.welcomePopup || createDefaultWelcomePopup(activeStore.brandName)}
        storeOrMarketName={activeStore.brandName}
        palette={activeStore.palette}
        shape={activeStore.shape}
        onClose={() => setStoreWelcomeOpen(false)}
        onApplyPromoCode={(code) => {
          setActivePromoCode(code);
          setCartOpen(true);
          showNotice(`تم تفعيل كود العرض ${code}`);
        }}
      />

      {/* Interactive Quick Onboarding Tour */}
      <OnboardingTourModal
        open={tourOpen}
        onClose={() => {
          setTourOpen(false);
          try {
            localStorage.setItem(ONBOARDING_KEY, '1');
          } catch {
            // ignore
          }
        }}
        onNavigateMode={(nextMode) => setMode(nextMode)}
        onOpenGuideDrawer={() => setGuideDrawerOpen(true)}
      />

      {/* Global Slide-Out Sidebar User Guide Drawer */}
      {guideDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex justify-start"
          onClick={() => setGuideDrawerOpen(false)}
        >
          <aside
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border-l border-stone-200 dark:border-stone-800 shadow-2xl flex flex-col"
          >
            <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-600" />
                <h2 className="text-base font-bold">دليل استخدام المنصة</h2>
              </div>
              <button
                type="button"
                onClick={() => setGuideDrawerOpen(false)}
                className="p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              <PlatformGuidePanel
                onNavigateMode={(nextMode) => {
                  setMode(nextMode);
                  setGuideDrawerOpen(false);
                }}
                onStartTour={() => {
                  setGuideDrawerOpen(false);
                  setTourOpen(true);
                }}
              />
            </div>
          </aside>
        </div>
      )}

      {/* Storefront Product Quick-View & Checkout Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        store={activeStore}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onShareProduct={(prod, st) =>
          setShareState({
            payload: buildProductSharePayload(st, prod),
            palette: st.palette,
            shape: st.shape,
          })
        }
      />

      <ShareSheetModal
        payload={shareState?.payload || null}
        palette={shareState?.palette}
        shape={shareState?.shape}
        onClose={() => setShareState(null)}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        store={activeStore}
        cart={cart}
        activePromoCode={activePromoCode}
        onPromoCodeChange={setActivePromoCode}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckoutSuccess={handleCheckoutSuccess}
      />

      {/* Quiet Toast Feedback */}
      {notice && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-5 left-4 right-4 sm:left-5 sm:right-auto z-50 px-4 py-2.5 rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-medium shadow-lg border border-stone-700 dark:border-stone-300 text-center sm:text-right"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
