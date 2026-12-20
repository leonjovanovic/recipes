import { formatAgo } from './ago';

const MIN = 60_000;

/** "Last synced" must read naturally at each scale. */
describe('formatAgo', () => {
  it.each([
    [30_000, 'just now'],
    [5 * MIN, '5 min ago'],
    [3 * 60 * MIN, '3 h ago'],
    [24 * 60 * MIN, '1 day ago'],
    [3 * 24 * 60 * MIN, '3 days ago'],
  ])('%d ms → %s', (diff, text) => {
    expect(formatAgo(1_000_000_000, 1_000_000_000 - diff)).toBe(text);
  });
});
