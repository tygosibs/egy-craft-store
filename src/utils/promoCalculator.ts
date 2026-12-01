import { CartEntry, PromoOffer } from '../types/platform';

export const DEFAULT_STORE_OFFERS: PromoOffer[] = [
  {
    id: 'off-pct-15',
    code: 'HERFA15',
    title: 'خصم 15% على الطلب',
    description: 'خصم فوري بنسبة 15% على جميع القطع اليدوية.',
    type: 'percent',
    value: 15,
    active: true,
  },
  {
    id: 'off-bogo-21',
    code: 'GIFT21',
    title: 'اختر قطعتين والثالثة هدية',
    description: 'اشترِ 2 قطعة واحصل على القطعة الثالثة (الأقل سعراً) مجاناً.',
    type: 'buy-x-get-y',
    value: 2,
    giftCount: 1,
    active: true,
  },
  {
    id: 'off-fixed-150',
    code: 'CRAFT150',
    title: 'خصم 150 ج.م',
    description: 'وفر 150 ج.م عند طلب بقيمة 1000 ج.م أو أكثر.',
    type: 'fixed',
    value: 150,
    minOrderAmount: 1000,
    active: true,
  },
  {
    id: 'off-freeship',
    code: 'FREESHIP',
    title: 'شحن مجاني لجميع المحافظات',
    description: 'إلغاء رسوم الشحن بالكامل على طلبك.',
    type: 'free-shipping',
    value: 0,
    active: true,
  },
];

export interface CartCalculationResult {
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  appliedOffer: PromoOffer | null;
  freeGiftNote: string | null;
  errorReason: string | null;
}

export function calculateCartWithPromo(
  cart: CartEntry[],
  offers: PromoOffer[],
  codeInput: string,
  baseShippingFee = 65,
  freeShippingThreshold = 2500
): CartCalculationResult {
  const subtotal = cart.reduce(
    (sum, item) => sum + (item.unitPrice ?? item.product.price) * item.quantity,
    0
  );
  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  let shippingFee = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : baseShippingFee;
  let discountAmount = 0;
  let appliedOffer: PromoOffer | null = null;
  let freeGiftNote: string | null = null;
  let errorReason: string | null = null;

  const trimmed = codeInput.trim().toUpperCase();
  if (trimmed) {
    const match = offers.find((o) => o.active && o.code.toUpperCase() === trimmed);
    if (!match) {
      errorReason = 'كود الخصم غير صالح أو غير متاح حالياً.';
    } else if (match.minOrderAmount && subtotal < match.minOrderAmount) {
      errorReason = `يتطلب الكود حداً أدنى للطلب ${match.minOrderAmount.toLocaleString('ar-EG')} ج.م.`;
    } else {
      appliedOffer = match;
      if (match.type === 'percent') {
        discountAmount = Math.round((subtotal * match.value) / 100);
      } else if (match.type === 'fixed') {
        discountAmount = Math.min(subtotal, match.value);
      } else if (match.type === 'free-shipping') {
        shippingFee = 0;
      } else if (match.type === 'buy-x-get-y') {
        const buyReq = Math.max(1, match.value || 2);
        const giftQty = Math.max(1, match.giftCount || 1);
        const groupSize = buyReq + giftQty;

        // Expand unit prices sorted ascending so cheapest eligible units become free gifts
        const unitPrices: number[] = [];
        for (const entry of cart) {
          const itemPrice = entry.unitPrice ?? entry.product.price;
          for (let q = 0; q < entry.quantity; q++) {
            unitPrices.push(itemPrice);
          }
        }
        unitPrices.sort((a, b) => a - b);

        if (totalQty < groupSize) {
          // Helpful guidance: if user has >= buyReq, still reward or notify
          if (totalQty >= buyReq) {
            errorReason = `أضف ${groupSize - totalQty} قطعة إضافية للسلة للحصول على الهدية مجاناً!`;
            appliedOffer = null;
          } else {
            errorReason = `اختر ${groupSize} قطع (ادفع ${buyReq} واحصل على ${giftQty} هدية مجانية).`;
            appliedOffer = null;
          }
        } else {
          const freeCount = Math.floor(totalQty / groupSize) * giftQty;
          discountAmount = unitPrices.slice(0, freeCount).reduce((s, p) => s + p, 0);
          freeGiftNote = `تم احتساب ${freeCount} قطعة هدية مجانية بقيمة ${discountAmount.toLocaleString('ar-EG')} ج.م`;
        }
      }
    }
  }

  const total = Math.max(0, subtotal - discountAmount + shippingFee);
  return {
    subtotal,
    discountAmount,
    shippingFee,
    total,
    appliedOffer,
    freeGiftNote,
    errorReason,
  };
}
