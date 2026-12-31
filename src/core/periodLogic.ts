import type { FlowIntensity, PeriodLogEntry } from '../app/types';
import {
  addDaysIso,
  type CyclePhase,
  getCycleDay,
  getCyclePhase,
  parseIsoDate,
} from './calculations';

export const DEFAULT_CYCLE_START_ISO = '2026-12-17';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function diffDaysIso(fromIso: string, toIso: string): number {
  const a = parseIsoDate(fromIso);
  const b = parseIsoDate(toIso);
  return Math.round((b.getTime() - a.getTime()) / MS_PER_DAY);
}

/**
 * Sorts period logs ascending by ISO date and groups consecutive entries
 * (gap <= 2 days) into cycles, returning the start date of the most recent cycle.
 */
export function getPeriodStartDate(
  periodLogs: PeriodLogEntry[],
  fallbackStartIso = DEFAULT_CYCLE_START_ISO
): string {
  if (periodLogs.length === 0) return fallbackStartIso;

  const sorted = [...periodLogs].sort((a, b) => a.date.localeCompare(b.date));
  let latestStart = sorted[0].date;
  let prevDate = sorted[0].date;

  for (let i = 1; i < sorted.length; i += 1) {
    const curr = sorted[i].date;
    const gap = diffDaysIso(prevDate, curr);
    if (gap > 2) {
      latestStart = curr;
    }
    prevDate = curr;
  }

  return latestStart;
}

export function getPredictedNextPeriodIso(lastStartIso: string, cycleLength = 28): string {
  return addDaysIso(lastStartIso, Math.max(20, Math.min(45, cycleLength)));
}

export function upsertPeriodLog(
  logs: PeriodLogEntry[],
  dateIso: string,
  flow: FlowIntensity
): PeriodLogEntry[] {
  const filtered = logs.filter((entry) => entry.date !== dateIso);
  return [...filtered, { date: dateIso, flow }].sort((a, b) => a.date.localeCompare(b.date));
}

export function removePeriodLog(logs: PeriodLogEntry[], dateIso: string): PeriodLogEntry[] {
  return logs.filter((entry) => entry.date !== dateIso);
}

