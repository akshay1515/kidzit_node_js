import type { VitalReading } from '../../app/types';

export type VitalTab = 'weight' | 'bp' | 'sugar';

export interface ChartPoint {
  x: number;
  y: number;
  reading: VitalReading;
  index: number;
  isLatest: boolean;
}

export interface GridLine {
  y: number;
  value: number;
  label: string;
}

export interface VitalChartData {
  points: ChartPoint[];
  linePath: string;
  areaPath: string;
  baselineY: number;
  gridLines: GridLine[];
  minVal: number;
  maxVal: number;
  thresholdY: number | null;
  thresholdLabel: string | null;
}

export interface VitalSummaryStats {
  count: number;
  lowLabel: string;
  avgLabel: string;
  highLabel: string;
}

/**
 * Formats a numeric value nicely for axis labels and summary stats.
 */
export function formatVitalValue(tab: VitalTab, value: number): string {
  if (tab === 'weight') return `${value.toFixed(1)} kg`;
  if (tab === 'bp') return `${Math.round(value)} mmHg`;
  return `${Math.round(value)} mg/dL`;
}

/**
 * Builds a Fritsch-Carlson monotone cubic Hermite spline path so clinical
 * trend curves stay visually smooth without overshooting real measurements.
 */
export function buildMonotoneLinePath(points: ReadonlyArray<{ x: number; y: number }>): string {
  const n = points.length;
  if (n === 0) return '';
  if (n === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  if (n === 2) {
    return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)} L ${points[1].x.toFixed(2)} ${points[1].y.toFixed(2)}`;
  }

  const dx: number[] = [];
  const dy: number[] = [];
  const m: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    dx[i] = points[i + 1].x - points[i].x;
    dy[i] = points[i + 1].y - points[i].y;
    m[i] = dx[i] === 0 ? 0 : dy[i] / dx[i];
  }

  const tangents: number[] = new Array(n).fill(0);
  tangents[0] = m[0];
  tangents[n - 1] = m[n - 2];

  for (let i = 1; i < n - 1; i++) {
    if (m[i - 1] * m[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (m[i - 1] + m[i]) / 2;
    }
  }

  // Clamp tangents to preserve monotonicity
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
      continue;
    }
    const alpha = tangents[i] / m[i];
    const beta = tangents[i + 1] / m[i];
    const hypotSq = alpha * alpha + beta * beta;
    if (hypotSq > 9) {
      const tau = 3 / Math.sqrt(hypotSq);
      tangents[i] = tau * alpha * m[i];
      tangents[i + 1] = tau * beta * m[i];
    }
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    const cp1x = points[i].x + h;
    const cp1y = points[i].y + tangents[i] * h;
    const cp2x = points[i + 1].x - h;
    const cp2y = points[i + 1].y - tangents[i + 1] * h;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${points[i + 1].x.toFixed(2)} ${points[i + 1].y.toFixed(2)}`;
  }

  return d;
}

/**
 * Closes a curve path down to the chart baseline for gradient area fills.
 */
export function buildAreaPath(
  points: ReadonlyArray<{ x: number; y: number }>,
  linePath: string,
  baselineY: number
): string {
  if (points.length < 2 || !linePath) return '';
  const first = points[0];
  const last = points[points.length - 1];
  return `${linePath} L ${last.x.toFixed(2)} ${baselineY.toFixed(2)} L ${first.x.toFixed(2)} ${baselineY.toFixed(2)} Z`;
}

/**
 * Computes scaled geometry, monotone spline paths, grid lines, and optional
 * clinical target threshold line for a vital metric series.
 */
