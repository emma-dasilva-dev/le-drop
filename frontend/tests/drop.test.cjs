const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getDrop, remainingSeconds, timeParts, dateLabel, getDoors } = require(process.argv[2] || '../.test-build/drop.js');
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
