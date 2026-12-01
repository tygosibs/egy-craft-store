import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Search,
  ShoppingBag,
  Trash2,
  Pencil,
  Heart,
  Star,
  Menu,
  X,
  Plus,
  Minus,
  Tag,
  Share2,
} from 'lucide-react';
import {
  ArtisanStore,
  ProductItem,
  SectionType,
  StoreSection,
} from '../../types/platform';
import { SmartMediaViewer } from '../shared/SmartMediaViewer';
import { InlineVideoDropdown } from '../shared/InlineVideoDropdown';
import { DEFAULT_STORE_OFFERS } from '../../utils/promoCalculator';
import {
  getProductPricingForVariant,
  getProductTaxonomyBreadcrumbs,
  getProductVariantLabels,
} from '../../data/craftTaxonomy';
import {
  AnimatedMetric,
  CraftMarquee,
  StaggeredReveal,
} from '../shared/MotionPrimitives';

interface StorefrontRendererProps {
  store: ArtisanStore;
  editMode?: boolean;
  selectedSectionId?: string | null;
  onSelectSection?: (sectionId: string) => void;
  onUpdateSection?: (sectionId: string, patch: Partial<StoreSection>) => void;
  onDeleteSection?: (sectionId: string) => void;
  onDuplicateSection?: (sectionId: string) => void;
  onMoveSection?: (fromIndex: number, toIndex: number) => void;
  onDropNewBlock?: (blockType: SectionType, targetIndex: number) => void;
  onSelectProduct?: (product: ProductItem) => void;
  onEditProduct?: (product: ProductItem) => void;
  onAddToCart?: (product: ProductItem, variant?: string, unitPrice?: number) => void;
  onUpdateCartQty?: (productId: string, variant: string | undefined, delta: number) => void;
  cartQuantities?: Record<string, number>;
  onApplyPromoCode?: (code: string) => void;
  onShareProduct?: (product: ProductItem) => void;
  onShareStore?: () => void;
  cartCount?: number;
  onOpenCart?: () => void;
  previewViewport?: 'desktop' | 'tablet' | 'mobile';
}

const BADGE_LABEL: Record<string, string> = {
  bestseller: 'الأكثر مبيعاً',
  'most-requested': 'الأكثر طلباً',
  offer: 'عرض خاص',
  limited: 'إصدار محدود',
  new: 'جديد الورشة',
};

