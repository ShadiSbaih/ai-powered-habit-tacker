import type { DateKey } from '@habit-tracker/contracts';

const DAY_MS = 86_400_000;
const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function toUtcDateKey(date: Date): DateKey {
  return date.toISOString().slice(0, 10) as DateKey;
}

export function utcTodayKey(now = new Date()): DateKey {
  return toUtcDateKey(now);
}

export function isDateKey(value: string): value is DateKey {
  if (!DATE_KEY_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && toUtcDateKey(date) === value;
}

export function addUtcDays(key: DateKey | string, amount: number): DateKey {
  const date = new Date(`${key}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return toUtcDateKey(date);
}

export function lastUtcDays(count: number, now = new Date()): DateKey[] {
  const end = utcTodayKey(now);
  return Array.from({ length: count }, (_, index) =>
    addUtcDays(end, index - count + 1),
  );
}

export function dateKeyDistance(later: string, earlier: string): number {
  const laterDate = new Date(`${later}T00:00:00.000Z`).getTime();
  const earlierDate = new Date(`${earlier}T00:00:00.000Z`).getTime();
  return Math.round((laterDate - earlierDate) / DAY_MS);
}

export function calculateStreak(
  dateKeys: readonly string[],
  today = utcTodayKey(),
): { current: number; longest: number } {
  if (dateKeys.length === 0) return { current: 0, longest: 0 };

  const unique = new Set(dateKeys);
  let current = 0;
  let cursor = unique.has(today) ? today : addUtcDays(today, -1);

  while (unique.has(cursor)) {
    current += 1;
    cursor = addUtcDays(cursor, -1);
  }

  const sorted = [...unique].sort();
  let longest = 0;
  let run = 0;
  let previous: string | undefined;

  for (const key of sorted) {
    run = previous && dateKeyDistance(key, previous) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = key;
  }

  return { current, longest };
}
