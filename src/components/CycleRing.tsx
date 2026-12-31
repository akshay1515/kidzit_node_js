import { getCyclePhase, getCyclePhaseLabel } from '../core/calculations';

interface CycleRingProps {
  cycleDay: number;
  cycleLength: number;
}

export function CycleRing({ cycleDay, cycleLength }: CycleRingProps) {
  const phase = getCyclePhase(cycleDay, cycleLength);
  const meta = getCyclePhaseLabel(phase);
  const size = 256;
  const stroke = 16;
  const radius = (size - stroke) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;

  // Match the calm segmented ring geometry: Period top-right, Safe amber sides, Fertile sage bottom, Ovulation deep olive peak
  const segments = [
    { start: 0.4, days: 4.5, color: '#D9786C', name: 'Period' },
    { start: 5.5, days: 4.5, color: '#E9C46A', name: 'Safe' },
    { start: 10.6, days: 2.2, color: '#6A7E40', name: 'Fertile' },
    { start: 13.0, days: 2.1, color: '#3B4D14', name: 'Ovulation' },
    { start: 15.3, days: 2.0, color: '#6A7E40', name: 'Fertile' },
    { start: 17.9, days: Math.max(1, cycleLength - 18.6), color: '#E9C46A', name: 'Safe' },
  ];

  // Position marker cleanly along the active cycle arc
  const angleRad = (((cycleDay / cycleLength) * 360) - 90) * (Math.PI / 180);
  const markerX = center + radius * Math.cos(angleRad);
  const markerY = center + radius * Math.sin(angleRad);

  return (
    <div className="flex flex-col items-center">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          aria-label={`Cycle day ${cycleDay} of ${cycleLength}, ${meta.label}`}
        >
          {segments.map((seg, idx) => {
            const len = Math.max(6, (seg.days / cycleLength) * circumference - 6);
            const offset = -(seg.start / cycleLength) * circumference;
            return (
              <circle
                key={`${seg.name}-${idx}`}
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={stroke}
                strokeDasharray={`${len} ${circumference}`}
                strokeDashoffset={offset}
                transform={`rotate(-90 ${center} ${center})`}
                strokeLinecap="round"
              />
            );
          })}
          {/* Crisp white day marker dot sitting on the active arc */}
          <circle cx={markerX} cy={markerY} r={5.5} fill="#FFFFFF" />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-10">
          <p className="text-[11px] font-semibold tracking-[0.06em] text-[#3B4D14] tabular-nums">
            TODAY · DAY {cycleDay}
          </p>
          <p className="font-display text-[24px] leading-[29px] font-bold text-[#1B1C17] mt-1">
            {meta.label}
          </p>
          <p className="text-[13px] font-medium text-[#3B4D14] mt-1">
            {phase === 'ovulation' ? 'High Chance' : meta.chance}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mt-5 text-[12px] font-medium text-[#596246]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#D9786C]" aria-hidden="true" />
          Period
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#6A7E40]" aria-hidden="true" />
          Fertile
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#3B4D14]" aria-hidden="true" />
          Ovulation
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E9C46A]" aria-hidden="true" />
          Safe
        </span>
      </div>
    </div>
  );
}
