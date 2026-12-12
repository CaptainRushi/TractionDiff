import { LIMITS } from '@/lib/config/limits';

const DAY_MS = 24 * 60 * 60 * 1000;

export function radarWindowStart(now = Date.now()) {
  return new Date(now - LIMITS.RADAR_WINDOW_DAYS * DAY_MS).toISOString();
}

// Unknown publish dates are kept: the seven-day rule only applies when the date is known.
export function isWithinDays(date: string | null, days: number, now = Date.now()): boolean {
  if (!date) return true;
  const time = new Date(date).getTime();
  return Number.isFinite(time) && now - time <= days * DAY_MS;
}
