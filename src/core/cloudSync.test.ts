import {
  decideSync,
  summarizeProgress,
  summaryText,
  type CloudState,
  type LastSync,
} from './cloudSync';

const LAST: LastSync = { version: 'v1', contentHash: 'last', at: '2026-12-21T10:00:00Z' };

describe('decideSync', () => {
  /** The backup must never overwrite data on either side without asking, and never merge. */
  it.each<[string, string, boolean, CloudState, LastSync | null, string]>([
    ['uploads when the cloud has no backup yet', 'a', false, { kind: 'none' }, null, 'upload'],
    [
      'does nothing when neither side changed',
      'last',
      false,
      { kind: 'unchanged' },
      LAST,
      'synced',
    ],
    ['uploads when only the phone changed', 'new', false, { kind: 'unchanged' }, LAST, 'upload'],
    [
      'marks synced when both sides hold the same',
      'same',
      false,
      { kind: 'changed', contentHash: 'same' },
      LAST,
      'markSynced',
    ],
    [
      "uploads when the cloud only has this phone's last upload under a new version",
      'new',
      false,
      { kind: 'changed', contentHash: 'last' },
      LAST,
      'upload',
    ],
    [
      'offers a restore when the phone is empty and the cloud has a backup',
      'empty',
      true,
      { kind: 'changed', contentHash: 'other' },
      null,
      'askRestore',
    ],
    [
      'asks to pick a side when both changed',
      'new',
      false,
      { kind: 'changed', contentHash: 'other' },
      LAST,
      'askChoose',
    ],
  ])('%s', (_rule, phoneHash, isEmpty, cloud, lastSync, expected) => {
    expect(decideSync({ contentHash: phoneHash, isEmpty }, cloud, lastSync)).toBe(expected);
  });
});

describe('summarizeProgress', () => {
  /** "To try" is the default for every recipe, so it must not count as a verdict Leon gave. */
  it('counts given verdicts and this week, not "to try"', () => {
    const summary = summarizeProgress(
      [
        { verdict: 'to-try', pickedAt: '2026-12-20T10:00:00Z' },
        { verdict: 'favourite', pickedAt: null },
        { verdict: 'not-again', pickedAt: null },
      ],
      1,
    );
    expect(summary).toEqual({ verdictCount: 2, noteCount: 1, weekCount: 1 });
    expect(summaryText(summary)).toBe('2 verdicts · 1 note · This week: 1 recipe');
  });
});
