import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeCycleStatus,
  getDailyPhaseInsight,
  getPeriodStartDate,
  removePeriodLog,
  upsertPeriodLog,
} from './periodLogic';

test('getPeriodStartDate groups consecutive period days into the latest cycle start', () => {
  const logs = [
    { date: '2026-11-19', flow: 'Medium' as const },
    { date: '2026-11-20', flow: 'Heavy' as const },
    { date: '2026-12-17', flow: 'Medium' as const },
    { date: '2026-12-18', flow: 'Heavy' as const },
    { date: '2026-12-19', flow: 'Light' as const },
  ];
  assert.equal(getPeriodStartDate(logs), '2026-12-17');
});

test('upsertPeriodLog adds new date and updates existing flow without duplicates', () => {
  const initial = [{ date: '2026-12-17', flow: 'Light' as const }];
  const updated = upsertPeriodLog(initial, '2026-12-17', 'Heavy');
  assert.equal(updated.length, 1);
  assert.equal(updated[0].flow, 'Heavy');

  const added = upsertPeriodLog(updated, '2026-12-30', 'Medium');
  assert.equal(added.length, 2);
  assert.equal(added[1].date, '2026-12-30');
});

test('removePeriodLog removes target date cleanly', () => {
  const logs = [
    { date: '2026-12-17', flow: 'Medium' as const },
    { date: '2026-12-30', flow: 'Light' as const },
  ];
  const next = removePeriodLog(logs, '2026-12-30');
  assert.deepEqual(next, [{ date: '2026-12-17', flow: 'Medium' }]);
});

test('computeCycleStatus switches immediately to Cycle Day 1 Period when today is logged', () => {
  const seeded = [
    { date: '2026-12-17', flow: 'Medium' as const },
    { date: '2026-12-18', flow: 'Heavy' as const },
  ];
  const before = computeCycleStatus(seeded, '2026-12-30', 28);
  assert.equal(before.cycleDay, 14);
  assert.equal(before.phase, 'ovulation');
  assert.equal(before.isLoggedToday, false);
  assert.equal(before.nextPeriodLabel, 'Jan 14');

  const afterLogs = upsertPeriodLog(seeded, '2026-12-30', 'Medium');
  const after = computeCycleStatus(afterLogs, '2026-12-30', 28);
  assert.equal(after.cycleDay, 1);
  assert.equal(after.phase, 'period');
  assert.equal(after.isLoggedToday, true);
  assert.equal(after.nextPeriodLabel, 'Jan 27');
  assert.equal(after.daysUntilNext, 28);
  assert.equal(after.predictedPeriodDatesSet.has('2027-01-27'), true);
});

test('getDailyPhaseInsight tailors copy to each cycle phase', () => {
  assert.match(getDailyPhaseInsight('period').body, /cramps|period/i);
  assert.match(getDailyPhaseInsight('ovulation').body, /LH levels/i);
  assert.match(getDailyPhaseInsight('fertile').body, /fertile window/i);
  assert.match(getDailyPhaseInsight('safe').body, /luteal/i);
});
