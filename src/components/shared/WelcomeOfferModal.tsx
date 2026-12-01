import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Copy, Gift, UserPlus, X } from 'lucide-react';
import { ThemePalette, ThemeShape, WelcomePopupConfig } from '../../types/platform';

interface WelcomeOfferModalProps {
  open: boolean;
  config: WelcomePopupConfig;
  storeOrMarketName: string;
  palette: ThemePalette;
  shape: ThemeShape;
  onClose: () => void;
  onApplyPromoCode: (code: string) => void;
  onOpenVendorRegister?: () => void;
}

export const WelcomeOfferModal: React.FC<WelcomeOfferModalProps> = ({
  open,
  config,
  storeOrMarketName,
  palette,
  shape,
  onClose,
  onApplyPromoCode,
  onOpenVendorRegister,
}) => {
  const [copied, setCopied] = useState(false);
  const [signupStep, setSignupStep] = useState<'offer' | 'form' | 'done'>('offer');
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(config.promoCode);
    } catch {
      // Clipboard fallback ignored
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handlePrimaryCta = () => {
    if (config.ctaAction === 'apply-code') {
      onApplyPromoCode(config.promoCode);
      onClose();
      return;
    }
    if (config.ctaAction === 'register-vendor' && onOpenVendorRegister) {
      onClose();
      onOpenVendorRegister();
      return;
    }
    setSignupStep('form');
  };

  const handleSubmitCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerContact.trim()) return;
    setSignupStep('done');
    if (config.promoCode) {
      onApplyPromoCode(config.promoCode);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            dir="rtl"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden shadow-2xl relative"
            style={{
              backgroundColor: palette.surface,
              color: palette.text,
              border: `1px solid ${palette.border}`,
              borderRadius: `${Math.max(14, shape.cardRadius + 4)}px`,
            }}
          >
            {/* Top Animated Accent Ribbon */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="h-1.5 w-full origin-right"
              style={{ backgroundColor: palette.accent }}
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق نافذة العرض"
              className="absolute top-4 left-4 z-10 w-9 h-9 rounded-lg flex items-center justify-center transition-opacity hover:opacity-80"
              style={{
                backgroundColor: palette.surfaceAlt,
                color: palette.text,
                border: `1px solid ${palette.border}`,
              }}
            >
              <X className="w-4 h-4" />
            </button>

            {config.imageUrl && (
              <div className="h-36 sm:h-44 w-full overflow-hidden relative">
                <img
                  src={config.imageUrl}
                  alt={config.headline}
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(to top, ${palette.surface}, transparent 75%)`,
                  }}
                />
              </div>
            )}

            <div className="p-5 sm:p-7 space-y-4">
              <div className="space-y-1.5">
                <p
                  className="text-xs font-bold tracking-wide flex items-center gap-1.5"
                  style={{ color: palette.accent }}
                >
                  <Gift className="w-4 h-4" />
                  <span>{config.badgeText || storeOrMarketName}</span>
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
                  {config.headline}
                </h2>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: palette.mutedText }}>
                  {config.subheadline}
                </p>
              </div>

              {config.promoCode && (
                <div
                  className="p-3.5 flex items-center justify-between gap-3"
                  style={{
                    backgroundColor: palette.surfaceAlt,
                    border: `1px dashed ${palette.accent}`,
                    borderRadius: `${Math.max(8, shape.buttonRadius)}px`,
                  }}
                >
                  <div>
                    <p className="text-[11px]" style={{ color: palette.mutedText }}>
                      كود الخصم الحصري
                    </p>
                    <p dir="ltr" className="text-lg font-mono font-extrabold tracking-wider">
                      {config.promoCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold transition-opacity hover:opacity-90 shrink-0 min-h-[38px]"
                    style={{
                      backgroundColor: palette.accent,
                      color: palette.accentText,
                      borderRadius: `${shape.buttonRadius}px`,
                    }}
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'تم النسخ' : 'نسخ الكود'}</span>
                  </button>
                </div>
              )}

              {signupStep === 'offer' && (
                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handlePrimaryCta}
                    className="flex-1 py-3 px-4 text-sm font-bold transition-opacity hover:opacity-90 flex items-center justify-center gap-2 min-h-[44px]"
                    style={{
                      backgroundColor: palette.accent,
                      color: palette.accentText,
                      borderRadius: `${shape.buttonRadius}px`,
                    }}
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{config.ctaText || 'سجّل الآن'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="py-3 px-4 text-xs font-semibold transition-opacity hover:opacity-75 min-h-[44px]"
                    style={{
                      border: `1px solid ${palette.border}`,
                      color: palette.mutedText,
                      borderRadius: `${shape.buttonRadius}px`,
                    }}
                  >
                    إغلاق ومواصلة التسوق
                  </button>
                </div>
              )}

              {signupStep === 'form' && (
                <form
                  onSubmit={handleSubmitCustomer}
                  className="space-y-2.5 pt-2 border-t"
                  style={{ borderColor: palette.border }}
                >
                  <p className="text-xs font-bold">سجّل بياناتك لتفعيل الخصم الفوري على السلة:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="الاسم الكامل"
                      className="px-3 py-2.5 text-xs rounded-lg bg-transparent"
                      style={{ border: `1px solid ${palette.border}` }}
                    />
                    <input
                      type="text"
                      required
                      value={customerContact}
                      onChange={(e) => setCustomerContact(e.target.value)}
                      placeholder="رقم الواتساب أو البريد"
                      className="px-3 py-2.5 text-xs rounded-lg bg-transparent"
                      style={{ border: `1px solid ${palette.border}` }}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 px-4 text-xs font-bold"
                      style={{
                        backgroundColor: palette.accent,
                        color: palette.accentText,
                        borderRadius: `${shape.buttonRadius}px`,
                      }}
                    >
                      تأكيد التسجيل وتفعيل {config.promoCode}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSignupStep('offer')}
                      className="px-3 py-2.5 text-xs"
                      style={{ border: `1px solid ${palette.border}`, borderRadius: `${shape.buttonRadius}px` }}
                    >
                      رجوع
                    </button>
                  </div>
                </form>
              )}

              {signupStep === 'done' && (
                <div
                  className="p-3.5 text-xs font-semibold flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: palette.surfaceAlt,
                    border: `1px solid ${palette.accent}`,
                    borderRadius: `${shape.buttonRadius}px`,
                  }}
                >
                  <span>
                    أهلاً {customerName}! تم تسجيلك وتفعيل كود {config.promoCode} بنجاح.
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3 py-1.5 text-xs font-bold shrink-0"
                    style={{
                      backgroundColor: palette.accent,
                      color: palette.accentText,
                      borderRadius: `${shape.buttonRadius}px`,
                    }}
                  >
                    ابدأ التسوق
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
