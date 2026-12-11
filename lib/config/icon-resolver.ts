export function resolveToolIcon(slug: string) {
  return /^[a-z0-9]+$/.test(slug) ? `https://cdn.simpleicons.org/${slug}` : null;
}
