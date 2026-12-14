import { lookup } from 'node:dns/promises';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { isPrivateAddress, isPublicHttpUrl } from '@/lib/utils/url';

const HEADER_NAMES = ['strict-transport-security', 'content-security-policy', 'x-frame-options', 'x-content-type-options', 'referrer-policy'] as const;

const MAX_HTML_BYTES = 96_000;
const HOSTED_SUBDOMAINS = ['vercel.app', 'netlify.app', 'pages.dev', 'onrender.com', 'github.io'];

function cleanText(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function pageEvidence(html: string, url: URL) {
  const title = html.match(/<title[^>]*>([^<]*)<\/title\s*>/i)?.[1]?.trim();
  const heading = html.match(/<h1[^>]*>([\s\S]*?)<\/h1\s*>/i)?.[1];
  const metaDescription =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1]?.trim() ??
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i)?.[1]?.trim() ??
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i)?.[1]?.trim();
  const ogTitle =
    html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1]?.trim() ??
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i)?.[1]?.trim();
  const h2s = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2\s*>/gi)]
    .map((match) => cleanText(match[1] ?? '').slice(0, 140))
    .filter(Boolean)
    .slice(0, 8);
  const ctaLabels = [
    ...html.matchAll(/<(?:button|a)\b[^>]*>([\s\S]*?)<\/(?:button|a)\s*>/gi),
  ]
    .map((match) => cleanText(match[1] ?? ''))
    .filter((label) =>
      label.length >= 2 &&
      label.length <= 48 &&
      /\b(start|try|get|book|pricing|sign|demo|free|scan|audit|create|launch)\b/i.test(label),
    )
    .slice(0, 8);
  const pricingSnippets = [
    ...cleanText(html).matchAll(/(?:^|\s)([^\s]{0,20}\$\d{1,5}(?:[.,]\d{1,2})?(?:\s*\/\s*(?:mo|month|yr|year|one[- ]time))?[^\s]{0,25})/gi),
  ]
    .map((match) => match[1].trim())
    .slice(0, 8);

  const links = [...html.matchAll(/<a\s[^>]*?\bhref\s*=\s*["']([^"']+)["']/gi)].flatMap((match) => {
    try {
      const link = new URL(match[1], url);
      return link.origin === url.origin && /(?:terms|privacy|refund|pricing)(?:[\W_]|$)/i.test(link.pathname)
        ? [`${link.origin}${link.pathname}`] : [];
    } catch { return []; }
  });
  return {
    title: title?.slice(0, 300) ?? null,
    heading: heading ? cleanText(heading).slice(0, 500) : null,
    metaDescription: metaDescription?.slice(0, 320) ?? null,
    ogTitle: ogTitle?.slice(0, 240) ?? null,
    h2s: [...new Set(h2s)],
    ctaLabels: [...new Set(ctaLabels)],
    pricingSnippets: [...new Set(pricingSnippets)],
    linked_pages: [...new Set(links)].slice(0, 12),
  };
}

async function pinnedFetch(raw: string, method: 'GET' | 'HEAD', maxBytes: number, timeoutMs = 4_000) {
  let url = new URL(raw);
  for (let redirects = 0; redirects <= 3; redirects++) {
    if (!(await isPublicHttpUrl(url.href))) throw new Error('Public website required');
    const addresses = await lookup(url.hostname, { all: true });
    if (!addresses.length || addresses.some(({ address }) => isPrivateAddress(address))) throw new Error('Unsafe DNS response');
    const pinned = addresses[0];
    const response = await new Promise<{ status: number; location: string | undefined; headers: Record<string, string | null>; html: string }>((resolve, reject) => {
      const request = (url.protocol === 'https:' ? httpsRequest : httpRequest)(url, {
        method, signal: AbortSignal.timeout(timeoutMs),
        headers: { 'user-agent': 'TractionDiff/0.1 website audit', accept: 'text/html,*/*;q=0.8', 'accept-encoding': 'identity' },
        lookup: (_hostname, options, callback) => {
          if (options.all) callback(null, [pinned]);
          else callback(null, pinned.address, pinned.family);
        },
      }, (result) => {
        const headers = Object.fromEntries(HEADER_NAMES.map((name) => [name, typeof result.headers[name] === 'string' ? result.headers[name] : null]));
        const status = result.statusCode ?? 0;
        const location = result.headers.location;
        const finish = (html: string) => resolve({ status, location, headers, html });
        if (method === 'HEAD' || maxBytes <= 0 || status < 200 || status >= 300 || !result.headers['content-type']?.includes('text/html')) {
          finish('');
          result.destroy();
          return;
        }
        const chunks: Buffer[] = [];
        let length = 0;
        result.on('data', (chunk: Buffer) => {
          const next = chunk.subarray(0, maxBytes - length);
          chunks.push(next);
          length += next.length;
          if (length >= maxBytes) {
            finish(Buffer.concat(chunks).toString('utf8'));
            result.destroy();
          }
        });
        result.on('end', () => finish(Buffer.concat(chunks).toString('utf8')));
        result.on('error', reject);
      });
      request.setTimeout(timeoutMs, () => request.destroy(new Error('Website probe timed out')));
      request.on('error', reject);
      request.end();
    });
    if (response.status >= 300 && response.status < 400 && response.location) {
      url = new URL(response.location, url);
      continue;
    }
    return { url, ...response };
  }
  throw new Error('Too many website redirects');
}

export async function probeUrlExists(raw: string): Promise<boolean> {
  try {
    let result = await pinnedFetch(raw, 'HEAD', 0, 3_000);
    if (result.status === 405 || result.status === 501) {
      result = await pinnedFetch(raw, 'GET', 1_024, 3_000);
    }
    return result.status >= 200 && result.status < 300;
  } catch {
    return false;
  }
}

// Pin the validated DNS answer to the connection. Validate every redirect independently.
export async function probeWebsite(raw: string) {
  const { url, status, headers, html } = await pinnedFetch(raw, 'GET', MAX_HTML_BYTES);
  const labels = url.hostname.split('.');
  const https = url.protocol === 'https:';
  const missingCriticalHeaders = [
    ...(https && !headers['strict-transport-security'] ? ['strict-transport-security'] : []),
    ...(!headers['content-security-policy'] ? ['content-security-policy'] : []),
    ...(!headers['x-frame-options'] && !/\bframe-ancestors\s/i.test(headers['content-security-policy'] ?? '') ? ['frame-ancestors'] : []),
    ...(headers['x-content-type-options']?.toLowerCase() !== 'nosniff' ? ['x-content-type-options'] : []),
    ...(!headers['referrer-policy'] ? ['referrer-policy'] : []),
  ];
  return { url: url.href, hostname: url.hostname, https, status, headers, missingCriticalHeaders,
    domainSignals: { hostnameLength: url.hostname.length, tld: labels.at(-1), hasHyphens: /-/.test(url.hostname),
      hasNumbers: /\d/.test(url.hostname), hostedSubdomain: HOSTED_SUBDOMAINS.some((suffix) => url.hostname.endsWith('.' + suffix)) },
    ...pageEvidence(html, url),
  };
}
