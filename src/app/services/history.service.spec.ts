/**
 * Unit tests for history storage: loading saved data safely
 * (including corrupted data) and the newest-first, no-duplicates, max-20 rules.
 */

import { HistoryEntry, addEntry, loadHistory } from './history.service';

const entry = (url: string, createdAt = 0): HistoryEntry => ({
  url,
  createdAt,
  summary: { title: url, summary: 's', keyPoints: [] },
});

describe('loadHistory', () => {
  it('returns [] for missing, corrupted or non-array data', () => {
    expect(loadHistory(null)).toEqual([]);
    expect(loadHistory('{oops')).toEqual([]);
    expect(loadHistory('{"a":1}')).toEqual([]);
  });

  it('drops malformed entries', () => {
    const raw = JSON.stringify([entry('https://a.com/'), { url: 'x' }, null]);
    expect(loadHistory(raw).map((e) => e.url)).toEqual(['https://a.com/']);
  });
});

describe('addEntry', () => {
  it('puts the newest first and replaces the same URL', () => {
    const list = [entry('a', 1), entry('b', 2)];
    expect(addEntry(list, entry('b', 3)).map((e) => [e.url, e.createdAt])).toEqual([
      ['b', 3],
      ['a', 1],
    ]);
  });

  it('keeps at most 20 entries', () => {
    const list = Array.from({ length: 20 }, (_, i) => entry(`u${i}`));
    const next = addEntry(list, entry('new'));
    expect(next).toHaveLength(20);
    expect(next[0].url).toBe('new');
    expect(next.at(-1)?.url).toBe('u18');
  });
});
