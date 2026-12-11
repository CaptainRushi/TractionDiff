import { lookup } from 'node:dns/promises';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { isPrivateAddress, isPublicHttpUrl } from '@/lib/utils/url';

const HEADER_NAMES = ['strict-transport-security', 'content-security-policy', 'x-frame-options', 'x-content-type-options'] as const;

// Pin the validated DNS answer to the connection. Validate every redirect independently.
export async function probeWebsite(raw: string) {
  let url = new URL(raw);
  for (let redirects = 0; redirects <= 3; redirects++) {
    if (!(await isPublicHttpUrl(url.href))) throw new Error('Public website required');
    const addresses = await lookup(url.hostname, { all: true });
    if (!addresses.length || addresses.some(({ address }) => isPrivateAddress(address))) throw new Error('Unsafe DNS response');
    const pinned = addresses[0];
    const response = await new Promise<{ status: number; location: string | undefined; headers: Record<string, string | null> }>((resolve, reject) => {
      const request = (url.protocol === 'https:' ? httpsRequest : httpRequest)(url, {
        method: 'HEAD',
        headers: { 'user-agent': 'TractionDiff/0.1 website audit' },
        lookup: (_hostname, options, callback) => {
          if (options.all) callback(null, [pinned]);
          else callback(null, pinned.address, pinned.family);
        },
      }, (result) => {
        const headers = Object.fromEntries(HEADER_NAMES.map((name) => [name, typeof result.headers[name] === 'string' ? result.headers[name] : null]));
        result.resume();
        resolve({ status: result.statusCode ?? 0, location: result.headers.location, headers });
      });
      request.setTimeout(4_000, () => request.destroy(new Error('Website probe timed out')));
      request.on('error', reject);
      request.end();
    });
    if (response.status >= 300 && response.status < 400 && response.location) {
      url = new URL(response.location, url);
      continue;
    }
    return { url: url.href, hostname: url.hostname, https: url.protocol === 'https:', status: response.status, headers: response.headers };
  }
  throw new Error('Too many website redirects');
}
