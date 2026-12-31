import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateChecklistProgress,
  calculateLmpFromDueDate,
  calculatePlanPricing,
  calculatePregnancyFromLmp,
  clampPercentage,
  evaluateContractionRule511,
  formatTimer,
  getCycleDay,
  getCyclePhase,
} from './calculations';

test('calculatePregnancyFromLmp computes week, day, trimester, and EDD accurately', () => {
  const result = calculatePregnancyFromLmp('2026-07-12', '2026-12-30');
  assert.equal(result.week, 24);
  assert.equal(result.day, 3);
  assert.equal(result.trimester, 2);
  assert.equal(result.estimatedDueDate, '2027-04-18');
  assert.equal(calculateLmpFromDueDate('2027-04-18'), '2026-07-12');
});

test('getCycleDay and getCyclePhase classify period, fertile, ovulation, and safe windows', () => {
  assert.equal(getCycleDay('2026-12-17', '2026-12-30', 28), 14);
  assert.equal(getCyclePhase(2, 28), 'period');
  assert.equal(getCyclePhase(11, 28), 'fertile');
  assert.equal(getCyclePhase(14, 28), 'ovulation');
  assert.equal(getCyclePhase(23, 28), 'safe');
});

test('evaluateContractionRule511 triggers only when contractions average >= 45s and <= 5.5m apart', () => {
  const active = evaluateContractionRule511([
    { id: '1', startTime: '08:00', durationSec: 58, intervalMin: 4.5, intensity: 'Strong' },
    { id: '2', startTime: '08:05', durationSec: 60, intervalMin: 4.8, intensity: 'Strong' },
    { id: '3', startTime: '08:10', durationSec: 56, intervalMin: 4.7, intensity: 'Moderate' },
  ]);
  assert.equal(active.triggered, true);
  assert.equal(active.avgDurationSec, 58);

  const mild = evaluateContractionRule511([
    { id: '1', startTime: '08:00', durationSec: 30, intervalMin: 12, intensity: 'Mild' },
    { id: '2', startTime: '08:12', durationSec: 32, intervalMin: 11, intensity: 'Mild' },
    { id: '3', startTime: '08:23', durationSec: 35, intervalMin: 10, intensity: 'Mild' },
  ]);
  assert.equal(mild.triggered, false);
});

test('calculateChecklistProgress and clampPercentage handle empty and full bounds', () => {
  assert.deepEqual(calculateChecklistProgress([]), { packed: 0, total: 0, percent: 0 });
  const stats = calculateChecklistProgress([
    { id: '1', category: 'Mom', label: 'Gown', qty: '2', packed: true },
    { id: '2', category: 'Baby', label: 'Onesie', qty: '4', packed: false },
  ]);
  assert.deepEqual(stats, { packed: 1, total: 2, percent: 50 });
  assert.equal(clampPercentage(12, 8), 100);
  assert.equal(clampPercentage(0, 0), 0);
});

test('formatTimer and calculatePlanPricing format cleanly', () => {
  assert.equal(formatTimer(868), '14:28');
  assert.equal(formatTimer(3661), '01:01:01');
  const pricing = calculatePlanPricing(
    {
      id: 'complete',
      name: 'Complete Care',
      tagline: 'Full access',
      monthlyPrice: { 1: 399, 3: 999, 9: 2499 },
      features: [],
    },
    9
  );
  assert.equal(pricing.total, 2499);
  assert.equal(pricing.perMonth, 278);
  assert.equal(pricing.savingsPercent, 30);
});
