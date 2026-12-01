import React, { useEffect, useState } from 'react';
import { X, Upload, Plus, Trash2, Video, Link2 } from 'lucide-react';
import { ProductBadge, ProductItem } from '../../types/platform';
import { parseInteractiveMedia } from '../../utils/mediaParser';
import { GENERATED_ASSETS } from '../../data/themes';

interface ProductEditorModalProps {
  product: ProductItem | null;
  isNew?: boolean;
  onClose: () => void;
  onSave: (product: ProductItem) => void;
  onDelete?: (productId: string) => void;
}

export const ProductEditorModal: React.FC<ProductEditorModalProps> = ({
  product,
  isNew = false,
  onClose,
  onSave,
  onDelete,
}) => {
  const [form, setForm] = useState<ProductItem | null>(product);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [variantsText, setVariantsText] = useState('');

  useEffect(() => {
    setForm(product ? { ...product, images: [...product.images] } : null);
    setVariantsText(product?.variants?.join('، ') || '');
  }, [product]);

  if (!form) return null;

  const mediaDetection = parseInteractiveMedia(form.videoUrl);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedVariants = variantsText
      .split(/[,،]/)
      .map((s) => s.trim())
      .filter(Boolean);

    onSave({
      ...form,
      images: form.images.length > 0 ? form.images : [GENERATED_ASSETS.ceramicVase],
      variants: parsedVariants,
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
        className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-xl bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-700 shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-700 flex items-center justify-between sticky top-0 bg-white dark:bg-stone-900 z-10">
          <h3 className="text-base font-bold">
            {isNew ? 'إضافة صنف / معروض جديد' : 'تعديل وإعادة كتابة الصنف'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                اسم القطعة / الصنف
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
                التصنيف
              </label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputCls}
              />
            </div>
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

          <div className="space-y-1">
            <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
              الوصف الكامل وتفاصيل الصنعة
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                السعر
              </label>
              <input
                type="number"
                required
                min={0}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className={`${inputCls} tabular-nums`}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                قبل الخصم
              </label>
              <input
                type="number"
                min={0}
                value={form.compareAtPrice || ''}
                placeholder="اختياري"
                onChange={(e) =>
                  setForm({
                    ...form,
                    compareAtPrice: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className={`${inputCls} tabular-nums`}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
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
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                المخزون
              </label>
              <input
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                className={`${inputCls} tabular-nums`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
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
                <option value="">عادي (بدون تمييز)</option>
                <option value="bestseller">الأكثر مبيعاً</option>
                <option value="most-requested">الأكثر طلباً</option>
                <option value="offer">عرض خاص وخصم</option>
                <option value="limited">إصدار محدود</option>
                <option value="new">جديد الورشة</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                الخيارات / المقاسات (بفاصلة)
              </label>
              <input
                type="text"
                value={variantsText}
                onChange={(e) => setVariantsText(e.target.value)}
                placeholder="مثال: صغير، وسط، كبير"
                className={inputCls}
              />
            </div>
          </div>

          {/* Images Manager */}
          <div className="space-y-2.5 pt-2 border-t border-stone-200 dark:border-stone-700">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                صور المنتج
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

          {/* Smart Video & Interactive Link */}
          <div className="space-y-3 pt-3 border-t border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/60 p-4 rounded-xl">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                <Video className="w-4 h-4 text-amber-600" />
                <span>رابط فيديو متكامل (يوتيوب، شورتس، تيك توك، فيسبوك، أو MP4)</span>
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
                  <span>رابط تفاعلي يظهر مع الصور والفيديو</span>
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
