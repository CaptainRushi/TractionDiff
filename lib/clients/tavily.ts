import { z } from 'zod';

const SearchResponse = z.object({ results: z.array(z.object({ url: z.string(), title: z.string(), content: z.string() })) });

export async function searchTavily(query: string) {
  const token = process.env.TAVILY_API_KEY;
  if (!token) throw new Error('Tavily is unconfigured');
  const response = await fetch('https://api.tavily.com/search', {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, search_depth: 'basic', max_results: 10, auto_parameters: false }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Tavily search failed with ${response.status}`);
  return SearchResponse.parse(await response.json()).results.map(({ url, title, content }) => ({ url, title, snippet: content }));
}
