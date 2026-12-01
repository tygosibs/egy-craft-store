import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Play, Volume2, VolumeX, Image as ImageIcon, Film, X } from 'lucide-react';
import { parseInteractiveMedia } from '../../utils/mediaParser';
import { ThemePalette } from '../../types/platform';

interface SmartMediaViewerProps {
  images: string[];
  videoUrl?: string;
  interactiveLink?: string;
  interactiveLabel?: string;
  title: string;
  palette: ThemePalette;
  borderRadius?: number;
  aspectOverride?: string;
  compactCardMode?: boolean;
  onImageClick?: () => void;
}

export const SmartMediaViewer: React.FC<SmartMediaViewerProps> = ({
  images,
  videoUrl,
  interactiveLink,
  interactiveLabel,
  title,
  palette,
  borderRadius = 8,
  aspectOverride,
  compactCardMode = false,
  onImageClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const effectiveVideoUrl = useMemo(() => {
    if (videoUrl) return videoUrl;
    if (interactiveLink && parseInteractiveMedia(interactiveLink).kind !== 'image') {
      return interactiveLink;
    }
    return undefined;
  }, [videoUrl, interactiveLink]);

  const parsed = useMemo(() => parseInteractiveMedia(effectiveVideoUrl), [effectiveVideoUrl]);
  const hasVideo = Boolean(effectiveVideoUrl && parsed.kind !== 'image');

  const [showVideo, setShowVideo] = useState<boolean>(hasVideo && parsed.kind === 'tiktok');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isEngaged, setIsEngaged] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [imgFailed, setImgFailed] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setShowVideo(hasVideo && (parsed.kind === 'tiktok' || !compactCardMode));
  }, [hasVideo, parsed.kind, compactCardMode]);

  // IntersectionObserver for auto-playing when scrolled into view
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !hasVideo) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
            setIsEngaged(true);
            setShowVideo(true);
          }
        }
      },
      { threshold: [0.45] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasVideo]);

  // Auto-close video mode / dropdown when YouTube video finishes
  useEffect(() => {
    if (!showVideo && !dropdownOpen) return;
    if (parsed.kind !== 'youtube' && parsed.kind !== 'youtube-shorts') return;

    const handleMessage = (event: MessageEvent) => {
      if (typeof event.data !== 'string') return;
      try {
        const data = JSON.parse(event.data);
        if (
          (data.event === 'infoDelivery' && data.info?.playerState === 0) ||
          (data.event === 'onStateChange' && data.info === 0)
        ) {
          setDropdownOpen(false);
          if (compactCardMode) setShowVideo(false);
        }
      } catch {
        // Ignore cross-frame non-JSON messages
      }
    };

    window.addEventListener('message', handleMessage);
    const timer = window.setInterval(() => {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'listening', id: parsed.videoId || 'card-player' }),
        '*'
      );
    }, 800);

    return () => {
      window.removeEventListener('message', handleMessage);
      window.clearInterval(timer);
    };
  }, [showVideo, dropdownOpen, parsed.kind, parsed.videoId, compactCardMode]);

  useEffect(() => {
    if (videoRef.current && parsed.kind === 'video-file') {
      if (isEngaged && showVideo) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  }, [isEngaged, showVideo, parsed.kind]);

  const handleMouseEnter = () => {
    setIsEngaged(true);
    if (hasVideo) {
      setShowVideo(true);
    }
  };

  const primaryImage = images[activeImageIdx] || images[0] || '';
  const hasMultipleImages = images.length > 1;
  // Critical: TikTok NEVER displays left/right arrows
  const hideSideArrows = parsed.hideCarouselArrows || parsed.kind === 'tiktok';

  const effectiveAspect = useMemo(() => {
    if (showVideo && hasVideo) {
      return parsed.aspectClass;
    }
    return aspectOverride || 'aspect-[4/3]';
  }, [showVideo, hasVideo, parsed.aspectClass, aspectOverride]);

  const activeEmbedSrc = useMemo(() => {
    if (!parsed.embedUrl) return null;
    const base = isEngaged ? parsed.autoplayEmbedUrl || parsed.embedUrl : parsed.embedUrl;
    if (parsed.kind === 'youtube' || parsed.kind === 'youtube-shorts') {
      const sep = base.includes('?') ? '&' : '?';
      return `${base}${sep}enablejsapi=1`;
    }
    return base;
  }, [parsed.embedUrl, parsed.autoplayEmbedUrl, parsed.kind, isEngaged]);

  const handleInteractiveButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasVideo) {
      setShowVideo((prev) => !prev);
      setIsEngaged(true);
    } else if (interactiveLink?.startsWith('#')) {
      const target = document.querySelector(interactiveLink);
      target?.scrollIntoView({ behavior: 'smooth' });
    } else if (interactiveLink) {
      setDropdownOpen((prev) => !prev);
    }
  };

  const linkParsed = useMemo(
    () => parseInteractiveMedia(interactiveLink),
    [interactiveLink]
  );

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      className="flex flex-col gap-2 w-full"
    >
      <div
        className={`relative w-full overflow-hidden transition-all duration-300 ${effectiveAspect} ${
          parsed.isVertical && showVideo ? 'max-w-[320px] mx-auto' : ''
        }`}
        style={{
          borderRadius: `${borderRadius}px`,
          backgroundColor: palette.surfaceAlt,
          border: `1px solid ${palette.border}`,
        }}
      >
        {showVideo && hasVideo ? (
          parsed.kind === 'video-file' ? (
            <div className="relative w-full h-full bg-black">
              <video
                ref={videoRef}
                src={effectiveVideoUrl}
                muted={isMuted}
                playsInline
                autoPlay={isEngaged}
                controls={!compactCardMode}
                onEnded={() => setShowVideo(false)}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMuted((m) => !m);
                }}
                aria-label={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
                className="absolute bottom-3 left-3 w-8 h-8 rounded-full flex items-center justify-center bg-black/65 text-white hover:bg-black/85 transition-colors"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          ) : activeEmbedSrc ? (
            <iframe
              ref={iframeRef}
              key={`${activeEmbedSrc}-${isEngaged ? 'play' : 'idle'}`}
              src={activeEmbedSrc}
              title={title}
              className="w-full h-full border-0 bg-black"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center gap-2">
              <Film className="w-8 h-8 opacity-60" style={{ color: palette.accent }} />
              <p className="text-xs font-medium" style={{ color: palette.text }}>
                عرض داخلي · {parsed.platformLabel}
              </p>
              <button
                type="button"
                onClick={() => setShowVideo(false)}
                className="px-3 py-1.5 text-xs font-medium rounded-md"
                style={{
                  backgroundColor: palette.accent,
                  color: palette.accentText,
                }}
              >
                العودة للصورة
              </button>
            </div>
          )
        ) : (
          <div
            onClick={onImageClick}
            className={`w-full h-full relative group ${onImageClick ? 'cursor-pointer' : ''}`}
          >
            {primaryImage && !imgFailed[activeImageIdx] ? (
              <img
                src={primaryImage}
                alt={title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed((prev) => ({ ...prev, [activeImageIdx]: true }))}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <div
                className="w-full h-full flex flex-col items-center justify-center p-6 text-center"
                style={{
                  background: `linear-gradient(135deg, ${palette.surfaceAlt}, ${palette.surface})`,
                }}
              >
                <ImageIcon className="w-10 h-10 mb-2 opacity-35" style={{ color: palette.text }} />
                <span className="text-xs font-medium opacity-70" style={{ color: palette.text }}>
                  {title}
                </span>
              </div>
            )}

            {/* Non-TikTok image navigation arrows only when NOT TikTok and multiple images exist */}
            {!hideSideArrows && hasMultipleImages && (
              <div className="absolute inset-x-2 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIdx((i) => (i - 1 + images.length) % images.length);
                  }}
                  aria-label="الصورة السابقة"
                  className="pointer-events-auto w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center text-sm hover:bg-black/80"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIdx((i) => (i + 1) % images.length);
                  }}
                  aria-label="الصورة التالية"
                  className="pointer-events-auto w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center text-sm hover:bg-black/80"
                >
                  ›
                </button>
              </div>
            )}
          </div>
        )}

        {/* Internal Dropdown Media Control (NEVER opens external tabs) */}
        {(interactiveLink || hasVideo) && (
          <div className="absolute bottom-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2 pointer-events-none">
            {interactiveLink ? (
              <button
                type="button"
                onClick={handleInteractiveButtonClick}
                className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium shadow-sm backdrop-blur-md transition-transform hover:scale-[1.02]"
                style={{
                  backgroundColor: 'rgba(15, 15, 15, 0.80)',
                  color: '#FFFFFF',
                  borderRadius: '6px',
                }}
              >
                <span className="truncate max-w-[150px]">
                  {interactiveLabel || 'عرض تفاعلي'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                    showVideo || dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            ) : (
              <span />
            )}

            {hasVideo && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowVideo((v) => !v);
                  setIsEngaged(true);
                }}
                className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium backdrop-blur-md shadow-sm transition-colors"
                style={{
                  backgroundColor: showVideo ? palette.accent : 'rgba(15, 15, 15, 0.80)',
                  color: showVideo ? palette.accentText : '#FFFFFF',
                  borderRadius: '6px',
                }}
              >
                {showVideo ? (
                  <>
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>الصور</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>{parsed.platformLabel}</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Internal Dropdown Frame if interactiveLink is a non-video webpage */}
      {dropdownOpen && interactiveLink && !hasVideo && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="p-2.5 rounded-lg border shadow-md space-y-2"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.border,
          }}
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold truncate" style={{ color: palette.text }}>
              {interactiveLabel || title}
            </span>
            <button
              type="button"
              onClick={() => setDropdownOpen(false)}
              className="p-1 rounded hover:bg-black/10"
              style={{ color: palette.mutedText }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className={`w-full overflow-hidden rounded ${linkParsed.aspectClass}`}>
            <iframe
              src={linkParsed.autoplayEmbedUrl || interactiveLink}
              title={title}
              className="w-full h-full border-0 bg-white"
              sandbox="allow-scripts allow-same-origin allow-presentation"
            />
          </div>
        </div>
      )}

      {/* Quiet Thumbnail Strip for multi-image / TikTok-plus-photos without horizontal side arrows */}
      {!compactCardMode && (hasMultipleImages || (hasVideo && images.length > 0)) && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {hasVideo && (
            <button
              type="button"
              onClick={() => {
                setShowVideo(true);
                setIsEngaged(true);
              }}
              className="shrink-0 px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 transition-colors"
              style={{
                backgroundColor: showVideo ? palette.accent : palette.surfaceAlt,
                color: showVideo ? palette.accentText : palette.text,
                borderRadius: '6px',
                border: `1px solid ${palette.border}`,
              }}
            >
              <Play className="w-3 h-3" />
              <span>{parsed.platformLabel}</span>
            </button>
          )}
          {images.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => {
                setActiveImageIdx(idx);
                setShowVideo(false);
              }}
              className="shrink-0 w-12 h-10 overflow-hidden transition-all"
              style={{
                borderRadius: '6px',
                border:
                  !showVideo && activeImageIdx === idx
                    ? `2px solid ${palette.accent}`
                    : `1px solid ${palette.border}`,
              }}
            >
              <img
                src={img}
                alt={`${title} ${idx + 1}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
