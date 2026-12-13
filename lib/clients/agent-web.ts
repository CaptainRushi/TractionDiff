import 'server-only';
import { LIMITS } from '@/lib/config/limits';
import { redactSecrets, truncate } from '@/lib/utils/text';
import { isPublicHttpUrl } from '@/lib/utils/url';

export async function fetchJinaReader(url: string): Promise<string | null> {
  if (!(await isPublicHttpUrl(url))) return null;
  try {
    const response = await fetch('https://r.jina.ai/' + url, {
      redirect: 'error', signal: AbortSignal.timeout(8_000), headers: { Accept: 'text/plain' },
    });
    if (!response.ok || !response.body) return null;
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let text = '';
    try {
      while (text.length < LIMITS.MAX_WEB_PAGE_CHARS) {
        const { value, done } = await reader.read();
        if (done) { text += decoder.decode(); break; }
        text += decoder.decode(value, { stream: true });
      }
    } finally { await reader.cancel(); }
    return truncate(redactSecrets(text.trim()), LIMITS.MAX_WEB_PAGE_CHARS) || null;
  } catch { return null; }
}
