import { useMemo, useState, type KeyboardEvent } from 'react';
import {
  getCyclePhase,
  getCyclePhaseLabel,
  type CyclePhase,
} from '../core/calculations';
import {
  buildPhaseLegendSummary,
  buildSegmentSelectionSummary,
  formatShortMonthDay,
  getCycleSegments,
  type CycleSegmentId,
} from '../core/periodLogic';

interface CycleRingProps {
  cycleDay: number;
  cycleLength: number;
  lastStartIso: string;
  todayIso: string;
}

type CycleSelection =
  | { kind: 'segment'; id: CycleSegmentId }
  | { kind: 'phase'; phase: CyclePhase }
  | null;

const LEGEND_ITEMS: Array<{ phase: CyclePhase; label: string; color: string }> = [
  { phase: 'period', label: 'Period', color: '#D9786C' },
  { phase: 'fertile', label: 'Fertile', color: '#6A7E40' },
  { phase: 'ovulation', label: 'Ovulation', color: '#3B4D14' },
  { phase: 'safe', label: 'Safe', color: '#E9C46A' },
];

export function CycleRing({ cycleDay, cycleLength, lastStartIso, todayIso }: CycleRingProps) {
  const [selection, setSelection] = useState<CycleSelection>(null);

  const safeLen = Math.max(20, Math.min(45, Math.round(cycleLength)));
  const phase = getCyclePhase(cycleDay, safeLen);
  const meta = getCyclePhaseLabel(phase);
  const segments = useMemo(
    () => getCycleSegments(lastStartIso, safeLen, todayIso),
    [lastStartIso, safeLen, todayIso]
  );
  const lastPeriodLabel = useMemo(() => formatShortMonthDay(lastStartIso), [lastStartIso]);

  const activeSummary = useMemo(() => {
    if (!selection) return null;
    if (selection.kind === 'segment') {
      const seg = segments.find((s) => s.id === selection.id);
      return seg ? buildSegmentSelectionSummary(seg) : null;
    }
    return buildPhaseLegendSummary(segments, selection.phase);
  }, [selection, segments]);

  const size = 256;
  const stroke = 16;
  const radius = (size - stroke - 8) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const pxPerDay = circumference / safeLen;
  const capAndGap = Math.min(stroke + 6, Math.max(stroke - 2, pxPerDay * 0.92));

  // Center the white marker dot inside the active cycle day's arc
  const angleRad = (((cycleDay - 0.5) / safeLen) * 360 - 90) * (Math.PI / 180);
  const markerX = center + radius * Math.cos(angleRad);
  const markerY = center + radius * Math.sin(angleRad);

  const handleSegmentClick = (id: CycleSegmentId) => {
    setSelection((prev) => (prev?.kind === 'segment' && prev.id === id ? null : { kind: 'segment', id }));
  };

  const handleSegmentKeyDown = (e: KeyboardEvent<SVGGElement>, id: CycleSegmentId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleSegmentClick(id);
    }
  };

  const handleLegendClick = (targetPhase: CyclePhase) => {
    setSelection((prev) =>
      prev?.kind === 'phase' && prev.phase === targetPhase ? null : { kind: 'phase', phase: targetPhase }
    );
  };

  const isAnyHighlighted = Boolean(activeSummary);

  return (
    <div className="flex flex-col items-center w-full">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="animate-mode-ring-in"
          aria-label={`Cycle day ${cycleDay} of ${safeLen}, ${meta.label}. Select a segment to see its dates.`}
        >
          {segments.map((seg) => {
            const len = Math.max(2, seg.daysCount * pxPerDay - capAndGap);
            const offset = -((seg.startDay - 1) * pxPerDay + capAndGap / 2);
            const isHighlighted = activeSummary?.highlightIds.includes(seg.id) ?? false;
            const opacity = isAnyHighlighted ? (isHighlighted ? 1 : 0.34) : 1;
            const visualStroke = isHighlighted ? stroke + 4 : stroke;

            return (
              <g
                key={seg.id}
                role="button"
                tabIndex={0}
                aria-label={`${seg.label}, ${seg.dateRangeLabel}${seg.startDay === seg.endDay ? ` (Day ${seg.startDay})` : ` (Days ${seg.startDay}–${seg.endDay})`}`}
                aria-pressed={isHighlighted}
                onClick={() => handleSegmentClick(seg.id)}
                onKeyDown={(e) => handleSegmentKeyDown(e, seg.id)}
                className="cursor-pointer focus:outline-none group"
              >
                {/* Wider transparent hit target for effortless mouse and touch taps */}
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={34}
                  strokeDasharray={`${Math.max(8, len + 10)} ${circumference}`}
                  strokeDashoffset={offset + 5}
                  transform={`rotate(-90 ${center} ${center})`}
                  strokeLinecap="round"
                />
                {/* Visible colored arc */}
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={visualStroke}
                  strokeDasharray={`${len} ${circumference}`}
                  strokeDashoffset={offset}
                  transform={`rotate(-90 ${center} ${center})`}
                  strokeLinecap="round"
                  style={{
                    opacity,
                    transition: 'opacity 180ms ease, stroke-width 180ms ease',
                  }}
                />
              </g>
            );
          })}
          {/* Crisp white day marker dot sitting on the active arc */}
          <circle
            cx={markerX}
            cy={markerY}
            r={5.5}
            fill="#FFFFFF"
            pointerEvents="none"
            className="transition-all duration-300"
          />
        </svg>

        {/* Center readout — resets to Today when clicked while a phase is selected */}
        <div className="pointer-events-none absolute inset-[32px] flex items-center justify-center rounded-full">
          {activeSummary ? (
            <button
              type="button"
              onClick={() => setSelection(null)}
              aria-label="Back to today's cycle status"
              className="pointer-events-auto w-full h-full rounded-full flex flex-col items-center justify-center text-center px-3 cursor-pointer animate-fade-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B4D14]/40"
            >
              <p className="text-[10.5px] font-semibold tracking-[0.06em] uppercase text-[#3B4D14] tabular-nums">
                {activeSummary.eyebrow}
              </p>
              <p className="font-display text-[19px] leading-[23px] font-bold text-[#1B1C17] mt-1 tabular-nums">
                {activeSummary.primaryDateLabel}
              </p>
              {activeSummary.secondaryDateLabel && (
                <p className="text-[11.5px] font-medium text-[#596246] mt-0.5 tabular-nums">
                  {activeSummary.secondaryDateLabel}
                </p>
              )}
              <p className="text-[12px] font-medium text-[#3B4D14] mt-1 leading-[16px]">
                {activeSummary.title}
              </p>
              {activeSummary.nextCycleLabel && (
                <p className="text-[11px] font-medium text-[#76786B] mt-1 tabular-nums">
                  {activeSummary.nextCycleLabel}
                </p>
              )}
            </button>
          ) : (
            <div className="flex flex-col items-center justify-center text-center px-3">
              <p className="text-[11px] font-semibold tracking-[0.06em] text-[#3B4D14] tabular-nums">
                TODAY · DAY {cycleDay}
              </p>
              <p className="font-display text-[23px] leading-[28px] font-bold text-[#1B1C17] mt-1">
                {meta.label}
              </p>
              <p className="text-[13px] font-medium text-[#3B4D14] mt-1">
                {phase === 'ovulation' ? 'High Chance' : meta.chance}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Interactive legend buttons for quick mobile & keyboard selection */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 mt-4 text-[12px] font-medium text-[#596246]">
        {LEGEND_ITEMS.map((item) => {
          const isLegendActive =
            selection?.kind === 'phase'
              ? selection.phase === item.phase
              : selection?.kind === 'segment'
                ? segments.find((s) => s.id === selection.id)?.phase === item.phase
                : false;

          return (
            <button
              key={item.phase}
              type="button"
              aria-pressed={isLegendActive}
              onClick={() => handleLegendClick(item.phase)}
              className={`min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                isLegendActive
                  ? 'bg-[#EEF2E2] text-[#1B1C17] font-semibold ring-1 ring-[#3B4D14]/25'
                  : 'hover:bg-[#F5F7EC] text-[#596246]'
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <p className="mt-2.5 min-h-[18px] text-[12px] text-[#76786B] tabular-nums text-center flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
        {activeSummary ? (
          <>
            <span>Based on latest period logged {lastPeriodLabel}</span>
            <button
              type="button"
              onClick={() => setSelection(null)}
              className="text-[#3B4D14] font-semibold hover:underline cursor-pointer"
            >
              Show today
            </button>
          </>
        ) : (
          <span>Tap any part of the cycle to see its dates</span>
        )}
      </p>
    </div>
  );
}
