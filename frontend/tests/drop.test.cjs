const { test } = require('node:test');
const assert = require('node:assert/strict');
const { DEMO_SECONDS, getDrop, remainingSeconds, timeParts, dateLabel, getDoors, campaignEnded, getReward, calendarReminder, canViewArchive, nextDemoDay } = require(process.argv[2] || '../.test-build/drop.js');
const noon = Date.UTC(2026, 11, 11, 11);
test('Benin noon is 11 UTC, first day and French date', () => {
  assert.deepEqual(getDrop(noon - 35_000), { day: Date.UTC(2026,11,11), number: 1, opensAt: noon });
  assert.equal(dateLabel(Date.UTC(2026,11,11)), 'vendredi 11 décembre');
});
test('timer rounds up until exactly zero, never negative', () => {
  assert.equal(remainingSeconds(noon, noon - 35_000), 35);
  assert.equal(remainingSeconds(noon, noon - 1), 1);
  assert.equal(remainingSeconds(noon, noon), 0);
  assert.equal(remainingSeconds(noon, noon + 20_000), 0);
});
test('after noon same day stays open; local midnight advances the drop', () => {
  assert.equal(getDrop(noon + 3_600_000).number, 1);
  const nextDay = getDrop(Date.UTC(2026,11,11,23));
  assert.equal(nextDay.number, 2);
  assert.equal(nextDay.opensAt, noon + 86_400_000);
});
test('campaign boundary and duration formatting', () => {
  assert.equal(getDrop(Date.UTC(2026,11,8)).number, 1);
  assert.equal(getDrop(Date.UTC(2027,0,1)).number, 21);
  assert.deepEqual(timeParts(3661), ['01','01','01']);
  assert.deepEqual(timeParts(0), ['00','00','00']);
});

test('calendar contains exactly 21 December dates and highlights today', () => {
  const doors = getDoors(Date.UTC(2026,11,11), false);
  assert.equal(doors.length, 21);
  assert.equal(doors[0].date, 11);
  assert.equal(doors[20].date, 31);
  assert.equal(doors[0].state, 'current-locked');
  assert.ok(doors.slice(1).every(door => door.state === 'future'));
});
test('calendar distinguishes past, current-open and future doors', () => {
  const doors = getDoors(Date.UTC(2026,11,13), true);
  assert.deepEqual(doors.slice(0,4).map(door => door.state), ['past','past','current-open','future']);
  assert.equal(doors.filter(door => door.state.startsWith('current')).length, 1);
  assert.equal(getDoors(Date.UTC(2026,11,31), true)[20].state, 'current-open');
});

test('campaign expires exactly at midnight in Benin after December 31', () => {
  const end = Date.UTC(2026,11,31,23);
  assert.equal(campaignEnded(end - 1), false);
  assert.equal(campaignEnded(end), true);
  assert.ok(getDoors(Date.UTC(2026,11,31), false, true).every(door => door.state === 'past'));
});
test('every date has a distinct fictitious offer and claim code', () => {
  const rewards = Array.from({length:21}, (_, index) => getReward(Date.UTC(2026,11,11 + index)));
  assert.equal(new Set(rewards.map(reward => reward.code)).size, 21);
  assert.equal(new Set(rewards.map(reward => reward.detail)).size, 21);
  assert.equal(new Set(rewards.map(reward => reward.title)).size, 21);
  assert.equal(new Set(rewards.map(reward => reward.art)).size, 21);
  assert.equal(new Set(rewards.map(reward => reward.clue)).size, 21);
  assert.equal(getReward(Date.UTC(2026,11,11), true).code, 'DROP-DEMO');
});
test('calendar download targets Benin noon with a five-minute alarm', () => {
  const calendar = calendarReminder(noon, noon - 60_000);
  assert.ok(calendar.includes('DTSTART:20261211T110000Z\r\n'));
  assert.ok(calendar.includes('TRIGGER:-PT5M\r\n'));
  assert.ok(calendar.endsWith('END:VCALENDAR\r\n'));
});
test('all 21 days advance correctly from midnight to noon', () => {
  for (let i = 0; i < 21; i++) {
    const start = Date.UTC(2026,11,11 + i) - 3_600_000;
    const target = start + 12 * 3_600_000;
    assert.equal(getDrop(start).number, i + 1);
    assert.equal(getDrop(start).opensAt, target);
    assert.equal(remainingSeconds(target, start), 43_200);
    assert.equal(remainingSeconds(target, target - 1), 1);
    assert.equal(remainingSeconds(target, target), 0);
  }
});

test('demo countdown starts at five seconds and reaches zero', () => {
  const now = Date.UTC(2026,11,15,10);
  const target = now + DEMO_SECONDS * 1000;
  assert.equal(DEMO_SECONDS, 5);
  assert.equal(remainingSeconds(target, now), 5);
  assert.equal(remainingSeconds(target, target - 1), 1);
  assert.equal(remainingSeconds(target, target), 0);
});

test('archive access never opens a current or future door', () => {
  const current = Date.UTC(2026,11,15);
  assert.equal(canViewArchive(Date.UTC(2026,11,11), current, false), true);
  assert.equal(canViewArchive(current, current, false), false);
  assert.equal(canViewArchive(Date.UTC(2026,11,16), current, false), false);
  assert.equal(canViewArchive(Date.UTC(2026,11,10), current, true), false);
  assert.equal(canViewArchive(current + 1, current, true), false);
  assert.equal(canViewArchive(Date.UTC(2026,11,31), current, true), true);
  assert.equal(canViewArchive(Date.UTC(2027,0,1), current, true), false);
});
test('demo advances across all dates and wraps to day one', () => {
  let day = Date.UTC(2026,11,11);
  for (let i = 0; i < 21; i++) {
    assert.equal(getDrop(day).number, i + 1);
    day = nextDemoDay(day);
  }
  assert.equal(day, Date.UTC(2026,11,11));
});
