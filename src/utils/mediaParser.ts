import { MediaKind } from '../types/platform';

export interface ParsedMediaInfo {
  kind: MediaKind;
  platformLabel: string;
  embedUrl: string | null;
  autoplayEmbedUrl: string | null;
  aspectClass: string;
  isVertical: boolean;
  hideCarouselArrows: boolean; // Critical: TikTok shows single focused video without left/right arrows
  videoId?: string;
  originalUrl: string;
}

/**
 * Parses YouTube (regular & Shorts), TikTok, Facebook Videos/Reels, direct video files, and images.
 * Adapts aspect ratio natively to the source platform and enforces arrow-free single display for TikTok.
 */
export function parseInteractiveMedia(rawUrl?: string): ParsedMediaInfo {
  const url = (rawUrl || '').trim();
  if (!url) {
    return {
      kind: 'image',
      platformLabel: 'صورة',
      embedUrl: null,
      autoplayEmbedUrl: null,
      aspectClass: 'aspect-[4/3]',
      isVertical: false,
      hideCarouselArrows: false,
      originalUrl: '',
    };
  }

  const lower = url.toLowerCase();

  // 1. YouTube Shorts (Vertical Story 9:16)
  const ytShortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{6,})/);
  if (ytShortsMatch) {
    const id = ytShortsMatch[1];
    const base = `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1&playsinline=1&loop=1&playlist=${id}`;
    return {
      kind: 'youtube-shorts',
      platformLabel: 'YouTube Shorts',
      embedUrl: base,
      autoplayEmbedUrl: `${base}&autoplay=1&mute=1`,
      aspectClass: 'aspect-[9/16]',
      isVertical: true,
      hideCarouselArrows: false,
      videoId: id,
      originalUrl: url,
    };
  }

  // 2. YouTube Standard (16:9)
  const ytWatchMatch =
    url.match(/[?&]v=([a-zA-Z0-9_-]{6,})/) ||
    url.match(/youtu\.be\/([a-zA-Z0-9_-]{6,})/) ||
    url.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{6,})/);
  if (ytWatchMatch) {
    const id = ytWatchMatch[1];
    const base = `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1&playsinline=1&loop=1&playlist=${id}`;
    return {
      kind: 'youtube',
      platformLabel: 'YouTube',
      embedUrl: base,
      autoplayEmbedUrl: `${base}&autoplay=1&mute=1`,
      aspectClass: 'aspect-video',
      isVertical: false,
      hideCarouselArrows: false,
      videoId: id,
      originalUrl: url,
    };
  }

  // 3. TikTok (Vertical 9:16 — NO left/right carousel arrows, focused video only)
  const tiktokVideoMatch = url.match(/tiktok\.com\/.*\/video\/(\d+)/) || url.match(/tiktok\.com\/embed\/v2\/(\d+)/);
  if (lower.includes('tiktok.com')) {
    const id = tiktokVideoMatch?.[1];
    const embed = id
      ? `https://www.tiktok.com/embed/v2/${id}?lang=ar`
      : null;
    return {
      kind: 'tiktok',
      platformLabel: 'TikTok',
      embedUrl: embed,
      autoplayEmbedUrl: embed ? `${embed}&autoplay=1` : null,
      aspectClass: 'aspect-[9/16]',
      isVertical: true,
      hideCarouselArrows: true,
      videoId: id,
      originalUrl: url,
    };
  }

  // 4. Facebook Video / Reel (adapts naturally: Reel -> 9:16 vertical, Watch/Video -> 16:9)
  if (lower.includes('facebook.com') || lower.includes('fb.watch')) {
    const isReel = lower.includes('/reel/');
    const encoded = encodeURIComponent(url);
    const embed = `https://www.facebook.com/plugins/video.php?href=${encoded}&show_text=false&width=500`;
    return {
      kind: 'facebook',
      platformLabel: isReel ? 'Facebook Reel' : 'Facebook Video',
      embedUrl: embed,
      autoplayEmbedUrl: `${embed}&autoplay=true&mute=true`,
      aspectClass: isReel ? 'aspect-[9/16]' : 'aspect-video',
      isVertical: isReel,
      hideCarouselArrows: false,
      originalUrl: url,
    };
  }

  // 5. Direct Video (mp4 / webm / ogg / mov)
  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(lower)) {
    return {
      kind: 'video-file',
      platformLabel: 'فيديو مباشر',
      embedUrl: url,
      autoplayEmbedUrl: url,
      aspectClass: 'aspect-video',
      isVertical: false,
      hideCarouselArrows: false,
      originalUrl: url,
    };
  }

  // 6. Default: Image
  return {
    kind: 'image',
    platformLabel: 'صورة',
    embedUrl: null,
    autoplayEmbedUrl: null,
    aspectClass: 'aspect-[4/3]',
    isVertical: false,
    hideCarouselArrows: false,
    originalUrl: url,
  };
}