export function formatShortMonthDay(iso: string): string {
  const dt = parseIsoDate(iso);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export interface CycleStatus {
  lastStartIso: string;
  cycleDay: number;
  phase: CyclePhase;
  nextPeriodIso: string;
  nextPeriodLabel: string;
  daysUntilNext: number;
  loggedDatesSet: Set<string>;
  predictedPeriodDatesSet: Set<string>;
  fertileDatesSet: Set<string>;
  ovulationDateIso: string;
  isLoggedToday: boolean;
}

export function computeCycleStatus(
  periodLogs: PeriodLogEntry[],
  todayIso: string,
  cycleLength = 28
): CycleStatus {
  const safeLen = Math.max(20, Math.min(45, cycleLength));
  const lastStartIso = getPeriodStartDate(periodLogs);
  const cycleDay = getCycleDay(lastStartIso, todayIso, safeLen);
  const phase = getCyclePhase(cycleDay, safeLen);
  const nextPeriodIso = getPredictedNextPeriodIso(lastStartIso, safeLen);
  const daysUntilNext = Math.max(1, diffDaysIso(todayIso, nextPeriodIso));

  const loggedDatesSet = new Set(periodLogs.map((l) => l.date));

  // Predict next 2 cycles so scrolling forward into January/February highlights expected windows
  const predictedPeriodDatesSet = new Set<string>();
  const fertileDatesSet = new Set<string>();
  const ovulationOffset = Math.max(10, safeLen - 14) - 1;
  const ovulationDateIso = addDaysIso(lastStartIso, ovulationOffset);

  for (let cycleIdx = 0; cycleIdx <= 2; cycleIdx += 1) {
    const start = addDaysIso(lastStartIso, cycleIdx * safeLen);
    if (cycleIdx > 0) {
      for (let d = 0; d < 5; d += 1) {
        predictedPeriodDatesSet.add(addDaysIso(start, d));
      }
    }
    const ov = addDaysIso(start, ovulationOffset);
    for (let offset = -4; offset <= 1; offset += 1) {
      const fDate = addDaysIso(ov, offset);
      if (fDate !== ov) fertileDatesSet.add(fDate);
    }
  }

  return {
    lastStartIso,
    cycleDay,
    phase,
    nextPeriodIso,
    nextPeriodLabel: formatShortMonthDay(nextPeriodIso),
    daysUntilNext,
    loggedDatesSet,
    predictedPeriodDatesSet,
    fertileDatesSet,
    ovulationDateIso,
    isLoggedToday: loggedDatesSet.has(todayIso),
  };
}

export function getDailyPhaseInsight(phase: CyclePhase): { title: string; body: string } {
  switch (phase) {
    case 'period':
      return {
        title: 'Daily Cycle Insight',
        body: 'Rest, gentle stretching, and warm hydration can ease cramps during your period. Iron-rich meals help keep your energy steady.',
      };
    case 'ovulation':
      return {
        title: 'Daily Fertility Insight',
        body: 'LH levels typically peak today, making the next 24 hours your highest chance window. Stay hydrated and rest well tonight.',
      };
    case 'fertile':
      return {
        title: 'Daily Fertility Insight',
        body: 'You are in your fertile window as ovulation approaches. Tracking mood and cervical energy helps pinpoint your peak day.',
      };
    case 'safe':
    default:
      return {
        title: 'Daily Cycle Insight',
        body: 'Progesterone rises during the luteal phase, so extra sleep, light walks, and steady hydration support a calmer mood.',
      };
  }
}

export type CycleSegmentId =
  | 'period'
  | 'safe_follicular'
  | 'fertile_pre'
  | 'ovulation'
  | 'fertile_post'
  | 'safe_luteal';

export interface CycleSegmentInfo {
  id: CycleSegmentId;
  phase: CyclePhase;
  label: string;
  legendLabel: string;
  color: string;
  startDay: number;
  endDay: number;
  daysCount: number;
  startDateIso: string;
  endDateIso: string;
  dateRangeLabel: string;
  nextStartDateIso: string;
  nextEndDateIso: string;
  nextDateRangeLabel: string;
  isPast: boolean;
  isCurrent: boolean;
}

export function formatDateRangeLabel(startIso: string, endIso: string): string {
  if (startIso === endIso) return formatShortMonthDay(startIso);
  return `${formatShortMonthDay(startIso)} – ${formatShortMonthDay(endIso)}`;
}

/**
 * Splits a cycle of `cycleLength` days starting at `lastStartIso` into ordered
 * calendar-aligned segments matching `getCyclePhase`.
 */
export function getCycleSegments(
  lastStartIso: string,
  cycleLength = 28,
  todayIso = lastStartIso
): CycleSegmentInfo[] {
  const safeLen = Math.max(20, Math.min(45, Math.round(cycleLength)));
  const ovulationDay = Math.max(10, safeLen - 14);

  const raw: Array<{
    id: CycleSegmentId;
    phase: CyclePhase;
    label: string;
    legendLabel: string;
    color: string;
    startDay: number;
    endDay: number;
  }> = [
    {
      id: 'period',
      phase: 'period',
      label: 'Period Days',
      legendLabel: 'Period',
      color: '#D9786C',
      startDay: 1,
      endDay: 5,
    },
    {
      id: 'safe_follicular',
      phase: 'safe',
      label: 'Safe · Follicular',
      legendLabel: 'Safe',
      color: '#E9C46A',
      startDay: 6,
      endDay: ovulationDay - 5,
    },
    {
      id: 'fertile_pre',
      phase: 'fertile',
      label: 'Fertile Window',
      legendLabel: 'Fertile',
      color: '#6A7E40',
      startDay: ovulationDay - 4,
      endDay: ovulationDay - 1,
    },
    {
      id: 'ovulation',
      phase: 'ovulation',
      label: 'Ovulation Day',
      legendLabel: 'Ovulation',
      color: '#3B4D14',
      startDay: ovulationDay,
      endDay: ovulationDay,
    },
    {
      id: 'fertile_post',
      phase: 'fertile',
      label: 'Fertile Window',
      legendLabel: 'Fertile',
      color: '#6A7E40',
      startDay: ovulationDay + 1,
      endDay: ovulationDay + 1,
    },
    {
      id: 'safe_luteal',
      phase: 'safe',
      label: 'Safe · Luteal Phase',
      legendLabel: 'Safe',
      color: '#E9C46A',
      startDay: ovulationDay + 2,
      endDay: safeLen,
    },
  ];

  return raw
    .filter((seg) => seg.endDay >= seg.startDay)
    .map((seg) => {
      const startDateIso = addDaysIso(lastStartIso, seg.startDay - 1);
      const endDateIso = addDaysIso(lastStartIso, seg.endDay - 1);
      const nextStartDateIso = addDaysIso(startDateIso, safeLen);
      const nextEndDateIso = addDaysIso(endDateIso, safeLen);

      return {
        ...seg,
        daysCount: seg.endDay - seg.startDay + 1,
        startDateIso,
        endDateIso,
        dateRangeLabel: formatDateRangeLabel(startDateIso, endDateIso),
        nextStartDateIso,
        nextEndDateIso,
        nextDateRangeLabel: formatDateRangeLabel(nextStartDateIso, nextEndDateIso),
        isPast: endDateIso < todayIso,
        isCurrent: startDateIso <= todayIso && todayIso <= endDateIso,
      };
    });
}

export interface CyclePhaseSelectionSummary {
  title: string;
  eyebrow: string;
  primaryDateLabel: string;
  secondaryDateLabel?: string;
  nextCycleLabel?: string;
  highlightIds: CycleSegmentId[];
}

export function buildSegmentSelectionSummary(seg: CycleSegmentInfo): CyclePhaseSelectionSummary {
  const eyebrow =
    seg.startDay === seg.endDay
      ? `DAY ${seg.startDay}`
      : `DAYS ${seg.startDay}–${seg.endDay}`;
  return {
    title: seg.label,
    eyebrow,
    primaryDateLabel: seg.dateRangeLabel,
    nextCycleLabel: seg.isPast ? `Next cycle: ${seg.nextDateRangeLabel}` : undefined,
    highlightIds: [seg.id],
  };
}

export function buildPhaseLegendSummary(
  segments: CycleSegmentInfo[],
  phase: CyclePhase
): CyclePhaseSelectionSummary | null {
  const matches = segments.filter((s) => s.phase === phase);
  if (matches.length === 0) return null;

  if (phase === 'period' || phase === 'ovulation') {
    return buildSegmentSelectionSummary(matches[0]);
  }

  if (phase === 'fertile') {
    const ovulationSeg = segments.find((s) => s.phase === 'ovulation');
    const allFertile = ovulationSeg
      ? [...matches, ovulationSeg].sort((a, b) => a.startDay - b.startDay)
      : matches;
    const first = allFertile[0];
    const last = allFertile[allFertile.length - 1];
    const isPast = last.isPast;
    return {
      title: ovulationSeg
        ? `Fertile Window · Peak ${ovulationSeg.dateRangeLabel}`
        : 'Fertile Window',
      eyebrow: `DAYS ${first.startDay}–${last.endDay}`,
      primaryDateLabel: formatDateRangeLabel(first.startDateIso, last.endDateIso),
      nextCycleLabel: isPast
        ? `Next cycle: ${formatDateRangeLabel(first.nextStartDateIso, last.nextEndDateIso)}`
        : undefined,
      highlightIds: matches.map((s) => s.id),
    };
  }

  // Safe phase may have two separate windows (follicular + luteal)
  if (matches.length === 1) {
    return buildSegmentSelectionSummary(matches[0]);
  }
  const [early, late] = matches;
  return {
    title: 'Safe Days (Follicular & Luteal)',
    eyebrow: `DAYS ${early.startDay}–${early.endDay} & ${late.startDay}–${late.endDay}`,
    primaryDateLabel: late.dateRangeLabel,
    secondaryDateLabel: `Also ${early.dateRangeLabel}`,
    nextCycleLabel: late.isPast ? `Next cycle: ${early.nextDateRangeLabel}` : undefined,
    highlightIds: matches.map((s) => s.id),
  };
}

