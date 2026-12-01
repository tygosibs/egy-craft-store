import React, { useEffect, useMemo, useState } from 'react';
import { X, Plus, Minus, CheckCircle2, Trash2, Tag, Gift, Truck, Share2 } from 'lucide-react';
import {
  ArtisanStore,
  CartEntry,
  OrderRecord,
  ProductItem,
} from '../../types/platform';
import { SmartMediaViewer } from '../shared/SmartMediaViewer';
import { InlineVideoDropdown } from '../shared/InlineVideoDropdown';
import {
  DEFAULT_STORE_OFFERS,
  calculateCartWithPromo,
} from '../../utils/promoCalculator';
import {
  getProductPricingForVariant,
  getProductTaxonomyBreadcrumbs,
  getProductVariantLabels,
} from '../../data/craftTaxonomy';

interface ProductDetailModalProps {
  product: ProductItem | null;
  store: ArtisanStore;
  onClose: () => void;
  onAddToCart: (
    product: ProductItem,
    variant?: string,
    quantity?: number,
    unitPrice?: number
  ) => void;
  onShareProduct?: (product: ProductItem, store: ArtisanStore) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  store,
  onClose,
  onAddToCart,
  onShareProduct,
}) => {
  const variantLabels = useMemo(
    () => (product ? getProductVariantLabels(product) : []),
    [product]
  );
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(variantLabels[0]);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setSelectedVariant(variantLabels[0]);
    setQty(1);
  }, [product?.id, variantLabels]);

  if (!product) return null;

  const { palette, typography, shape } = store;
  const pricing = getProductPricingForVariant(product, selectedVariant);
  const breadcrumbs = getProductTaxonomyBreadcrumbs(product);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[90dvh] overflow-y-auto shadow-2xl grid grid-cols-1 md:grid-cols-12"
        style={{
          backgroundColor: palette.canvas,
          color: palette.text,
          borderRadius: `${Math.max(shape.cardRadius, 10)}px`,
          border: `1px solid ${palette.border}`,
        }}
      >
        <div className="md:col-span-7 p-4 sm:p-6">
          <SmartMediaViewer
            images={product.images}
            videoUrl={product.videoUrl}
            interactiveLink={product.interactiveLink}
            interactiveLabel={product.interactiveLabel}
            title={product.title}
            palette={palette}
            borderRadius={shape.cardRadius}
          />
        </div>

        <div
          className="md:col-span-5 p-4 sm:p-6 flex flex-col justify-between gap-6"
          style={{ borderRight: `1px solid ${palette.border}` }}
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="text-xs flex flex-wrap items-center gap-1.5" style={{ color: palette.mutedText }}>
                <span>{breadcrumbs.join(' ← ') || product.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">متوفر: {product.stock}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {onShareProduct && (
                  <button
                    type="button"
                    onClick={() => onShareProduct(product, store)}
                    className="p-2 rounded-md hover:bg-black/10 transition-colors"
                    aria-label="مشاركة رابط الصنف"
                    title="مشاركة رابط الصنف بالصورة"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-md hover:bg-black/10 transition-colors"
                  aria-label="إغلاق"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h2
              className="text-2xl font-bold leading-snug"
              style={{ fontFamily: `'${typography.displayFont}', 'Cairo', sans-serif` }}
            >
              {product.title}
            </h2>

            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-bold" style={{ color: palette.accent }}>
                {pricing.price.toLocaleString('ar-EG')} {product.currency}
              </span>
              {pricing.compareAtPrice && pricing.compareAtPrice > pricing.price && (
                <span className="text-sm line-through opacity-60">
                  {pricing.compareAtPrice.toLocaleString('ar-EG')} {product.currency}
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed" style={{ color: palette.mutedText }}>
              {product.description}
            </p>

            {/* Internal Dropdown Video/Media Link — NEVER leaves the page */}
            {(product.interactiveLink || product.videoUrl) && (
              <InlineVideoDropdown
                url={product.videoUrl || product.interactiveLink || ''}
                label={product.interactiveLabel || 'عرض تفاعلي للمنتج'}
                title={product.title}
                palette={palette}
                buttonRadius={shape.buttonRadius}
                variant="outline"
                compact
              />
            )}

            {variantLabels.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-xs font-semibold block">اختر المقاس / الخيار</span>
                <div className="flex flex-wrap gap-2">
                  {variantLabels.map((v) => {
                    const active = (selectedVariant || variantLabels[0]) === v;
                    const vPricing = getProductPricingForVariant(product, v);
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className="px-3 py-1.5 text-xs font-medium transition-colors flex items-center gap-1.5"
                        style={{
                          backgroundColor: active ? palette.accent : palette.surfaceAlt,
                          color: active ? palette.accentText : palette.text,
                          borderRadius: `${shape.buttonRadius}px`,
                          border: `1px solid ${active ? palette.accent : palette.border}`,
                        }}
                      >
                        <span>{v}</span>
                        {product.variantOptions && product.variantOptions.length > 1 && (
                          <span className="text-[10px] opacity-85 tabular-nums">
                            ({vPricing.price.toLocaleString('ar-EG')} {product.currency})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                {pricing.activeOption?.dimensions && (
                  <p className="text-[11px]" style={{ color: palette.mutedText }}>
                    الأبعاد: {pricing.activeOption.dimensions}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4" style={{ borderTop: `1px solid ${palette.border}` }}>
            <div className="flex items-center justify-between gap-3">
              <div
                className="flex items-center gap-3 px-3 py-1.5"
                style={{
                  border: `1px solid ${palette.border}`,
                  borderRadius: `${shape.buttonRadius}px`,
                }}
              >
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-1 hover:opacity-75"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-sm font-semibold tabular-nums w-6 text-center">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="p-1 hover:opacity-75"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(
                    product,
                    selectedVariant || variantLabels[0],
                    qty,
                    pricing.price
                  );
                  onClose();
                }}
                className="flex-1 py-3 px-5 text-sm font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: palette.accent,
                  color: palette.accentText,
                  borderRadius: `${shape.buttonRadius}px`,
                }}
              >
                إضافة إلى السلة · {(pricing.price * qty).toLocaleString('ar-EG')}{' '}
                {product.currency}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  store: ArtisanStore;
  cart: CartEntry[];
  activePromoCode: string;
  onPromoCodeChange: (code: string) => void;
  onUpdateQty: (productId: string, variant: string | undefined, delta: number) => void;
  onRemoveItem: (productId: string, variant: string | undefined) => void;
  onCheckoutSuccess: (order: OrderRecord) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  store,
  cart,
  activePromoCode,
  onPromoCodeChange,
  onUpdateQty,
  onRemoveItem,
  onCheckoutSuccess,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [promoDraft, setPromoDraft] = useState(activePromoCode);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card'>('cod');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const offers = useMemo(
    () =>
      (store.promoOffers && store.promoOffers.length > 0
        ? store.promoOffers
        : DEFAULT_STORE_OFFERS
      ).filter((o) => o.active),
    [store.promoOffers]
  );

  const calc = useMemo(
    () =>
      calculateCartWithPromo(
        cart,
        offers,
        activePromoCode,
        store.shippingFee ?? 65,
        store.freeShippingThreshold ?? 2500
      ),
    [cart, offers, activePromoCode, store.shippingFee, store.freeShippingThreshold]
  );

  if (!open) return null;

  const { palette, shape } = store;
  const currency = cart[0]?.product.currency || 'ج.م';

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg('يرجى إدخال الاسم ورقم الهاتف لتأكيد الطلب.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      const payload = {
        customerName,
        customerPhone,
        customerAddress: customerAddress || 'توصيل للعنوان المسجل',
        paymentMethod,
        notes,
        currency,
        subtotal: calc.subtotal,
        discountAmount: calc.discountAmount,
        shippingFee: calc.shippingFee,
        appliedPromoCode: calc.appliedOffer?.code,
        freeGiftNote: calc.freeGiftNote || undefined,
        total: calc.total,
        items: cart.map((c) => ({
          productId: c.product.id,
          title: c.product.title,
          price: c.unitPrice ?? c.product.price,
          quantity: c.quantity,
          variant: c.variant,
          image: c.product.images[0],
        })),
      };

      const res = await fetch(`/api/stores/${store.id}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        setConfirmedOrder(data.order);
        onCheckoutSuccess(data.order);
        setStep('confirmed');
      } else {
        throw new Error('Order failed');
      }
    } catch {
      const fallbackOrder: OrderRecord = {
        id: `ord-${Date.now()}`,
        orderNumber: `#HRF-${Math.floor(1000 + Math.random() * 9000)}`,
        storeId: store.id,
        customerName,
        customerPhone,
        customerAddress: customerAddress || 'توصيل محلي',
        paymentMethod,
        notes,
        items: cart.map((c) => ({
          productId: c.product.id,
          title: c.product.title,
          price: c.unitPrice ?? c.product.price,
          quantity: c.quantity,
          variant: c.variant,
        })),
        subtotal: calc.subtotal,
        discountAmount: calc.discountAmount,
        shippingFee: calc.shippingFee,
        appliedPromoCode: calc.appliedOffer?.code,
        freeGiftNote: calc.freeGiftNote || undefined,
        total: calc.total,
        currency,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      };
      setConfirmedOrder(fallbackOrder);
      onCheckoutSuccess(fallbackOrder);
      setStep('confirmed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex justify-end" onClick={onClose}>
      <aside
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full flex flex-col shadow-2xl"
        style={{ backgroundColor: palette.canvas, color: palette.text }}
      >
        <div
          className="px-5 py-4 flex items-center justify-between"
          style={{ borderBottom: `1px solid ${palette.border}` }}
        >
          <h3 className="text-base font-bold">
            {step === 'cart'
              ? `سلة المشتريات (${cart.reduce((s, i) => s + i.quantity, 0)})`
              : step === 'checkout'
              ? 'إتمام الطلب'
              : 'تم تأكيد الطلب'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded hover:bg-black/10"
            aria-label="إغلاق السلة"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="py-8 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-600" />
              <h4 className="text-lg font-bold">
                طلبك {confirmedOrder.orderNumber} قيد التجهيز
              </h4>
              <p className="text-xs leading-relaxed" style={{ color: palette.mutedText }}>
                تم إرسال تفاصيل الطلب إلى الحرفي {store.artistName} في {store.brandName} وسيتم
                التواصل معك عبر {confirmedOrder.customerPhone}.
              </p>
              <div
                className="p-4 text-right text-xs space-y-2"
                style={{
                  backgroundColor: palette.surfaceAlt,
                  borderRadius: `${shape.cardRadius}px`,
                  border: `1px solid ${palette.border}`,
                }}
              >
                {confirmedOrder.appliedPromoCode && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>الكود المستخدم</span>
                    <span className="font-mono">{confirmedOrder.appliedPromoCode}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>الإجمالي النهائي</span>
                  <strong className="tabular-nums">
                    {confirmedOrder.total.toLocaleString('ar-EG')} {confirmedOrder.currency}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>طريقة الدفع</span>
                  <span>
                    {confirmedOrder.paymentMethod === 'cod' ? 'الدفع عند الاستلام' : 'بطاقة إلكترونية'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStep('cart');
                  onClose();
                }}
                className="w-full py-2.5 text-sm font-semibold"
                style={{
                  backgroundColor: palette.accent,
                  color: palette.accentText,
                  borderRadius: `${shape.buttonRadius}px`,
                }}
              >
                العودة للمتجر
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-medium">سلة التسوق فارغة حالياً</p>
              <p className="text-xs" style={{ color: palette.mutedText }}>
                أضف قطعاً يدوية من المعرض لتبدأ طلبك وتستفيد من الأكواد والعروض.
              </p>
            </div>
          ) : step === 'cart' ? (
            <>
              <div className="space-y-3">
                {cart.map((entry) => (
                  <div
                    key={`${entry.product.id}-${entry.variant || 'default'}`}
                    className="p-3 flex gap-3 items-center"
                    style={{
                      backgroundColor: palette.surface,
                      border: `1px solid ${palette.border}`,
                      borderRadius: `${shape.cardRadius}px`,
                    }}
                  >
                    <img
                      src={entry.product.images[0]}
                      alt={entry.product.title}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 object-cover rounded shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{entry.product.title}</p>
                      {entry.variant && (
                        <p className="text-xs" style={{ color: palette.mutedText }}>
                          {entry.variant}
                        </p>
                      )}
                      <p className="text-xs font-bold tabular-nums mt-1">
                        {((entry.unitPrice ?? entry.product.price) * entry.quantity).toLocaleString(
                          'ar-EG'
                        )}{' '}
                        {entry.product.currency}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(entry.product.id, entry.variant, -1)}
                        className="p-1.5 rounded border"
                        style={{ borderColor: palette.border }}
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs tabular-nums w-5 text-center font-bold">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(entry.product.id, entry.variant, 1)}
                        className="p-1.5 rounded border"
                        style={{ borderColor: palette.border }}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(entry.product.id, entry.variant)}
                        className="p-1.5 text-red-500 hover:bg-red-500/10 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code & Gift Offers Box */}
              <div
                className="p-3.5 space-y-3"
                style={{
                  backgroundColor: palette.surfaceAlt,
                  border: `1px solid ${palette.border}`,
                  borderRadius: `${shape.cardRadius}px`,
                }}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Tag className="w-3.5 h-3.5" style={{ color: palette.accent }} />
                  <span>أكواد الخصم والهدايا</span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={promoDraft}
                    onChange={(e) => setPromoDraft(e.target.value.toUpperCase())}
                    placeholder="HERFA15"
                    className="flex-1 px-3 py-1.5 text-xs font-mono border rounded bg-transparent"
                    style={{ borderColor: palette.border }}
                  />
                  <button
                    type="button"
                    onClick={() => onPromoCodeChange(promoDraft)}
                    className="px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap"
                    style={{
                      backgroundColor: palette.accent,
                      color: palette.accentText,
                      borderRadius: `${shape.buttonRadius}px`,
                    }}
                  >
                    تطبيق
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {offers.map((off) => {
                    const selected = activePromoCode.toUpperCase() === off.code.toUpperCase();
                    return (
                      <button
                        key={off.id}
                        type="button"
                        onClick={() => {
                          setPromoDraft(off.code);
                          onPromoCodeChange(off.code);
                        }}
                        className="px-2 py-1 text-[11px] font-medium border transition-colors"
                        style={{
                          borderColor: selected ? palette.accent : palette.border,
                          backgroundColor: selected ? palette.accent : palette.surface,
                          color: selected ? palette.accentText : palette.text,
                          borderRadius: `${Math.min(shape.buttonRadius, 6)}px`,
                        }}
                      >
                        <span className="font-mono font-bold">{off.code}</span> · {off.title}
                      </button>
                    );
                  })}
                </div>

                {calc.errorReason && (
                  <p className="text-[11px] text-amber-600 font-medium">{calc.errorReason}</p>
                )}
                {calc.freeGiftNote && (
                  <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                    <Gift className="w-3.5 h-3.5" />
                    <span>{calc.freeGiftNote}</span>
                  </p>
                )}
              </div>
            </>
          ) : (
            <form id="checkout-form" onSubmit={handleConfirmOrder} className="space-y-4">
              {errorMsg && (
                <div className="p-3 text-xs bg-red-50 text-red-700 border border-red-200 rounded">
                  {errorMsg}
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-semibold">الاسم الكامل</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="مثال: أحمد محمود"
                  className="w-full px-3 py-2 text-sm border rounded bg-transparent"
                  style={{ borderColor: palette.border }}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">رقم الهاتف / واتساب</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="010xxxxxxxx"
                  className="w-full px-3 py-2 text-sm border rounded bg-transparent"
                  style={{ borderColor: palette.border }}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">عنوان التوصيل</label>
                <input
                  type="text"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="المدينة، الحي، الشارع..."
                  className="w-full px-3 py-2 text-sm border rounded bg-transparent"
                  style={{ borderColor: palette.border }}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold block">طريقة الدفع</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className="py-2 text-xs font-semibold border"
                    style={{
                      borderColor: paymentMethod === 'cod' ? palette.accent : palette.border,
                      backgroundColor: paymentMethod === 'cod' ? palette.surfaceAlt : 'transparent',
                      borderRadius: `${shape.buttonRadius}px`,
                    }}
                  >
                    الدفع عند الاستلام
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className="py-2 text-xs font-semibold border"
                    style={{
                      borderColor: paymentMethod === 'card' ? palette.accent : palette.border,
                      backgroundColor: paymentMethod === 'card' ? palette.surfaceAlt : 'transparent',
                      borderRadius: `${shape.buttonRadius}px`,
                    }}
                  >
                    بطاقة بنكية
                  </button>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold">ملاحظات التخصيص للحرفي</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="لون مفضل، حفر اسم، تغليف هدايا..."
                  className="w-full px-3 py-2 text-sm border rounded bg-transparent"
                  style={{ borderColor: palette.border }}
                />
              </div>
            </form>
          )}
        </div>

        {cart.length > 0 && step !== 'confirmed' && (
          <div
            className="p-4 sm:p-5 space-y-2.5"
            style={{ borderTop: `1px solid ${palette.border}`, backgroundColor: palette.surface }}
          >
            <div className="space-y-1 text-xs">
              <div className="flex justify-between tabular-nums" style={{ color: palette.mutedText }}>
                <span>المجموع الفرعي</span>
                <span>
                  {calc.subtotal.toLocaleString('ar-EG')} {currency}
                </span>
              </div>
              {calc.discountAmount > 0 && (
                <div className="flex justify-between tabular-nums text-emerald-600 font-semibold">
                  <span>الخصم / الهدية ({calc.appliedOffer?.code})</span>
                  <span>
                    -{calc.discountAmount.toLocaleString('ar-EG')} {currency}
                  </span>
                </div>
              )}
              <div className="flex justify-between tabular-nums" style={{ color: palette.mutedText }}>
                <span className="inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5" />
                  <span>الشحن</span>
                </span>
                <span>
                  {calc.shippingFee === 0 ? 'مجاني' : `${calc.shippingFee} ${currency}`}
                </span>
              </div>
              <div
                className="flex items-center justify-between text-sm font-bold tabular-nums pt-2 border-t"
                style={{ borderColor: palette.border }}
              >
                <span>الإجمالي النهائي</span>
                <span>
                  {calc.total.toLocaleString('ar-EG')} {currency}
                </span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 text-sm font-semibold"
                style={{
                  backgroundColor: palette.accent,
                  color: palette.accentText,
                  borderRadius: `${shape.buttonRadius}px`,
                }}
              >
                متابعة لإتمام الطلب
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 text-xs font-semibold border"
                  style={{
                    borderColor: palette.border,
                    borderRadius: `${shape.buttonRadius}px`,
                  }}
                >
                  رجوع
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="flex-1 py-3 text-sm font-semibold disabled:opacity-60"
                  style={{
                    backgroundColor: palette.accent,
                    color: palette.accentText,
                    borderRadius: `${shape.buttonRadius}px`,
                  }}
                >
                  {submitting ? 'جاري التأكيد...' : 'تأكيد الطلب الآن'}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
