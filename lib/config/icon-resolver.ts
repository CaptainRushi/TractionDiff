export function resolveToolIcon(slug: string, domain: string, color?: string | null) {
  const brandHex = color && /^[a-f0-9]{6}$/i.test(color) ? color : null;
  return {
    primarySvgUrl: /^[a-z0-9]+$/.test(slug) ? `https://cdn.simpleicons.org/${slug}${brandHex ? '/' + brandHex : ''}` : null,
    fallbackFaviconUrl: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`,
    brandHex,
  };
}
