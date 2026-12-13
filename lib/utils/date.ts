export function toDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1);
  dt.setDate(dt.getDate() + days);
  return toDateKey(dt);
}

export function getStartOfWeekKey(date: Date = new Date()): string {
  const copy = new Date(date);
  const day = copy.getDay();
  // Monday as start of week
  const diff = copy.getDate() - day + (day === 0 ? -6 : 1);
  copy.setDate(diff);
  return toDateKey(copy);
}

export function getLastNDaysKeys(n: number, endDate: Date = new Date()): string[] {
  const keys: string[] = [];
  const endKey = toDateKey(endDate);
  for (let i = n - 1; i >= 0; i--) {
    keys.push(addDays(endKey, -i));
  }
  return keys;
}

export function formatReadableDate(dateKeyOrIso: string): string {
  const parsed = new Date(dateKeyOrIso.length === 10 ? `${dateKeyOrIso}T12:00:00` : dateKeyOrIso);
  if (Number.isNaN(parsed.getTime())) {
    return dateKeyOrIso;
  }
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDay(dateKey: string): string {
  const parsed = new Date(`${dateKey}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return dateKey;
  }
  return parsed.toLocaleDateString(undefined, { weekday: 'short' });
}

export function daysBetween(startDateKey: string, endDateKey: string): number {
  const start = new Date(`${startDateKey}T00:00:00Z`).getTime();
  const end = new Date(`${endDateKey}T00:00:00Z`).getTime();
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}
