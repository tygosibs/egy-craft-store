import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Play, X } from 'lucide-react';
import { parseInteractiveMedia } from '../../utils/mediaParser';
import { ThemePalette } from '../../types/platform';

interface InlineVideoDropdownProps {
  url: string;
  label: string;
  title: string;
  palette: ThemePalette;
  buttonRadius?: number;
  variant?: 'solid' | 'outline' | 'overlay';
  compact?: boolean;
}

/**
 * Expands an inline adaptive video/media player inside a sleek dropdown accordion
 * right in the current page (NEVER opens external YouTube/TikTok/Facebook tabs),
 * and automatically collapses when YouTube or direct video playback completes.
 */
export const InlineVideoDropdown: React.FC<InlineVideoDropdownProps> = ({
  url,
  label,
  title,
  palette,
  buttonRadius = 8,
  variant = 'outline',
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const parsed = useMemo(() => parseInteractiveMedia(url), [url]);

  // Listen to YouTube IFrame API messages so dropdown closes automatically when video ends
  useEffect(() => {
    if (!open || !parsed.embedUrl) return;
    if (parsed.kind !== 'youtube' && parsed.kind !== 'youtube-shorts') return;

    const handleMessage = (event: MessageEvent) => {
      if (typeof event.data !== 'string') return;
      try {
        const data = JSON.parse(event.data);
        // YouTube postMessage reports infoDelivery.playerState === 0 on video end
        if (
          (data.event === 'infoDelivery' && data.info?.playerState === 0) ||
          (data.event === 'onStateChange' && data.info === 0)
        ) {
          setOpen(false);
        }
      } catch {
        // Ignore unrelated cross-frame messages
      }
    };

    window.addEventListener('message', handleMessage);

    // Register YouTube API listener handshake once iframe loads
    const timer = window.setInterval(() => {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'listening', id: parsed.videoId || 'inline-player' }),
        '*'
      );
    }, 800);

    return () => {
      window.removeEventListener('message', handleMessage);
      window.clearInterval(timer);
    };
  }, [open, parsed.embedUrl, parsed.kind, parsed.videoId]);

  const btnStyle: React.CSSProperties =
    variant === 'solid'
      ? {
          backgroundColor: palette.accent,
          color: palette.accentText,
          borderRadius: `${buttonRadius}px`,
        }
      : variant === 'overlay'
      ? {
          backgroundColor: 'rgba(15, 15, 15, 0.82)',
          color: '#FFFFFF',
          borderRadius: `${buttonRadius}px`,
        }
      : {
          backgroundColor: 'transparent',
          color: palette.text,
          border: `1px solid ${palette.border}`,
          borderRadius: `${buttonRadius}px`,
        };

  const ytJsApiUrl = useMemo(() => {
    if (!parsed.autoplayEmbedUrl) return null;
    if (parsed.kind === 'youtube' || parsed.kind === 'youtube-shorts') {
      const sep = parsed.autoplayEmbedUrl.includes('?') ? '&' : '?';
      return `${parsed.autoplayEmbedUrl}${sep}enablejsapi=1`;
    }
    return parsed.autoplayEmbedUrl;
  }, [parsed.autoplayEmbedUrl, parsed.kind]);

  return (
    <div className="w-full sm:w-auto">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className={`inline-flex items-center justify-center gap-2 font-semibold transition-all whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2.5 text-sm min-h-[42px]'
        }`}
        style={btnStyle}
      >
        <Play className={compact ? 'w-3 h-3 fill-current' : 'w-3.5 h-3.5 fill-current'} />
        <span className="truncate max-w-[180px]">{label}</span>
        <ChevronDown
          className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="overflow-hidden mt-3 w-full"
          >
            <div
              className={`p-3 shadow-xl ${
                parsed.isVertical ? 'max-w-[320px] mx-auto' : 'w-full max-w-xl'
              }`}
              style={{
                backgroundColor: palette.surface,
                border: `1px solid ${palette.border}`,
                borderRadius: `${Math.max(buttonRadius, 10)}px`,
              }}
            >
              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b" style={{ borderColor: palette.border }}>
                <span className="text-xs font-semibold truncate" style={{ color: palette.text }}>
                  {title} · {parsed.platformLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1 rounded hover:bg-black/10 transition-colors"
                  aria-label="إغلاق المشغل"
                  style={{ color: palette.mutedText }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                className={`relative w-full overflow-hidden rounded-lg bg-black ${parsed.aspectClass}`}
              >
                {parsed.kind === 'video-file' ? (
                  <video
                    src={url}
                    autoPlay
                    controls
                    playsInline
                    onEnded={() => setOpen(false)}
                    className="w-full h-full object-cover"
                  />
                ) : ytJsApiUrl ? (
                  <iframe
                    ref={iframeRef}
                    src={ytJsApiUrl}
                    title={title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : url.startsWith('#') ? (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center p-4 text-center gap-2"
                    style={{ backgroundColor: palette.surfaceAlt, color: palette.text }}
                  >
                    <p className="text-xs font-medium">{label}</p>
                    <a
                      href={url}
                      onClick={() => setOpen(false)}
                      className="px-4 py-2 text-xs font-semibold rounded-md"
                      style={{
                        backgroundColor: palette.accent,
                        color: palette.accentText,
                      }}
                    >
                      الانتقال داخل الصفحة
                    </a>
                  </div>
                ) : (
                  <iframe
                    src={url}
                    title={title}
                    className="w-full h-full border-0 bg-white"
                    sandbox="allow-scripts allow-same-origin allow-presentation"
                  />
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
