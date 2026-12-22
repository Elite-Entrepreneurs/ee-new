/**
 * Partner video (VSL). Rendered only when NEXT_PUBLIC_PARTNER_VSL_URL is set, so there is never
 * an empty player. Accepts the normal share link from YouTube, Vimeo or Loom, or a direct .mp4.
 */
type Source = { kind: 'embed' | 'file'; src: string };

function videoSource(raw: string): Source | null {
  const url = new URL(raw);
  if (url.protocol !== 'https:') return null;
  const host = url.hostname.replace(/^(www|m)\./, '');
  const parts = url.pathname.split('/').filter(Boolean);
  const last = parts.at(-1);

  if (/\.mp4$/i.test(url.pathname)) return { kind: 'file', src: raw };
  if (host === 'youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com') {
    const id = url.searchParams.get('v') ?? last;
    return id ? { kind: 'embed', src: `https://www.youtube-nocookie.com/embed/${id}?rel=0` } : null;
  }
  if (host === 'player.vimeo.com') return { kind: 'embed', src: raw };
  if (host === 'vimeo.com' && parts[0]) {
    // Unlisted videos carry a hash: vimeo.com/<id>/<hash>.
    const hash = parts[1] ? `?h=${parts[1]}` : '';
    return { kind: 'embed', src: `https://player.vimeo.com/video/${parts[0]}${hash}` };
  }
  if (host === 'loom.com' && last) return { kind: 'embed', src: `https://www.loom.com/embed/${last}` };
  return null;
}

const TITLE = 'Partnering with Elite Entrepreneurs';

export function PartnersVideo({ url }: { url: string }) {
  const source = videoSource(url);
  if (!source) {
    console.warn('[partners] NEXT_PUBLIC_PARTNER_VSL_URL is not a YouTube, Vimeo, Loom or .mp4 link; video hidden.');
    return null;
  }
  return (
    <section id="video" className="section pt-video" aria-label={TITLE}>
      <div className="wrap">
        <div className="pt-video__frame">
          {source.kind === 'file' ? (
            <video src={source.src} controls playsInline preload="metadata" aria-label={TITLE} />
          ) : (
            <iframe
              src={source.src}
              title={TITLE}
              loading="lazy"
              allow="fullscreen; picture-in-picture; encrypted-media"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          )}
        </div>
      </div>
    </section>
  );
}
