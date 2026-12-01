import React, { useMemo, useState } from 'react';
import { Eye, Check, Search, Store, X } from 'lucide-react';
import {
  ARCHITECTURE_INFO,
  THEME_CATEGORIES,
  THEME_PRESETS,
} from '../../data/themes';
import { ArtisanStore, ThemePreset } from '../../types/platform';
import { StorefrontRenderer } from '../storefront/StorefrontRenderer';

interface ThemesGalleryViewProps {
  activeStore: ArtisanStore;
  activeMarketplaceThemeId?: string;
  onApplyThemeKeepProducts: (theme: ThemePreset) => void;
  onApplyThemeAndResetExhibits: (theme: ThemePreset) => void;
  onApplyThemeToMarketplace?: (theme: ThemePreset) => void;
}

export const ThemesGalleryView: React.FC<ThemesGalleryViewProps> = ({
  activeStore,
  activeMarketplaceThemeId,
  onApplyThemeKeepProducts,
  onApplyThemeAndResetExhibits,
  onApplyThemeToMarketplace,
}) => {
  const [category, setCategory] = useState('الكل');
  const [archFilter, setArchFilter] = useState('الكل');
  const [search, setSearch] = useState('');
  const [previewTheme, setPreviewTheme] = useState<ThemePreset | null>(null);

  const filtered = useMemo(() => {
    return THEME_PRESETS.filter((t) => {
      const catOk = category === 'الكل' || t.craftCategory === category;
      const archOk = archFilter === 'الكل' || t.architecture === archFilter;
      const q = search.trim().toLowerCase();
      const qOk =
        !q ||
        t.nameAr.toLowerCase().includes(q) ||
        t.nameEn.toLowerCase().includes(q) ||
        t.craftCategory.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q);
      return catOk && archOk && qOk;
    });
  }, [category, archFilter, search]);

  const previewVirtualStore: ArtisanStore | null = useMemo(() => {
    if (!previewTheme) return null;
    return {
      ...activeStore,
      brandName: activeStore.brandName,
      activeThemeId: previewTheme.id,
      architecture: previewTheme.architecture,
      palette: { ...previewTheme.palette },
      typography: { ...previewTheme.typography },
      shape: { ...previewTheme.shape },
      sections: previewTheme.defaultSections.map((s) => ({ ...s })),
      products: previewTheme.sampleExhibits.map((p) => ({ ...p })),
    };
  }, [previewTheme, activeStore]);

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full max-w-full overflow-x-hidden bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-6 sm:space-y-8">
        {/* Header Summary */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-stone-200 dark:border-stone-800">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-amber-800 dark:text-amber-400">
              مكتبة السمات الحرفية · {THEME_PRESETS.length} ثيماً جاهزاً
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
              اختر شخصية «سوق الحرفيين» أو متجرك الفردي مع الحفاظ على المنتجات
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              الـ {THEME_PRESETS.length} ثيماً هي قوالب تصميم كاملة قابلة للتطبيق سواء على «سوق الحرفيين العام» (مثل تغيير مظهر أمازون ونون في المواسم) أو على متجر أي فنان مع بقاء المعروضات كما هي.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-lg">
              <Search className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث عن ثيم أو حرفة..."
                className="text-xs focus:outline-none w-full sm:w-44 bg-transparent text-stone-900 dark:text-stone-100"
              />
            </div>

            <select
              value={archFilter}
              onChange={(e) => setArchFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border border-stone-300 dark:border-stone-700 rounded-lg"
            >
              <option value="الكل">كل التوزيعات المعمارية (10)</option>
              {Object.entries(ARCHITECTURE_INFO).map(([k, info]) => (
                <option key={k} value={k}>
                  {info.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 max-w-full">
          {THEME_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                    : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-800 hover:border-stone-400'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Themes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filtered.map((theme) => {
            const isActive = activeStore.activeThemeId === theme.id;
            return (
              <article
                key={theme.id}
                className={`rounded-xl border bg-white dark:bg-stone-900 overflow-hidden flex flex-col justify-between transition-all hover:-translate-y-0.5 ${
                  isActive
                    ? 'border-stone-900 dark:border-amber-400 ring-1 ring-stone-900 dark:ring-amber-400'
                    : 'border-stone-200 dark:border-stone-800'
                }`}
              >
                {/* Live Mini Visual Mockup */}
                <div
                  className="p-4 border-b transition-colors"
                  style={{
                    backgroundColor: theme.palette.canvas,
                    color: theme.palette.text,
                    borderColor: theme.palette.border,
                    fontFamily: `'${theme.typography.bodyFont}', 'Cairo', sans-serif`,
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="text-xs font-bold truncate"
                      style={{
                        fontFamily: `'${theme.typography.displayFont}', 'Cairo', sans-serif`,
                      }}
                    >
                      {theme.nameAr}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {[theme.palette.canvas, theme.palette.surfaceAlt, theme.palette.accent].map(
                        (c, idx) => (
                          <span
                            key={idx}
                            className="w-3 h-3 rounded-full border border-black/15"
                            style={{ backgroundColor: c }}
                          />
                        )
                      )}
                    </div>
                  </div>

                  <div
                    className="p-3 mb-2.5 flex items-center justify-between gap-3"
                    style={{
                      backgroundColor: theme.palette.surfaceAlt,
                      borderRadius: `${Math.min(theme.shape.cardRadius, 10)}px`,
                      border: `1px solid ${theme.palette.border}`,
                    }}
                  >
                    <div className="space-y-1 min-w-0">
                      <p
                        className="text-xs font-bold truncate"
                        style={{
                          fontFamily: `'${theme.typography.displayFont}', 'Cairo', sans-serif`,
                        }}
                      >
                        {theme.sampleExhibits[0]?.title}
                      </p>
                      <span
                        className="inline-block px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: theme.palette.accent,
                          color: theme.palette.accentText,
                          borderRadius: `${Math.min(theme.shape.buttonRadius, 6)}px`,
                        }}
                      >
                        تصفح المعرض
                      </span>
                    </div>
                    <img
                      src={theme.sampleExhibits[0]?.images[0]}
                      alt={theme.nameAr}
                      referrerPolicy="no-referrer"
                      className="w-14 h-12 object-cover rounded shrink-0"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {theme.sampleExhibits.slice(1, 4).map((ex) => (
                      <div
                        key={ex.id}
                        className="overflow-hidden"
                        style={{
                          backgroundColor: theme.palette.surface,
                          borderRadius: `${Math.min(theme.shape.cardRadius, 6)}px`,
                          border: `1px solid ${theme.palette.border}`,
                        }}
                      >
                        <img
                          src={ex.images[0]}
                          alt={ex.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-12 object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Theme Metadata & Actions */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
                      <span>{theme.craftCategory}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ARCHITECTURE_INFO[theme.architecture].label}</span>
                    </div>
                    <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                      {theme.nameAr}
                    </h2>
                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                      {theme.description}
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400">
                      الخطوط: {theme.typography.displayFont} + {theme.typography.bodyFont}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewTheme(theme)}
                        className="px-3 py-2 text-xs font-semibold border border-stone-300 dark:border-stone-700 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[38px]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>معاينة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onApplyThemeKeepProducts(theme)}
                        className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 whitespace-nowrap min-h-[38px] ${
                          isActive
                            ? 'bg-emerald-700 text-white'
                            : 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90'
                        }`}
                      >
                        {isActive && <Check className="w-3.5 h-3.5" />}
                        <span>{isActive ? 'مُطبق على متجرك' : 'تطبيق على متجري'}</span>
                      </button>
                    </div>
                    {onApplyThemeToMarketplace && (
                      <button
                        type="button"
                        onClick={() => onApplyThemeToMarketplace(theme)}
                        className={`w-full py-2 px-3 text-xs font-semibold rounded-lg border inline-flex items-center justify-center gap-1.5 transition-colors ${
                          activeMarketplaceThemeId === theme.id
                            ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                            : 'border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                        }`}
                      >
                        <Store className="w-3.5 h-3.5" />
                        <span>
                          {activeMarketplaceThemeId === theme.id
                            ? 'مُطبق على سوق الحرفيين العام ✓'
                            : 'تطبيق على سوق الحرفيين العام'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Full Live Theme Preview Modal */}
      {previewTheme && previewVirtualStore && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex flex-col"
          onClick={() => setPreviewTheme(null)}
        >
          <div
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            className="bg-stone-900 text-white px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2.5 border-b border-stone-700"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm font-bold truncate">{previewTheme.nameAr}</span>
              <span className="text-xs text-stone-400 hidden sm:inline">
                معاينة بالمعروضات الافتراضية ({previewTheme.sampleExhibits.length} أصناف)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onApplyThemeKeepProducts(previewTheme);
                  setPreviewTheme(null);
                }}
                className="px-3.5 py-2 text-xs font-semibold bg-amber-500 text-stone-950 rounded-lg hover:bg-amber-400"
              >
                تطبيق على متجري
              </button>
              {onApplyThemeToMarketplace && (
                <button
                  type="button"
                  onClick={() => {
                    onApplyThemeToMarketplace(previewTheme);
                    setPreviewTheme(null);
                  }}
                  className="px-3.5 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-lg hover:bg-emerald-500"
                >
                  تطبيق على سوق الحرفيين
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onApplyThemeAndResetExhibits(previewTheme);
                  setPreviewTheme(null);
                }}
                className="px-3 py-2 text-xs font-medium border border-stone-600 rounded-lg hover:bg-stone-800"
              >
                تطبيق مع معروضاته
              </button>
              <button
                type="button"
                onClick={() => setPreviewTheme(null)}
                className="p-2 rounded-lg hover:bg-stone-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div onClick={(e) => e.stopPropagation()} className="flex-1 overflow-y-auto bg-white">
            <StorefrontRenderer store={previewVirtualStore} />
          </div>
        </div>
      )}
    </div>
  );
};
