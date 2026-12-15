// The campaign uses noon in Benin (UTC+01:00, no daylight saving).
export const CAMPAIGN_START = Date.UTC(2026, 11, 11);
export const CAMPAIGN_END = Date.UTC(2026, 11, 31);
const DAY = 86_400_000;
const OFFSET = 3_600_000;
export const DEMO_SECONDS = 35;
export const REWARD_CODE = 'DROP-DEMO';

export function campaignEnded(now: number) {
  return now >= CAMPAIGN_END + DAY - OFFSET;
}

export function getDrop(now = Date.now()) {
  const localDay = Math.floor((now + OFFSET) / DAY) * DAY;
  const day = Math.min(CAMPAIGN_END, Math.max(CAMPAIGN_START, localDay));
  return { day, number: Math.round((day - CAMPAIGN_START) / DAY) + 1,
    opensAt: day + 12 * OFFSET - OFFSET };
}
export type DoorState = 'past' | 'current-locked' | 'current-open' | 'future';

export function getDoors(currentDay: number, open: boolean, ended = false) {
  return Array.from({ length: (CAMPAIGN_END - CAMPAIGN_START) / DAY + 1 }, (_, index) => {
    const day = CAMPAIGN_START + index * DAY;
    const state: DoorState = ended || day < currentDay ? 'past' : day > currentDay ? 'future' : open ? 'current-open' : 'current-locked';
    return { day, date: new Date(day).getUTCDate(), state };
  });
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

/** Demonstration offers only. The shared cup visual is illustrative. */
const flavors = [
  'classique', 'mangue', 'matcha', 'taro', 'fraise', 'vanille', 'caramel',
  'pêche', 'litchi', 'passion', 'chocolat', 'coco', 'myrtille', 'ananas',
  'framboise', 'melon', 'citron', 'jasmin', 'café', 'hibiscus', 'miel',
];

export function getReward(day: number, demo = false) {
  const index = Math.min(flavors.length - 1, Math.max(0, Math.floor((day - CAMPAIGN_START) / DAY)));
  const flavor = flavors[index];
  return {
    title: 'Un bubble tea offert',
    detail: demo || index === 0 ? 'La surprise du jour' : `Saveur ${flavor}`,
    code: demo ? REWARD_CODE : `DROP-${String(index + 11).padStart(2, '0')}-DEMO`,
  };
}

export function calendarReminder(opensAt: number, now: number) {
  const stamp = (time: number) => new Date(time).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Le Drop//Frontend Demo//FR',
    'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', `UID:le-drop-${opensAt}@demo`,
    `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(opensAt)}`,
    `DTEND:${stamp(opensAt + 15 * 60_000)}`, 'SUMMARY:Le Drop - ouverture',
    'DESCRIPTION:La surprise du jour est disponible. Offre de démonstration.',
    'BEGIN:VALARM', 'TRIGGER:-PT5M', 'ACTION:DISPLAY',
    'DESCRIPTION:Le Drop ouvre dans 5 minutes', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}
