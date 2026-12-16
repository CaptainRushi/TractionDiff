import localLogos from './local-logos.json';

const LOCAL_LOGOS: Record<string, string> = {
  ...localLogos,
  'x.com': '/logos/platforms/x.svg',
  'twitter.com': '/logos/platforms/x.svg',
  x: '/logos/platforms/x.svg',
  'threads.net': '/logos/platforms/threads.svg',
  threads: '/logos/platforms/threads.svg',
  'reddit.com': '/logos/platforms/reddit.svg',
  reddit: '/logos/platforms/reddit.svg',
  'news.ycombinator.com': '/logos/platforms/ycombinator.svg',
  'ycombinator.com': '/logos/platforms/ycombinator.svg',
  ycombinator: '/logos/platforms/ycombinator.svg',
  'producthunt.com': '/logos/platforms/producthunt.svg',
  producthunt: '/logos/platforms/producthunt.svg',
  'linkedin.com': '/logos/platforms/linkedin.png',
  linkedin: '/logos/platforms/linkedin.png',
  'indiehackers.com': '/logos/platforms/indiehackers.ico',
  indiehackers: '/logos/platforms/indiehackers.ico',
  'google.com': '/logos/platforms/google.svg',
  google: '/logos/platforms/google.svg',
  'meta.com': '/logos/platforms/meta.svg',
  meta: '/logos/platforms/meta.svg',
};

export function resolveToolIcon(slug: string, domain: string, color?: string | null) {
  const brandHex = color && /^[a-f0-9]{6}$/i.test(color) ? color : null;
  return {
    primarySvgUrl: /^[a-z0-9]+$/.test(slug) ? `https://cdn.simpleicons.org/${slug}${brandHex ? '/' + brandHex : ''}` : null,
    fallbackFaviconUrl: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`,
    brandHex,
  };
}

export function resolveLocalLogoPath(
  primarySvgUrl?: string | null,
  fallbackFaviconUrl?: string | null,
  domain?: string | null,
): string | null {
  if (domain) {
    const clean = domain.trim().toLowerCase().replace(/^www\./, '');
    if (LOCAL_LOGOS[clean]) return LOCAL_LOGOS[clean];
  }

  if (fallbackFaviconUrl) {
    if (fallbackFaviconUrl.startsWith('/')) return fallbackFaviconUrl;
    try {
      const url = new URL(fallbackFaviconUrl);
      const queryDomain = url.searchParams.get('domain')?.trim().toLowerCase().replace(/^www\./, '');
      if (queryDomain && LOCAL_LOGOS[queryDomain]) return LOCAL_LOGOS[queryDomain];
      const host = url.hostname.toLowerCase().replace(/^www\./, '');
      if (host !== 'google.com' && LOCAL_LOGOS[host]) return LOCAL_LOGOS[host];
    } catch {
      // Ignore malformed URLs and fall back to remote URLs.
    }
  }

  if (primarySvgUrl) {
    if (primarySvgUrl.startsWith('/')) return primarySvgUrl;
    const match = primarySvgUrl.match(/^https?:\/\/cdn\.simpleicons\.org\/([a-z0-9]+)/i);
    if (match) {
      const slug = match[1].toLowerCase();
      if (LOCAL_LOGOS[slug]) return LOCAL_LOGOS[slug];
    }
  }

  return null;
}
