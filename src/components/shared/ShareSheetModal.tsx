import React, { useState } from 'react';
import { Check, Copy, Link2, MessageCircle, Share2, Sparkles, X } from 'lucide-react';
import { ThemePalette, ThemeShape } from '../../types/platform';
import { SharePayload } from '../../utils/shareUtils';

interface ShareSheetModalProps {
  payload: SharePayload | null;
  palette?: ThemePalette;
  shape?: ThemeShape;
  onClose: () => void;
}

export const ShareSheetModal: React.FC<ShareSheetModalProps> = ({
  payload,
  palette,
  shape,
  onClose,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

  if (!payload) return null;

  const radius = shape ? Math.max(shape.cardRadius, 12) : 16;
  const btnRadius = shape ? Math.max(shape.buttonRadius, 8) : 10;
  const bgCanvas = palette?.canvas || '#ffffff';
  const bgSurface = palette?.surfaceAlt || '#f5f5f4';
  const textColor = palette?.text || '#1c1917';
  const mutedColor = palette?.mutedText || '#57534e';
  const borderColor = palette?.border || '#e7e5e4';
  const accentColor = palette?.accent || '#1c1917';
  const accentText = palette?.accentText || '#ffffff';

  const shareText = [
    payload.title,
    payload.priceText ? `السعر: ${payload.priceText}` : '',
    payload.description,
    payload.shareUrl,
  ]
    .filter(Boolean)
    .join('\n');

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(payload.shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  const handleCopySocialCaption = async () => {
    const caption = `${payload.title}${
      payload.priceText ? `\nالسعر: ${payload.priceText}` : ''
    }\n${payload.description}\n\nاطلبه الآن من الرابط:\n${payload.shareUrl}\n#صناعة_يدوية #حرفة_ستوديو #مشغولات_يدوية`;
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2400);
    } catch {
      // Fallback ignored
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: payload.title,
          text: `${payload.title}${payload.priceText ? ` — ${payload.priceText}` : ''}`,
          url: payload.shareUrl,
        });
      } catch {
        // User cancelled native share
      }
    } else {
      handleCopyLink();
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    payload.shareUrl
  )}&quote=${encodeURIComponent(payload.title)}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto shadow-2xl"
        style={{
          backgroundColor: bgCanvas,
          color: textColor,
          borderRadius: `${radius}px`,
          border: `1px solid ${borderColor}`,
        }}
      >
        <div
          className="px-5 py-4 flex items-center justify-between border-b"
          style={{ borderColor }}
        >
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4" style={{ color: accentColor }} />
            <h3 className="text-base font-bold">
              {payload.kind === 'product'
                ? 'مشاركة رابط الصنف (صفحة هبوط بالصورة)'
                : payload.kind === 'store'
                ? 'مشاركة رابط المتجر الخاص'
                : 'مشاركة رابط سوق الحرفيين العام'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-black/10"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Live Social Card Preview (How it appears on WhatsApp / Facebook) */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold" style={{ color: mutedColor }}>
              معاينة البطاقة عند المشاركة على فيسبوك وواتساب والمنصات:
            </p>
            <div
              className="overflow-hidden border"
              style={{
                backgroundColor: bgSurface,
                borderColor,
                borderRadius: `${Math.max(8, radius - 4)}px`,
              }}
            >
              {payload.imageUrl && (
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-200">
                  <img
                    src={payload.imageUrl}
                    alt={payload.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {payload.priceText && (
                    <span
                      className="absolute bottom-2.5 right-2.5 px-2.5 py-1 text-xs font-extrabold rounded-md shadow"
                      style={{ backgroundColor: accentColor, color: accentText }}
                    >
                      {payload.priceText}
                    </span>
                  )}
                </div>
              )}
              <div className="p-3.5 space-y-1">
                {payload.badgeText && (
                  <p className="text-[11px] font-bold" style={{ color: accentColor }}>
                    {payload.badgeText}
                  </p>
                )}
                <h4 className="text-sm font-bold leading-snug">{payload.title}</h4>
                <p className="text-xs line-clamp-2" style={{ color: mutedColor }}>
                  {payload.description}
                </p>
              </div>
            </div>
          </div>

          {/* Direct Copy Link Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold block">الرابط المباشر لصفحة الهبوط</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                dir="ltr"
                value={payload.shareUrl}
                onFocus={(e) => e.target.select()}
                className="flex-1 min-w-0 px-3 py-2 text-xs font-mono border bg-transparent"
                style={{
                  borderColor,
                  borderRadius: `${btnRadius}px`,
                }}
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
                style={{
                  backgroundColor: accentColor,
                  color: accentText,
                  borderRadius: `${btnRadius}px`,
                }}
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'تم النسخ!' : 'نسخ الرابط'}</span>
              </button>
            </div>
          </div>

          {/* One-Click Social Share Destinations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 text-xs font-bold inline-flex items-center justify-center gap-2 bg-emerald-600 text-white hover:opacity-95"
              style={{ borderRadius: `${btnRadius}px` }}
            >
              <MessageCircle className="w-4 h-4" />
              <span>مشاركة عبر واتساب</span>
            </a>

            <a
              href={facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-3 text-xs font-bold inline-flex items-center justify-center gap-2 bg-blue-600 text-white hover:opacity-95"
              style={{ borderRadius: `${btnRadius}px` }}
            >
              <Link2 className="w-4 h-4" />
              <span>مشاركة على فيسبوك</span>
            </a>

            <button
              type="button"
              onClick={handleCopySocialCaption}
              className="py-2.5 px-3 text-xs font-bold inline-flex items-center justify-center gap-2 border hover:opacity-90"
              style={{
                borderColor,
                backgroundColor: bgSurface,
                borderRadius: `${btnRadius}px`,
              }}
            >
              {copiedCaption ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Sparkles className="w-4 h-4" style={{ color: accentColor }} />
              )}
              <span>
                {copiedCaption ? 'تم نسخ المنشور والرابط!' : 'نسخ منشور إنستجرام / تيك توك'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleNativeShare}
              className="py-2.5 px-3 text-xs font-bold inline-flex items-center justify-center gap-2 border hover:opacity-90"
              style={{
                borderColor,
                backgroundColor: bgSurface,
                borderRadius: `${btnRadius}px`,
              }}
            >
              <Share2 className="w-4 h-4" />
              <span>مشاركة عبر تطبيقات الهاتف</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
