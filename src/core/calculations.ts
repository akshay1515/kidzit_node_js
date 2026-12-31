import type { ChecklistItem, ContractionEntry, PlanOption } from '../app/types';

export type CyclePhase = 'period' | 'fertile' | 'ovulation' | 'safe';

export interface PregnancyProgress {
  week: number;
  day: number;
  daysRemaining: number;
  estimatedDueDate: string;
  trimester: 1 | 2 | 3;
}

export interface ContractionAlert {
  triggered: boolean;
  avgDurationSec: number;
  avgIntervalMin: number;
  count: number;
  message: string;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function formatIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
}

export function addDaysIso(iso: string, days: number): string {
  const dt = parseIsoDate(iso);
  dt.setUTCDate(dt.getUTCDate() + days);
  return formatIsoDate(dt);
}

export function calculatePregnancyFromLmp(lmpIso: string, todayIso: string): PregnancyProgress {
  const lmp = parseIsoDate(lmpIso);
  const today = parseIsoDate(todayIso);
  const diffDays = Math.max(0, Math.min(280, Math.floor((today.getTime() - lmp.getTime()) / MS_PER_DAY)));
  const week = Math.floor(diffDays / 7);
  const day = diffDays % 7;
  const daysRemaining = Math.max(0, 280 - diffDays);
  const estimatedDueDate = addDaysIso(lmpIso, 280);
  const trimester: 1 | 2 | 3 = week < 13 ? 1 : week < 27 ? 2 : 3;
  return { week, day, daysRemaining, estimatedDueDate, trimester };
}

export function calculateLmpFromDueDate(dueIso: string): string {
  return addDaysIso(dueIso, -280);
}

export function getCycleDay(lmpIso: string, todayIso: string, cycleLength = 28): number {
  const lmp = parseIsoDate(lmpIso);
  const today = parseIsoDate(todayIso);
  const raw = Math.floor((today.getTime() - lmp.getTime()) / MS_PER_DAY);
  if (raw < 0) return 1;
  return (raw % cycleLength) + 1;
}

export function getCyclePhase(cycleDay: number, cycleLength = 28): CyclePhase {
  const clamped = Math.max(1, Math.min(cycleLength, Math.round(cycleDay)));
  const ovulationDay = Math.max(10, cycleLength - 14);
  if (clamped <= 5) return 'period';
  if (clamped === ovulationDay) return 'ovulation';
  if (clamped >= ovulationDay - 4 && clamped <= ovulationDay + 1) return 'fertile';
  return 'safe';
}

export function getCyclePhaseLabel(phase: CyclePhase): { label: string; chance: string } {
  switch (phase) {
    case 'period':
      return { label: 'Period Days', chance: 'Low chance of conceiving' };
    case 'ovulation':
      return { label: 'Ovulation Day', chance: 'Peak fertility window' };
    case 'fertile':
      return { label: 'Fertile Window', chance: 'High chance of conceiving' };
    case 'safe':
      return { label: 'Safe / Luteal Phase', chance: 'Lower chance of conceiving' };
  }
}

export function evaluateContractionRule511(entries: ContractionEntry[]): ContractionAlert {
  if (entries.length === 0) {
    return {
      triggered: false,
      avgDurationSec: 0,
      avgIntervalMin: 0,
      count: 0,
      message: 'Tap when a contraction starts to track rhythm.',
    };
  }
  const avgDurationSec = Math.round(
    entries.reduce((sum, item) => sum + item.durationSec, 0) / entries.length
  );
  const validIntervals = entries.filter((item) => item.intervalMin > 0);
  const avgIntervalMin =
    validIntervals.length > 0
      ? Number(
          (
            validIntervals.reduce((sum, item) => sum + item.intervalMin, 0) /
            validIntervals.length
          ).toFixed(1)
        )
      : 0;

  const triggered = entries.length >= 3 && avgDurationSec >= 45 && avgIntervalMin > 0 && avgIntervalMin <= 5.5;
  return {
    triggered,
    avgDurationSec,
    avgIntervalMin,
    count: entries.length,
    message: triggered
      ? '5-1-1 Pattern Detected — Consider calling your doctor'
      : 'Contractions are being monitored. Rest and stay hydrated.',
  };
}

export function calculateChecklistProgress(items: ChecklistItem[]): {
  packed: number;
  total: number;
  percent: number;
} {
  const total = items.length;
  if (total === 0) return { packed: 0, total: 0, percent: 0 };
  const packed = items.filter((item) => item.packed).length;
  return { packed, total, percent: Math.round((packed / total) * 100) };
}

export function formatTimer(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function calculatePlanPricing(
  plan: PlanOption,
  months: 1 | 3 | 9
): { total: number; perMonth: number; savingsPercent: number } {
  const baseTotal = plan.monthlyPrice[1] * months;
  const total = plan.monthlyPrice[months];
  const perMonth = Math.round(total / months);
  const savingsPercent = baseTotal > 0 ? Math.max(0, Math.round(((baseTotal - total) / baseTotal) * 100)) : 0;
  return { total, perMonth, savingsPercent };
}

export function clampPercentage(current: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((current / goal) * 100)));
}
