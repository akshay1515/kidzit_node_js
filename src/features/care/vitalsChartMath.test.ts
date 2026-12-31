import test from 'node:test';
import assert from 'node:assert/strict';
import type { VitalReading } from '../../app/types';
import {
  buildAreaPath,
  buildMonotoneLinePath,
  clampTooltipLeftPct,
  computeVitalChartData,
  computeVitalStats,
  formatVitalDelta,
} from './vitalsChartMath';

const WEIGHT_READINGS: VitalReading[] = [
  { id: 'w1', type: 'weight', date: 'Dec 02', week: 20, valueLabel: '60.8 kg', numericValue: 60.8, status: 'Normal' },
  { id: 'w2', type: 'weight', date: 'Dec 09', week: 21, valueLabel: '61.2 kg', numericValue: 61.2, status: 'Normal' },
  { id: 'w3', type: 'weight', date: 'Dec 16', week: 22, valueLabel: '61.7 kg', numericValue: 61.7, status: 'Normal' },
  { id: 'w4', type: 'weight', date: 'Dec 23', week: 23, valueLabel: '62.0 kg', numericValue: 62.0, status: 'Normal' },
];

const SUGAR_READINGS: VitalReading[] = [
  { id: 's1', type: 'sugar', date: 'Dec 16', week: 22, valueLabel: '88 mg/dL', numericValue: 88, status: 'Normal' },
  { id: 's2', type: 'sugar', date: 'Dec 23', week: 23, valueLabel: '91 mg/dL', numericValue: 91, status: 'Normal' },
  { id: 's3', type: 'sugar', date: 'Dec 30', week: 24, valueLabel: '98 mg/dL', numericValue: 98, status: 'Monitor' },
];

test('buildMonotoneLinePath produces smooth cubic Bezier segments for 3+ points', () => {
  const path = buildMonotoneLinePath([
    { x: 0, y: 80 },
    { x: 100, y: 50 },
    { x: 200, y: 60 },
  ]);
  assert.ok(path.startsWith('M 0.00 80.00'));
  assert.equal((path.match(/ C /g) ?? []).length, 2);
});

test('buildMonotoneLinePath handles empty, single, and two-point inputs cleanly', () => {
  assert.equal(buildMonotoneLinePath([]), '');
  assert.equal(buildMonotoneLinePath([{ x: 10, y: 20 }]), 'M 10.00 20.00');
  assert.equal(
    buildMonotoneLinePath([
      { x: 10, y: 20 },
      { x: 50, y: 40 },
    ]),
    'M 10.00 20.00 L 50.00 40.00'
  );
});

test('buildAreaPath closes cleanly to baselineY', () => {
  const pts = [
    { x: 20, y: 80 },
    { x: 120, y: 40 },
  ];
  const line = buildMonotoneLinePath(pts);
  const area = buildAreaPath(pts, line, 100);
  assert.ok(area.endsWith('L 120.00 100.00 L 20.00 100.00 Z'));
});

test('computeVitalChartData adds target threshold only for blood sugar', () => {
  const weightData = computeVitalChartData(WEIGHT_READINGS, 'weight');
  assert.equal(weightData.thresholdY, null);
  assert.equal(weightData.points.length, 4);
  assert.equal(weightData.points[3].isLatest, true);
  assert.equal(weightData.gridLines.length, 3);

  const sugarData = computeVitalChartData(SUGAR_READINGS, 'sugar');
  assert.notEqual(sugarData.thresholdY, null);
  assert.equal(sugarData.thresholdLabel, '95');
});

test('formatVitalDelta formats positive, negative, steady, and monitor states accurately', () => {
  assert.equal(
    formatVitalDelta('weight', WEIGHT_READINGS[3], WEIGHT_READINGS[2]),
    '+0.3 kg since last reading'
  );
  assert.equal(
    formatVitalDelta('weight', WEIGHT_READINGS[2], WEIGHT_READINGS[3]),
    '-0.3 kg since last reading'
  );
  assert.equal(
    formatVitalDelta('weight', WEIGHT_READINGS[2], WEIGHT_READINGS[2]),
    'Steady since last reading'
  );
  assert.equal(
    formatVitalDelta('sugar', SUGAR_READINGS[2], SUGAR_READINGS[1]),
    'Above 95 mg/dL — review with OB/GYN'
  );
});

test('computeVitalStats returns accurate low, average, and high summaries', () => {
  const wStats = computeVitalStats(WEIGHT_READINGS, 'weight');
  assert.equal(wStats.lowLabel, '60.8');
  assert.equal(wStats.highLabel, '62.0');
  assert.equal(wStats.avgLabel, '61.4');

  const sStats = computeVitalStats(SUGAR_READINGS, 'sugar');
  assert.equal(sStats.lowLabel, '88');
  assert.equal(sStats.highLabel, '98');
  assert.equal(sStats.avgLabel, '92');

  const emptyStats = computeVitalStats([], 'bp');
  assert.equal(emptyStats.avgLabel, '—');
});

test('clampTooltipLeftPct keeps edge tooltips within bounds', () => {
  assert.equal(clampTooltipLeftPct(0, 310), 16);
  assert.equal(clampTooltipLeftPct(310, 310), 84);
  const mid = clampTooltipLeftPct(155, 310);
  assert.equal(mid, 50);
});
