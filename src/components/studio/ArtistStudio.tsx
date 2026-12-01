import React, { useMemo, useState } from 'react';
import {
  Blocks,
  BookOpen,
  Check,
  ChevronDown,
  Download,
  Eye,
  Gift,
  Layers,
  LayoutGrid,
  Monitor,
  Moon,
  Package,
  Palette,
  PlayCircle,
  Plus,
  Receipt,
  Redo2,
  Search,
  Share2,
  Smartphone,
  Store,
  Sun,
  Tablet,
  Tag,
  Trash2,
  Truck,
  Type,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import {
  AppWorkspaceMode,
  ArtisanStore,
  CardStyle,
  ImageAspect,
  LayoutArchitecture,
  ProductItem,
  PromoOffer,
  PromoOfferType,
  SectionType,
  StoreSection,
  ThemePreset,
} from '../../types/platform';
import {
  ARCHITECTURE_INFO,
  FONT_OPTIONS,
  GENERATED_ASSETS,
  THEME_CATEGORIES,
  THEME_PRESETS,
  buildStorefrontModePalette,
} from '../../data/themes';
import { createDefaultWelcomePopup } from '../../data/seedStores';
import {
  getMergedWorkshops,
  upsertCustomTaxonomyEntry,
} from '../../data/craftTaxonomy';
import { DEFAULT_STORE_OFFERS } from '../../utils/promoCalculator';
import { PlatformGuidePanel } from '../shared/PlatformGuidePanel';
import { StorefrontRenderer } from '../storefront/StorefrontRenderer';
import { PickrColorControl } from './PickrColorControl';
import { ProductEditorModal } from './ProductEditorModal';

interface ArtistStudioProps {
  store: ArtisanStore;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onUpdateStore: (updater: (prev: ArtisanStore) => ArtisanStore) => void;
  onApplyThemeKeepProducts: (theme: ThemePreset) => void;
  onImportSampleExhibits: (theme: ThemePreset) => void;
  onPreviewLiveStorefront: () => void;
  onNavigateMode?: (mode: AppWorkspaceMode) => void;
  onStartTour?: () => void;
  onShareStore?: () => void;
  onShareProduct?: (product: ProductItem) => void;
  savingState: 'saved' | 'saving';
}

const BLOCK_PALETTE: {
  type: SectionType;
  label: string;
  desc: string;
  group: 'showcase' | 'commerce';
}[] = [
  {
    type: 'hero',
    label: 'واجهة رئيسية (Hero)',
    desc: 'عنوان بارز مع صورة أو فيديو وزر إجراء',
    group: 'showcase',
  },
  {
    type: 'media-reel',
    label: 'فيديو ومعرض تفاعلي',
    desc: 'يوتيوب / تيك توك / فيسبوك يعمل داخلياً',
    group: 'showcase',
  },
  {
    type: 'story',
    label: 'قصة الفنان والورشة',
    desc: 'تعريف بالحرفة والخامات وقصة الصانع',
    group: 'showcase',
  },
  {
    type: 'testimonials',
    label: 'شهادات المقتنين',
    desc: 'آراء العملاء وتقييماتهم الموثقة',
    group: 'showcase',
  },
  {
    type: 'bestsellers',
    label: 'الأكثر مبيعاً',
    desc: 'إبراز المنتجات الأعلى مبيعاً في المتجر',
    group: 'commerce',
  },
  {
    type: 'most-requested',
    label: 'الأكثر طلباً',
    desc: 'القطع التي يكثر طلبها وتخصيصها',
    group: 'commerce',
  },
  {
    type: 'offers',
    label: 'العروض والخصومات والأكواد',
    desc: 'أكواد الخصم والهدايا والقطع المخفضة',
    group: 'commerce',
  },
  {
    type: 'catalog',
    label: 'كتالوج المعروضات الكامل',
    desc: 'شبكة كاملة مع بحث وتصفية حسب الصنف',
    group: 'commerce',
  },
  {
    type: 'promo-banner',
    label: 'شريط دعوة مخصص',
    desc: 'لافتة مميزة للعروض أو الطلبات الخاصة',
    group: 'commerce',
  },
];

function createDefaultSectionByType(type: SectionType): StoreSection {
  const id = `sec-${type}-${Date.now()}`;
  switch (type) {
    case 'hero':
      return {
        id,
        type,
        visible: true,
        eyebrow: 'إصدار جديد',
        title: 'أعمال يدوية تصنع الفارق في مساحتك',
        subtitle: 'كل قطعة مصممة ومشغولة يدوياً بعناية فائقة لتدوم طويلاً.',
        ctaText: 'تصفح الأعمال',
        ctaLink: '#catalog',
        mediaUrl: GENERATED_ASSETS.heroAtelier,
      };
    case 'media-reel':
      return {
        id,
        type,
        visible: true,
        eyebrow: 'لقطات من الورشة',
        title: 'شاهد كواليس التشكيل اليدوي',
        subtitle: 'ضع رابط يوتيوب أو تيك توك أو فيسبوك وسيتم تكييف الشاشة تلقائياً.',
        mediaUrl: 'https://www.tiktok.com/@tiktok/video/7106594312292453675',
        mediaLink: '#catalog',
        mediaLinkLabel: 'تسوق المعروضات',
      };
    case 'bestsellers':
      return {
        id,
        type,
        visible: true,
        eyebrow: 'اختيارات المقتنين',
        title: 'الأكثر مبيعاً',
        subtitle: 'الأعمال الحرفية الأكثر اقتناءً من عملائنا.',
      };
    case 'most-requested':
      return {
        id,
        type,
        visible: true,
        eyebrow: 'الأعلى طلباً',
        title: 'الأكثر طلباً وتخصيصاً',
        subtitle: 'قطع يمكن تنفيذها بألوان ومقاسات حسب رغبتك.',
      };
    case 'offers':
      return {
        id,
        type,
        visible: true,
        eyebrow: 'لفترة محدودة',
        title: 'العروض والباقات الخاصة',
        subtitle: 'استفد من خصومات الموسم على القطع المختارة.',
      };
    case 'catalog':
      return {
        id,
        type,
        visible: true,
        eyebrow: 'المعرض الكامل',
        title: 'جميع المعروضات والأصناف',
        subtitle: 'تصفح كل منتجات المتجر المتاحة للشراء الفوري.',
      };
    case 'story':
      return {
        id,
        type,
        visible: true,
        eyebrow: 'حكاية الحرفة',
        title: 'من الفكرة إلى التحفة اليدوية',
        subtitle: 'نستخدم خامات طبيعية منتقاة ونعمل بأدوات تقليدية تحترم التفاصيل.',
        mediaUrl: GENERATED_ASSETS.heroAtelier,
      };
    case 'testimonials':
      return {
        id,
        type,
        visible: true,
        eyebrow: 'آراء العملاء',
        title: 'تجارب المقتنين',
        subtitle: '',
        customQuote: [
          {
            quote: 'جودة مذهلة واهتمام رائع بأدق التفاصيل، تجربة شراء متكاملة.',
            author: 'نادية حسن',
            role: 'عميلة مميزة',
          },
        ],
      };
    case 'promo-banner':
      return {
        id,
        type,
        visible: true,
        title: 'هل تبحث عن تصميم خاص أو هدية تذكارية مخصصة؟',
        subtitle: 'تواصل معنا لتنفيذ قطعة فريدة باسمك أو بألوان ديكور منزلك.',
        ctaText: 'اطلب تصميماً خاصاً',
        ctaLink: '#footer',
      };
  }
}

type MobileDrawerTab =
  | 'blocks'
  | 'themes'
  | 'products'
  | 'offers'
  | 'style'
  | 'section'
  | 'brand'
  | 'orders'
  | 'guide'
  | null;

type StyleAccordionKey = 'layout' | 'colors' | 'typography' | 'geometry';

export const ArtistStudio: React.FC<ArtistStudioProps> = ({
  store,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onUpdateStore,
  onApplyThemeKeepProducts,
  onImportSampleExhibits,
  onPreviewLiveStorefront,
  onNavigateMode,
  onStartTour,
  onShareStore,
  onShareProduct,
  savingState,
}) => {
  const [leftTab, setLeftTab] = useState<'blocks' | 'themes' | 'products' | 'offers'>('blocks');
  const [rightTab, setRightTab] = useState<'section' | 'style' | 'brand' | 'orders' | 'guide'>(
    'style'
  );
  const [openStyleGroup, setOpenStyleGroup] = useState<StyleAccordionKey>('layout');
  const [mobileSheet, setMobileSheet] = useState<MobileDrawerTab>(null);
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    store.sections[0]?.id || null
  );
  const [themeCatFilter, setThemeCatFilter] = useState('الكل');
  const [themeQuery, setThemeQuery] = useState('');
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [exportCopied, setExportCopied] = useState(false);

  // New Offer Form State
  const [newOfferCode, setNewOfferCode] = useState('');
  const [newOfferTitle, setNewOfferTitle] = useState('');
  const [newOfferType, setNewOfferType] = useState<PromoOfferType>('percent');
  const [newOfferValue, setNewOfferValue] = useState<number>(10);
  const [newOfferGiftCount, setNewOfferGiftCount] = useState<number>(1);
  const [newOfferMinOrder, setNewOfferMinOrder] = useState<number>(0);

  // Custom Workshops & Subcategories Manager State
  const [taxonomyManagerOpen, setTaxonomyManagerOpen] = useState(false);
  const [customWsName, setCustomWsName] = useState('');
  const [customWsSubName, setCustomWsSubName] = useState('');
  const [customWsItemName, setCustomWsItemName] = useState('');
  const [targetWorkshopForSub, setTargetWorkshopForSub] = useState('الحبال والنسيج اليدوي');
  const [customSubOnlyName, setCustomSubOnlyName] = useState('');
  const [customSubItemName, setCustomSubItemName] = useState('');

  const mergedWorkshops = useMemo(
    () => getMergedWorkshops(store.customWorkshops, store.products),
    [store.customWorkshops, store.products]
  );

  const selectedSection = useMemo(
    () => store.sections.find((s) => s.id === selectedSectionId) || null,
    [store.sections, selectedSectionId]
  );

  const filteredThemes = useMemo(() => {
    const q = themeQuery.trim().toLowerCase();
    return THEME_PRESETS.filter((t) => {
      const catMatch = themeCatFilter === 'الكل' || t.craftCategory === themeCatFilter;
      const qMatch =
        !q ||
        t.nameAr.toLowerCase().includes(q) ||
        t.nameEn.toLowerCase().includes(q) ||
        t.craftCategory.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [themeCatFilter, themeQuery]);

  const activeOffers = useMemo(
    () =>
      store.promoOffers && store.promoOffers.length > 0
        ? store.promoOffers
        : DEFAULT_STORE_OFFERS,
    [store.promoOffers]
  );

  const handleUpdateSection = (sectionId: string, patch: Partial<StoreSection>) => {
    onUpdateStore((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === sectionId ? { ...s, ...patch } : s)),
    }));
  };

  const handleDeleteSection = (sectionId: string) => {
    onUpdateStore((prev) => ({
      ...prev,
      sections: prev.sections.filter((s) => s.id !== sectionId),
    }));
    if (selectedSectionId === sectionId) setSelectedSectionId(null);
  };

  const handleDuplicateSection = (sectionId: string) => {
    onUpdateStore((prev) => {
      const idx = prev.sections.findIndex((s) => s.id === sectionId);
      if (idx === -1) return prev;
      const clone: StoreSection = {
        ...prev.sections[idx],
        id: `${prev.sections[idx].id}-copy-${Date.now()}`,
        title: `${prev.sections[idx].title} (نسخة)`,
      };
      const next = [...prev.sections];
      next.splice(idx + 1, 0, clone);
      return { ...prev, sections: next };
    });
  };

  const handleMoveSection = (fromIndex: number, toIndex: number) => {
    onUpdateStore((prev) => {
      const next = [...prev.sections];
      const [moved] = next.splice(fromIndex, 1);
      if (!moved) return prev;
      next.splice(toIndex, 0, moved);
      return { ...prev, sections: next };
    });
  };

  const handleDropNewBlock = (blockType: SectionType, targetIndex: number) => {
    const newSec = createDefaultSectionByType(blockType);
    onUpdateStore((prev) => {
      const next = [...prev.sections];
      next.splice(targetIndex, 0, newSec);
      return { ...prev, sections: next };
    });
    setSelectedSectionId(newSec.id);
    setRightTab('section');
    setMobileSheet(null);
  };

  const handleSaveProduct = (prod: ProductItem) => {
    onUpdateStore((prev) => {
      const exists = prev.products.some((p) => p.id === prod.id);
      return {
        ...prev,
        products: exists
          ? prev.products.map((p) => (p.id === prod.id ? prod : p))
          : [prod, ...prev.products],
      };
    });
  };

  const handleDeleteProduct = (productId: string) => {
    onUpdateStore((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
    }));
  };

  const handleUpsertCustomTaxonomy = (
    workshopName: string,
    subcategoryName?: string,
    itemTypeName?: string
  ) => {
    onUpdateStore((prev) => ({
      ...prev,
      customWorkshops: upsertCustomTaxonomyEntry(
        prev.customWorkshops,
        workshopName,
        subcategoryName,
        itemTypeName
      ),
    }));
  };

  const handleRemoveCustomWorkshop = (customWorkshopId: string) => {
    onUpdateStore((prev) => ({
      ...prev,
      customWorkshops: (prev.customWorkshops || []).filter((w) => w.id !== customWorkshopId),
    }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateStore((prev) => ({ ...prev, logoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSectionImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedSection) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleUpdateSection(selectedSection.id, { mediaUrl: reader.result as string });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadJson = () => {
    const payload = JSON.stringify(
      {
        schemaVersion: '1.0.0',
        exportedAt: new Date().toISOString(),
        store,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${store.slug}-theme-store.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportCopied(true);
    setTimeout(() => setExportCopied(false), 2000);
  };

  const fieldCls =
    'w-full px-3 py-2 text-xs border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100';

  const handleAddOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = newOfferCode.trim().toUpperCase().replace(/\s+/g, '');
    if (!cleanCode) return;

    const autoTitle =
      newOfferTitle.trim() ||
      (newOfferType === 'percent'
        ? `خصم ${newOfferValue}% على طلبك`
        : newOfferType === 'fixed'
        ? `خصم ${newOfferValue} ج.م`
        : newOfferType === 'free-shipping'
        ? 'شحن مجاني لجميع المحافظات'
        : `اشترِ ${newOfferValue} واحصل على ${newOfferGiftCount} هدية`);

    const autoDesc =
      newOfferType === 'percent'
        ? `خصم فوري بنسبة ${newOfferValue}% عند تطبيق الكود.`
        : newOfferType === 'fixed'
        ? `خصم مباشر بقيمة ${newOfferValue} ج.م${newOfferMinOrder > 0 ? ` للطلبات فوق ${newOfferMinOrder} ج.م` : ''}.`
        : newOfferType === 'free-shipping'
        ? 'شحن مجاني بالكامل بدون أي رسوم توصيل.'
        : `اختر ${newOfferValue} قطع واحصل على ${newOfferGiftCount} قطعة إضافية (الأقل سعراً) هدية مجاناً.`;

    const created: PromoOffer = {
      id: `off-${Date.now()}`,
      code: cleanCode,
      title: autoTitle,
      description: autoDesc,
      type: newOfferType,
      value: newOfferType === 'free-shipping' ? 0 : Math.max(1, newOfferValue),
      giftCount: newOfferType === 'buy-x-get-y' ? Math.max(1, newOfferGiftCount) : undefined,
      minOrderAmount: newOfferMinOrder > 0 ? newOfferMinOrder : undefined,
      active: true,
    };

    onUpdateStore((prev) => ({
      ...prev,
      promoOffers: [created, ...(prev.promoOffers || DEFAULT_STORE_OFFERS)],
    }));

    setNewOfferCode('');
    setNewOfferTitle('');
  };

  const handleToggleOffer = (offerId: string) => {
    onUpdateStore((prev) => {
      const current = prev.promoOffers || DEFAULT_STORE_OFFERS;
      return {
        ...prev,
        promoOffers: current.map((o) => (o.id === offerId ? { ...o, active: !o.active } : o)),
      };
    });
  };

  const handleDeleteOffer = (offerId: string) => {
    onUpdateStore((prev) => {
      const current = prev.promoOffers || DEFAULT_STORE_OFFERS;
      return {
        ...prev,
        promoOffers: current.filter((o) => o.id !== offerId),
      };
    });
  };

  const renderLeftPanelBody = (activePanel: 'blocks' | 'themes' | 'products' | 'offers') => {
    if (activePanel === 'blocks') {
      const showcaseBlocks = BLOCK_PALETTE.filter((b) => b.group === 'showcase');
      const commerceBlocks = BLOCK_PALETTE.filter((b) => b.group === 'commerce');

      const renderBlockGroup = (
        heading: string,
        items: typeof BLOCK_PALETTE
      ) => (
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-stone-500 dark:text-stone-400 px-1">
            {heading}
          </p>
          {items.map((blk) => (
            <div
              key={blk.type}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('application/x-new-block', blk.type);
                e.dataTransfer.effectAllowed = 'copy';
              }}
              className="p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/70 dark:bg-stone-800/60 hover:bg-white dark:hover:bg-stone-800 hover:border-stone-400 cursor-grab active:cursor-grabbing transition-colors flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-stone-900 dark:text-stone-100">{blk.label}</p>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 leading-snug">
                  {blk.desc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDropNewBlock(blk.type, store.sections.length)}
                className="p-2 rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90 shrink-0"
                title="إضافة القسم"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      );

      return (
        <div className="space-y-4">
          <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
            اسحب أي قسم إلى المعاينة لإفلاته في الموضع المطلوب، أو اضغط <strong>+</strong> لإضافته فوراً.
          </div>
          {renderBlockGroup('أقسام المتجر والمبيعات', commerceBlocks)}
          {renderBlockGroup('أقسام الواجهة والفيديو والقصة', showcaseBlocks)}
        </div>
      );
    }

    if (activePanel === 'themes') {
      return (
        <div className="space-y-3">
          <div className="p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800/70 text-[11px] text-stone-600 dark:text-stone-300 leading-relaxed">
            <strong>{THEME_PRESETS.length} ثيماً عالمياً</strong> — تبديل الثيم يغيّر التوزيعة والألوان مع حفظ منتجاتك كما هي.
          </div>

          <div className="space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={themeQuery}
                onChange={(e) => setThemeQuery(e.target.value)}
                placeholder="ابحث باسم الثيم أو الحرفة..."
                className={`${fieldCls} pr-8`}
              />
            </div>
            <select
              value={themeCatFilter}
              onChange={(e) => setThemeCatFilter(e.target.value)}
              className={fieldCls}
            >
              {THEME_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2.5">
            {filteredThemes.map((theme) => {
              const isActive = store.activeThemeId === theme.id;
              return (
                <div
                  key={theme.id}
                  className={`p-3 rounded-xl border transition-colors ${
                    isActive
                      ? 'border-stone-900 dark:border-amber-400 bg-stone-50 dark:bg-stone-800'
                      : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 hover:border-stone-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">
                      {theme.nameAr}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {[theme.palette.canvas, theme.palette.surfaceAlt, theme.palette.accent].map(
                        (hex, i) => (
                          <span
                            key={i}
                            className="w-3 h-3 rounded-full border border-black/15 dark:border-white/20"
                            style={{ backgroundColor: hex }}
                          />
                        )
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 mb-2">
                    {theme.craftCategory} · {ARCHITECTURE_INFO[theme.architecture].label}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onApplyThemeKeepProducts(theme);
                        setMobileSheet(null);
                      }}
                      className="flex-1 py-2 px-2 text-[11px] font-semibold rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90"
                    >
                      {isActive ? 'مُطبق حالياً' : 'تطبيق (مع إبقاء منتجاتي)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onImportSampleExhibits(theme);
                        setMobileSheet(null);
                      }}
                      className="py-2 px-2.5 text-[11px] font-medium rounded-lg border border-stone-300 dark:border-stone-600 hover:bg-stone-100 dark:hover:bg-stone-800"
                    >
                      + معروضاته
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (activePanel === 'offers') {
      const popup = store.welcomePopup || createDefaultWelcomePopup(store.brandName);
      const patchPopup = (patch: Partial<typeof popup>) => {
        onUpdateStore((prev) => ({
          ...prev,
          welcomePopup: {
            ...(prev.welcomePopup || createDefaultWelcomePopup(prev.brandName)),
            ...patch,
          },
        }));
      };

      return (
        <div className="space-y-4">
          {/* Optional Animated Welcome Offer Popup Settings */}
          <div className="p-3 rounded-xl border border-amber-300/80 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/20 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-stone-100">
                <Gift className="w-3.5 h-3.5 text-amber-600" />
                <span>النافذة الترحيبية المنبثقة (اختياري)</span>
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={popup.enabled}
                  onChange={(e) => patchPopup({ enabled: e.target.checked })}
                />
                <span>{popup.enabled ? 'مفعّلة' : 'معطّلة'}</span>
              </label>
            </div>
            <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-snug">
              تفتح للزائر تلقائياً عند دخول رابط المتجر لنسخ الكود والتسجيل السريع.
            </p>
            <input
              type="text"
              value={popup.headline}
              onChange={(e) => patchPopup({ headline: e.target.value })}
              placeholder="عنوان العرض الترحيبي"
              className={fieldCls}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                dir="ltr"
                value={popup.promoCode}
                onChange={(e) => patchPopup({ promoCode: e.target.value.toUpperCase() })}
                placeholder="HERFA15"
                className={`${fieldCls} font-mono uppercase`}
              />
              <select
                value={popup.ctaAction}
                onChange={(e) =>
                  patchPopup({
                    ctaAction: e.target.value as 'apply-code' | 'register-customer' | 'register-vendor',
                  })
                }
                className={fieldCls}
              >
                <option value="register-customer">تسجيل عميل + كود</option>
                <option value="apply-code">تطبيق الكود مباشرة</option>
              </select>
            </div>
            <input
              type="text"
              value={popup.ctaText}
              onChange={(e) => patchPopup({ ctaText: e.target.value })}
              placeholder="نص زر التسجيل (مثال: سجّل الآن)"
              className={fieldCls}
            />
          </div>

          {/* Shipping Controls */}
          <div className="p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/60 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-stone-100">
              <Truck className="w-3.5 h-3.5" />
              <span>إعدادات الشحن التلقائي</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] text-stone-600 dark:text-stone-400">
                  رسوم الشحن (ج.م)
                </label>
                <input
                  type="number"
                  min={0}
                  value={store.shippingFee ?? 65}
                  onChange={(e) =>
                    onUpdateStore((prev) => ({
                      ...prev,
                      shippingFee: Math.max(0, Number(e.target.value)),
                    }))
                  }
                  className={fieldCls}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-stone-600 dark:text-stone-400">
                  شحن مجاني فوق
                </label>
                <input
                  type="number"
                  min={0}
                  value={store.freeShippingThreshold ?? 2500}
                  onChange={(e) =>
                    onUpdateStore((prev) => ({
                      ...prev,
                      freeShippingThreshold: Math.max(0, Number(e.target.value)),
                    }))
                  }
                  className={fieldCls}
                />
              </div>
            </div>
          </div>

          {/* Add New Offer Form */}
          <form
            onSubmit={handleAddOffer}
            className="p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 space-y-2.5"
          >
            <p className="text-xs font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              <Gift className="w-3.5 h-3.5 text-amber-600" />
              <span>إنشاء عرض أو كود خصم جديد</span>
            </p>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                dir="ltr"
                value={newOfferCode}
                onChange={(e) => setNewOfferCode(e.target.value)}
                placeholder="مثال: EID20"
                className={`${fieldCls} uppercase font-mono`}
              />
              <select
                value={newOfferType}
                onChange={(e) => setNewOfferType(e.target.value as PromoOfferType)}
                className={fieldCls}
              >
                <option value="percent">خصم نسبة مئوية (%)</option>
                <option value="fixed">خصم مبلغ ثابت (ج.م)</option>
                <option value="free-shipping">شحن مجاني</option>
                <option value="buy-x-get-y">اشترِ قطع واحصل على هدية</option>
              </select>
            </div>

            <input
              type="text"
              value={newOfferTitle}
              onChange={(e) => setNewOfferTitle(e.target.value)}
              placeholder="عنوان العرض (اختياري — يُكتب تلقائياً)"
              className={fieldCls}
            />

            {newOfferType !== 'free-shipping' && (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] text-stone-500 dark:text-stone-400">
                    {newOfferType === 'percent'
                      ? 'النسبة (%)'
                      : newOfferType === 'fixed'
                      ? 'المبلغ (ج.م)'
                      : 'عدد القطع المشتراة'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newOfferValue}
                    onChange={(e) => setNewOfferValue(Number(e.target.value))}
                    className={fieldCls}
                  />
                </div>

                {newOfferType === 'buy-x-get-y' ? (
                  <div className="space-y-1">
                    <label className="text-[11px] text-stone-500 dark:text-stone-400">
                      عدد الهدايا المجانية
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={newOfferGiftCount}
                      onChange={(e) => setNewOfferGiftCount(Number(e.target.value))}
                      className={fieldCls}
                    />
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label className="text-[11px] text-stone-500 dark:text-stone-400">
                      حد أدنى للطلب
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={newOfferMinOrder}
                      onChange={(e) => setNewOfferMinOrder(Number(e.target.value))}
                      className={fieldCls}
                    />
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2 text-xs font-semibold bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-lg hover:opacity-90 flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة العرض للمتجر</span>
            </button>
          </form>

          {/* Existing Offers List */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-stone-500 dark:text-stone-400">
              العروض والأكواد الحالية ({activeOffers.length})
            </p>
            {activeOffers.map((off) => (
              <div
                key={off.id}
                className={`p-3 rounded-xl border space-y-1.5 ${
                  off.active
                    ? 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900'
                    : 'border-dashed border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900/40 opacity-65'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    dir="ltr"
                    className="px-2 py-0.5 text-[11px] font-mono font-bold rounded bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900"
                  >
                    {off.code}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleOffer(off.id)}
                      className={`px-2 py-0.5 text-[10px] font-semibold rounded border ${
                        off.active
                          ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
                          : 'border-stone-400 text-stone-500'
                      }`}
                    >
                      {off.active ? 'مفعّل' : 'موقوف'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteOffer(off.id)}
                      className="p-1 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded"
                      title="حذف العرض"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs font-bold text-stone-900 dark:text-stone-100">{off.title}</p>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug">
                  {off.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => {
              setIsNewProduct(true);
              setEditingProduct({
                id: `prod-${Date.now()}`,
                title: 'قطعة يدوية جديدة',
                subtitle: 'وصف مختصر للصنف',
                description: 'أضف تفاصيل الخامات وطريقة الصنع اليدوي هنا.',
                price: 950,
                currency: 'ج.م',
                category: 'خدادية (كوشن)',
                workshopStyle: mergedWorkshops[0]?.name || 'الحبال والنسيج اليدوي',
                craftSubcategory: mergedWorkshops[0]?.subcategories[0]?.name || 'مكرمية',
                itemType: mergedWorkshops[0]?.subcategories[0]?.itemTypes[0] || 'خدادية (كوشن)',
                badge: 'new',
                images: [GENERATED_ASSETS.wovenTextile],
                variants: ['45×45 سم', '60×60 سم'],
                variantOptions: [
                  { id: 'v1', label: '45×45 سم', price: 950 },
                  { id: 'v2', label: '60×60 سم', price: 1250 },
                ],
                stock: 5,
                ordersCount: 0,
              });
            }}
            className="w-full py-2.5 px-3 text-xs font-semibold bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-xl hover:opacity-90 flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة صنف / معروض جديد</span>
          </button>

          <button
            type="button"
            onClick={() => setTaxonomyManagerOpen((o) => !o)}
            className={`w-full py-2 px-3 text-xs font-semibold rounded-xl border flex items-center justify-center gap-1.5 transition-colors ${
              taxonomyManagerOpen
                ? 'bg-amber-500 text-stone-950 border-amber-500'
                : 'bg-amber-50/70 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800 hover:bg-amber-100/70'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>إضافة ورشة أو تصنيف فرعي ({mergedWorkshops.length})</span>
          </button>
        </div>

        {taxonomyManagerOpen && (
          <div className="p-3 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/20 space-y-3">
            {/* Add New Workshop */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-stone-900 dark:text-stone-100">
                1. إضافة ورشة جديدة كاملة
              </p>
              <input
                type="text"
                value={customWsName}
                onChange={(e) => setCustomWsName(e.target.value)}
                placeholder="اسم الورشة الجديدة (مثال: فن الأباجور اليدوي)"
                className={fieldCls}
              />
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={customWsSubName}
                  onChange={(e) => setCustomWsSubName(e.target.value)}
                  placeholder="تصنيف فرعي (اختياري)"
                  className={fieldCls}
                />
                <input
                  type="text"
                  value={customWsItemName}
                  onChange={(e) => setCustomWsItemName(e.target.value)}
                  placeholder="نوع قطعة (اختياري)"
                  className={fieldCls}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!customWsName.trim()) return;
                  handleUpsertCustomTaxonomy(
                    customWsName,
                    customWsSubName || undefined,
                    customWsItemName || undefined
                  );
                  setTargetWorkshopForSub(customWsName.trim());
                  setCustomWsName('');
                  setCustomWsSubName('');
                  setCustomWsItemName('');
                }}
                className="w-full py-1.5 text-[11px] font-bold rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90"
              >
                + حفظ وإضافة الورشة
              </button>
            </div>

            <div className="border-t border-amber-200/80 dark:border-amber-800/60 pt-2.5 space-y-1.5">
              <p className="text-[11px] font-bold text-stone-900 dark:text-stone-100">
                2. إضافة تصنيف فرعي تحت أي ورشة
              </p>
              <select
                value={targetWorkshopForSub}
                onChange={(e) => setTargetWorkshopForSub(e.target.value)}
                className={fieldCls}
              >
                {mergedWorkshops.map((w) => (
                  <option key={w.id} value={w.name}>
                    {w.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={customSubOnlyName}
                  onChange={(e) => setCustomSubOnlyName(e.target.value)}
                  placeholder="اسم التصنيف الفرعي..."
                  className={fieldCls}
                />
                <input
                  type="text"
                  value={customSubItemName}
                  onChange={(e) => setCustomSubItemName(e.target.value)}
                  placeholder="نوع المنتج (اختياري)"
                  className={fieldCls}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!customSubOnlyName.trim()) return;
                  handleUpsertCustomTaxonomy(
                    targetWorkshopForSub,
                    customSubOnlyName,
                    customSubItemName || undefined
                  );
                  setCustomSubOnlyName('');
                  setCustomSubItemName('');
                }}
                className="w-full py-1.5 text-[11px] font-bold rounded-lg border border-stone-900 dark:border-stone-200 text-stone-900 dark:text-stone-100 hover:bg-stone-900 hover:text-white dark:hover:bg-stone-100 dark:hover:text-stone-900 transition-colors"
              >
                + إضافة التصنيف الفرعي
              </button>
            </div>

            {(store.customWorkshops || []).length > 0 && (
              <div className="border-t border-amber-200/80 dark:border-amber-800/60 pt-2 space-y-1">
                <p className="text-[10px] font-semibold text-stone-600 dark:text-stone-400">
                  إضافاتك المخصصة:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(store.customWorkshops || []).map((cw) => (
                    <span
                      key={cw.id}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-md bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700"
                    >
                      <span>
                        {cw.name}
                        {cw.subcategories.length > 0 ? ` (${cw.subcategories.length})` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomWorkshop(cw.id)}
                        className="text-red-500 hover:text-red-700"
                        title="حذف"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="space-y-2">
          {store.products.map((p) => (
            <div
              key={p.id}
              onClick={() => {
                setIsNewProduct(false);
                setEditingProduct(p);
              }}
              className="p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 hover:border-stone-400 cursor-pointer flex items-center gap-2.5 bg-white dark:bg-stone-800"
            >
              <img
                src={p.images[0]}
                alt={p.title}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-lg object-cover shrink-0 border border-stone-200 dark:border-stone-700"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">
                  {p.title}
                </p>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 tabular-nums truncate">
                  {p.price.toLocaleString('ar-EG')} {p.currency} · {p.itemType || p.category}
                </p>
              </div>
              {onShareProduct && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onShareProduct(p);
                  }}
                  className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 shrink-0"
                  title="مشاركة رابط الصنف"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderAccordionHeader = (
    key: StyleAccordionKey,
    stepNum: string,
    title: string,
    subtitle: string
  ) => {
    const isOpen = openStyleGroup === key;
    return (
      <button
        type="button"
        onClick={() => setOpenStyleGroup(isOpen ? key : key)}
        className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-right bg-stone-50 dark:bg-stone-800/70 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
      >
        <div className="min-w-0">
          <p className="text-xs font-bold text-stone-900 dark:text-stone-100">
            <span className="inline-block ml-1.5 text-[10px] font-mono px-1.5 py-0.5 rounded bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900">
              {stepNum}
            </span>
            {title}
          </p>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate mt-0.5">
            {subtitle}
          </p>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-stone-500 shrink-0 transition-transform ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>
    );
  };

  const renderRightPanelBody = (
    activePanel: 'section' | 'style' | 'brand' | 'orders' | 'guide'
  ) => {
    if (activePanel === 'guide') {
      return <PlatformGuidePanel onNavigateMode={onNavigateMode} onStartTour={onStartTour} />;
    }

    if (activePanel === 'style') {
      return (
        <div className="space-y-3">
          {/* 1. Layout & Light/Dark */}
          <div className="rounded-xl border border-stone-200 dark:border-stone-700 overflow-hidden">
            {renderAccordionHeader(
              'layout',
              '1',
              'التوزيعة والمظهر العام',
              ARCHITECTURE_INFO[store.architecture].label
            )}
            {openStyleGroup === 'layout' && (
              <div className="p-3 space-y-3 bg-white dark:bg-stone-900">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateStore((prev) => ({
                        ...prev,
                        palette: buildStorefrontModePalette(prev.palette, 'light'),
                      }))
                    }
                    className="py-2 px-2 text-xs font-semibold rounded-lg border border-stone-300 dark:border-stone-600 bg-white text-stone-900 inline-flex items-center justify-center gap-1.5"
                  >
                    <Sun className="w-3.5 h-3.5 text-amber-600" />
                    <span>نهاري</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateStore((prev) => ({
                        ...prev,
                        palette: buildStorefrontModePalette(prev.palette, 'dark'),
                      }))
                    }
                    className="py-2 px-2 text-xs font-semibold rounded-lg border border-stone-700 bg-stone-950 text-stone-100 inline-flex items-center justify-center gap-1.5"
                  >
                    <Moon className="w-3.5 h-3.5 text-amber-400" />
                    <span>ليلي</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-stone-700 dark:text-stone-300 block">
                    هندسة وتوزيعة المتجر (10 أنماط)
                  </label>
                  <select
                    value={store.architecture}
                    onChange={(e) =>
                      onUpdateStore((prev) => ({
                        ...prev,
                        architecture: e.target.value as LayoutArchitecture,
                      }))
                    }
                    className={fieldCls}
                  >
                    {(Object.keys(ARCHITECTURE_INFO) as LayoutArchitecture[]).map((arch) => (
                      <option key={arch} value={arch}>
                        {ARCHITECTURE_INFO[arch].label}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
                    {ARCHITECTURE_INFO[store.architecture].summary}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 2. Colors */}
          <div className="rounded-xl border border-stone-200 dark:border-stone-700 overflow-hidden">
            {renderAccordionHeader(
              'colors',
              '2',
              'استوديو الألوان التفاعلي (Pickr)',
              'تخصيص الخلفية والبطاقات والأزرار والنصوص'
            )}
            {openStyleGroup === 'colors' && (
              <div className="p-3 space-y-1 bg-white dark:bg-stone-900">
                <PickrColorControl
                  label="خلفية المتجر (Canvas)"
                  value={store.palette.canvas}
                  onChange={(hex) =>
                    onUpdateStore((prev) => ({
                      ...prev,
                      palette: { ...prev.palette, canvas: hex },
                    }))
                  }
                />
                <PickrColorControl
                  label="سطح البطاقات (Surface)"
                  value={store.palette.surface}
                  onChange={(hex) =>
                    onUpdateStore((prev) => ({
                      ...prev,
                      palette: { ...prev.palette, surface: hex },
                    }))
                  }
                />
                <PickrColorControl
                  label="الأقسام البديلة (Surface Alt)"
                  value={store.palette.surfaceAlt}
                  onChange={(hex) =>
                    onUpdateStore((prev) => ({
                      ...prev,
                      palette: { ...prev.palette, surfaceAlt: hex },
                    }))
                  }
                />
                <PickrColorControl
                  label="اللون المميز والأزرار (Accent)"
                  value={store.palette.accent}
                  onChange={(hex) =>
                    onUpdateStore((prev) => ({
                      ...prev,
                      palette: { ...prev.palette, accent: hex },
                    }))
                  }
                />
                <PickrColorControl
                  label="نص الأزرار (Accent Text)"
                  value={store.palette.accentText}
                  onChange={(hex) =>
                    onUpdateStore((prev) => ({
                      ...prev,
                      palette: { ...prev.palette, accentText: hex },
                    }))
                  }
                />
                <PickrColorControl
                  label="النص الأساسي"
                  value={store.palette.text}
                  onChange={(hex) =>
                    onUpdateStore((prev) => ({
                      ...prev,
                      palette: { ...prev.palette, text: hex },
                    }))
                  }
                />
                <PickrColorControl
                  label="النص الثانوي"
                  value={store.palette.mutedText}
                  onChange={(hex) =>
                    onUpdateStore((prev) => ({
                      ...prev,
                      palette: { ...prev.palette, mutedText: hex },
                    }))
                  }
                />
                <PickrColorControl
                  label="الحدود والفواصل"
                  value={store.palette.border}
                  onChange={(hex) =>
                    onUpdateStore((prev) => ({
                      ...prev,
                      palette: { ...prev.palette, border: hex },
                    }))
                  }
                />
              </div>
            )}
          </div>

          {/* 3. Typography */}
          <div className="rounded-xl border border-stone-200 dark:border-stone-700 overflow-hidden">
            {renderAccordionHeader(
              'typography',
              '3',
              'الخطوط والطباعة',
              `${store.typography.displayFont} + ${store.typography.bodyFont}`
            )}
            {openStyleGroup === 'typography' && (
              <div className="p-3 space-y-3 bg-white dark:bg-stone-900">
                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-stone-600 dark:text-stone-400">
                    خط العناوين
                  </label>
                  <select
                    value={store.typography.displayFont}
                    onChange={(e) =>
                      onUpdateStore((prev) => ({
                        ...prev,
                        typography: { ...prev.typography, displayFont: e.target.value },
                      }))
                    }
                    className={fieldCls}
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-medium text-stone-600 dark:text-stone-400">
                    خط النصوص والوصف
                  </label>
                  <select
                    value={store.typography.bodyFont}
                    onChange={(e) =>
                      onUpdateStore((prev) => ({
                        ...prev,
                        typography: { ...prev.typography, bodyFont: e.target.value },
                      }))
                    }
                    className={fieldCls}
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-stone-600 dark:text-stone-400">حجم الخط العام</span>
                    <span className="tabular-nums font-mono">
                      {Math.round(store.typography.baseScale * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.9}
                    max={1.15}
                    step={0.02}
                    value={store.typography.baseScale}
                    onChange={(e) =>
                      onUpdateStore((prev) => ({
                        ...prev,
                        typography: { ...prev.typography, baseScale: Number(e.target.value) },
                      }))
                    }
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 4. Card Geometry */}
          <div className="rounded-xl border border-stone-200 dark:border-stone-700 overflow-hidden">
            {renderAccordionHeader(
              'geometry',
              '4',
              'أشكال البطاقات والحواف',
              `${store.shape.cardStyle} · ${store.shape.imageAspect}`
            )}
            {openStyleGroup === 'geometry' && (
              <div className="p-3 space-y-3 bg-white dark:bg-stone-900">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-stone-600 dark:text-stone-400">استدارة البطاقات</span>
                    <span className="tabular-nums font-mono">{store.shape.cardRadius}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={24}
                    value={store.shape.cardRadius}
                    onChange={(e) =>
                      onUpdateStore((prev) => ({
                        ...prev,
                        shape: { ...prev.shape, cardRadius: Number(e.target.value) },
                      }))
                    }
                    className="w-full"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-stone-600 dark:text-stone-400">استدارة الأزرار</span>
                    <span className="tabular-nums font-mono">{store.shape.buttonRadius}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={24}
                    value={store.shape.buttonRadius}
                    onChange={(e) =>
                      onUpdateStore((prev) => ({
                        ...prev,
                        shape: { ...prev.shape, buttonRadius: Number(e.target.value) },
                      }))
                    }
                    className="w-full"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] text-stone-600 dark:text-stone-400">نمط البطاقة</label>
                    <select
                      value={store.shape.cardStyle}
                      onChange={(e) =>
                        onUpdateStore((prev) => ({
                          ...prev,
                          shape: { ...prev.shape, cardStyle: e.target.value as CardStyle },
                        }))
                      }
                      className={fieldCls}
                    >
                      <option value="hairline">حدود دقيقة</option>
                      <option value="elevated">ظل ناعم</option>
                      <option value="editorial">تحريري شفاف</option>
                      <option value="flat">مسطح</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] text-stone-600 dark:text-stone-400">نسبة الصور</label>
                    <select
                      value={store.shape.imageAspect}
                      onChange={(e) =>
                        onUpdateStore((prev) => ({
                          ...prev,
                          shape: { ...prev.shape, imageAspect: e.target.value as ImageAspect },
                        }))
                      }
                      className={fieldCls}
                    >
                      <option value="4:3">4:3 قياسي</option>
                      <option value="1:1">1:1 مربع</option>
                      <option value="3:4">3:4 طولي</option>
                      <option value="16:9">16:9 عريض</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (activePanel === 'section') {
      if (!selectedSection) {
        return (
          <p className="text-xs text-stone-500 dark:text-stone-400 py-8 text-center">
            انقر على أي قسم في المعاينة لتعديل نصوصه وصوره وروابطه.
          </p>
        );
      }
      return (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-stone-700">
            <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
              تعديل القسم المحدد
            </span>
            <span className="text-[11px] text-stone-500 dark:text-stone-400">
              {selectedSection.type}
            </span>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
              عنوان تمهيدي صغير
            </label>
            <input
              type="text"
              value={selectedSection.eyebrow || ''}
              onChange={(e) =>
                handleUpdateSection(selectedSection.id, { eyebrow: e.target.value })
              }
              className={fieldCls}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
              العنوان الرئيسي
            </label>
            <input
              type="text"
              value={selectedSection.title}
              onChange={(e) =>
                handleUpdateSection(selectedSection.id, { title: e.target.value })
              }
              className={fieldCls}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
              النص الوصفي
            </label>
            <textarea
              rows={3}
              value={selectedSection.subtitle}
              onChange={(e) =>
                handleUpdateSection(selectedSection.id, { subtitle: e.target.value })
              }
              className={fieldCls}
            />
          </div>

          {(selectedSection.type === 'hero' ||
            selectedSection.type === 'promo-banner' ||
            selectedSection.type === 'story') && (
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  نص الزر
                </label>
                <input
                  type="text"
                  value={selectedSection.ctaText || ''}
                  onChange={(e) =>
                    handleUpdateSection(selectedSection.id, { ctaText: e.target.value })
                  }
                  className={fieldCls}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  رابط الزر
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={selectedSection.ctaLink || ''}
                  onChange={(e) =>
                    handleUpdateSection(selectedSection.id, { ctaLink: e.target.value })
                  }
                  className={fieldCls}
                />
              </div>
            </div>
          )}

          {(selectedSection.type === 'hero' ||
            selectedSection.type === 'media-reel' ||
            selectedSection.type === 'story') && (
            <div className="space-y-3 pt-2 border-t border-stone-200 dark:border-stone-700">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  صورة أو رابط فيديو
                </label>
                <label className="inline-flex items-center gap-1 px-2 py-1 text-[11px] bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 rounded cursor-pointer">
                  <Upload className="w-3 h-3" />
                  <span>رفع صورة</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSectionImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <input
                type="url"
                dir="ltr"
                value={selectedSection.mediaUrl || ''}
                onChange={(e) =>
                  handleUpdateSection(selectedSection.id, { mediaUrl: e.target.value })
                }
                placeholder="رابط صورة أو يوتيوب / شورتس / تيك توك / فيسبوك"
                className={fieldCls}
              />

              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1">
                  <PlayCircle className="w-3.5 h-3.5" />
                  <span>رابط الفيديو التفاعلي المنسدل داخلياً</span>
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={selectedSection.mediaLink || ''}
                  onChange={(e) =>
                    handleUpdateSection(selectedSection.id, { mediaLink: e.target.value })
                  }
                  placeholder="https://youtube.com/... أو https://tiktok.com/..."
                  className={fieldCls}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  عنوان زر القائمة المنسدلة
                </label>
                <input
                  type="text"
                  value={selectedSection.mediaLinkLabel || ''}
                  onChange={(e) =>
                    handleUpdateSection(selectedSection.id, { mediaLinkLabel: e.target.value })
                  }
                  placeholder="مثال: شاهد كواليس الورشة"
                  className={fieldCls}
                />
              </div>
            </div>
          )}
        </div>
      );
    }

    if (activePanel === 'brand') {
      return (
        <div className="space-y-3.5">
          <p className="text-xs font-bold text-stone-900 dark:text-stone-100 pb-2 border-b border-stone-200 dark:border-stone-700">
            هوية المتجر والشعار (البراند)
          </p>

          <div className="flex items-center gap-3">
            {store.logoUrl ? (
              <img
                src={store.logoUrl}
                alt={store.brandName}
                className="w-12 h-12 rounded-lg object-cover border border-stone-200 dark:border-stone-700"
              />
            ) : (
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center font-bold text-sm shrink-0"
                style={{
                  backgroundColor: store.palette.accent,
                  color: store.palette.accentText,
                }}
              >
                {store.logoInitials}
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-lg cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>رفع شعار (Logo)</span>
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
              {store.logoUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateStore((prev) => ({ ...prev, logoUrl: undefined }))}
                  className="text-[11px] text-red-600 dark:text-red-400 text-right hover:underline"
                >
                  إزالة الشعار المرفوع
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
              اسم المتجر (البراند)
            </label>
            <input
              type="text"
              value={store.brandName}
              onChange={(e) => onUpdateStore((prev) => ({ ...prev, brandName: e.target.value }))}
              className={fieldCls}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                اسم الفنان
              </label>
              <input
                type="text"
                value={store.artistName}
                onChange={(e) =>
                  onUpdateStore((prev) => ({ ...prev, artistName: e.target.value }))
                }
                className={fieldCls}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                أحرف الشعار
              </label>
              <input
                type="text"
                maxLength={3}
                value={store.logoInitials}
                onChange={(e) =>
                  onUpdateStore((prev) => ({ ...prev, logoInitials: e.target.value }))
                }
                className={fieldCls}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
              التخصص الحرفي
            </label>
            <input
              type="text"
              value={store.specialty}
              onChange={(e) => onUpdateStore((prev) => ({ ...prev, specialty: e.target.value }))}
              className={fieldCls}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
              المدينة / الورشة
            </label>
            <input
              type="text"
              value={store.location}
              onChange={(e) => onUpdateStore((prev) => ({ ...prev, location: e.target.value }))}
              className={fieldCls}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
              نبذة عن المتجر
            </label>
            <textarea
              rows={3}
              value={store.bio}
              onChange={(e) => onUpdateStore((prev) => ({ ...prev, bio: e.target.value }))}
              className={fieldCls}
            />
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <p className="text-xs font-bold text-stone-900 dark:text-stone-100 pb-2 border-b border-stone-200 dark:border-stone-700">
          طلبات المتجر ({store.orders?.length || 0})
        </p>
        {!store.orders || store.orders.length === 0 ? (
          <p className="text-xs text-stone-500 dark:text-stone-400 py-6 text-center leading-relaxed">
            لم يتم استلام طلبات شراء لهذا المتجر بعد. يمكنك تجربة الشراء من وضع المتجر المباشر.
          </p>
        ) : (
          <div className="space-y-2.5">
            {store.orders.map((ord) => (
              <div
                key={ord.id}
                className="p-3 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 space-y-1.5 text-xs"
              >
                <div className="flex justify-between font-bold">
                  <span className="tabular-nums">{ord.orderNumber}</span>
                  <span className="tabular-nums text-emerald-600 dark:text-emerald-400">
                    {ord.total.toLocaleString('ar-EG')} {ord.currency}
                  </span>
                </div>
                <p className="text-stone-700 dark:text-stone-300">
                  {ord.customerName} · {ord.customerPhone}
                </p>
                <p className="text-[11px] text-stone-500 dark:text-stone-400">
                  {ord.customerAddress}
                </p>
                <p className="text-[11px] text-stone-600 dark:text-stone-300">
                  {ord.items.map((i) => `${i.title} (${i.quantity})`).join('، ')}
                </p>
                {(ord.appliedPromoCode || ord.freeGiftNote) && (
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400 flex flex-wrap items-center gap-2 pt-1">
                    {ord.appliedPromoCode && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 font-mono font-bold">
                        كود: {ord.appliedPromoCode}
                      </span>
                    )}
                    {ord.freeGiftNote && <span>{ord.freeGiftNote}</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      dir="rtl"
      className="flex flex-col min-h-[calc(100dvh-57px)] lg:h-[calc(100dvh-57px)] w-full max-w-full overflow-x-hidden bg-stone-100 dark:bg-stone-950 text-stone-900 dark:text-stone-100"
    >
      {/* Studio Sub-Toolbar (Responsive wrap, zero horizontal overflow) */}
      <div className="bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-bold text-stone-800 dark:text-stone-100 truncate max-w-[160px] sm:max-w-none">
            {store.brandName}
          </span>
          <span className="text-xs text-stone-400 hidden sm:inline">·</span>
          <span className="text-xs text-stone-600 dark:text-stone-400 hidden sm:inline truncate">
            {THEME_PRESETS.find((t) => t.id === store.activeThemeId)?.nameAr || store.activeThemeId}
          </span>
          <span className="text-xs text-stone-400">·</span>
          <span className="text-[11px] text-stone-500 dark:text-stone-400 whitespace-nowrap">
            {savingState === 'saving' ? 'جاري الحفظ...' : 'محفوظ'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Undo / Redo */}
          <div className="flex items-center bg-stone-100 dark:bg-stone-800 p-0.5 rounded-lg border border-stone-200 dark:border-stone-700">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="p-1.5 rounded hover:bg-white dark:hover:bg-stone-700 disabled:opacity-35"
              title="تراجع"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              className="p-1.5 rounded hover:bg-white dark:hover:bg-stone-700 disabled:opacity-35"
              title="إعادة"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Viewport Switcher (Desktop only when enough space, or all sizes) */}
          <div className="hidden md:flex items-center bg-stone-100 dark:bg-stone-800 p-0.5 rounded-lg border border-stone-200 dark:border-stone-700">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`p-1.5 rounded transition-colors ${
                viewport === 'desktop'
                  ? 'bg-white dark:bg-stone-700 shadow-sm text-stone-900 dark:text-white'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
              title="شاشة سطح المكتب"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('tablet')}
              className={`p-1.5 rounded transition-colors ${
                viewport === 'tablet'
                  ? 'bg-white dark:bg-stone-700 shadow-sm text-stone-900 dark:text-white'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
              title="تابلت"
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`p-1.5 rounded transition-colors ${
                viewport === 'mobile'
                  ? 'bg-white dark:bg-stone-700 shadow-sm text-stone-900 dark:text-white'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
              title="موبايل"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-700 rounded-lg whitespace-nowrap shrink-0"
          >
            {exportCopied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>{exportCopied ? 'تم التصدير' : 'تصدير JSON'}</span>
          </button>

          {onShareStore && (
            <button
              type="button"
              onClick={onShareStore}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-700 rounded-lg whitespace-nowrap shrink-0"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">مشاركة رابط المتجر</span>
            </button>
          )}

          <button
            type="button"
            onClick={onPreviewLiveStorefront}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90 rounded-lg whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>معاينة المتجر</span>
          </button>
        </div>
      </div>

      {/* Main Studio Body: 3-column on lg+ Desktop, full-width bounded Canvas on Mobile/Tablet */}
      <div className="flex-1 flex min-w-0 overflow-hidden pb-16 lg:pb-0">
        {/* Desktop Right-in-RTL Sidebar (4 crisp tabs: Blocks, 63 Themes, Products, Offers) */}
        <aside className="hidden lg:flex w-80 bg-white dark:bg-stone-900 border-l border-stone-200 dark:border-stone-800 flex-col shrink-0">
          <div className="grid grid-cols-4 border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 p-1 gap-1">
            <button
              type="button"
              onClick={() => setLeftTab('blocks')}
              className={`py-2 px-1 text-[11px] font-semibold rounded-md flex items-center justify-center gap-1 whitespace-nowrap ${
                leftTab === 'blocks'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              <Blocks className="w-3.5 h-3.5" />
              <span>الأقسام</span>
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('themes')}
              className={`py-2 px-1 text-[11px] font-semibold rounded-md flex items-center justify-center gap-1 whitespace-nowrap ${
                leftTab === 'themes'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>الثيمات</span>
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('products')}
              className={`py-2 px-1 text-[11px] font-semibold rounded-md flex items-center justify-center gap-1 whitespace-nowrap ${
                leftTab === 'products'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>الأصناف</span>
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('offers')}
              className={`py-2 px-1 text-[11px] font-semibold rounded-md flex items-center justify-center gap-1 whitespace-nowrap ${
                leftTab === 'offers'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>العروض</span>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto studio-scroll p-3">
            {renderLeftPanelBody(leftTab)}
          </div>
        </aside>

        {/* Center Live Interactive Drag-and-Drop Canvas */}
        <div className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden studio-scroll bg-stone-200/70 dark:bg-stone-950 p-2 sm:p-5 flex justify-center">
          <div
            className={`transition-all duration-300 shadow-2xl border border-stone-300 dark:border-stone-800 overflow-hidden bg-white h-fit min-h-full max-w-full ${
              viewport === 'mobile'
                ? 'w-full max-w-[390px] rounded-2xl'
                : viewport === 'tablet'
                ? 'w-full max-w-[768px] rounded-xl'
                : 'w-full rounded-lg'
            }`}
          >
            <StorefrontRenderer
              store={store}
              editMode
              selectedSectionId={selectedSectionId}
              onSelectSection={(id) => {
                setSelectedSectionId(id);
                setRightTab('section');
              }}
              onUpdateSection={handleUpdateSection}
              onDeleteSection={handleDeleteSection}
              onDuplicateSection={handleDuplicateSection}
              onMoveSection={handleMoveSection}
              onDropNewBlock={handleDropNewBlock}
              onEditProduct={(prod) => {
                setIsNewProduct(false);
                setEditingProduct(prod);
              }}
              previewViewport={viewport}
            />
          </div>
        </div>

        {/* Desktop Left-in-RTL Inspector */}
        <aside className="hidden lg:flex w-72 xl:w-80 bg-white dark:bg-stone-900 border-r border-stone-200 dark:border-stone-800 flex-col shrink-0">
          <div className="grid grid-cols-5 border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 p-1 gap-0.5">
            <button
              type="button"
              onClick={() => setRightTab('style')}
              className={`py-2 px-1 text-[10px] font-semibold rounded-md flex flex-col items-center justify-center gap-0.5 ${
                rightTab === 'style'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>التصميم</span>
            </button>
            <button
              type="button"
              onClick={() => setRightTab('section')}
              className={`py-2 px-1 text-[10px] font-semibold rounded-md flex flex-col items-center justify-center gap-0.5 ${
                rightTab === 'section'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>القسم</span>
            </button>
            <button
              type="button"
              onClick={() => setRightTab('brand')}
              className={`py-2 px-1 text-[10px] font-semibold rounded-md flex flex-col items-center justify-center gap-0.5 ${
                rightTab === 'brand'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>البراند</span>
            </button>
            <button
              type="button"
              onClick={() => setRightTab('orders')}
              className={`py-2 px-1 text-[10px] font-semibold rounded-md flex flex-col items-center justify-center gap-0.5 ${
                rightTab === 'orders'
                  ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-white shadow-sm'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>الطلبات</span>
            </button>
            <button
              type="button"
              onClick={() => setRightTab('guide')}
              className={`py-2 px-1 text-[10px] font-semibold rounded-md flex flex-col items-center justify-center gap-0.5 ${
                rightTab === 'guide'
                  ? 'bg-amber-500 text-stone-950 shadow-sm'
                  : 'text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>الدليل</span>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto studio-scroll p-4">
            {renderRightPanelBody(rightTab)}
          </div>
        </aside>
      </div>

      {/* Mobile & Tablet Bottom Studio Dock (<=1023px, Android & iOS friendly) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 px-1 py-1.5 pb-safe grid grid-cols-6 gap-1">
        {[
          { id: 'blocks' as const, label: 'الأقسام', icon: Blocks },
          { id: 'themes' as const, label: 'الثيمات', icon: LayoutGrid },
          { id: 'products' as const, label: 'الأصناف', icon: Package },
          { id: 'offers' as const, label: 'العروض', icon: Tag },
          { id: 'style' as const, label: 'الألوان', icon: Palette },
          { id: 'guide' as const, label: 'الدليل', icon: BookOpen },
        ].map((item) => {
          const Icon = item.icon;
          const active = mobileSheet === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMobileSheet(active ? null : item.id)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-lg text-[10px] font-medium transition-colors ${
                active
                  ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                  : 'text-stone-600 dark:text-stone-300'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile & Tablet Slide-Up Bottom Sheet Drawer */}
      {mobileSheet && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-xs flex items-end"
          onClick={() => setMobileSheet(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[82dvh] rounded-t-2xl bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border-t border-stone-200 dark:border-stone-700 flex flex-col shadow-2xl pb-safe"
          >
            <div className="px-4 py-3 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
              <div className="flex items-center gap-2 overflow-x-auto">
                {(['style', 'section', 'brand', 'orders', 'guide'] as const).includes(
                  mobileSheet as 'style'
                ) ? (
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: 'style', label: 'الألوان' },
                        { id: 'section', label: 'القسم' },
                        { id: 'brand', label: 'البراند' },
                        { id: 'orders', label: 'الطلبات' },
                        { id: 'guide', label: 'الدليل' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setMobileSheet(t.id)}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-md whitespace-nowrap ${
                          mobileSheet === t.id
                            ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                            : 'text-stone-600 dark:text-stone-400'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span className="text-sm font-bold">
                    {mobileSheet === 'blocks'
                      ? 'إضافة أقسام المتجر'
                      : mobileSheet === 'themes'
                      ? `مكتبة الثيمات (${THEME_PRESETS.length})`
                      : mobileSheet === 'offers'
                      ? 'العروض وأكواد الخصم'
                      : `الأصناف والمعروضات (${store.products.length})`}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setMobileSheet(null)}
                className="p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {mobileSheet === 'blocks' ||
              mobileSheet === 'themes' ||
              mobileSheet === 'products' ||
              mobileSheet === 'offers'
                ? renderLeftPanelBody(mobileSheet)
                : renderRightPanelBody(mobileSheet)}
            </div>
          </div>
        </div>
      )}

      {/* Product Editor Modal */}
      <ProductEditorModal
        product={editingProduct}
        isNew={isNewProduct}
        customWorkshops={store.customWorkshops}
        allProducts={store.products}
        onAddCustomTaxonomy={handleUpsertCustomTaxonomy}
        onClose={() => setEditingProduct(null)}
        onSave={handleSaveProduct}
        onDelete={handleDeleteProduct}
        onShareProduct={onShareProduct}
      />
    </div>
  );
};
