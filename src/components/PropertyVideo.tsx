'use client';

export function getYouTubeId(url?: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return u.pathname.split('/')[1] || null;
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') return u.searchParams.get('v');
      const m = u.pathname.match(/^\/(shorts|embed|live)\/([\w-]+)/);
      if (m) return m[2];
    }
  } catch { return null; }
  return null;
}

export function getInstagramEmbed(url?: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^www\./, '');
    if (host !== 'instagram.com') return null;
    const m = u.pathname.match(/^\/(reel|reels|p|tv)\/([\w-]+)/);
    if (m) return `https://www.instagram.com/${m[1] === 'reels' ? 'reel' : m[1]}/${m[2]}/embed`;
  } catch { return null; }
  return null;
}

export function isValidVideoUrl(url?: string): boolean {
  if (!url || !url.trim()) return true;
  return !!getYouTubeId(url) || !!getInstagramEmbed(url);
}

export function getVideoThumbnail(url?: string): string | null {
  const id = getYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}

export function PropertyVideo({ videoUrl, title }: { videoUrl?: string; title?: string }) {
  const ytId = getYouTubeId(videoUrl);
  const igEmbed = getInstagramEmbed(videoUrl);
  if (!ytId && !igEmbed) return null;
  const isReel = !!igEmbed || /\/shorts\//.test(videoUrl || '');
  return (
    <div className={isReel ? 'mx-auto w-full max-w-[400px]' : 'w-full'}>
      <div className={`relative w-full overflow-hidden rounded-lg border shadow-lg bg-black ${isReel ? 'aspect-[9/16]' : 'aspect-video'}`}>
        <iframe
          src={ytId ? `https://www.youtube-nocookie.com/embed/${ytId}` : igEmbed!}
          title={title ? `${title} video` : 'Property video'}
          className="absolute inset-0 h-full w-full"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    </div>
  );
}
