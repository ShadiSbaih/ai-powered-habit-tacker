import {
  addUtcDays,
  calculateStreak,
  isDateKey,
  lastUtcDays,
  utcTodayKey,
} from './date.utils';

describe('UTC date utilities', () => {
  it('uses UTC calendar boundaries for today', () => {
    expect(utcTodayKey(new Date('2026-11-03T23:59:59.999Z'))).toBe('2026-11-03');
    expect(utcTodayKey(new Date('2026-11-04T00:00:00.000Z'))).toBe('2026-11-04');
  });

  it('adds days and builds an inclusive ascending range', () => {
    expect(addUtcDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(lastUtcDays(3, new Date('2026-03-01T00:01:00.000Z'))).toEqual([
      '2026-02-27',
      '2026-02-28',
      '2026-03-01',
    ]);
  });

  it('rejects impossible calendar dates', () => {
    expect(isDateKey('2024-02-29')).toBe(true);
    expect(isDateKey('2025-02-29')).toBe(false);
    expect(isDateKey('2025-13-01')).toBe(false);
  });

  it('calculates current and longest streaks using UTC date keys', () => {
    expect(calculateStreak(['2026-11-03', '2026-11-02', '2026-11-01'], '2026-11-03')).toEqual({
      current: 3,
      longest: 3,
    });
    expect(calculateStreak(['2026-11-02', '2026-11-01'], '2026-11-03')).toEqual({
      current: 2,
      longest: 2,
    });
    expect(calculateStreak(['2026-10-30', '2026-11-01'], '2026-11-03')).toEqual({
      current: 0,
      longest: 1,
    });
  });
});
