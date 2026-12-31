import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildPhaseLegendSummary,
  buildSegmentSelectionSummary,
  computeCycleStatus,
  getCycleSegments,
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

test('getCycleSegments maps each cycle arc to exact calendar dates based on latest period start', () => {
  const segs = getCycleSegments('2026-12-17', 28, '2026-12-30');
  assert.equal(segs.length, 6);

  const period = segs.find((s) => s.id === 'period')!;
  assert.equal(period.dateRangeLabel, 'Dec 17 – Dec 21');
  assert.equal(period.isPast, true);
  assert.equal(period.nextDateRangeLabel, 'Jan 14 – Jan 18');

  const safeEarly = segs.find((s) => s.id === 'safe_follicular')!;
  assert.equal(safeEarly.dateRangeLabel, 'Dec 22 – Dec 25');

  const fertilePre = segs.find((s) => s.id === 'fertile_pre')!;
  assert.equal(fertilePre.dateRangeLabel, 'Dec 26 – Dec 29');

  const ov = segs.find((s) => s.id === 'ovulation')!;
  assert.equal(ov.dateRangeLabel, 'Dec 30');
  assert.equal(ov.isCurrent, true);
  assert.equal(ov.isPast, false);

  const fertilePost = segs.find((s) => s.id === 'fertile_post')!;
  assert.equal(fertilePost.dateRangeLabel, 'Dec 31');

  const safeLate = segs.find((s) => s.id === 'safe_luteal')!;
  assert.equal(safeLate.dateRangeLabel, 'Jan 1 – Jan 13');
  assert.equal(safeLate.isPast, false);

  // Check selection summaries
  const periodSummary = buildSegmentSelectionSummary(period);
  assert.equal(periodSummary.eyebrow, 'DAYS 1–5');
  assert.equal(periodSummary.nextCycleLabel, 'Next cycle: Jan 14 – Jan 18');

  const fertileSummary = buildPhaseLegendSummary(segs, 'fertile')!;
  assert.equal(fertileSummary.primaryDateLabel, 'Dec 26 – Dec 31');
  assert.equal(fertileSummary.eyebrow, 'DAYS 10–15');

  const safeSummary = buildPhaseLegendSummary(segs, 'safe')!;
  assert.equal(safeSummary.primaryDateLabel, 'Jan 1 – Jan 13');
  assert.equal(safeSummary.secondaryDateLabel, 'Also Dec 22 – Dec 25');
});

test('getCycleSegments updates dates immediately when a newer period is logged and skips empty segments on 20-day cycles', () => {
  const updated = getCycleSegments('2026-12-30', 28, '2026-12-30');
  const period = updated.find((s) => s.id === 'period')!;
  assert.equal(period.dateRangeLabel, 'Dec 30 – Jan 3');
  assert.equal(period.isCurrent, true);
  assert.equal(updated.find((s) => s.id === 'ovulation')!.dateRangeLabel, 'Jan 12');

  const shortCycle = getCycleSegments('2026-12-17', 20, '2026-12-20');
  assert.equal(shortCycle.some((s) => s.id === 'safe_follicular'), false);
  assert.equal(shortCycle.find((s) => s.id === 'ovulation')!.startDay, 10);
});

