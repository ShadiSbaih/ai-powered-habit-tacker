import type { DateKey } from '@habit-tracker/contracts';

export interface WeekDay {
  key: DateKey;
  label: string;
  short: string;
  date: Date;
}

const DAY_MS = 86_400_000;

export function toKey(date: Date): DateKey {
  return date.toISOString().slice(0, 10) as DateKey;
}

export function dateFromKey(key: string): Date {
  return new Date(`${key}T00:00:00.000Z`);
}

export function todayKey(): DateKey {
  return toKey(new Date());
}

export function shiftDateKey(key: DateKey | string, offset: number): DateKey {
  const date = dateFromKey(key);
  date.setUTCDate(date.getUTCDate() + offset);
  return toKey(date);
}

export function lastNDays(count: number, from = todayKey()): DateKey[] {
  return Array.from({ length: count }, (_, index) =>
    shiftDateKey(from, index - count + 1),
  );
}

export const last7Days = (): WeekDay[] => weekKeys();
export const last90Days = (): DateKey[] => lastNDays(90);

export function weekKeys(): WeekDay[] {
  return weekKeysFor(todayKey());
}

export function weekKeysFor(value: Date | string): WeekDay[] {
  const key = typeof value === 'string' ? value.slice(0, 10) : toKey(value);
  const date = dateFromKey(key);
  const mondayOffset = (date.getUTCDay() + 6) % 7;
  const monday = shiftDateKey(key, -mondayOffset);

  return Array.from({ length: 7 }, (_, index) => {
    const dayKey = shiftDateKey(monday, index);
    const dayDate = dateFromKey(dayKey);
    return {
      key: dayKey,
      label: new Intl.DateTimeFormat(undefined, {
        weekday: 'short',
        timeZone: 'UTC',
      }).format(dayDate),
      short: String(dayDate.getUTCDate()),
      date: dayDate,
    };
  });
}

export function formatUtcDate(
  value: Date | string,
  options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' },
): string {
  const date = value instanceof Date
    ? value
    : new Date(value.length === 10 ? `${value}T00:00:00.000Z` : value);
  return new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' }).format(date);
}

export function prettyDate(value: Date | string): string {
  return formatUtcDate(value, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function isSameUtcWeek(first: Date | string, second: Date | string): boolean {
  return weekKeysFor(first)[0].key === weekKeysFor(second)[0].key;
}

export function streakFromKeys(keys: readonly string[]): { current: number; longest: number } {
  if (keys.length === 0) return { current: 0, longest: 0 };

  const unique = new Set(keys);
  const today = todayKey();
  let cursor = unique.has(today) ? today : shiftDateKey(today, -1);
  let current = 0;
  while (unique.has(cursor)) {
    current += 1;
    cursor = shiftDateKey(cursor, -1);
  }

  const sorted = [...unique].sort();
  let longest = 0;
  let run = 0;
  let previous: string | undefined;
  for (const key of sorted) {
    const currentDate = dateFromKey(key).getTime();
    const previousDate = previous ? dateFromKey(previous).getTime() : Number.NaN;
    run = previous && Math.round((currentDate - previousDate) / DAY_MS) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = key;
  }
  return { current, longest };
}
