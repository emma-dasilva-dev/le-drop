// The campaign uses noon in Benin (UTC+01:00, no daylight saving).
export const CAMPAIGN_START = Date.UTC(2026, 11, 9);
export const CAMPAIGN_END = Date.UTC(2026, 11, 31);
const DAY = 86_400_000;
const OFFSET = 3_600_000;
export const DEMO_SECONDS = 35;
export const REWARD_CODE = 'DROP-DEMO';

export function getDrop(now = Date.now()) {
  const localDay = Math.floor((now + OFFSET) / DAY) * DAY;
  const day = Math.min(CAMPAIGN_END, Math.max(CAMPAIGN_START, localDay));
  return { day, number: Math.round((day - CAMPAIGN_START) / DAY) + 1,
    opensAt: day + 12 * OFFSET - OFFSET };
}
export function remainingSeconds(target: number, now: number) {
  return Math.max(0, Math.ceil((target - now) / 1000));
}
export function timeParts(seconds: number): [string, string, string] {
  const safe = Math.max(0, Math.floor(seconds));
  return [Math.floor(safe / 3600), Math.floor(safe / 60) % 60, safe % 60]
    .map(n => String(n).padStart(2, '0')) as [string, string, string];
}
export function dateLabel(day: number) {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC',
  }).format(day);
}