export const StorefrontRenderer: React.FC<StorefrontRendererProps> = ({
  store,
  editMode = false,
  selectedSectionId,
  onSelectSection,
  onUpdateSection,
  onDeleteSection,
  onDuplicateSection,
  onMoveSection,
  onDropNewBlock,
  onSelectProduct,
  onEditProduct,
  onAddToCart,
  onUpdateCartQty,
  cartQuantities = {},
  onApplyPromoCode,
  onShareProduct,
  onShareStore,
  cartCount = 0,
  onOpenCart,
  previewViewport = 'desktop',
}) => {
  const { palette, typography, shape, architecture, sections, products } = store;
  const activeOffers = (store.promoOffers && store.promoOffers.length > 0
    ? store.promoOffers
    : DEFAULT_STORE_OFFERS
  ).filter((o) => o.active);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWorkshop, setSelectedWorkshop] = useState('الكل');
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'newest'>('popular');
  const [cardVariants, setCardVariants] = useState<Record<string, string>>({});
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dropTargetIdx, setDropTargetIdx] = useState<number | null>(null);

  const isMobilePreview = previewViewport === 'mobile';
  const isTabletPreview = previewViewport === 'tablet';

  const workshops = useMemo(() => {
    const ws = new Set<string>(
      products.map((p) => p.workshopStyle).filter(Boolean) as string[]
    );
    for (const cw of store.customWorkshops || []) {
      if (cw.name) ws.add(cw.name);
    }
    return ['الكل', ...Array.from(ws)];
  }, [products, store.customWorkshops]);

  const categories = useMemo(() => {
    const scoped =
      selectedWorkshop === 'الكل'
        ? products
        : products.filter((p) => p.workshopStyle === selectedWorkshop);
    const cats = new Set<string>(
      scoped.map((p) => p.itemType || p.category).filter(Boolean)
    );
    for (const p of scoped) {
      if (p.craftSubcategory) cats.add(p.craftSubcategory);
    }
    for (const cw of store.customWorkshops || []) {
      if (selectedWorkshop === 'الكل' || cw.name === selectedWorkshop) {
        for (const sub of cw.subcategories || []) {
          if (sub.name) cats.add(sub.name);
          for (const it of sub.itemTypes || []) {
            if (it) cats.add(it);
          }
        }
      }
    }
    return ['الكل', ...Array.from(cats)];
  }, [products, selectedWorkshop, store.customWorkshops]);

  const filteredCatalog = useMemo(() => {
    const base = products.filter((p) => {
      const wsOk = selectedWorkshop === 'الكل' || p.workshopStyle === selectedWorkshop;
      const catOk =
        selectedCategory === 'الكل' ||
        p.category === selectedCategory ||
        p.itemType === selectedCategory ||
        p.craftSubcategory === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const searchOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.workshopStyle || '').toLowerCase().includes(q) ||
        (p.craftSubcategory || '').toLowerCase().includes(q) ||
        (p.itemType || '').toLowerCase().includes(q);
      return wsOk && catOk && searchOk;
    });

    if (sortBy === 'price-asc') return [...base].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...base].sort((a, b) => b.price - a.price);
    if (sortBy === 'popular') return [...base].sort((a, b) => b.ordersCount - a.ordersCount);
    return base;
  }, [products, selectedWorkshop, selectedCategory, searchQuery, sortBy]);

  const bestsellers = useMemo(() => {
    const tagged = products.filter((p) => p.badge === 'bestseller');
    return tagged.length > 0
      ? tagged
      : [...products].sort((a, b) => b.ordersCount - a.ordersCount).slice(0, 3);
  }, [products]);

  const mostRequested = useMemo(() => {
    const tagged = products.filter((p) => p.badge === 'most-requested');
    return tagged.length > 0 ? tagged : products.slice(0, 3);
  }, [products]);

  const offers = useMemo(() => {
    const tagged = products.filter(
      (p) => p.badge === 'offer' || (p.compareAtPrice && p.compareAtPrice > p.price)
    );
    return tagged.length > 0 ? tagged : products.slice(0, 3);
  }, [products]);

  const aspectClassMap: Record<string, string> = {
    '4:3': 'aspect-[4/3]',
    '1:1': 'aspect-square',
    '3:4': 'aspect-[3/4]',
    '16:9': 'aspect-video',
  };

  const cardShadow =
    shape.cardStyle === 'elevated' ? '0 12px 32px -12px rgba(0, 0, 0, 0.14)' : 'none';
  const cardBorder = shape.cardStyle === 'flat' ? 'none' : `1px solid ${palette.border}`;

  const renderInlineEditableText = (
    section: StoreSection,
    field: 'eyebrow' | 'title' | 'subtitle' | 'ctaText',
    className: string,
    as: 'h1' | 'h2' | 'p' | 'span' = 'p',
    style?: React.CSSProperties
  ) => {
    const val = (section[field] as string) || '';
    const Tag = as;
    if (!editMode || !onUpdateSection) {
      return (
        <Tag className={className} style={style}>
          {val}
        </Tag>
      );
    }
    return (
      <Tag
        contentEditable
        suppressContentEditableWarning
        onClick={(e) => e.stopPropagation()}
        onBlur={(e) => {
          const next = e.currentTarget.textContent?.trim() || '';
          if (next !== val) {
            onUpdateSection(section.id, { [field]: next });
          }
        }}
        className={`${className} outline-none rounded hover:ring-1 hover:ring-amber-500/60 focus:ring-2 focus:ring-amber-500 px-1 -mx-1 transition-shadow cursor-text`}
        style={style}
        title="انقر لتعديل النص مباشرة"
      >
        {val}
      </Tag>
    );
  };

  const renderProductCard = (
    product: ProductItem,
    index: number,
    variantArch = architecture
  ) => {
    const isBentoFeature =
      variantArch === 'bento-showcase' && index === 0 && !isMobilePreview && !isTabletPreview;
    const isMasonry = variantArch === 'gallery-masonry';
    const masonryAspect = isMasonry
      ? index % 2 === 0
        ? 'aspect-[3/4]'
        : 'aspect-[4/3]'
      : aspectClassMap[shape.imageAspect] || 'aspect-[4/3]';

    const wished = Boolean(wishlist[product.id]);
    const variantLabels = getProductVariantLabels(product);
    const activeVariant = cardVariants[product.id] || variantLabels[0];
    const pricing = getProductPricingForVariant(product, activeVariant);
    const breadcrumbs = getProductTaxonomyBreadcrumbs(product);

    const discountPct =
      pricing.compareAtPrice && pricing.compareAtPrice > pricing.price
        ? Math.round(((pricing.compareAtPrice - pricing.price) / pricing.compareAtPrice) * 100)
        : 0;

    return (
      <StaggeredReveal
        key={product.id}
        index={index}
        className={`${isBentoFeature ? 'md:col-span-2' : ''} ${
          isMasonry ? 'break-inside-avoid mb-5' : ''
        }`}
      >
        <article
          className="group h-full flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
          style={{
            backgroundColor:
              variantArch === 'editorial-split' || shape.cardStyle === 'editorial'
                ? 'transparent'
                : palette.surface,
            border: cardBorder,
            borderRadius: `${shape.cardRadius}px`,
            boxShadow: cardShadow,
            padding: shape.cardStyle === 'editorial' ? '0px' : '14px',
          }}
        >
          <div>
            <div className="relative">
              {variantArch === 'museum-strip' && (
                <span
                  className="block text-[11px] font-mono tabular-nums mb-2 opacity-65"
                  style={{ color: palette.mutedText }}
                >
                  {String(index + 1).padStart(2, '0')} / {product.category}
                </span>
              )}
              <SmartMediaViewer
                images={product.images}
                videoUrl={product.videoUrl}
                interactiveLink={product.interactiveLink}
                interactiveLabel={product.interactiveLabel}
                title={product.title}
                palette={palette}
                borderRadius={Math.max(2, shape.cardRadius - 4)}
                aspectOverride={isBentoFeature ? 'aspect-video' : masonryAspect}
                compactCardMode
                onImageClick={() => onSelectProduct?.(product)}
              />

              {/* Wishlist & Share Quick Actions on Media Corner */}
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                {onShareProduct && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onShareProduct(product);
                    }}
                    aria-label="مشاركة رابط الصنف"
                    title="مشاركة رابط الصنف"
                    className="w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-transform hover:scale-105"
                    style={{
                      backgroundColor: 'rgba(20, 20, 20, 0.58)',
                      color: '#FFFFFF',
                    }}
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setWishlist((prev) => ({ ...prev, [product.id]: !prev[product.id] }));
                  }}
                  aria-label="إضافة للمفضلة"
                  className="w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-transform hover:scale-105"
                  style={{
                    backgroundColor: wished ? palette.accent : 'rgba(20, 20, 20, 0.58)',
                    color: wished ? palette.accentText : '#FFFFFF',
                  }}
                >
                  <Heart className={`w-4 h-4 ${wished ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            <div className="mt-3.5 space-y-1.5">
              <div
                className="flex items-center justify-between gap-2 text-xs"
                style={{ color: palette.mutedText }}
              >
                <div className="flex items-center gap-1.5 truncate min-w-0">
                  <span className="truncate">{breadcrumbs.slice(-2).join(' · ') || product.category}</span>
                  {product.badge && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span style={{ color: palette.accent }} className="font-semibold shrink-0">
                        {BADGE_LABEL[product.badge]}
                      </span>
                    </>
                  )}
                </div>
                {discountPct > 0 ? (
                  <span className="tabular-nums font-semibold shrink-0" style={{ color: palette.accent }}>
                    خصم {discountPct}%
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 tabular-nums text-[11px] shrink-0">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>4.9</span>
                  </span>
                )}
              </div>

              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectProduct?.(product)}
                  className="text-right font-semibold text-base leading-snug hover:underline min-w-0"
                  style={{
                    color: palette.text,
                    fontFamily: `'${typography.displayFont}', 'Cairo', sans-serif`,
                  }}
                >
                  {product.title}
                </button>
                {editMode && onEditProduct && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditProduct(product);
                    }}
                    className="shrink-0 p-2 rounded border border-amber-400/50 bg-amber-50 text-amber-800 hover:bg-amber-100"
                    title="تعديل الصنف"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: palette.mutedText }}>
                {product.subtitle}
              </p>

              {/* Multi-Size / Variant Selector (updates price live on selection) */}
              {variantLabels.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                  {variantLabels.slice(0, 4).map((v) => {
                    const selected = activeVariant === v;
                    const optPrice = getProductPricingForVariant(product, v).price;
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCardVariants((prev) => ({ ...prev, [product.id]: v }));
                        }}
                        className="px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap"
                        style={{
                          backgroundColor: selected ? palette.accent : palette.surfaceAlt,
                          color: selected ? palette.accentText : palette.mutedText,
                          borderRadius: `${Math.min(shape.buttonRadius, 6)}px`,
                          border: `1px solid ${selected ? palette.accent : palette.border}`,
                        }}
                        title={`${v} — ${optPrice.toLocaleString('ar-EG')} ${product.currency}`}
                      >
                        {v}
                      </button>
                    );
                  })}
                  {variantLabels.length > 4 && (
                    <button
                      type="button"
                      onClick={() => onSelectProduct?.(product)}
                      className="text-[10px] font-semibold underline"
                      style={{ color: palette.accent }}
                    >
                      +{variantLabels.length - 4} مقاسات
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div
            className="mt-4 pt-3 flex flex-wrap items-center justify-between gap-2.5"
            style={{ borderTop: `1px solid ${palette.border}` }}
          >
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-base font-bold" style={{ color: palette.text }}>
                {pricing.price.toLocaleString('ar-EG')} {product.currency}
              </span>
              {pricing.compareAtPrice && pricing.compareAtPrice > pricing.price && (
                <span
                  className="text-xs line-through opacity-65"
                  style={{ color: palette.mutedText }}
                >
                  {pricing.compareAtPrice.toLocaleString('ar-EG')}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectProduct?.(product)}
                className="px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
                style={{
                  color: palette.text,
                  border: `1px solid ${palette.border}`,
                  borderRadius: `${shape.buttonRadius}px`,
                }}
              >
                التفاصيل
              </button>

              {(cartQuantities[`${product.id}::${activeVariant || ''}`] || 0) > 0 &&
              onUpdateCartQty ? (
                <div
                  className="flex items-center gap-1 px-1.5 py-1 min-h-[38px]"
                  style={{
                    backgroundColor: palette.accent,
                    color: palette.accentText,
                    borderRadius: `${shape.buttonRadius}px`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onUpdateCartQty(product.id, activeVariant, -1)}
                    className="p-1 rounded hover:bg-black/15"
                    aria-label="إنقاص الكمية"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-bold tabular-nums px-1.5">
                    {cartQuantities[`${product.id}::${activeVariant || ''}`]}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateCartQty(product.id, activeVariant, 1)}
                    className="p-1 rounded hover:bg-black/15"
                    aria-label="زيادة الكمية"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onAddToCart?.(product, activeVariant, pricing.price)}
                  className="px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 min-h-[38px]"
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
          </div>
        </article>
      </StaggeredReveal>
    );
  };

  const renderSectionContent = (section: StoreSection) => {
    switch (section.type) {
      case 'hero': {
        const isCentered =
          architecture === 'minimal-grid' ||
          architecture === 'dark-atelier' ||
          architecture === 'heritage-souq';
        const isLookbook = architecture === 'lookbook-magazine';
        const isHeritage = architecture === 'heritage-souq';
        const isBoutique = architecture === 'modern-boutique';
        const isWorkshop = architecture === 'workshop-craft';

        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12 md:py-16">
            {isLookbook ? (
              /* Lookbook Magazine Poster Hero */
              <div className="space-y-6">
                <div
                  className="relative overflow-hidden"
                  style={{
                    borderRadius: `${shape.cardRadius}px`,
                    border: `1px solid ${palette.border}`,
                  }}
                >
                  <img
                    src={section.mediaUrl || products[0]?.images[0]}
                    alt={section.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-[320px] sm:h-[440px] md:h-[520px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex flex-col justify-end p-5 sm:p-10 text-white">
                    {section.eyebrow &&
                      renderInlineEditableText(
                        section,
                        'eyebrow',
                        'text-xs font-semibold tracking-wide mb-2 text-amber-300',
                        'p'
                      )}
                    {renderInlineEditableText(
                      section,
                      'title',
                      'text-2xl sm:text-4xl md:text-5xl font-bold leading-[1.2] max-w-3xl',
                      'h1',
                      { fontFamily: `'${typography.displayFont}', 'Cairo', sans-serif` }
                    )}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                      {renderInlineEditableText(
                        section,
                        'subtitle',
                        'text-sm sm:text-base max-w-xl text-stone-200 leading-relaxed',
                        'p'
                      )}
                      <a
                        href={section.ctaLink || '#catalog'}
                        className="px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0"
                        style={{
                          backgroundColor: palette.accent,
                          color: palette.accentText,
                          borderRadius: `${shape.buttonRadius}px`,
                        }}
                      >
                        {section.ctaText || 'استكشف المجموعة'}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div
                className={`${
                  isHeritage ? 'p-4 sm:p-8 border-2 border-double' : ''
                }`}
                style={isHeritage ? { borderColor: palette.border, borderRadius: `${shape.cardRadius}px` } : undefined}
              >
                <div
                  className={`grid gap-6 sm:gap-8 items-stretch ${
                    isCentered || isMobilePreview
                      ? 'grid-cols-1'
                      : 'grid-cols-1 lg:grid-cols-12'
                  } ${isCentered ? 'text-center' : ''}`}
                >
                  <div
                    className={`flex flex-col justify-center space-y-4 sm:space-y-5 ${
                      isCentered
                        ? 'max-w-3xl mx-auto items-center'
                        : isMobilePreview
                        ? ''
                        : 'lg:col-span-5'
                    }`}
                  >
                    {section.eyebrow &&
                      renderInlineEditableText(
                        section,
                        'eyebrow',
                        'text-xs font-semibold tracking-wide',
                        'p',
                        { color: palette.accent }
                      )}
                    {renderInlineEditableText(
                      section,
                      'title',
                      'text-2xl sm:text-4xl lg:text-5xl font-bold leading-[1.22]',
                      'h1',
                      {
                        fontFamily: `'${typography.displayFont}', 'Cairo', sans-serif`,
                        color: palette.text,
                      }
                    )}
                    {renderInlineEditableText(
                      section,
                      'subtitle',
                      'text-sm sm:text-base leading-relaxed max-w-xl',
                      'p',
                      { color: palette.mutedText }
                    )}

                    <div className="flex flex-col items-start gap-3 pt-1 w-full">
                      <div className="flex flex-wrap items-center gap-3 w-full">
                        <a
                          href={section.ctaLink || '#catalog'}
                          className="px-6 py-3 text-sm font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 min-h-[44px] inline-flex items-center"
                          style={{
                            backgroundColor: palette.accent,
                            color: palette.accentText,
                            borderRadius: `${shape.buttonRadius}px`,
                          }}
                        >
                          {section.ctaText || 'تصفح الأعمال'}
                        </a>
                        {section.mediaLink && (
                          <InlineVideoDropdown
                            url={section.mediaLink}
                            label={section.mediaLinkLabel || 'شاهد كواليس الورشة'}
                            title={store.brandName}
                            palette={palette}
                            buttonRadius={shape.buttonRadius}
                            variant="outline"
                          />
                        )}
                      </div>
                    </div>

                    <div
                      className="pt-2 flex flex-wrap items-center gap-3 text-xs"
                      style={{ color: palette.mutedText }}
                    >
                      <span>بواسطة {store.artistName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{store.location}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{products.length} قطعة معروضة</span>
                    </div>
                  </div>

                  <div
                    className={
                      isCentered
                        ? 'max-w-4xl mx-auto w-full'
                        : isMobilePreview
                        ? 'w-full'
                        : 'lg:col-span-7'
                    }
                  >
                    <SmartMediaViewer
                      images={
                        section.mediaUrl ? [section.mediaUrl] : [products[0]?.images[0] || '']
                      }
                      videoUrl={isWorkshop ? section.mediaLink : undefined}
                      interactiveLink={section.mediaLink}
                      interactiveLabel={section.mediaLinkLabel}
                      title={section.title}
                      palette={palette}
                      borderRadius={shape.cardRadius}
                      aspectOverride="aspect-[16/10]"
                      preferVideoOnView={Boolean(isWorkshop && section.mediaLink)}
                    />
                  </div>
                </div>

                {/* ShopCo / ArtistryNest Full-Width Trust Strip directly below Hero Split */}
                {(isBoutique || architecture === 'editorial-split') && (
                  <div
                    className={`mt-8 pt-6 grid gap-4 ${
                      isMobilePreview ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'
                    }`}
                    style={{ borderTop: `1px solid ${palette.border}` }}
                  >
                    <div className="space-y-0.5">
                      <p className="text-lg sm:text-xl font-bold" style={{ color: palette.text }}>
                        <AnimatedMetric value={1200} prefix="+" />
                      </p>
                      <p className="text-xs" style={{ color: palette.mutedText }}>
                        قطعة يدوية مباعة
                      </p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-lg sm:text-xl font-bold" style={{ color: palette.text }}>
                        <AnimatedMetric value={100} suffix="%" />
                      </p>
                      <p className="text-xs" style={{ color: palette.mutedText }}>
                        صناعة يدوية أصلية
                      </p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-lg sm:text-xl font-bold tabular-nums" style={{ color: palette.text }}>
                        4.9 ★
                      </p>
                      <p className="text-xs" style={{ color: palette.mutedText }}>
                        تقييم المقتنين
                      </p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-lg sm:text-xl font-bold" style={{ color: palette.text }}>
                        <AnimatedMetric value={48} suffix=" ساعة" />
                      </p>
                      <p className="text-xs" style={{ color: palette.mutedText }}>
                        تجهيز وشحن مؤمّن
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* MagicUI Egyptian & Arab Global Craft Origin Marquee */}
            <div className="mt-8">
              <CraftMarquee
                items={[
                  'صناعة يدوية مصرية بمعايير عالمية',
                  'الفسطاط · خان الخليلي · أخميم · سيوة · النوبة · الإسكندرية',
                  'تغليف متحفي مؤمّن للشحن الدولي',
                  'إمكانية التخصيص والطلب المباشر من الفنان',
                  'ضمان أصالة الخامات الطبيعية 100%',
                ]}
                accentColor={palette.accent}
                textColor={palette.text}
                borderColor={palette.border}
                surfaceColor={palette.surfaceAlt}
              />
            </div>
          </div>
        );
      }

      case 'media-reel': {
        return (
          <div
            className="py-10 sm:py-14"
            style={{
              backgroundColor: palette.surfaceAlt,
              borderTop: `1px solid ${palette.border}`,
              borderBottom: `1px solid ${palette.border}`,
            }}
          >
            <div
              className={`max-w-7xl mx-auto px-4 sm:px-8 grid gap-6 sm:gap-8 items-center ${
                isMobilePreview ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
              }`}
            >
              <div className={isMobilePreview ? 'space-y-3' : 'lg:col-span-5 space-y-4'}>
                {section.eyebrow &&
                  renderInlineEditableText(section, 'eyebrow', 'text-xs font-semibold', 'p', {
                    color: palette.accent,
                  })}
                {renderInlineEditableText(
                  section,
                  'title',
                  'text-2xl md:text-3xl font-bold leading-snug',
                  'h2',
                  {
                    fontFamily: `'${typography.displayFont}', 'Cairo', sans-serif`,
                    color: palette.text,
                  }
                )}
                {renderInlineEditableText(
                  section,
                  'subtitle',
                  'text-sm md:text-base leading-relaxed',
                  'p',
                  { color: palette.mutedText }
                )}
                {section.mediaLink && (
                  <div className="pt-2">
                    <InlineVideoDropdown
                      url={section.mediaLink.startsWith('#') && section.mediaUrl ? section.mediaUrl : section.mediaLink}
                      label={section.mediaLinkLabel || 'تشغيل الفيديو في الصفحة'}
                      title={section.title}
                      palette={palette}
                      buttonRadius={shape.buttonRadius}
                      variant="solid"
                    />
                  </div>
                )}
              </div>

              <div className={isMobilePreview ? 'w-full' : 'lg:col-span-7 flex justify-center'}>
                <div className="w-full max-w-xl">
                  <SmartMediaViewer
                    images={products[0]?.images || []}
                    videoUrl={section.mediaUrl}
                    interactiveLink={section.mediaLink}
                    interactiveLabel={section.mediaLinkLabel}
                    title={section.title}
                    palette={palette}
                    borderRadius={shape.cardRadius}
                    preferVideoOnView
                  />
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'bestsellers':
      case 'most-requested':
      case 'offers': {
        const list =
          section.type === 'bestsellers'
            ? bestsellers
            : section.type === 'most-requested'
            ? mostRequested
            : offers;

        const isMuseumStrip = architecture === 'museum-strip';
        const isMasonry = architecture === 'gallery-masonry';

        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-12">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6 sm:mb-8">
              <div className="space-y-1.5 max-w-2xl">
                {section.eyebrow &&
                  renderInlineEditableText(section, 'eyebrow', 'text-xs font-semibold', 'p', {
                    color: palette.accent,
                  })}
                {renderInlineEditableText(
                  section,
                  'title',
                  'text-xl sm:text-2xl md:text-3xl font-bold',
                  'h2',
                  {
                    fontFamily: `'${typography.displayFont}', 'Cairo', sans-serif`,
                    color: palette.text,
                  }
                )}
                {renderInlineEditableText(section, 'subtitle', 'text-sm leading-relaxed', 'p', {
                  color: palette.mutedText,
                })}
              </div>
            </div>

            {/* Active Promo Codes & Gift Offers Strip across ALL themes */}
            {section.type === 'offers' && activeOffers.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
                {activeOffers.map((off) => (
                  <button
                    key={off.id}
                    type="button"
                    onClick={() => {
                      onApplyPromoCode?.(off.code);
                      onOpenCart?.();
                    }}
                    className="p-3.5 text-right transition-transform hover:-translate-y-0.5 flex flex-col justify-between gap-2"
                    style={{
                      backgroundColor: palette.surfaceAlt,
                      border: `1px dashed ${palette.accent}`,
                      borderRadius: `${Math.min(shape.cardRadius, 12)}px`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span
                        className="inline-flex items-center gap-1 text-xs font-bold"
                        style={{ color: palette.accent }}
                      >
                        <Tag className="w-3.5 h-3.5" />
                        <span>{off.title}</span>
                      </span>
                      <span
                        className="px-2 py-0.5 text-[11px] font-mono font-bold"
                        style={{
                          backgroundColor: palette.accent,
                          color: palette.accentText,
                          borderRadius: `${Math.min(shape.buttonRadius, 6)}px`,
                        }}
                      >
                        {off.code}
                      </span>
                    </div>
                    <p className="text-[11px] leading-snug" style={{ color: palette.mutedText }}>
                      {off.description} — اضغط لتفعيل الكود في السلة
                    </p>
                  </button>
                ))}
              </div>
            )}

            {isMuseumStrip ? (
              <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 snap-x max-w-full">
                {list.map((p, idx) => (
                  <div
                    key={p.id}
                    className="w-[270px] sm:w-[320px] shrink-0 snap-start"
                  >
                    {renderProductCard(p, idx)}
                  </div>
                ))}
              </div>
            ) : isMasonry && !isMobilePreview ? (
              <div
                className={
                  isTabletPreview
                    ? 'columns-2 gap-5'
                    : 'columns-1 sm:columns-2 lg:columns-3 gap-6'
                }
              >
                {list.map((p, idx) => renderProductCard(p, idx))}
              </div>
            ) : (
              <div
                className={`grid gap-5 sm:gap-6 ${
                  isMobilePreview
                    ? 'grid-cols-1'
                    : isTabletPreview
                    ? 'grid-cols-2'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {list.map((p, idx) => renderProductCard(p, idx))}
              </div>
            )}
          </div>
        );
      }

      case 'catalog': {
        return (
          <div id="catalog" className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div className="space-y-1.5">
                {section.eyebrow &&
                  renderInlineEditableText(section, 'eyebrow', 'text-xs font-semibold', 'p', {
                    color: palette.accent,
                  })}
                {renderInlineEditableText(
                  section,
                  'title',
                  'text-xl sm:text-2xl md:text-3xl font-bold',
                  'h2',
                  {
                    fontFamily: `'${typography.displayFont}', 'Cairo', sans-serif`,
                    color: palette.text,
                  }
                )}
                {renderInlineEditableText(section, 'subtitle', 'text-sm', 'p', {
                  color: palette.mutedText,
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
                <div
                  className="flex items-center gap-2 px-3 py-2 text-sm w-full sm:w-56"
                  style={{
                    backgroundColor: palette.surface,
                    border: `1px solid ${palette.border}`,
                    borderRadius: `${shape.buttonRadius}px`,
                  }}
                >
                  <Search className="w-4 h-4 shrink-0" style={{ color: palette.mutedText }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث في المعروضات..."
                    className="bg-transparent text-xs focus:outline-none w-full"
                    style={{ color: palette.text }}
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as 'popular' | 'price-asc' | 'price-desc' | 'newest'
                    )
                  }
                  className="px-3 py-2 text-xs font-medium focus:outline-none"
                  style={{
                    backgroundColor: palette.surface,
                    color: palette.text,
                    border: `1px solid ${palette.border}`,
                    borderRadius: `${shape.buttonRadius}px`,
                  }}
                >
                  <option value="popular">الأكثر طلباً ومبيعاً</option>
                  <option value="price-asc">السعر: من الأقل للأعلى</option>
                  <option value="price-desc">السعر: من الأعلى للأقل</option>
                  <option value="newest">الأحدث إضافة</option>
                </select>
              </div>
            </div>

            {/* Workshop Style + Item Type Filter Strips */}
            {workshops.length > 2 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-2 max-w-full">
                {workshops.map((ws) => {
                  const active = selectedWorkshop === ws;
                  return (
                    <button
                      key={ws}
                      type="button"
                      onClick={() => {
                        setSelectedWorkshop(ws);
                        setSelectedCategory('الكل');
                      }}
                      className="px-3 py-1.5 text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors"
                      style={{
                        backgroundColor: active ? palette.text : 'transparent',
                        color: active ? palette.canvas : palette.mutedText,
                        borderRadius: `${shape.buttonRadius}px`,
                        border: `1px solid ${active ? palette.text : palette.border}`,
                      }}
                    >
                      {ws === 'الكل' ? 'كل أساليب الورش' : ws}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 max-w-full">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className="px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[38px]"
                    style={{
                      backgroundColor: active ? palette.accent : palette.surfaceAlt,
                      color: active ? palette.accentText : palette.text,
                      borderRadius: `${shape.buttonRadius}px`,
                      border: `1px solid ${active ? palette.accent : palette.border}`,
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {filteredCatalog.length === 0 ? (
              <div
                className="p-10 text-center"
                style={{
                  backgroundColor: palette.surfaceAlt,
                  borderRadius: `${shape.cardRadius}px`,
                  border: `1px solid ${palette.border}`,
                }}
              >
                <p className="text-sm font-medium" style={{ color: palette.text }}>
                  لا توجد معروضات مطابقة لبحثك حالياً.
                </p>
              </div>
            ) : (
              <div
                className={`grid gap-5 sm:gap-6 ${
                  isMobilePreview
                    ? 'grid-cols-1'
                    : isTabletPreview
                    ? 'grid-cols-2'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {filteredCatalog.map((p, idx) => renderProductCard(p, idx))}
              </div>
            )}
          </div>
        );
      }

      case 'story': {
        return (
          <div
            className="py-10 sm:py-14"
            style={{
              backgroundColor: palette.surfaceAlt,
              borderTop: `1px solid ${palette.border}`,
              borderBottom: `1px solid ${palette.border}`,
            }}
          >
            <div
              className={`max-w-7xl mx-auto px-4 sm:px-8 grid gap-6 sm:gap-8 items-center ${
                isMobilePreview ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
              }`}
            >
              <div className={isMobilePreview ? '' : 'lg:col-span-6'}>
                <SmartMediaViewer
                  images={section.mediaUrl ? [section.mediaUrl] : []}
                  title={section.title}
                  palette={palette}
                  borderRadius={shape.cardRadius}
                  aspectOverride="aspect-[4/3]"
                />
              </div>
              <div className={isMobilePreview ? 'space-y-3' : 'lg:col-span-6 space-y-4'}>
                {section.eyebrow &&
                  renderInlineEditableText(section, 'eyebrow', 'text-xs font-semibold', 'p', {
                    color: palette.accent,
                  })}
                {renderInlineEditableText(
                  section,
                  'title',
                  'text-2xl md:text-3xl font-bold leading-snug',
                  'h2',
                  {
                    fontFamily: `'${typography.displayFont}', 'Cairo', sans-serif`,
                    color: palette.text,
                  }
                )}
                {renderInlineEditableText(section, 'subtitle', 'text-sm sm:text-base leading-relaxed', 'p', {
                  color: palette.mutedText,
                })}
                <div
                  className="pt-3 flex flex-wrap items-center gap-3 text-xs"
                  style={{ color: palette.text }}
                >
                  <span>الحرفي: {store.artistName}</span>
                  <span aria-hidden="true">·</span>
                  <span>التخصص: {store.specialty}</span>
                  <span aria-hidden="true">·</span>
                  <span>{store.location}</span>
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'testimonials': {
        const quotes = section.customQuote || [];
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-12">
            <div className="mb-6 sm:mb-8 space-y-1.5">
              {section.eyebrow &&
                renderInlineEditableText(section, 'eyebrow', 'text-xs font-semibold', 'p', {
                  color: palette.accent,
                })}
              {renderInlineEditableText(section, 'title', 'text-xl sm:text-2xl md:text-3xl font-bold', 'h2', {
                fontFamily: `'${typography.displayFont}', 'Cairo', sans-serif`,
                color: palette.text,
              })}
            </div>
            <div
              className={`grid gap-5 sm:gap-6 ${
                isMobilePreview
                  ? 'grid-cols-1'
                  : isTabletPreview
                  ? 'grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-3'
              }`}
            >
              {quotes.map((q, i) => (
                <blockquote
                  key={i}
                  className="p-5 sm:p-6 flex flex-col justify-between gap-4"
                  style={{
                    backgroundColor: palette.surface,
                    border: `1px solid ${palette.border}`,
                    borderRadius: `${shape.cardRadius}px`,
                  }}
                >
                  <p className="text-sm leading-relaxed" style={{ color: palette.text }}>
                    "{q.quote}"
                  </p>
                  <footer className="text-xs" style={{ color: palette.mutedText }}>
                    <strong className="block font-semibold" style={{ color: palette.text }}>
                      {q.author}
                    </strong>
                    <span>{q.role}</span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        );
      }

      case 'promo-banner': {
        return (
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
            <div
              className="p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
              style={{
                backgroundColor: palette.accent,
                color: palette.accentText,
                borderRadius: `${shape.cardRadius}px`,
              }}
            >
              <div className="space-y-1.5 max-w-2xl">
                {renderInlineEditableText(section, 'title', 'text-xl sm:text-2xl font-bold', 'h2', {
                  fontFamily: `'${typography.displayFont}', 'Cairo', sans-serif`,
                })}
                {renderInlineEditableText(section, 'subtitle', 'text-sm opacity-90', 'p')}
              </div>
              {section.ctaText && (
                <a
                  href={section.ctaLink || '#catalog'}
                  className="px-6 py-3 text-sm font-semibold whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 min-h-[44px] inline-flex items-center"
                  style={{
                    backgroundColor: palette.canvas,
                    color: palette.text,
                    borderRadius: `${shape.buttonRadius}px`,
                  }}
                >
                  {section.ctaText}
                </a>
              )}
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-full w-full max-w-full overflow-x-hidden transition-colors duration-300"
      style={{
        backgroundColor: palette.canvas,
        color: palette.text,
        fontFamily: `'${typography.bodyFont}', 'Cairo', sans-serif`,
        fontSize: `${15 * typography.baseScale}px`,
      }}
    >
      {/* Storefront 3-Zone Header Contract (Mobile-safe, zero overflow) */}
      <header
        style={{
          backgroundColor: palette.canvas,
          borderBottom: `1px solid ${palette.border}`,
        }}
        className="sticky top-0 z-20 backdrop-blur-md"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Mark */}
          <div className="flex items-center gap-2.5 min-w-0">
            {!isMobilePreview && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="md:hidden p-2 -mr-1 rounded-lg"
                aria-label="قائمة المتجر"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            )}
            {store.logoUrl ? (
              <img
                src={store.logoUrl}
                alt={store.brandName}
                referrerPolicy="no-referrer"
                className="w-8 h-8 object-cover rounded shrink-0"
              />
            ) : (
              <span
                className="w-8 h-8 flex items-center justify-center text-xs font-bold shrink-0"
                style={{
                  backgroundColor: palette.accent,
                  color: palette.accentText,
                  borderRadius: `${Math.min(shape.buttonRadius, 8)}px`,
                }}
              >
                {store.logoInitials}
              </span>
            )}
            <span
              className="text-base sm:text-lg font-bold truncate"
              style={{
                fontFamily: `'${typography.displayFont}', 'Cairo', sans-serif`,
                color: palette.text,
              }}
            >
              {store.brandName}
            </span>
          </div>

          {/* Zone 2: Clean Typography Nav Links (Desktop) */}
          {!isMobilePreview && (
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
              <a
                href="#catalog"
                className="hover:underline whitespace-nowrap shrink-0"
                style={{ color: palette.mutedText }}
              >
                المعروضات
              </a>
              <a
                href="#sec-bestsellers"
                className="hover:underline whitespace-nowrap shrink-0"
                style={{ color: palette.mutedText }}
              >
                الأكثر مبيعاً
              </a>
              <a
                href="#sec-offers"
                className="hover:underline whitespace-nowrap shrink-0"
                style={{ color: palette.mutedText }}
              >
                العروض
              </a>
              <a
                href="#sec-story"
                className="hover:underline whitespace-nowrap shrink-0"
                style={{ color: palette.mutedText }}
              >
                عن الورشة
              </a>
            </nav>
          )}

          {/* Zone 3: Share Store + Cart Actions */}
          <div className="shrink-0 flex items-center gap-2">
            {onShareStore && (
              <button
                type="button"
                onClick={onShareStore}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 min-h-[38px] transition-opacity hover:opacity-85"
                style={{
                  backgroundColor: palette.surfaceAlt,
                  color: palette.text,
                  border: `1px solid ${palette.border}`,
                  borderRadius: `${shape.buttonRadius}px`,
                }}
                title="مشاركة رابط المتجر"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">مشاركة المتجر</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 min-h-[38px] transition-opacity hover:opacity-90"
              style={{
                backgroundColor: palette.accent,
                color: palette.accentText,
                borderRadius: `${shape.buttonRadius}px`,
              }}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>السلة</span>
              <span className="tabular-nums">({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Storefront Menu */}
        {mobileMenuOpen && !isMobilePreview && (
          <nav
            className="md:hidden px-4 py-3 flex flex-col gap-2 text-sm font-medium border-t"
            style={{ borderColor: palette.border, backgroundColor: palette.surface }}
          >
            {[
              { href: '#catalog', label: 'المعروضات' },
              { href: '#sec-bestsellers', label: 'الأكثر مبيعاً' },
              { href: '#sec-offers', label: 'العروض' },
              { href: '#sec-story', label: 'عن الورشة' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-2 rounded"
                style={{ color: palette.text }}
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* Sections Canvas with Drag-and-Drop Support */}
      <main className="w-full max-w-full overflow-x-hidden">
        {sections.map((section, idx) => {
          if (!section.visible && !editMode) return null;
          const isSelected = editMode && selectedSectionId === section.id;
          const isDropHere = editMode && dropTargetIdx === idx;

          return (
            <div
              key={section.id}
              id={section.id}
              draggable={editMode}
              onDragStart={(e) => {
                if (!editMode) return;
                setDraggedIdx(idx);
                e.dataTransfer.setData('application/x-section-index', String(idx));
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={(e) => {
                if (!editMode) return;
                e.preventDefault();
                setDropTargetIdx(idx);
              }}
              onDragLeave={() => {
                if (dropTargetIdx === idx) setDropTargetIdx(null);
              }}
              onDrop={(e) => {
                if (!editMode) return;
                e.preventDefault();
                setDropTargetIdx(null);
                const newBlock = e.dataTransfer.getData('application/x-new-block') as SectionType;
                const fromIdxStr = e.dataTransfer.getData('application/x-section-index');
                if (newBlock && onDropNewBlock) {
                  onDropNewBlock(newBlock, idx);
                } else if (fromIdxStr !== '' && onMoveSection) {
                  const fromIdx = Number(fromIdxStr);
                  if (!Number.isNaN(fromIdx) && fromIdx !== idx) {
                    onMoveSection(fromIdx, idx);
                  }
                }
                setDraggedIdx(null);
              }}
              onClick={() => editMode && onSelectSection?.(section.id)}
              className={`relative transition-all ${editMode ? 'cursor-pointer' : ''} ${
                !section.visible && editMode ? 'opacity-45' : ''
              } ${isSelected ? 'ring-2 ring-amber-500 ring-inset' : ''} ${
                isDropHere ? 'border-t-4 border-amber-500' : ''
              } ${draggedIdx === idx ? 'opacity-60' : ''}`}
            >
              {editMode && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className={`flex items-center justify-between gap-2 px-3 sm:px-4 py-1.5 text-xs bg-stone-900 text-stone-100 border-b border-stone-700 ${
                    isSelected ? 'opacity-100' : 'opacity-90 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <GripVertical className="w-4 h-4 text-amber-400 cursor-grab shrink-0" />
                    <span className="font-medium truncate">{section.title || section.type}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => idx > 0 && onMoveSection?.(idx, idx - 1)}
                      disabled={idx === 0}
                      className="p-1.5 hover:bg-stone-700 rounded disabled:opacity-30"
                      title="تحريك لأعلى"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => idx < sections.length - 1 && onMoveSection?.(idx, idx + 1)}
                      disabled={idx === sections.length - 1}
                      className="p-1.5 hover:bg-stone-700 rounded disabled:opacity-30"
                      title="تحريك لأسفل"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSection?.(section.id, { visible: !section.visible })
                      }
                      className="p-1.5 hover:bg-stone-700 rounded"
                      title={section.visible ? 'إخفاء القسم' : 'إظهار القسم'}
                    >
                      {section.visible ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateSection?.(section.id)}
                      className="p-1.5 hover:bg-stone-700 rounded"
                      title="تكرار القسم"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSection?.(section.id)}
                      className="p-1.5 hover:bg-red-600 rounded text-red-300 hover:text-white"
                      title="حذف القسم"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {renderSectionContent(section)}
            </div>
          );
        })}

        {editMode && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDropTargetIdx(sections.length);
            }}
            onDragLeave={() => setDropTargetIdx(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDropTargetIdx(null);
              const newBlock = e.dataTransfer.getData('application/x-new-block') as SectionType;
              if (newBlock && onDropNewBlock) {
                onDropNewBlock(newBlock, sections.length);
              }
            }}
            className={`mx-4 sm:mx-6 my-6 p-6 text-center text-xs border-2 border-dashed rounded-lg transition-colors ${
              dropTargetIdx === sections.length
                ? 'border-amber-500 bg-amber-50 text-amber-900'
                : 'border-stone-400/50 text-stone-500'
            }`}
          >
            اسحب وأفلت أي قسم جديد هنا لإضافته إلى واجهة المتجر
          </div>
        )}
      </main>

      {/* Storefront Footer */}
      <footer
        id="footer"
        style={{
          backgroundColor: palette.surfaceAlt,
          borderTop: `1px solid ${palette.border}`,
          color: palette.mutedText,
        }}
        className="py-10 px-4 sm:px-8"
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <p
              className="text-base font-bold"
              style={{
                color: palette.text,
                fontFamily: `'${typography.displayFont}', 'Cairo', sans-serif`,
              }}
            >
              {store.brandName}
            </p>
            <p className="text-xs max-w-md leading-relaxed">{store.bio}</p>
          </div>
          <div className="text-xs flex flex-wrap items-center gap-3">
            <span>الحرفي: {store.artistName}</span>
            <span aria-hidden="true">·</span>
            <span>{store.location}</span>
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
