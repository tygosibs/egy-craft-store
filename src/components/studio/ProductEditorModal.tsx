import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Upload,
  Plus,
  Trash2,
  Video,
  Link2,
  Layers,
  Ruler,
  Share2,
} from 'lucide-react';
import {
  CustomWorkshopEntry,
  ProductBadge,
  ProductItem,
  ProductVariantOption,
} from '../../types/platform';
import { parseInteractiveMedia } from '../../utils/mediaParser';
import { GENERATED_ASSETS } from '../../data/themes';
import {
  getItemTypesForSubcategory,
  getMergedWorkshops,
  getSubcategoriesForWorkshop,
} from '../../data/craftTaxonomy';

interface ProductEditorModalProps {
  product: ProductItem | null;
  isNew?: boolean;
  customWorkshops?: CustomWorkshopEntry[];
  allProducts?: ProductItem[];
  onAddCustomTaxonomy?: (workshop: string, subcategory?: string, itemType?: string) => void;
  onClose: () => void;
  onSave: (product: ProductItem) => void;
  onDelete?: (productId: string) => void;
  onShareProduct?: (product: ProductItem) => void;
}

export const ProductEditorModal: React.FC<ProductEditorModalProps> = ({
  product,
  isNew = false,
  customWorkshops,
  allProducts,
  onAddCustomTaxonomy,
  onClose,
  onSave,
  onDelete,
  onShareProduct,
}) => {
  const [form, setForm] = useState<ProductItem | null>(product);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [variantRows, setVariantRows] = useState<ProductVariantOption[]>([]);
  const [customWorkshopMode, setCustomWorkshopMode] = useState(false);
  const [customSubcategoryMode, setCustomSubcategoryMode] = useState(false);
  const [customItemTypeMode, setCustomItemTypeMode] = useState(false);

  const mergedWorkshops = useMemo(
    () => getMergedWorkshops(customWorkshops, allProducts),
    [customWorkshops, allProducts]
  );

  useEffect(() => {
    if (!product) {
      setForm(null);
      setVariantRows([]);
      return;
    }

    const defaultWorkshop = product.workshopStyle || mergedWorkshops[0]?.name || '';
    const subs = getSubcategoriesForWorkshop(defaultWorkshop, customWorkshops, allProducts);
    const defaultSub = product.craftSubcategory || subs[0]?.name || '';
    const types = getItemTypesForSubcategory(
      defaultWorkshop,
      defaultSub,
      customWorkshops,
      allProducts
    );
    const defaultItem = product.itemType || product.category || types[0] || '';

    setForm({
      ...product,
      images: [...product.images],
      workshopStyle: product.workshopStyle || defaultWorkshop,
      craftSubcategory: product.craftSubcategory || defaultSub,
      itemType: defaultItem,
      category: defaultItem || product.category,
    });

    if (product.variantOptions && product.variantOptions.length > 0) {
      setVariantRows(product.variantOptions.map((v) => ({ ...v })));
    } else if (product.variants && product.variants.length > 0) {
      setVariantRows(
        product.variants.map((label, idx) => ({
          id: `v-${idx + 1}`,
          label,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
        }))
      );
    } else {
      setVariantRows([
        {
          id: 'v-1',
          label: 'مقاس قياسي',
          price: product.price,
          compareAtPrice: product.compareAtPrice,
        },
      ]);
    }
    setCustomWorkshopMode(
      Boolean(defaultWorkshop && !mergedWorkshops.some((w) => w.name === defaultWorkshop))
    );
    setCustomSubcategoryMode(
      Boolean(defaultSub && subs.length > 0 && !subs.some((s) => s.name === defaultSub))
    );
    setCustomItemTypeMode(
      Boolean(defaultItem && types.length > 0 && !types.includes(defaultItem))
    );
  }, [product, mergedWorkshops, customWorkshops, allProducts]);

  const subcategories = useMemo(
    () => getSubcategoriesForWorkshop(form?.workshopStyle, customWorkshops, allProducts),
    [form?.workshopStyle, customWorkshops, allProducts]
  );

  const itemTypes = useMemo(
    () =>
      getItemTypesForSubcategory(
        form?.workshopStyle,
        form?.craftSubcategory,
        customWorkshops,
        allProducts
      ),
    [form?.workshopStyle, form?.craftSubcategory, customWorkshops, allProducts]
  );

  if (!form) return null;

  const mediaDetection = parseInteractiveMedia(form.videoUrl);

  const handleWorkshopChange = (nextWorkshop: string) => {
    const nextSubs = getSubcategoriesForWorkshop(nextWorkshop, customWorkshops, allProducts);
    const firstSub = nextSubs[0]?.name || '';
    const nextTypes = getItemTypesForSubcategory(
      nextWorkshop,
      firstSub,
      customWorkshops,
      allProducts
    );
    const firstType = nextTypes[0] || '';
    setCustomSubcategoryMode(nextSubs.length === 0);
    setCustomItemTypeMode(nextTypes.length === 0);
    setForm((prev) =>
      prev
        ? {
            ...prev,
            workshopStyle: nextWorkshop,
            craftSubcategory: firstSub,
            itemType: firstType,
            category: firstType || nextWorkshop,
          }
        : prev
    );
  };

  const handleSubcategoryChange = (nextSub: string) => {
    const nextTypes = getItemTypesForSubcategory(
      form.workshopStyle,
      nextSub,
      customWorkshops,
      allProducts
    );
    const firstType = nextTypes[0] || '';
    setCustomItemTypeMode(nextTypes.length === 0);
    setForm((prev) =>
      prev
        ? {
            ...prev,
            craftSubcategory: nextSub,
            itemType: firstType,
            category: firstType || nextSub,
          }
        : prev
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) =>
          prev ? { ...prev, images: [...prev.images, reader.result as string] } : prev
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddVariantRow = (presetLabel?: string) => {
    const nextIdx = variantRows.length + 1;
    setVariantRows((prev) => [
      ...prev,
      {
        id: `v-${Date.now()}-${nextIdx}`,
        label: presetLabel || `مقاس ${nextIdx}`,
        dimensions: '',
        price: form.price || 500,
      },
    ]);
  };

  const handleUpdateVariantRow = (
    id: string,
    patch: Partial<ProductVariantOption>
  ) => {
    setVariantRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const handleRemoveVariantRow = (id: string) => {
    setVariantRows((prev) => prev.filter((row) => row.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedVariants = variantRows
      .map((v) => ({ ...v, label: v.label.trim() }))
      .filter((v) => v.label.length > 0);

    const primaryPrice =
      cleanedVariants.length > 0 ? cleanedVariants[0].price : form.price;
    const primaryCompare =
      cleanedVariants.length > 0 && cleanedVariants[0].compareAtPrice
        ? cleanedVariants[0].compareAtPrice
        : form.compareAtPrice;

    const finalWorkshop = (form.workshopStyle || '').trim();
    const finalSubcategory = (form.craftSubcategory || '').trim();
    const finalCategory = (form.itemType || form.category || finalSubcategory || finalWorkshop || 'أعمال يدوية').trim();

    if (finalWorkshop && onAddCustomTaxonomy) {
      onAddCustomTaxonomy(finalWorkshop, finalSubcategory || undefined, finalCategory);
    }

    onSave({
      ...form,
      workshopStyle: finalWorkshop || undefined,
      craftSubcategory: finalSubcategory || undefined,
      itemType: finalCategory,
      category: finalCategory,
      price: primaryPrice,
      compareAtPrice: primaryCompare,
      images: form.images.length > 0 ? form.images : [GENERATED_ASSETS.ceramicVase],
      variants: cleanedVariants.map((v) => v.label),
      variantOptions: cleanedVariants,
    });
    onClose();
  };

  const inputCls =
    'w-full px-3 py-2 text-sm border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none focus:border-stone-700 dark:focus:border-stone-400';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92dvh] overflow-y-auto rounded-xl bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-700 shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-700 flex items-center justify-between gap-2 sticky top-0 bg-white dark:bg-stone-900 z-10">
          <h3 className="text-base font-bold">
            {isNew ? 'إضافة صنف / معروض جديد' : 'تعديل الصنف والمقاسات والتصنيف'}
          </h3>
          <div className="flex items-center gap-2">
            {!isNew && onShareProduct && (
              <button
                type="button"
                onClick={() => onShareProduct(form)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>مشاركة رابط الصنف</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {/* 1. 3-Tier Workshop Taxonomy */}
          <div className="p-4 rounded-xl border border-amber-300/70 dark:border-amber-800/70 bg-amber-50/50 dark:bg-amber-950/20 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-stone-900 dark:text-stone-100">
              <Layers className="w-4 h-4 text-amber-600" />
              <span>
                تصنيف الورشة المتدرج (أسلوب الورشة الرئيسي ← القسم الفرعي ← نوع القطعة)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Tier 1: Workshop Style (with inline Add Custom Workshop) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <label className="text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                    1. أسلوب الورشة ({mergedWorkshops.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomWorkshopMode((m) => {
                        const next = !m;
                        if (next) {
                          setCustomSubcategoryMode(true);
                          setCustomItemTypeMode(true);
                          setForm((prev) =>
                            prev ? { ...prev, workshopStyle: '', craftSubcategory: '', itemType: '' } : prev
                          );
                        } else {
                          handleWorkshopChange(mergedWorkshops[0]?.name || '');
                        }
                        return next;
                      });
                    }}
                    className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 hover:underline"
                  >
                    {customWorkshopMode ? 'اختر ورشة جاهزة' : '+ إضافة ورشة'}
                  </button>
                </div>
                {customWorkshopMode ? (
                  <input
                    type="text"
                    required
                    value={form.workshopStyle || ''}
                    onChange={(e) => setForm({ ...form, workshopStyle: e.target.value })}
                    placeholder="اكتب اسم الورشة الجديدة..."
                    className={inputCls}
                  />
                ) : (
                  <select
                    value={form.workshopStyle || ''}
                    onChange={(e) => handleWorkshopChange(e.target.value)}
                    className={inputCls}
                  >
                    {mergedWorkshops.map((w) => (
                      <option key={w.id} value={w.name}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Tier 2: Subcategory (with inline Add Custom Subcategory) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <label className="text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                    2. التصنيف الفرعي
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomSubcategoryMode((m) => {
                        const next = !m;
                        if (next) {
                          setCustomItemTypeMode(true);
                          setForm((prev) =>
                            prev ? { ...prev, craftSubcategory: '', itemType: '' } : prev
                          );
                        } else if (subcategories[0]) {
                          handleSubcategoryChange(subcategories[0].name);
                        }
                        return next;
                      });
                    }}
                    className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 hover:underline"
                  >
                    {customSubcategoryMode && subcategories.length > 0
                      ? 'اختر من القائمة'
                      : '+ تصنيف فرعي'}
                  </button>
                </div>
                {customSubcategoryMode || subcategories.length === 0 ? (
                  <input
                    type="text"
                    required
                    value={form.craftSubcategory || ''}
                    onChange={(e) => setForm({ ...form, craftSubcategory: e.target.value })}
                    placeholder="اكتب التصنيف الفرعي (مثال: مكرمية...)"
                    className={inputCls}
                  />
                ) : (
                  <select
                    value={form.craftSubcategory || ''}
                    onChange={(e) => handleSubcategoryChange(e.target.value)}
                    className={inputCls}
                  >
                    {subcategories.map((sub) => (
                      <option key={sub.id} value={sub.name}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Tier 3: Item Type (with inline Add Custom Item Type) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <label className="text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                    3. تصنيف المنتج
                  </label>
                  <button
                    type="button"
                    onClick={() => setCustomItemTypeMode((m) => !m)}
                    className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 hover:underline"
                  >
                    {customItemTypeMode && itemTypes.length > 0 ? 'اختر من القائمة' : '+ تصنيف منتج'}
                  </button>
                </div>
                {customItemTypeMode || itemTypes.length === 0 ? (
                  <input
                    type="text"
                    required
                    value={form.itemType || ''}
                    onChange={(e) =>
                      setForm({ ...form, itemType: e.target.value, category: e.target.value })
                    }
                    placeholder="اكتب نوع القطعة (مثال: مراجيح، رنر...)"
                    className={inputCls}
                  />
                ) : (
                  <select
                    value={form.itemType || ''}
                    onChange={(e) =>
                      setForm({ ...form, itemType: e.target.value, category: e.target.value })
                    }
                    className={inputCls}
                  >
                    {itemTypes.map((tp) => (
                      <option key={tp} value={tp}>
                        {tp}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>

          {/* 2. Product Name & Description */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                اسم المنتج / القطعة
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputCls}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                وصف مختصر (يظهر في البطاقة)
              </label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
              الوصف الكامل وتفاصيل الصنعة والخامات
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputCls}
            />
          </div>

          {/* 3. Multi-Size / Variable Pricing Matrix (1, 2, 10+ sizes or custom) */}
          <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/70 dark:bg-stone-800/40 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-stone-900 dark:text-stone-100">
                <Ruler className="w-4 h-4 text-amber-600" />
                <span>المقاسات والأسعار المتعددة (أضف مقاساً أو 2 أو 10 أو حسب الاختيار)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleAddVariantRow('مقاس حسب الاختيار')}
                  className="px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700"
                >
                  + حسب الاختيار
                </button>
                <button
                  type="button"
                  onClick={() => handleAddVariantRow()}
                  className="px-2.5 py-1.5 text-[11px] font-semibold rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة مقاس بسعر</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {variantRows.map((row, idx) => (
                <div
                  key={row.id}
                  className="grid grid-cols-12 gap-2 items-center bg-white dark:bg-stone-900 p-2 rounded-lg border border-stone-200 dark:border-stone-700"
                >
                  <div className="col-span-12 sm:col-span-5">
                    <input
                      type="text"
                      required
                      value={row.label}
                      onChange={(e) =>
                        handleUpdateVariantRow(row.id, { label: e.target.value })
                      }
                      placeholder={`مثال: مقاس ${idx + 1} (60×90 سم)`}
                      className="w-full px-2.5 py-1.5 text-xs border border-stone-300 dark:border-stone-700 rounded bg-transparent"
                    />
                  </div>
                  <div className="col-span-5 sm:col-span-3">
                    <input
                      type="number"
                      required
                      min={0}
                      value={row.price}
                      onChange={(e) =>
                        handleUpdateVariantRow(row.id, { price: Number(e.target.value) })
                      }
                      placeholder="السعر"
                      className="w-full px-2.5 py-1.5 text-xs border border-stone-300 dark:border-stone-700 rounded bg-transparent tabular-nums"
                    />
                  </div>
                  <div className="col-span-5 sm:col-span-3">
                    <input
                      type="number"
                      min={0}
                      value={row.compareAtPrice || ''}
                      onChange={(e) =>
                        handleUpdateVariantRow(row.id, {
                          compareAtPrice: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      placeholder="قبل الخصم"
                      className="w-full px-2.5 py-1.5 text-xs border border-stone-300 dark:border-stone-700 rounded bg-transparent tabular-nums"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      disabled={variantRows.length <= 1}
                      onClick={() => handleRemoveVariantRow(row.id)}
                      className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded disabled:opacity-30"
                      title="حذف المقاس"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                  العملة
                </label>
                <input
                  type="text"
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                  المخزون المتاح
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                  className={`${inputCls} tabular-nums`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                  تمييز العرض
                </label>
                <select
                  value={form.badge || ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      badge: (e.target.value || undefined) as ProductBadge | undefined,
                    })
                  }
                  className={inputCls}
                >
                  <option value="">عادي</option>
                  <option value="bestseller">الأكثر مبيعاً</option>
                  <option value="most-requested">الأكثر طلباً</option>
                  <option value="offer">عرض خاص وخصم</option>
                  <option value="limited">إصدار محدود</option>
                  <option value="new">جديد الورشة</option>
                </select>
              </div>
            </div>
          </div>

          {/* 4. Images Manager (Displayed FIRST on all themes!) */}
          <div className="space-y-2.5 pt-2 border-t border-stone-200 dark:border-stone-700">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                صور المنتج (تُعرض الصور دائماً أولاً لسرعة التحميل)
              </label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-lg cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>رفع صورة من جهازك</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                dir="ltr"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="أو الصق رابط صورة مباشر (https://...)"
                className="flex-1 min-w-0 px-3 py-1.5 text-xs border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-stone-800"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newImageUrl.trim()) return;
                  setForm({ ...form, images: [...form.images, newImageUrl.trim()] });
                  setNewImageUrl('');
                }}
                className="px-3 py-1.5 text-xs font-medium bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-lg inline-flex items-center gap-1 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {form.images.map((img, i) => (
                <div
                  key={`${img}-${i}`}
                  className="relative w-20 h-16 rounded-lg overflow-hidden border border-stone-200 dark:border-stone-700 group"
                >
                  <img
                    src={img}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        images: form.images.filter((_, idx) => idx !== i),
                      })
                    }
                    className="absolute top-1 left-1 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Optional Smart Video & Interactive Link (Shown after images on click) */}
          <div className="space-y-3 pt-3 border-t border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/60 p-4 rounded-xl">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                <Video className="w-4 h-4 text-amber-600" />
                <span>رابط فيديو اختياري (يوتيوب، شورتس، تيك توك، فيسبوك — يفتح بعد الصور)</span>
              </label>
              <input
                type="url"
                dir="ltr"
                value={form.videoUrl || ''}
                onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                placeholder="https://www.youtube.com/shorts/... أو https://www.tiktok.com/..."
                className="w-full px-3 py-2 text-xs border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-stone-900"
              />
              {form.videoUrl && (
                <p className="text-[11px] text-stone-600 dark:text-stone-400">
                  تم التعرف تلقائياً على المنصة: <strong>{mediaDetection.platformLabel}</strong>
                  {mediaDetection.kind === 'tiktok' && ' · وضع العرض العمودي بدون أسهم جانبية'}
                  {mediaDetection.isVertical && mediaDetection.kind !== 'tiktok' && ' · عرض رأسي (ستوري)'}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>رابط تفاعلي يظهر مع الصور</span>
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={form.interactiveLink || ''}
                  onChange={(e) => setForm({ ...form, interactiveLink: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-xs border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-stone-900"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                  نص الزر التفاعلي
                </label>
                <input
                  type="text"
                  value={form.interactiveLabel || ''}
                  onChange={(e) => setForm({ ...form, interactiveLabel: e.target.value })}
                  placeholder="مثال: شاهد طريقة الصنع / طلب مخصص"
                  className="w-full px-3 py-2 text-xs border border-stone-300 dark:border-stone-700 rounded-lg bg-white dark:bg-stone-900"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-stone-200 dark:border-stone-700">
            {!isNew && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(form.id);
                  onClose();
                }}
                className="px-4 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg"
              >
                حذف الصنف
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold border border-stone-300 dark:border-stone-700 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-lg hover:opacity-90"
              >
                حفظ التغييرات
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
