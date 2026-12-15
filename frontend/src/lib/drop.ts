// The campaign uses noon in Benin (UTC+01:00, no daylight saving).
export const CAMPAIGN_START = Date.UTC(2026, 11, 11);
export const CAMPAIGN_END = Date.UTC(2026, 11, 31);
const DAY = 86_400_000;
const OFFSET = 3_600_000;
export const DEMO_SECONDS = 5;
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

/** Fictional offers: each date has its own clue, artwork and reward. */
const offers = [
  { title: 'Un bubble tea offert', detail: 'Une pause gourmande', clue: 'Ça se boit, et ça se mâche.', art: 'tea', color: '#d8aa83' },
  { title: 'Un café offert', detail: 'Pour bien commencer la journée', clue: 'Un petit coup de fouet.', art: 'coffee', color: '#c49b77' },
  { title: 'Une part de pizza offerte', detail: 'Une tranche de bonheur', clue: 'Elle se partage en parts.', art: 'pizza', color: '#e6b568' },
  { title: 'Une séance de cinéma', detail: 'Une place offerte', clue: 'Silence, le film commence.', art: 'cinema', color: '#dba6ab' },
  { title: 'Une glace offerte', detail: 'Une douceur rafraîchissante', clue: 'Elle fond si tu attends trop.', art: 'icecream', color: '#edb5cf' },
  { title: 'Un burger offert', detail: 'Une pause généreuse', clue: 'Tout tient entre deux pains.', art: 'burger', color: '#dca05c' },
  { title: 'Un carnet offert', detail: 'Pour tes prochaines idées', clue: 'Des pages encore blanches.', art: 'notebook', color: '#9faddc' },
  { title: 'Un smoothie offert', detail: 'Une dose de fraîcheur', clue: 'Des fruits passés au mixeur.', art: 'smoothie', color: '#b7d38f' },
  { title: 'Une partie de bowling', detail: 'Une partie offerte', clue: 'Dix quilles, une boule.', art: 'bowling', color: '#bdb4dc' },
  { title: 'Un cookie offert', detail: 'Une douceur aux pépites', clue: 'Rond, doré et plein de pépites.', art: 'cookie', color: '#d8ad77' },
  { title: 'Un pass arcade', detail: 'Une session de jeu offerte', clue: 'Prêt à battre ton score ?', art: 'arcade', color: '#9bbfdc' },
  { title: 'Un croissant offert', detail: 'Un matin croustillant', clue: 'Doré et en forme de lune.', art: 'croissant', color: '#edc27d' },
  { title: 'Un bouquet offert', detail: 'Une petite attention', clue: 'Un cadeau qui fleurit.', art: 'flowers', color: '#eaa8c0' },
  { title: 'Un chocolat chaud offert', detail: 'Une pause réconfortante', clue: 'On le préfère bien chaud.', art: 'cocoa', color: '#c8a29e' },
  { title: 'Un cadeau surprise', detail: 'Un petit bonus de Noël', clue: 'Un ruban cache le secret.', art: 'gift', color: '#dba4a8' },
  { title: 'Un donut offert', detail: 'Une douceur glacée', clue: 'Un cercle gourmand avec un trou.', art: 'donut', color: '#ecacd6' },
  { title: 'Une entrée au musée', detail: 'Une visite offerte', clue: 'Des œuvres à découvrir.', art: 'museum', color: '#b8b3e1' },
  { title: 'Un mocktail offert', detail: 'Un verre festif sans alcool', clue: 'Un verre coloré pour trinquer.', art: 'mocktail', color: '#e3b18a' },
  { title: 'Un dessert offert', detail: 'Une part de gâteau', clue: 'Une dernière bouchée sucrée.', art: 'cake', color: '#e1a6b0' },
  { title: 'Un accès à un concert', detail: 'Une soirée au rythme de la musique', clue: 'La musique prend vie.', art: 'concert', color: '#c5b2e5' },
  { title: 'Un bon cadeau offert', detail: 'La dernière surprise du Drop', clue: 'Un dernier cadeau pour finir l’année.', art: 'voucher', color: '#e5c483' },
] as const;

export type RewardArt = typeof offers[number]['art'];
export function getReward(day: number, demo = false) {
  const index = Math.min(offers.length - 1, Math.max(0, Math.floor((day - CAMPAIGN_START) / DAY)));
  return {
    ...offers[index],
    code: demo && index === 0 ? REWARD_CODE : `DROP-${String(index + 11).padStart(2, '0')}-DEMO`,
  };
}

export function canViewArchive(day: number, currentDay: number, ended: boolean) {
  return Number.isInteger((day - CAMPAIGN_START) / DAY) &&
    day >= CAMPAIGN_START && day <= CAMPAIGN_END &&
    (ended || day < currentDay);
}

export function nextDemoDay(day: number) {
  return day >= CAMPAIGN_END ? CAMPAIGN_START : day + DAY;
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