export function computeVitalChartData(
  filtered: ReadonlyArray<VitalReading>,
  tab: VitalTab,
  options?: {
    left?: number;
    right?: number;
    top?: number;
    bottom?: number;
  }
): VitalChartData {
  const left = options?.left ?? 42;
  const right = options?.right ?? 290;
  const top = options?.top ?? 24;
  const bottom = options?.bottom ?? 100;
  const chartHeight = bottom - top;
  const chartWidth = right - left;

  const vals = filtered.map((r) => r.numericValue);
  const threshold = tab === 'sugar' ? 95 : null;

  let rawMin = vals.length ? Math.min(...vals) : 0;
  let rawMax = vals.length ? Math.max(...vals) : 10;

  if (threshold !== null && vals.length) {
    rawMin = Math.min(rawMin, threshold - 2);
    rawMax = Math.max(rawMax, threshold + 2);
  }

  const baseRange = Math.max(tab === 'weight' ? 1.2 : 6, rawMax - rawMin);
  const pad = baseRange * 0.22;
  const minVal = rawMin - pad;
  const maxVal = rawMax + pad;
  const span = Math.max(0.5, maxVal - minVal);

  const toY = (val: number) => bottom - ((val - minVal) / span) * chartHeight;

  const points: ChartPoint[] = filtered.map((reading, index) => {
    const x =
      filtered.length === 1
        ? left + chartWidth / 2
        : left + (index / (filtered.length - 1)) * chartWidth;
    const y = toY(reading.numericValue);
    return {
      x,
      y,
      reading,
      index,
      isLatest: index === filtered.length - 1,
    };
  });

  const linePath = buildMonotoneLinePath(points);
  const areaPath = buildAreaPath(points, linePath, bottom);

  const gridValues = [maxVal - pad * 0.2, (maxVal + minVal) / 2, minVal + pad * 0.2];
  const gridLines: GridLine[] = gridValues.map((value) => ({
    y: toY(value),
    value,
    label: tab === 'weight' ? value.toFixed(1) : `${Math.round(value)}`,
  }));

  const thresholdY =
    threshold !== null && threshold >= minVal && threshold <= maxVal ? toY(threshold) : null;

  return {
    points,
    linePath,
    areaPath,
    baselineY: bottom,
    gridLines,
    minVal,
    maxVal,
    thresholdY,
    thresholdLabel: thresholdY !== null ? '95' : null,
  };
}

/**
 * Computes accurate delta copy between the two most recent readings.
 */
export function formatVitalDelta(
  tab: VitalTab,
  latest?: VitalReading,
  prev?: VitalReading | null
): string {
  if (!latest) return 'Log your first reading to start the trend';
  if (tab === 'weight') {
    if (!prev) return 'First weight entry logged';
    const diff = latest.numericValue - prev.numericValue;
    if (Math.abs(diff) < 0.05) return 'Steady since last reading';
    return `${diff > 0 ? '+' : ''}${diff.toFixed(1)} kg since last reading`;
  }
  if (tab === 'bp') {
    if (latest.status === 'Monitor') return 'Slightly elevated — share with OB/GYN';
    if (!prev) return 'Healthy baseline range';
    const diff = Math.round(latest.numericValue - prev.numericValue);
    if (diff === 0) return 'Steady systolic baseline';
    return `${diff > 0 ? '+' : ''}${diff} mmHg systolic · Healthy range`;
  }
  // sugar
  if (latest.status === 'Monitor') return 'Above 95 mg/dL — review with OB/GYN';
  if (!prev) return 'Within fasting target range';
  const diff = Math.round(latest.numericValue - prev.numericValue);
  if (diff === 0) return 'Steady fasting reading';
  return `${diff > 0 ? '+' : ''}${diff} mg/dL vs last fasting check`;
}

/**
 * Computes compact Low / Avg / High summary stats for the selected metric.
 */
export function computeVitalStats(
  filtered: ReadonlyArray<VitalReading>,
  tab: VitalTab
): VitalSummaryStats {
  if (!filtered.length) {
    return { count: 0, lowLabel: '—', avgLabel: '—', highLabel: '—' };
  }
  const vals = filtered.map((r) => r.numericValue);
  const low = Math.min(...vals);
  const high = Math.max(...vals);
  const avg = vals.reduce((acc, v) => acc + v, 0) / vals.length;
  return {
    count: filtered.length,
    lowLabel: tab === 'weight' ? `${low.toFixed(1)}` : `${Math.round(low)}`,
    avgLabel: tab === 'weight' ? `${avg.toFixed(1)}` : `${Math.round(avg)}`,
    highLabel: tab === 'weight' ? `${high.toFixed(1)}` : `${Math.round(high)}`,
  };
}

/**
 * Clamps tooltip horizontal anchor percentage so edge points never clip outside the SVG card.
 */
export function clampTooltipLeftPct(x: number, viewBoxWidth = 310): number {
  const pct = (x / viewBoxWidth) * 100;
  return Math.max(16, Math.min(84, pct));
}
