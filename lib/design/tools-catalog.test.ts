import { describe, expect, it } from 'vitest';
import { flagJargon } from '@/lib/config/jargon';
import { TOOL_DIRECTORY_CATEGORIES, TOOLS_CATALOG } from './tools-catalog';

describe('TOOLS_CATALOG', () => {
  it('contains unique ids, valid URLs, and clean builder copy without banned jargon', () => {
    const ids = new Set<string>();
    const validCategories = new Set(TOOL_DIRECTORY_CATEGORIES.filter((c) => c !== 'All'));

    for (const tool of TOOLS_CATALOG) {
      expect(ids.has(tool.id)).toBe(false);
      ids.add(tool.id);
      expect(tool.url.startsWith('https://')).toBe(true);
      expect(validCategories.has(tool.directoryCategory)).toBe(true);
      expect(flagJargon(tool.freeTierSummary)).toEqual([]);
      expect(flagJargon(tool.whyForThisSaas)).toEqual([]);
    }

    expect(TOOLS_CATALOG.length).toBeGreaterThanOrEqual(60);
  });
});
