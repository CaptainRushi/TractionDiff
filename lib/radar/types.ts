export type RadarPlatform = 'reddit' | 'x' | 'hn' | 'indiehackers' | 'threads';

// One shape for every provider, normalised at the client boundary (docs/04).
export interface SearchHit {
  platform: RadarPlatform;
  communityName?: string | null;
  url: string;
  title: string | null;
  snippet: string;
  author?: string | null;
  publishedAt?: string | null;
}
